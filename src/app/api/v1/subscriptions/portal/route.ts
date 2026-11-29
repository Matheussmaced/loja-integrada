import { route } from '@/server/http/route'
import { plansService } from '@/server/modules/plans/plans.service'

export const POST = route({}, ({ user }) => plansService.portal(user.id))
