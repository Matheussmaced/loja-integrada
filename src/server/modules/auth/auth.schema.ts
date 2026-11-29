import { z } from 'zod'

export const registerSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.email().toLowerCase(),
  password: z.string().min(8).max(100),
  /** ADMIN só pode ser criado via seed/admin */
  role: z.enum(['SELLER', 'DISTRIBUTOR']).default('SELLER'),
})

export const updateMeSchema = z
  .object({
    name: z.string().min(2).max(120).optional(),
    currentPassword: z.string().optional(),
    newPassword: z.string().min(8).max(100).optional(),
  })
  .refine((d) => !d.newPassword || d.currentPassword, { message: 'Informe a senha atual', path: ['currentPassword'] })

export const loginSchema = z.object({
  email: z.email().toLowerCase(),
  password: z.string().min(1),
})
