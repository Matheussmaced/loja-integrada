import { route } from '@/server/http/route'
import { productUpdateSchema } from '@/server/modules/products/products.schema'
import { productsService } from '@/server/modules/products/products.service'
import { marketplacesService } from '@/server/modules/marketplaces/marketplaces.service'

export const GET = route({}, ({ user, params }) => productsService.get(user, params.id))

export const PATCH = route({ body: productUpdateSchema }, async ({ user, params, body }) => {
  const product = await productsService.update(user, params.id, body)
  if (body.stock !== undefined || body.priceCents !== undefined) void marketplacesService.syncStock(product.id)
  return product
})

export const DELETE = route({}, ({ user, params }) => productsService.remove(user, params.id))
