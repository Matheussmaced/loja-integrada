import { route } from '@/server/http/route'
import { publishSchema } from '@/server/modules/products/products.schema'
import { marketplacesService } from '@/server/modules/marketplaces/marketplaces.service'

export const POST = route({ auth: ['SELLER', 'ADMIN'], body: publishSchema }, ({ user, params, body }) =>
  marketplacesService.publish(user, params.id, body.accountIds, body.channelData),
)
