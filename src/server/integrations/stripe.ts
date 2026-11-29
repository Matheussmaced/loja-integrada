import Stripe from 'stripe'
import { env } from '../env'
import { NotConfigured } from '../http/errors'

let client: Stripe | undefined

export function stripe() {
  const key = env().STRIPE_SECRET_KEY
  if (!key || key.endsWith('xxx')) throw NotConfigured('Stripe')
  return (client ??= new Stripe(key))
}
