import { route } from '@/server/http/route'
import { paymentsService } from '@/server/modules/payments/payments.service'

export const POST = route({ auth: ['SELLER', 'ADMIN'] }, ({ user, params }) => paymentsService.refund(user, params.id))
