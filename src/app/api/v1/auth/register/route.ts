import { route, withSession } from '@/server/http/route'
import { registerSchema } from '@/server/modules/auth/auth.schema'
import { authService } from '@/server/modules/auth/auth.service'

export const POST = route({ auth: false, body: registerSchema }, async ({ body }) => {
  const res = await authService.register(body)
  return withSession(res, res.token, 201)
})
