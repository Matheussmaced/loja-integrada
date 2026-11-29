import { route } from '@/server/http/route'
import { marketplacesService } from '@/server/modules/marketplaces/marketplaces.service'

/** Retorna a URL de autorização OAuth do marketplace (o front redireciona o usuário). */
export const GET = route({ auth: ['SELLER', 'ADMIN'] }, ({ user, params }) =>
  marketplacesService.connectUrl(user, params.slug),
)
