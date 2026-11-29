import type { z } from 'zod'
import type { Plan, PlanType, Role } from '@prisma/client'
import { db } from '../../db'
import { env } from '../../env'
import { stripe } from '../../integrations/stripe'
import { BadRequest, NotFound, PlanLimit } from '../../http/errors'
import type { planSchema, planUpdateSchema } from './plans.schema'

/** Qual tipo de plano cada papel pode assinar */
const allowedPlanTypes: Record<Role, PlanType[]> = {
  ADMIN: ['SELLER', 'SELLER_DROP', 'DISTRIBUTOR'],
  SELLER: ['SELLER', 'SELLER_DROP'],
  DISTRIBUTOR: ['DISTRIBUTOR'],
}

export const plansService = {
  list: (includeInactive = false) =>
    db.plan.findMany({ where: includeInactive ? {} : { active: true }, orderBy: { priceCents: 'asc' } }),

  async create(data: z.infer<typeof planSchema>) {
    const plan = await db.plan.create({ data })
    return data.stripePriceId ? plan : this.syncStripe(plan).catch(() => plan)
  },

  async update(id: string, data: z.infer<typeof planUpdateSchema>) {
    const plan = await db.plan.update({ where: { id }, data })
    // preço ou nome mudou e o admin não informou um price manual → gera novo preço no Stripe
    const changed = data.priceCents !== undefined || data.name !== undefined
    return changed && !data.stripePriceId ? this.syncStripe(plan).catch(() => plan) : plan
  },

  /** soft delete: preserva assinaturas existentes */
  remove: (id: string) => db.plan.update({ where: { id }, data: { active: false } }),

  /**
   * Garante produto + preço mensal no Stripe para o plano (idempotente via lookup_key).
   * Preços no Stripe são imutáveis: valor diferente → cria preço novo e transfere a lookup_key.
   */
  async syncStripe(plan: Plan) {
    const s = stripe()
    const lookup = `plan_${plan.slug}`
    const existing = (await s.prices.list({ lookup_keys: [lookup], expand: ['data.product'], limit: 1 })).data[0]
    let productId = typeof existing?.product === 'object' ? existing.product.id : (existing?.product as string | undefined)

    if (!productId) {
      const found = await s.products.search({ query: `metadata['planSlug']:'${plan.slug}'` })
      productId = found.data[0]?.id
    }
    if (!productId) {
      productId = (await s.products.create({ name: `IntegraCert · ${plan.name}`, metadata: { planSlug: plan.slug, planId: plan.id } })).id
    } else {
      await s.products.update(productId, { name: `IntegraCert · ${plan.name}`, active: plan.active })
    }

    let price = existing
    if (!price || price.unit_amount !== plan.priceCents || price.currency !== plan.currency || !price.active) {
      price = await s.prices.create({
        product: productId,
        currency: plan.currency,
        unit_amount: plan.priceCents,
        recurring: { interval: 'month' },
        lookup_key: lookup,
        transfer_lookup_key: true,
        metadata: { planId: plan.id },
      })
    }
    return db.plan.update({ where: { id: plan.id }, data: { stripePriceId: price.id } })
  },

  /** Cria (uma vez) a configuração do Portal do Cliente: faturas, cartão, cancelar e trocar de plano. */
  async ensurePortalConfig() {
    const s = stripe()
    const configs = await s.billingPortal.configurations.list({ is_default: true, limit: 1 })
    const plans = await db.plan.findMany({ where: { active: true, stripePriceId: { not: null } } })
    const byProduct = new Map<string, string[]>()
    for (const p of plans) {
      const price = await s.prices.retrieve(p.stripePriceId!)
      const prod = price.product as string
      byProduct.set(prod, [...(byProduct.get(prod) ?? []), price.id])
    }
    const features = {
      invoice_history: { enabled: true },
      payment_method_update: { enabled: true },
      customer_update: { enabled: true, allowed_updates: ['email', 'address', 'tax_id'] as ('email' | 'address' | 'tax_id')[] },
      subscription_cancel: { enabled: true, mode: 'at_period_end' as const },
      subscription_update: {
        enabled: byProduct.size > 0,
        default_allowed_updates: ['price' as const],
        proration_behavior: 'create_prorations' as const,
        products: [...byProduct].map(([product, prices]) => ({ product, prices })),
      },
    }
    const business_profile = { headline: 'IntegraCert · Assinatura' }
    return configs.data[0]
      ? s.billingPortal.configurations.update(configs.data[0].id, { features, business_profile })
      : s.billingPortal.configurations.create({ features, business_profile })
  },

  async checkout(user: { id: string; email: string; role: Role }, planId: string) {
    const plan = await db.plan.findFirst({ where: { id: planId, active: true } })
    if (!plan) throw NotFound('Plano')
    if (!allowedPlanTypes[user.role].includes(plan.type)) throw BadRequest('Plano incompatível com o tipo de conta')
    const priceId = plan.stripePriceId ?? (await this.syncStripe(plan)).stripePriceId
    if (!priceId) throw BadRequest('Plano sem preço no Stripe')

    const sub = await db.subscription.findUnique({ where: { userId: user.id } })

    // já assina: troca o preço da assinatura existente (com proporcional) em vez de criar outra
    if (sub?.stripeSubscriptionId && ['ACTIVE', 'TRIALING', 'PAST_DUE'].includes(sub.status)) {
      if (sub.planId === plan.id) throw BadRequest('Você já está neste plano')
      const current = await stripe().subscriptions.retrieve(sub.stripeSubscriptionId)
      await stripe().subscriptions.update(sub.stripeSubscriptionId, {
        items: [{ id: current.items.data[0].id, price: priceId }],
        proration_behavior: 'create_prorations',
        metadata: { userId: user.id, planId: plan.id },
      })
      await db.subscription.update({ where: { userId: user.id }, data: { planId: plan.id } })
      return { url: null, changed: true }
    }

    const session = await stripe().checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      customer: sub?.stripeCustomerId ?? undefined,
      customer_email: sub?.stripeCustomerId ? undefined : user.email,
      client_reference_id: user.id,
      metadata: { kind: 'subscription', userId: user.id, planId: plan.id },
      subscription_data: { metadata: { userId: user.id, planId: plan.id } },
      success_url: `${env().APP_URL}/configuracoes?assinatura=ok`,
      cancel_url: `${env().APP_URL}/configuracoes?assinatura=cancelada`,
    })
    return { url: session.url }
  },

  async portal(userId: string) {
    const sub = await db.subscription.findUnique({ where: { userId } })
    if (!sub?.stripeCustomerId) throw NotFound('Assinatura')
    await this.ensurePortalConfig()
    const s = await stripe().billingPortal.sessions.create({
      customer: sub.stripeCustomerId,
      return_url: `${env().APP_URL}/configuracoes`,
    })
    return { url: s.url }
  },

  /** Plano vigente do usuário (admins não têm limite). */
  async entitlements(userId: string, role: Role) {
    if (role === 'ADMIN') return null
    const sub = await db.subscription.findUnique({ where: { userId }, include: { plan: true } })
    if (!sub || !['ACTIVE', 'TRIALING'].includes(sub.status)) throw PlanLimit('Assinatura inativa. Escolha um plano.')
    return sub.plan
  },

  /** Garante limite numérico do plano (ex.: produtos, lojas). */
  async assertLimit(
    user: { id: string; role: Role },
    key: 'maxProducts' | 'maxStores' | 'maxMarketplaceAccounts',
    current: () => Promise<number>,
  ) {
    const plan = await this.entitlements(user.id, user.role)
    if (plan && (await current()) >= plan[key]) throw PlanLimit(`Limite do plano atingido (${key}: ${plan[key]})`)
    return plan
  },

  async assertType(user: { id: string; role: Role }, types: PlanType[]) {
    const plan = await this.entitlements(user.id, user.role)
    if (plan && !types.includes(plan.type)) throw PlanLimit(`Recurso disponível apenas nos planos: ${types.join(', ')}`)
    return plan
  },
}
