import { route, withSession } from '@/server/http/route'
import { loginSchema } from '@/server/modules/auth/auth.schema'
import { authService } from '@/server/modules/auth/auth.service'

export const POST = route({ auth: false, body: loginSchema }, async ({ body }) => {
  const res = await authService.login(body)
  return withSession(res, res.token)
})
