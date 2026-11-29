import { route } from '@/server/http/route'
import { adminService, userUpdateSchema } from '@/server/modules/admin/admin.service'

export const PATCH = route({ auth: ['ADMIN'], body: userUpdateSchema }, ({ params, body }) =>
  adminService.updateUser(params.id, body),
)
