import type Stripe from 'stripe'
import { db } from '../../db'
import { env } from '../../env'
import type { AuthUser } from '../../auth/jwt'
import { stripe } from '../../integrations/stripe'
import { AppError, BadRequest, Forbidden, NotFound } from '../../http/errors'
import { recordMovement } from '../stock/stock.service'

/**
 * Modelo "cobranças e transferências separadas" do Stripe Connect:
 * o cliente paga à plataforma; após a confirmação a venda é dividida em
 * transferências para o lojista e para os distribuidores (dropshipping),
 * retendo a comissão da plataforma. Quem ainda não conectou a conta tem o
 * valor mantido no saldo da plataforma para repasse manual.
 */

function connectError(e: unknown): never {
  const msg = (e as Stripe.errors.StripeError)?.message ?? ''
  if (/signed up for Connect|platform.*connect/i.test(msg))
    throw new AppError(503, 'Ative o Stripe Connect na sua conta Stripe (Configurações → Connect) para habilitar os recebimentos.', 'CONNECT_DISABLED')
  throw e
}

export const paymentsService = {
  /** Situação da conta de recebimentos do usuário. */
  async connectStatus(user: AuthUser) {
    const u = await db.user.findUniqueOrThrow({ where: { id: user.id } })
    if (!u.stripeAccountId) return { connected: false, payoutsEnabled: false, detailsSubmitted: false, requirements: [] as string[] }
    const acc = await stripe().accounts.retrieve(u.stripeAccountId)
    const payoutsEnabled = !!(acc.charges_enabled && acc.payouts_enabled) || !!acc.capabilities?.transfers?.toString().match(/active/)
    if (payoutsEnabled !== u.payoutsEnabled) await db.user.update({ where: { id: u.id }, data: { payoutsEnabled } })
    return {
      connected: true,
      payoutsEnabled,
      detailsSubmitted: acc.details_submitted,
      requirements: acc.requirements?.currently_due ?? [],
    }
  },

  /** Cria (se preciso) a conta Express e devolve o link de cadastro hospedado pelo Stripe. */
  async connectOnboard(user: AuthUser) {
    if (user.role === 'ADMIN') throw Forbidden('Administradores não recebem repasses')
    const u = await db.user.findUniqueOrThrow({ where: { id: user.id } })
    let accountId = u.stripeAccountId
    if (!accountId) {
      const acc = await stripe()
        .accounts.create({
          type: 'express',
          country: 'BR',
          email: u.email,
          business_profile: { name: u.name, product_description: 'Vendas pela plataforma IntegraCert' },
          capabilities: { transfers: { requested: true } },
          metadata: { userId: u.id, role: u.role },
        })
        .catch(connectError)
      accountId = acc.id
      await db.user.update({ where: { id: u.id }, data: { stripeAccountId: accountId } })
    }
    const link = await stripe().accountLinks.create({
      account: accountId,
      type: 'account_onboarding',
      refresh_url: `${env().APP_URL}/configuracoes?recebimentos=refazer`,
      return_url: `${env().APP_URL}/configuracoes?recebimentos=ok`,
    })
    return { url: link.url }
  },

  /** Painel Express do Stripe (saldo, repasses, dados bancários). */
  async connectDashboard(user: AuthUser) {
    const u = await db.user.findUniqueOrThrow({ where: { id: user.id } })
    if (!u.stripeAccountId) throw NotFound('Conta de recebimentos')
    const link = await stripe().accounts.createLoginLink(u.stripeAccountId)
    return { url: link.url }
  },

  /**
   * Divide a venda confirmada: distribuidores recebem o custo de repasse,
   * a plataforma retém a comissão e o lojista recebe o restante.
   */
  async distribute(orderId: string) {
    const order = await db.order.findUnique({ where: { id: orderId }, include: { items: true, seller: true } })
    if (!order?.stripePaymentIntentId || order.platformFeeCents !== null) return
    const pi = await stripe().paymentIntents.retrieve(order.stripePaymentIntentId)
    const charge = typeof pi.latest_charge === 'string' ? pi.latest_charge : pi.latest_charge?.id
    if (!charge) return

    const fee = Math.round((order.totalCents * env().PLATFORM_FEE_PERCENT) / 100)
    const suppliers = new Map<string, number>()
    for (const it of order.items) if (it.supplierId && it.supplierCents) suppliers.set(it.supplierId, (suppliers.get(it.supplierId) ?? 0) + it.supplierCents)
    const supplierTotal = [...suppliers.values()].reduce((s, v) => s + v, 0)
    const sellerAmount = Math.max(0, order.totalCents - fee - supplierTotal)

    const recipients = await db.user.findMany({ where: { id: { in: [order.sellerId, ...suppliers.keys()] } } })
    const payouts: [string, number][] = [[order.sellerId, sellerAmount], ...suppliers]
    for (const [userId, amount] of payouts) {
      const r = recipients.find((u) => u.id === userId)
      if (!amount || !r?.stripeAccountId || !r.payoutsEnabled) continue // fica no saldo da plataforma
      await stripe().transfers.create(
        {
          amount,
          currency: 'brl',
          destination: r.stripeAccountId,
          source_transaction: charge,
          transfer_group: order.id,
          metadata: { orderId: order.id, userId, role: userId === order.sellerId ? 'seller' : 'supplier' },
        },
        { idempotencyKey: `transfer-${order.id}-${userId}` },
      )
    }
    await db.order.update({ where: { id: order.id }, data: { platformFeeCents: fee } })
  },

  /** Reembolso total: estorna as transferências, devolve ao cliente e repõe o estoque. */
  async refund(user: AuthUser, orderId: string) {
    const order = await db.order.findFirst({
      where: { id: orderId, ...(user.role !== 'ADMIN' && { sellerId: user.id }) },
      include: { items: { include: { product: true } } },
    })
    if (!order) throw NotFound('Pedido')
    if (!['PAID', 'SHIPPED', 'DELIVERED'].includes(order.status)) throw BadRequest('Só pedidos pagos podem ser reembolsados')
    if (!order.stripePaymentIntentId) throw BadRequest('Pedido sem pagamento no Stripe')

    const transfers = await stripe().transfers.list({ transfer_group: order.id, limit: 100 })
    for (const t of transfers.data) {
      const left = t.amount - t.amount_reversed
      if (left > 0) await stripe().transfers.createReversal(t.id, { amount: left }, { idempotencyKey: `reversal-${t.id}` })
    }
    await stripe().refunds.create({ payment_intent: order.stripePaymentIntentId, metadata: { orderId: order.id } }, { idempotencyKey: `refund-${order.id}` })
    await this.markRefunded(order.id)
    return db.order.findUnique({ where: { id: order.id } })
  },

  /** Marca reembolsado e devolve o estoque (chamado pelo reembolso no painel ou pelo webhook). */
  async markRefunded(orderId: string) {
    await db.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id: orderId }, include: { items: { include: { product: true } } } })
      if (!order || order.status === 'REFUNDED') return
      await tx.order.update({ where: { id: orderId }, data: { status: 'REFUNDED' } })
      if (order.status === 'PENDING' || order.status === 'CANCELED') return
      for (const it of order.items) {
        if (!it.product) continue
        await recordMovement(tx, it.product.sourceProductId ?? it.product.id, 'IN', it.quantity, `Reembolso ${order.id.slice(-8)}`)
      }
    })
  },
}
