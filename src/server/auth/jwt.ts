import { SignJWT, jwtVerify } from 'jose'
import type { Role } from '@prisma/client'
import { env } from '../env'

export type AuthUser = { id: string; role: Role; email: string }

const key = () => new TextEncoder().encode(env().JWT_SECRET)

export function signToken(user: AuthUser) {
  return new SignJWT({ role: user.role, email: user.email })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(key())
}

export async function verifyToken(token: string): Promise<AuthUser | null> {
  try {
    const { payload } = await jwtVerify(token, key())
    return { id: payload.sub!, role: payload.role as Role, email: payload.email as string }
  } catch {
    return null
  }
}
