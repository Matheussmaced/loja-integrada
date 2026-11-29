import { route } from '@/server/http/route'
import { storeSchema } from '@/server/modules/stores/stores.schema'
import { storesService } from '@/server/modules/stores/stores.service'

export const GET = route({}, ({ user }) => storesService.list(user))
export const POST = route({ auth: ['SELLER', 'ADMIN'], body: storeSchema, status: 201 }, ({ user, body }) =>
  storesService.create(user, body),
)
