import { z } from 'zod'
import type { Prisma } from '@prisma/client'
import { db } from '../../db'
import type { AuthUser } from '../../auth/jwt'
import { BadRequest, NotFound } from '../../http/errors'
import { pageQuery, paginate, paged, type PageQuery } from '../../lib/pagination'
import { plansService } from '../plans/plans.service'

export const catalogQuery = pageQuery.extend({ category: z.string().optional(), distributorId: z.string().optional() })

export const importSchema = z.object({
  productId: z.string(),
  /** preço de venda do lojista (deve ser >= preço de repasse do distribuidor) */
  priceCents: z.number().int().min(1),
  storeIds: z.array(z.string()).default([]),
})

const catalogWhere = (q: z.infer<typeof catalogQuery>): Prisma.ProductWhereInput => ({
  dropshipEnabled: true,
  status: 'ACTIVE',
  owner: { role: 'DISTRIBUTOR', active: true },
  ...(q.category && { category: q.category }),
  ...(q.distributorId && { ownerId: q.distributorId }),
  ...(q.q && { title: { contains: q.q } }),
})

export const dropshipService = {
  /** Catálogo dos distribuidores, visível para vendedores com plano SELLER_DROP. */
  async catalog(user: AuthUser, q: z.infer<typeof catalogQuery>) {
    await plansService.assertType(user, ['SELLER_DROP'])
    const where = catalogWhere(q)
    const [items, total] = await db.$transaction([
      db.product.findMany({
        where,
        ...paginate(q),
        omit: { costCents: true },
        include: { owner: { select: { id: true, name: true } } },
      }),
      db.product.count({ where }),
    ])
    return paged(items, total, q)
  },

  /** Copia o produto do distribuidor para o catálogo do lojista (vinculado por sourceProductId). */
  async import(user: AuthUser, input: z.infer<typeof importSchema>) {
    await plansService.assertType(user, ['SELLER_DROP'])
    await plansService.assertLimit(user, 'maxProducts', () => db.product.count({ where: { ownerId: user.id } }))

    const src = await db.product.findFirst({ where: { id: input.productId, ...catalogWhere({} as never) } })
    if (!src) throw NotFound('Produto do catálogo')
    const cost = src.dropshipPriceCents ?? src.priceCents
    if (input.priceCents < cost) throw BadRequest(`Preço deve ser maior ou igual ao custo (${cost})`)
    if (input.storeIds.length) {
      const n = await db.store.count({ where: { id: { in: input.storeIds }, ownerId: user.id } })
      if (n !== input.storeIds.length) throw BadRequest('Loja inválida')
    }

    const { id: _, ownerId: __, createdAt: ___, updatedAt: ____, dropshipPriceCents: _d, ...copy } = src
    return db.product.create({
      data: {
        ...copy,
        images: copy.images ?? undefined,
        attributes: copy.attributes ?? undefined,
        sku: `DS-${src.sku}`,
        ownerId: user.id,
        priceCents: input.priceCents,
        costCents: cost,
        dropshipEnabled: false,
        sourceProductId: src.id,
        stores: { create: input.storeIds.map((storeId) => ({ storeId })) },
      },
    })
  },

  /** Distribuidores ativos com tamanho do catálogo e categorias. */
  async suppliers() {
    const list = await db.user.findMany({
      where: { role: 'DISTRIBUTOR', active: true },
      select: {
        id: true,
        name: true,
        products: { where: { dropshipEnabled: true, status: 'ACTIVE' }, select: { category: true } },
      },
      orderBy: { name: 'asc' },
    })
    return list.map((s) => ({
      id: s.id,
      name: s.name,
      products: s.products.length,
      categories: [...new Set(s.products.map((p) => p.category).filter(Boolean))],
    }))
  },

  /** Distribuidor: pedidos que contêm seus produtos. */
  async supplierOrders(user: AuthUser, q: PageQuery) {
    const where: Prisma.OrderItemWhereInput = { supplierId: user.id, order: { status: { in: ['PAID', 'SHIPPED', 'DELIVERED'] } } }
    const [items, total] = await db.$transaction([
      db.orderItem.findMany({
        where,
        ...paginate(q),
        include: { order: { select: { id: true, status: true, customerName: true, shippingAddress: true, createdAt: true } } },
        orderBy: { order: { createdAt: 'desc' } },
      }),
      db.orderItem.count({ where }),
    ])
    return paged(items, total, q)
  },
}
