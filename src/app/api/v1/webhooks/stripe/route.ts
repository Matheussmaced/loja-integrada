import type { NextRequest } from 'next/server'
import { stripe } from '@/server/integrations/stripe'
import { toErrorResponse } from '@/server/http/route'
import { BadRequest, NotConfigured } from '@/server/http/errors'
import { env } from '@/server/env'
import { handleStripeEvent } from '@/server/modules/payments/webhook'

/** Assinatura validada com o corpo bruto (não usar req.json()). Eventos repetidos são ignorados. */
export async function POST(req: NextRequest) {
  try {
    const secret = env().STRIPE_WEBHOOK_SECRET
    if (!secret || secret.endsWith('xxx')) throw NotConfigured('STRIPE_WEBHOOK_SECRET')
    const sig = req.headers.get('stripe-signature')
    if (!sig) throw BadRequest('Assinatura ausente')
    const event = stripe().webhooks.constructEvent(await req.text(), sig, secret)
    const res = await handleStripeEvent(event)
    return Response.json({ received: true, ...res })
  } catch (e) {
    return toErrorResponse(e)
  }
}
