import { z } from 'zod'
import { pageQuery } from '../../lib/pagination'
import { patchOf } from '../../lib/zod'

export const productSchema = z.object({
  sku: z.string().min(1).max(60),
  title: z.string().min(3).max(120),
  description: z.string().max(50_000).optional(),
  brand: z.string().max(80).optional(),
  category: z.string().max(120).optional(),
  priceCents: z.number().int().min(1),
  costCents: z.number().int().min(0).optional(),
  stock: z.number().int().min(0).default(0),
  minStock: z.number().int().min(0).default(0),
  location: z.string().max(120).optional(),
  promoPriceCents: z.number().int().min(1).nullish(),
  weightGrams: z.number().int().min(0).optional(),
  widthCm: z.number().min(0).optional(),
  heightCm: z.number().min(0).optional(),
  lengthCm: z.number().min(0).optional(),
  gtin: z.string().max(14).optional(),
  images: z.array(z.url()).max(20).default([]),
  attributes: z.record(z.string(), z.string()).default({}),
  status: z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']).default('DRAFT'),
  dropshipEnabled: z.boolean().default(false),
  dropshipPriceCents: z.number().int().min(1).optional(),
  storeIds: z.array(z.string()).default([]),
})

export const productUpdateSchema = patchOf(productSchema)

export const productQuery = pageQuery.extend({
  status: z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']).optional(),
  storeId: z.string().optional(),
})

export const publishSchema = z.object({
  accountIds: z.array(z.string()).min(1),
  /** dados específicos do canal: ex. { MERCADO_LIVRE: { category_id: 'MLB1055' } } */
  channelData: z.record(z.string(), z.record(z.string(), z.unknown())).default({}),
})

export type ProductInput = z.infer<typeof productSchema>
