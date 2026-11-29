import { route } from '@/server/http/route'
import { orderStatusSchema, ordersService } from '@/server/modules/orders/orders.service'

export const GET = route({}, ({ user, params }) => ordersService.get(user, params.id))
export const PATCH = route({ body: orderStatusSchema }, ({ user, params, body }) =>
  ordersService.updateStatus(user, params.id, body),
)
