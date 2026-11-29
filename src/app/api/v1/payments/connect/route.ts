import { route } from '@/server/http/route'
import { paymentsService } from '@/server/modules/payments/payments.service'

/** Situação da conta de recebimentos (Stripe Connect). */
export const GET = route({}, ({ user }) => paymentsService.connectStatus(user))
/** Link de cadastro/atualização da conta de recebimentos. */
export const POST = route({ auth: ['SELLER', 'DISTRIBUTOR'] }, ({ user }) => paymentsService.connectOnboard(user))
