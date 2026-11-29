import { route } from '@/server/http/route'
import { planSchema } from '@/server/modules/plans/plans.schema'
import { plansService } from '@/server/modules/plans/plans.service'

export const GET = route({ auth: false }, ({ user }) => plansService.list(user?.role === 'ADMIN'))
export const POST = route({ auth: ['ADMIN'], body: planSchema, status: 201 }, ({ body }) => plansService.create(body))
