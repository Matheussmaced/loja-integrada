import { route } from '@/server/http/route'
import { productQuery, productSchema } from '@/server/modules/products/products.schema'
import { productsService } from '@/server/modules/products/products.service'

export const GET = route({ query: productQuery }, ({ user, query }) => productsService.list(user, query))
export const POST = route({ body: productSchema, status: 201 }, ({ user, body }) => productsService.create(user, body))
