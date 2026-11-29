import { z } from 'zod'

const schema = z.object({
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  ENCRYPTION_KEY: z.string().regex(/^[0-9a-f]{64}$/i, 'ENCRYPTION_KEY deve ter 64 chars hex'),
  APP_URL: z.string().url().default('http://localhost:3000'),
  ROOT_DOMAIN: z.string().default('localhost:3000'),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  PLATFORM_FEE_PERCENT: z.coerce.number().min(0).max(100).default(0),
  ML_CLIENT_ID: z.string().optional(),
  ML_CLIENT_SECRET: z.string().optional(),
  SHOPEE_PARTNER_ID: z.string().optional(),
  SHOPEE_PARTNER_KEY: z.string().optional(),
  SHOPEE_HOST: z.string().default('https://partner.test-stable.shopeemobile.com'),
  AMAZON_LWA_CLIENT_ID: z.string().optional(),
  AMAZON_LWA_CLIENT_SECRET: z.string().optional(),
  AMAZON_APP_ID: z.string().optional(),
  AMAZON_MARKETPLACE_ID: z.string().default('A2Q3Y263D00KWC'),
  AMAZON_SPAPI_HOST: z.string().default('https://sellingpartnerapi-na.amazon.com'),
  MAGALU_CLIENT_ID: z.string().optional(),
  MAGALU_CLIENT_SECRET: z.string().optional(),
})

let cached: z.infer<typeof schema> | undefined

/** Variáveis validadas sob demanda (não quebra o build quando ausentes). */
export function env() {
  return (cached ??= schema.parse(process.env))
}
