import { route } from '@/server/http/route'
import { adjustSchema, stockService } from '@/server/modules/stock/stock.service'
import { marketplacesService } from '@/server/modules/marketplaces/marketplaces.service'

export const POST = route({ body: adjustSchema }, async ({ user, body }) => {
  const product = await stockService.adjust(user, body)
  void marketplacesService.syncStock(product.id)
  return product
})
