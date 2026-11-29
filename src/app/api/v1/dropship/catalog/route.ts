import { route } from '@/server/http/route'
import { catalogQuery, dropshipService } from '@/server/modules/dropship/dropship.service'

export const GET = route({ auth: ['SELLER', 'ADMIN'], query: catalogQuery }, ({ user, query }) =>
  dropshipService.catalog(user, query),
)
