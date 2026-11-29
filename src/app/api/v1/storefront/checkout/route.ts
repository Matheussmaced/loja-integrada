import { route } from '@/server/http/route'
import { storeHost } from '@/server/http/host'
import { checkoutSchema, ordersService } from '@/server/modules/orders/orders.service'

export const POST = route({ auth: false, body: checkoutSchema, status: 201 }, ({ req, body }) =>
  ordersService.storeCheckout(storeHost(req), body),
)
