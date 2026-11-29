import { route } from '@/server/http/route'
import { orderQuery, ordersService } from '@/server/modules/orders/orders.service'

export const GET = route({ query: orderQuery }, ({ user, query }) => ordersService.list(user, query))
