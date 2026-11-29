import type { z } from 'zod'
import type { Prisma } from '@prisma/client'
import { db } from '../../db'
import { env } from '../../env'
import type { AuthUser } from '../../auth/jwt'
import { NotFound, PlanLimit } from '../../http/errors'
import { plansService } from '../plans/plans.service'
import type { storeSchema, storeUpdateSchema } from './stores.schema'
import { normalizeTheme } from '@/lib/store-theme'

const owned = (user: AuthUser, id: string) => (user.role === 'ADMIN' ? { id } : { id, ownerId: user.id })

/** URL pública: domínio próprio ou subdomínio da plataforma. */
export const storeUrl = (s: { subdomain: string; customDomain: string | null }) => {
  const proto = env().APP_URL.startsWith('https') ? 'https' : 'http'
  return `${proto}://${s.customDomain ?? `${s.subdomain}.${env().ROOT_DOMAIN}`}`
}

const publicProduct = { id: true, title: true, priceCents: true, promoPriceCents: true, images: true, stock: true, category: true } as const

const publicStore = (s: { name: string; status: string; theme: unknown; subdomain: string; customDomain: string | null }) => ({
  name: s.name,
  status: s.status,
  theme: normalizeTheme(s.theme, s.name),
  url: storeUrl(s),
})

export const storesService = {
  async list(user: AuthUser) {
    const stores = await db.store.findMany({
      where: user.role === 'ADMIN' ? {} : { ownerId: user.id },
      include: { _count: { select: { products: true, orders: true } } },
      orderBy: { createdAt: 'desc' },
    })
    return stores.map((s) => ({ ...s, url: storeUrl(s) }))
  },

  async get(user: AuthUser, id: string) {
    const s = await db.store.findFirst({ where: owned(user, id) })
    if (!s) throw NotFound('Loja')
    return { ...s, url: storeUrl(s) }
  },

  async create(user: AuthUser, data: z.infer<typeof storeSchema>) {
    const plan = await plansService.assertLimit(user, 'maxStores', () => db.store.count({ where: { ownerId: user.id } }))
    if (data.customDomain && plan && !plan.allowCustomDomain) throw PlanLimit('Seu plano não permite domínio próprio')
    const s = await db.store.create({ data: { ...data, theme: data.theme as Prisma.InputJsonValue, ownerId: user.id } })
    return { ...s, url: storeUrl(s) }
  },

  async update(user: AuthUser, id: string, data: z.infer<typeof storeUpdateSchema>) {
    await this.get(user, id)
    if (data.customDomain) {
      const plan = await plansService.entitlements(user.id, user.role)
      if (plan && !plan.allowCustomDomain) throw PlanLimit('Seu plano não permite domínio próprio')
    }
    const s = await db.store.update({ where: { id }, data: { ...data, theme: data.theme as Prisma.InputJsonValue } })
    return { ...s, url: storeUrl(s) }
  },

  async remove(user: AuthUser, id: string) {
    await this.get(user, id)
    await db.store.delete({ where: { id } })
  },

  /** Resolve a loja pelo host (subdomínio da plataforma ou domínio próprio). */
  async resolveByHost(rawHost: string) {
    const host = rawHost.toLowerCase().replace(/^www\./, '')
    const root = env().ROOT_DOMAIN.toLowerCase()
    const where = host.endsWith(`.${root}`) ? { subdomain: host.slice(0, -(root.length + 1)) } : { customDomain: host }
    const store = await db.store.findFirst({ where: { ...where, status: { not: 'DISABLED' } } })
    if (!store) throw NotFound('Loja')
    return store
  },

  /** Vitrine pública: dados da loja + produtos ativos e visíveis. */
  async storefront(host: string) {
    const store = await this.resolveByHost(host)
    const products = await db.product.findMany({
      where: { status: 'ACTIVE', stores: { some: { storeId: store.id, visible: true } } },
      select: publicProduct,
      orderBy: { updatedAt: 'desc' },
    })
    return { store: publicStore(store), products }
  },

  /** Status público mínimo do pedido (página de confirmação). */
  async storefrontOrder(host: string, id: string) {
    const store = await this.resolveByHost(host)
    const order = await db.order.findFirst({ where: { id, storeId: store.id }, select: { id: true, status: true, totalCents: true } })
    return { store: publicStore(store), order }
  },

  async storefrontProduct(host: string, id: string) {
    const store = await this.resolveByHost(host)
    const product = await db.product.findFirst({
      where: { id, status: 'ACTIVE', stores: { some: { storeId: store.id, visible: true } } },
      select: { ...publicProduct, description: true, brand: true, attributes: true },
    })
    if (!product) throw NotFound('Produto')
    return { store: publicStore(store), product }
  },
}
