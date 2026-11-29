import { route } from '@/server/http/route'
import { movementQuery, stockService } from '@/server/modules/stock/stock.service'

export const GET = route({ query: movementQuery }, ({ user, query }) => stockService.movements(user, query))
