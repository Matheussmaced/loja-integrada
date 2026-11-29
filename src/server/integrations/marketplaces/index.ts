import type { MarketplaceProvider } from '@prisma/client'
import { NotFound } from '../../http/errors'
import { amazon } from './amazon'
import { magalu } from './magalu'
import { mercadoLivre } from './mercadolivre'
import { shopee } from './shopee'
import type { MarketplaceAdapter } from './types'

/** Registro de integrações. Para um novo canal: implemente MarketplaceAdapter e adicione aqui. */
export const adapters: MarketplaceAdapter[] = [mercadoLivre, shopee, amazon, magalu]

export const adapterByProvider = (p: MarketplaceProvider) => adapters.find((a) => a.provider === p)!

export function adapterBySlug(slug: string) {
  const a = adapters.find((x) => x.slug === slug)
  if (!a) throw NotFound('Marketplace')
  return a
}
