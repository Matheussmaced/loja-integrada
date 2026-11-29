import { z } from 'zod'
import type { MovementType, Prisma } from '@prisma/client'
import { db } from '../../db'
import type { AuthUser } from '../../auth/jwt'
import { BadRequest, NotFound } from '../../http/errors'
import { pageQuery, paginate, paged } from '../../lib/pagination'

type Tx = Prisma.TransactionClient

export const adjustSchema = z.object({
  productId: z.string(),
  type: z.enum(['IN', 'OUT', 'ADJUST']),
  /** IN/OUT: unidades movimentadas · ADJUST: novo saldo (balanço) */
  quantity: z.number().int().min(0),
  reason: z.string().max(200).optional(),
})

export const movementQuery = pageQuery.extend({ productId: z.string().optional() })

const ownerWhere = (user: AuthUser) => (user.role === 'ADMIN' ? {} : { ownerId: user.id })

/** Registra a movimentação e aplica o saldo no produto (+ importados, se for de distribuidor). */
export async function recordMovement(
  tx: Tx,
  productId: string,
  type: MovementType,
  delta: number,
  reason?: string,
) {
  const p = await tx.product.update({ where: { id: productId }, data: { stock: { increment: delta } } })
  if (p.stock < 0) throw BadRequest('Estoque insuficiente')
  if (p.dropshipEnabled) await tx.product.updateMany({ where: { sourceProductId: p.id }, data: { stock: p.stock } })
  await tx.stockMovement.create({ data: { productId, type, quantity: delta, balance: p.stock, reason } })
  return p
}

export const stockService = {
  /** Saldo por produto com quantidade reservada (pedidos aguardando pagamento). */
  async list(user: AuthUser, q: z.infer<typeof pageQuery>) {
    const where: Prisma.ProductWhereInput = {
      ...ownerWhere(user),
      status: { not: 'ARCHIVED' },
      ...(q.q && { OR: [{ title: { contains: q.q } }, { sku: { contains: q.q } }] }),
    }
    const [items, total, reserved, all] = await db.$transaction([
      db.product.findMany({
        where,
        ...paginate(q),
        orderBy: { stock: 'asc' },
        select: { id: true, title: true, sku: true, stock: true, minStock: true, location: true, images: true, updatedAt: true, sourceProductId: true },
      }),
      db.product.count({ where }),
      db.orderItem.groupBy({
        by: ['productId'],
        where: { order: { status: 'PENDING', ...(user.role !== 'ADMIN' && { sellerId: user.id }) } },
        _sum: { quantity: true },
        orderBy: { productId: 'asc' },
      }),
      db.product.findMany({ where: { ...ownerWhere(user), status: { not: 'ARCHIVED' } }, select: { stock: true, minStock: true } }),
    ])
    const res = new Map(reserved.map((r) => [r.productId, r._sum?.quantity ?? 0]))
    return {
      ...paged(items.map((i) => ({ ...i, reserved: res.get(i.id) ?? 0 })), total, q),
      summary: {
        inStock: all.filter((p) => p.stock > 0).length,
        low: all.filter((p) => p.stock > 0 && p.stock < p.minStock).length,
        out: all.filter((p) => p.stock === 0).length,
        units: all.reduce((s, p) => s + p.stock, 0),
      },
    }
  },

  async movements(user: AuthUser, q: z.infer<typeof movementQuery>) {
    const where: Prisma.StockMovementWhereInput = {
      product: ownerWhere(user),
      ...(q.productId && { productId: q.productId }),
    }
    const [items, total] = await db.$transaction([
      db.stockMovement.findMany({
        where,
        ...paginate(q),
        orderBy: { createdAt: 'desc' },
        include: { product: { select: { title: true, sku: true } } },
      }),
      db.stockMovement.count({ where }),
    ])
    return paged(items, total, q)
  },

  async adjust(user: AuthUser, input: z.infer<typeof adjustSchema>) {
    const p = await db.product.findFirst({ where: { id: input.productId, ...ownerWhere(user) } })
    if (!p) throw NotFound('Produto')
    if (p.sourceProductId) throw BadRequest('Estoque de produto dropshipping é controlado pelo distribuidor')
    const delta = input.type === 'IN' ? input.quantity : input.type === 'OUT' ? -input.quantity : input.quantity - p.stock
    if (delta === 0) return p
    return db.$transaction((tx) => recordMovement(tx, p.id, input.type, delta, input.reason))
  },
}
