import { route } from '@/server/http/route'
import { marketplacesService } from '@/server/modules/marketplaces/marketplaces.service'

export const DELETE = route({}, ({ user, params }) => marketplacesService.disconnect(user, params.id))
