import { route } from '@/server/http/route'
import { storeUpdateSchema } from '@/server/modules/stores/stores.schema'
import { storesService } from '@/server/modules/stores/stores.service'

export const GET = route({}, ({ user, params }) => storesService.get(user, params.id))
export const PATCH = route({ body: storeUpdateSchema }, ({ user, params, body }) => storesService.update(user, params.id, body))
export const DELETE = route({}, ({ user, params }) => storesService.remove(user, params.id))
