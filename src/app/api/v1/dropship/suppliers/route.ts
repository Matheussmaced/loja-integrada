import { route } from '@/server/http/route'
import { dropshipService } from '@/server/modules/dropship/dropship.service'

export const GET = route({}, () => dropshipService.suppliers())
