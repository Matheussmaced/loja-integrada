import { route } from '@/server/http/route'
import { adminService } from '@/server/modules/admin/admin.service'

export const GET = route({ auth: ['ADMIN'] }, () => adminService.stats())
