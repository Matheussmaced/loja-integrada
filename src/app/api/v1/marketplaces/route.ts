import { route } from '@/server/http/route'
import { marketplacesService } from '@/server/modules/marketplaces/marketplaces.service'

export const GET = route({ auth: false }, async () => marketplacesService.providers())
