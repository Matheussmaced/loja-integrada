import { z } from 'zod'
import { route } from '@/server/http/route'
import { marketplacesService } from '@/server/modules/marketplaces/marketplaces.service'

const listingQuery = z.object({ provider: z.enum(['MERCADO_LIVRE', 'SHOPEE', 'AMAZON', 'MAGALU']).optional() })

export const GET = route({ query: listingQuery }, ({ user, query }) => marketplacesService.listings(user, query.provider))
