import { route } from '@/server/http/route'
import { marketplacesService } from '@/server/modules/marketplaces/marketplaces.service'

export const POST = route({ auth: ['SELLER', 'ADMIN'] }, ({ user, params }) => marketplacesService.syncAccount(user, params.id))
