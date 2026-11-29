import { route } from '@/server/http/route'
import { dropshipService, importSchema } from '@/server/modules/dropship/dropship.service'

export const POST = route({ auth: ['SELLER'], body: importSchema, status: 201 }, ({ user, body }) =>
  dropshipService.import(user, body),
)
