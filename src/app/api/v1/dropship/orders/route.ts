import { route } from '@/server/http/route'
import { pageQuery } from '@/server/lib/pagination'
import { dropshipService } from '@/server/modules/dropship/dropship.service'

export const GET = route({ auth: ['DISTRIBUTOR'], query: pageQuery }, ({ user, query }) =>
  dropshipService.supplierOrders(user, query),
)
