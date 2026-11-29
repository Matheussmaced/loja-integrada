import { route } from '@/server/http/route'
import { marketplacesService } from '@/server/modules/marketplaces/marketplaces.service'

export const GET = route({ auth: false }, async ({ req, params }) =>
  Response.redirect(await marketplacesService.callback(params.slug, req.nextUrl.searchParams), 302),
)
