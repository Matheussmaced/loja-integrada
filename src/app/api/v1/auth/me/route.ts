import { route } from '@/server/http/route'
import { updateMeSchema } from '@/server/modules/auth/auth.schema'
import { authService } from '@/server/modules/auth/auth.service'

export const GET = route({}, ({ user }) => authService.me(user.id))
export const PATCH = route({ body: updateMeSchema }, ({ user, body }) => authService.updateMe(user.id, body))
