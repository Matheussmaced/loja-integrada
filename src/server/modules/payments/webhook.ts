import type Stripe from 'stripe'
import { Prisma, type SubscriptionStatus } from '@prisma/client'
import { db } from '../../db'
import { ordersService } from '../orders/orders.service'
import { paymentsService } from './payments.service'

const subStatus: Record<string, SubscriptionStatus> = {
  active: 'ACTIVE',
  trialing: 'TRIALING',
  past_due: 'PAST_DUE',
  unpaid: 'PAST_DUE',
  canceled: 'CANCELED',
  incomplete: 'INCOMPLETE',
  incomplete_expired: 'CANCELED',
}

const id = (v: string | { id: string } | null | undefined) => (typeof v === 'string' ? v : v?.id)

async function syncSubscription(sub: Stripe.Subscription) {
  const item = sub.items.data[0]
  const plan = item ? await db.plan.findFirst({ where: { stripePriceId: item.price.id } }) : null
  const userId = sub.metadata?.userId
  const data = {
    status: subStatus[sub.status] ?? 'INCOMPLETE',
    currentPeriodEnd: item?.current_period_end ? new Date(item.current_period_end * 1000) : undefined,
    stripeCustomerId: id(sub.customer),
    ...(plan && { planId: plan.id }),
  }
  const updated = await db.subscription.updateMany({ where: { stripeSubscriptionId: sub.id }, data })
  if (!updated.count && userId && plan) {
    await db.subscription.upsert({
      where: { userId },
      create: { userId, ...data, planId: plan.id, stripeSubscriptionId: sub.id },
      update: { ...data, stripeSubscriptionId: sub.id },
    })
  }
}

/**
 * Processa eventos do Stripe. Idempotente: cada evento é registrado em StripeEvent
 * e um reenvio do mesmo evento é ignorado.
 */
export async function handleStripeEvent(event: Stripe.Event) {
  try {
    await db.stripeEvent.create({ data: { id: event.id, type: event.type } })
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') return { duplicate: true }
    throw e
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded': {
        const s = event.data.object
        if (s.metadata?.kind === 'order') {
          if (s.payment_status === 'paid') await ordersService.markPaid(s.metadata.orderId, id(s.payment_intent))
          else await db.order.update({ where: { id: s.metadata.orderId }, data: { stripePaymentIntentId: id(s.payment_intent) } }) // Pix/boleto aguardando
        }
        if (s.metadata?.kind === 'subscription' && s.subscription) {
          const { userId, planId } = s.metadata
          const data = { planId, status: 'ACTIVE' as const, stripeCustomerId: id(s.customer), stripeSubscriptionId: id(s.subscription) }
          await db.subscription.upsert({ where: { userId }, create: { userId, ...data }, update: data })
        }
        break
      }
      case 'checkout.session.async_payment_failed':
      case 'checkout.session.expired': {
        const s = event.data.object
        if (s.metadata?.kind === 'order') await db.order.updateMany({ where: { id: s.metadata.orderId, status: 'PENDING' }, data: { status: 'CANCELED' } })
        break
      }
      case 'charge.refunded': {
        const c = event.data.object
        const order = await db.order.findUnique({ where: { stripePaymentIntentId: id(c.payment_intent) ?? '' } })
        if (order && c.refunded) await paymentsService.markRefunded(order.id) // reembolso total feito pelo painel do Stripe
        break
      }
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
        await syncSubscription(event.data.object)
        break
      case 'invoice.payment_failed': {
        const subId = id(event.data.object.parent?.subscription_details?.subscription)
        if (subId) await db.subscription.updateMany({ where: { stripeSubscriptionId: subId }, data: { status: 'PAST_DUE' } })
        break
      }
      case 'account.updated': {
        const a = event.data.object
        await db.user.updateMany({ where: { stripeAccountId: a.id }, data: { payoutsEnabled: !!(a.charges_enabled && a.payouts_enabled) } })
        break
      }
    }
  } catch (e) {
    // libera o evento para o Stripe tentar de novo
    await db.stripeEvent.delete({ where: { id: event.id } }).catch(() => {})
    throw e
  }
  return { duplicate: false }
}
