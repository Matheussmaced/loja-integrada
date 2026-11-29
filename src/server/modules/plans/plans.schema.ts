import { z } from 'zod'
import { patchOf } from '../../lib/zod'

export const planSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/).min(2).max(40),
  name: z.string().min(2).max(80),
  type: z.enum(['SELLER', 'SELLER_DROP', 'DISTRIBUTOR']),
  priceCents: z.number().int().min(0),
  currency: z.string().length(3).default('brl'),
  stripePriceId: z.string().optional(),
  maxProducts: z.number().int().min(0).default(100),
  maxStores: z.number().int().min(0).default(1),
  maxMarketplaceAccounts: z.number().int().min(0).default(2),
  allowCustomDomain: z.boolean().default(false),
  active: z.boolean().default(true),
})

export const planUpdateSchema = patchOf(planSchema)

export const checkoutSchema = z.object({ planId: z.string() })
