import { route } from '@/server/http/route'
import { planUpdateSchema } from '@/server/modules/plans/plans.schema'
import { plansService } from '@/server/modules/plans/plans.service'

export const PATCH = route({ auth: ['ADMIN'], body: planUpdateSchema }, ({ params, body }) =>
  plansService.update(params.id, body),
)
export const DELETE = route({ auth: ['ADMIN'] }, async ({ params }) => {
  await plansService.remove(params.id)
})
