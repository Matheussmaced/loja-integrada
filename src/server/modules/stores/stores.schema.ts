import { z } from 'zod'
import { patchOf } from '../../lib/zod'
import { themeSchema } from '@/lib/store-theme'

const RESERVED = ['www', 'api', 'app', 'admin', 'painel', 'docs', 'mail', 'static']

export const storeSchema = z.object({
  name: z.string().min(2).max(80),
  subdomain: z
    .string()
    .toLowerCase()
    .regex(/^[a-z0-9](?:[a-z0-9-]{1,30}[a-z0-9])$/, 'Use 3-32 letras minúsculas, números ou hífen')
    .refine((s) => !RESERVED.includes(s), 'Subdomínio reservado'),
  customDomain: z
    .string()
    .toLowerCase()
    .regex(/^(?!-)([a-z0-9-]+\.)+[a-z]{2,}$/, 'Domínio inválido')
    .nullish(),
  status: z.enum(['ACTIVE', 'MAINTENANCE', 'DISABLED']).default('ACTIVE'),
  theme: themeSchema.optional(),
})

export const storeUpdateSchema = patchOf(storeSchema)
