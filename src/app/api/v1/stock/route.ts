import { route } from '@/server/http/route'
import { pageQuery } from '@/server/lib/pagination'
import { stockService } from '@/server/modules/stock/stock.service'

export const GET = route({ query: pageQuery }, ({ user, query }) => stockService.list(user, query))
