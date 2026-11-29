import { route } from '@/server/http/route'
import { adminService, userQuery } from '@/server/modules/admin/admin.service'

export const GET = route({ auth: ['ADMIN'], query: userQuery }, ({ query }) => adminService.users(query))
