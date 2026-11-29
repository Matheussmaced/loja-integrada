import { z } from 'zod'
import type { Prisma } from '@prisma/client'
import { db } from '../../db'
import { env } from '../../env'
import type { AuthUser } from '../../auth/jwt'
import { stripe } from '../../integrations/stripe'
import { BadRequest, NotFound } from '../../http/errors'
import { pageQuery, paginate, paged } from '../../lib/pagination'
import { storesService, storeUrl } from '../stores/stores.service'
import { marketplacesService } from '../marketplaces/marketplaces.service'
import { recordMovement } from '../stock/stock.service'
import { paymentsService } from '../payments/payments.service'
import { normalizeTheme } from '@/lib/store-theme'
import { UFS } from '@/lib/masks'

export const orderQuery = pageQuery.extend({
  status: z.enum(['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELED', 'REFUNDED']).optional(),
  source: z.enum(['STORE', 'MERCADO_LIVRE', 'SHOPEE', 'AMAZON', 'MAGALU']).optional(),
  storeId: z.string().optional(),
})

export const orderStatusSchema = z.object({
  status: z.enum(['SHIPPED', 'DELIVERED', 'CANCELED']),
  trackingCode: z.string().max(60).optional(),
})

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(3).max(80).regex(/^[\p{L}'. -]+$/u, 'Use apenas letras').refine((v) => v.includes(' '), 'Informe nome e sobrenome'),
  customerEmail: z.email('E-mail inválido').max(120).toLowerCase(),
  shippingAddress: z.object({
    zip: z.string().regex(/^\d{8}$/, 'CEP deve ter 8 dígitos'),
    street: z.string().trim().min(2).max(120),
    number: z.string().trim().regex(/^(\d{1,6}[A-Z]?|S\/N)$/i, 'Número inválido'),
    complement: z.string().trim().max(60).optional(),
    district: z.string().trim().min(2).max(60),
    city: z.string().trim().min(2).max(60),
    state: z.enum(UFS, 'UF inválida'),
  }),
  items: z.array(z.object({ productId: z.string(), quantity: z.number().int().min(1).max(99) })).min(1),
  paymentMethod: z.enum(['pix', 'card', 'boleto']).optional(),
})

export const ordersService = {
  async list(user: AuthUser, q: z.infer<typeof orderQuery>) {
    const where: Prisma.OrderWhereInput = {
      ...(user.role !== 'ADMIN' && { sellerId: user.id }),
      ...(q.status && { status: q.status }),
      ...(q.source && { source: q.source }),
      ...(q.storeId && { storeId: q.storeId }),
      ...(q.q && { OR: [{ customerName: { contains: q.q } }, { customerEmail: { contains: q.q } }, { id: q.q }] }),
    }
    const [items, total, counts] = await db.$transaction([
      db.order.findMany({ where, ...paginate(q), orderBy: { createdAt: 'desc' }, include: { items: true } }),
      db.order.count({ where }),
      db.order.groupBy({
        by: ['status'],
        where: user.role !== 'ADMIN' ? { sellerId: user.id } : {},
        _count: true,
        orderBy: { status: 'asc' },
      }),
    ])
    return { ...paged(items, total, q), counts: Object.fromEntries(counts.map((c) => [c.status, c._count])) }
  },

  async get(user: AuthUser, id: string) {
    const o = await db.order.findFirst({
      where: { id, ...(user.role !== 'ADMIN' && { sellerId: user.id }) },
      include: { items: true, store: { select: { name: true } } },
    })
    if (!o) throw NotFound('Pedido')
    return o
  },

  async updateStatus(user: AuthUser, id: string, { status, trackingCode }: z.infer<typeof orderStatusSchema>) {
    const o = await this.get(user, id)
    // pedido pago não é "cancelado": é reembolsado (POST /orders/:id/refund), para o dinheiro voltar ao cliente
    const flow: Record<string, string[]> = { PAID: ['SHIPPED'], SHIPPED: ['DELIVERED'], PENDING: ['CANCELED'] }
    if (o.status === 'PAID' && status === 'CANCELED') throw BadRequest('Pedido pago: use o reembolso para cancelar e devolver o valor')
    if (!flow[o.status]?.includes(status)) throw BadRequest(`Transição ${o.status} → ${status} não permitida`)
    return db.order.update({ where: { id }, data: { status, ...(trackingCode && { trackingCode }) } })
  },

  /** Checkout público da loja virtual → Stripe Checkout (pagamento único). */
  async storeCheckout(host: string, input: z.infer<typeof checkoutSchema>) {
    const store = await storesService.resolveByHost(host)
    if (store.status !== 'ACTIVE') throw BadRequest('Loja em manutenção')
    const payments = stripe() // falha antes de criar o pedido se o Stripe não estiver configurado
    const cfg = normalizeTheme(store.theme, store.name).payments
    const allowed = (['pix', 'card', 'boleto'] as const).filter((m) => cfg[m])
    if (!allowed.length) throw BadRequest('Loja sem forma de pagamento ativa')
    if (input.paymentMethod && !allowed.includes(input.paymentMethod)) throw BadRequest('Forma de pagamento indisponível nesta loja')
    const methods = input.paymentMethod ? [input.paymentMethod] : [...allowed]
    const unit = (p: { priceCents: number; promoPriceCents: number | null }) => p.promoPriceCents ?? p.priceCents

    const products = await db.product.findMany({
      where: {
        id: { in: input.items.map((i) => i.productId) },
        status: 'ACTIVE',
        stores: { some: { storeId: store.id, visible: true } },
      },
      include: { sourceProduct: { select: { ownerId: true, dropshipPriceCents: true, priceCents: true } } },
    })
    const lines = input.items.map((i) => {
      const p = products.find((x) => x.id === i.productId)
      if (!p) throw NotFound(`Produto ${i.productId}`)
      if (p.stock < i.quantity) throw BadRequest(`Estoque insuficiente: ${p.title}`)
      return { p, quantity: i.quantity }
    })

    const order = await db.order.create({
      data: {
        sellerId: store.ownerId,
        storeId: store.id,
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        shippingAddress: input.shippingAddress,
        totalCents: lines.reduce((s, l) => s + unit(l.p) * l.quantity, 0),
        items: {
          create: lines.map(({ p, quantity }) => ({
            productId: p.id,
            title: p.title,
            quantity,
            unitPriceCents: unit(p),
            supplierId: p.sourceProduct?.ownerId,
            supplierCents: p.sourceProduct ? (p.sourceProduct.dropshipPriceCents ?? p.sourceProduct.priceCents) * quantity : null,
          })),
        },
      },
    })

    const base = storeUrl(store)
    const session = await payments.checkout.sessions
      .create({
      mode: 'payment',
      customer_email: input.customerEmail,
      line_items: lines.map(({ p, quantity }) => ({
        quantity,
        price_data: {
          currency: 'brl',
          unit_amount: unit(p),
          product_data: { name: p.title, images: (p.images as string[] | null)?.slice(0, 1) ?? [] },
        },
      })),
      allowed_payment_method_types: methods,
      payment_method_options: {
        ...(methods.includes('card') && cfg.maxInstallments > 1 && { card: { installments: { enabled: true } } }),
        ...(methods.includes('boleto') && { boleto: { expires_after_days: 3 } }),
      },
      metadata: { kind: 'order', orderId: order.id },
      payment_intent_data: { transfer_group: order.id, metadata: { orderId: order.id } },
      expires_at: Math.floor(Date.now() / 1000) + 60 * 60 * 24, // carrinho reservado por 24h
      success_url: `${base}/pedido/${order.id}?status=ok`,
      cancel_url: `${base}/carrinho`,
      })
      .catch(async (e) => {
        await db.order.delete({ where: { id: order.id } })
        throw e
      })
    await db.order.update({ where: { id: order.id }, data: { stripeSessionId: session.id } })
    return { orderId: order.id, checkoutUrl: session.url }
  },

  /** Confirma pagamento: marca PAID, baixa estoque (do distribuidor quando dropshipping) e sincroniza canais. */
  async markPaid(orderId: string, paymentIntentId?: string) {
    const affected = await db.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id: orderId }, include: { items: { include: { product: true } } } })
      if (!order || order.status !== 'PENDING') return []
      await tx.order.update({
        where: { id: orderId },
        data: { status: 'PAID', paidAt: new Date(), ...(paymentIntentId && { stripePaymentIntentId: paymentIntentId }) },
      })
      const ids: string[] = []
      for (const it of order.items) {
        if (!it.product) continue
        const rootId = it.product.sourceProductId ?? it.product.id
        // venda confirmada: baixa no produto raiz (distribuidor, se drop) e propaga aos importados
        // pagamento já confirmado: nunca falha o webhook por estoque, apenas zera
        const root = await tx.product.findUniqueOrThrow({ where: { id: rootId } })
        await recordMovement(tx, rootId, 'SALE', -Math.min(it.quantity, root.stock), `Pedido ${order.id.slice(-8)}`)
        const linked = await tx.product.findMany({ where: { OR: [{ id: rootId }, { sourceProductId: rootId }] }, select: { id: true } })
        ids.push(...linked.map((l) => l.id))
      }
      return ids
    })
    await Promise.allSettled(affected.map((id) => marketplacesService.syncStock(id)))
    // repasses ao lojista/distribuidores; falha aqui não desfaz o pagamento (pode ser refeito)
    await paymentsService.distribute(orderId).catch((e) => console.error('Repasse do pedido', orderId, e))
  },
}

