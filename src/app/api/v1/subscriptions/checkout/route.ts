import { route } from '@/server/http/route'
import { checkoutSchema } from '@/server/modules/plans/plans.schema'
import { plansService } from '@/server/modules/plans/plans.service'

export const POST = route({ body: checkoutSchema }, ({ user, body }) => plansService.checkout(user, body.planId))
