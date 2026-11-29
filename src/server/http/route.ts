import type { NextRequest } from 'next/server'
import { Prisma, type Role } from '@prisma/client'
import { z, ZodError } from 'zod'
import { AppError, Forbidden, Unauthorized } from './errors'
import { verifyToken, type AuthUser } from '../auth/jwt'

type Auth = boolean | Role[]

type Ctx<B, Q, A extends Auth> = {
  req: NextRequest
  body: B
  query: Q
  params: Record<string, string>
  user: A extends false ? AuthUser | null : AuthUser
}

type Options<B, Q, A extends Auth> = { auth?: A; body?: B; query?: Q; status?: number }

/**
 * Wrapper padrão de Route Handler: autenticação JWT, RBAC, validação (zod)
 * e tratamento uniforme de erros. O handler só retorna os dados.
 */
export function route<
  A extends Auth = true,
  B extends z.ZodType | undefined = undefined,
  Q extends z.ZodType | undefined = undefined,
>(
  opts: Options<B, Q, A>,
  handler: (
    ctx: Ctx<B extends z.ZodType ? z.infer<B> : undefined, Q extends z.ZodType ? z.infer<Q> : undefined, A>,
  ) => Promise<unknown>,
) {
  return async (req: NextRequest, rc: { params: Promise<Record<string, string>> }) => {
    try {
      const auth = opts.auth ?? true
      const user = await authenticate(req)
      if (auth !== false && !user) throw Unauthorized()
      if (Array.isArray(auth) && !auth.includes(user!.role)) throw Forbidden()

      const body = opts.body ? opts.body.parse(await req.json().catch(() => ({}))) : undefined
      const query = opts.query ? opts.query.parse(Object.fromEntries(req.nextUrl.searchParams)) : undefined
      const params = (await rc?.params) ?? {}

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const data = await handler({ req, body, query, params, user } as any)
      if (data instanceof Response) return data
      if (data === undefined) return new Response(null, { status: 204 })
      return Response.json(data, { status: opts.status ?? 200 })
    } catch (e) {
      return toErrorResponse(e)
    }
  }
}

export const AUTH_COOKIE = 'ic_token'

/** Bearer (Swagger/integrações) ou cookie httpOnly (painel web). */
async function authenticate(req: NextRequest) {
  const header = req.headers.get('authorization')
  const token = header?.startsWith('Bearer ') ? header.slice(7) : req.cookies.get(AUTH_COOKIE)?.value
  return token ? verifyToken(token) : null
}

/** Resposta JSON que também grava (ou limpa) o cookie de sessão. */
export function withSession(data: unknown, token: string | null, status = 200) {
  const res = Response.json(data, { status })
  const attrs = `Path=/; HttpOnly; SameSite=Lax${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`
  res.headers.append(
    'Set-Cookie',
    token ? `${AUTH_COOKIE}=${token}; Max-Age=${7 * 86400}; ${attrs}` : `${AUTH_COOKIE}=; Max-Age=0; ${attrs}`,
  )
  return res
}

export function toErrorResponse(e: unknown) {
  const json = (status: number, code: string, message: string, details?: unknown) =>
    Response.json({ error: { code, message, details } }, { status })

  if (e instanceof AppError) return json(e.status, e.code, e.message, e.details)
  if (e instanceof ZodError) return json(422, 'VALIDATION', 'Dados inválidos', z.flattenError(e).fieldErrors)
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    if (e.code === 'P2002') return json(409, 'CONFLICT', 'Registro duplicado', e.meta)
    if (e.code === 'P2025') return json(404, 'NOT_FOUND', 'Registro não encontrado')
  }
  console.error(e)
  return json(500, 'INTERNAL', 'Erro interno')
}
