import bcrypt from 'bcryptjs'
import type { z } from 'zod'
import { db } from '../../db'
import { signToken } from '../../auth/jwt'
import { BadRequest, Conflict, Unauthorized, NotFound } from '../../http/errors'
import type { loginSchema, registerSchema, updateMeSchema } from './auth.schema'

const publicUser = { id: true, name: true, email: true, role: true, active: true, createdAt: true } as const

export const authService = {
  async register(input: z.infer<typeof registerSchema>) {
    if (await db.user.findUnique({ where: { email: input.email } })) throw Conflict('E-mail já cadastrado')
    const user = await db.user.create({
      data: { name: input.name, email: input.email, role: input.role, passwordHash: await bcrypt.hash(input.password, 10) },
      select: publicUser,
    })
    return { user, token: await signToken(user) }
  },

  async login({ email, password }: z.infer<typeof loginSchema>) {
    const user = await db.user.findUnique({ where: { email } })
    if (!user || !user.active || !(await bcrypt.compare(password, user.passwordHash)))
      throw Unauthorized('Credenciais inválidas')
    const { passwordHash: _, ...safe } = user
    return { user: safe, token: await signToken(user) }
  },

  async updateMe(userId: string, input: z.infer<typeof updateMeSchema>) {
    const user = await db.user.findUniqueOrThrow({ where: { id: userId } })
    if (input.newPassword && !(await bcrypt.compare(input.currentPassword!, user.passwordHash)))
      throw BadRequest('Senha atual incorreta')
    await db.user.update({
      where: { id: userId },
      data: {
        ...(input.name && { name: input.name }),
        ...(input.newPassword && { passwordHash: await bcrypt.hash(input.newPassword, 10) }),
      },
    })
    return this.me(userId)
  },

  async me(userId: string) {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { ...publicUser, subscription: { include: { plan: true } } },
    })
    if (!user) throw NotFound('Usuário')
    return user
  },
}
