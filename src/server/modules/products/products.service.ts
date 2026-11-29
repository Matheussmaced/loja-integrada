import type { z } from 'zod'
import type { Prisma } from '@prisma/client'
import { db } from '../../db'
import type { AuthUser } from '../../auth/jwt'
import { BadRequest, Forbidden, NotFound } from '../../http/errors'
import { paginate, paged } from '../../lib/pagination'
import { plansService } from '../plans/plans.service'
import { recordMovement } from '../stock/stock.service'
import type { productQuery, productSchema, productUpdateSchema } from './products.schema'

const owned = (user: AuthUser, id: string) => (user.role === 'ADMIN' ? { id } : { id, ownerId: user.id })

async function assertStoresOwned(user: AuthUser, storeIds: string[]) {
  if (!storeIds.length) return
  const count = await db.store.count({ where: { id: { in: storeIds }, ownerId: user.id } })
  if (count !== storeIds.length) throw Forbidden('Loja inválida')
}

function toData<T extends Partial<z.infer<typeof productSchema>>>(input: T) {
  const { storeIds: _, images, attributes, ...rest } = input
  return {
    ...rest,
    images: images as Prisma.InputJsonValue | undefined,
    attributes: attributes as Prisma.InputJsonValue | undefined,
  }
}

export const productsService = {
  async list(user: AuthUser, q: z.infer<typeof productQuery>) {
    const where: Prisma.ProductWhereInput = {
      ...(user.role !== 'ADMIN' && { ownerId: user.id }),
      ...(q.status && { status: q.status }),
      ...(q.storeId && { stores: { some: { storeId: q.storeId } } }),
      ...(q.q && { OR: [{ title: { contains: q.q } }, { sku: { contains: q.q } }] }),
    }
    const [items, total] = await db.$transaction([
      db.product.findMany({
        where,
        ...paginate(q),
        orderBy: { updatedAt: 'desc' },
        include: { listings: { select: { status: true, account: { select: { provider: true } } } } },
      }),
      db.product.count({ where }),
    ])
    return paged(items, total, q)
  },

  async get(user: AuthUser, id: string) {
    const p = await db.product.findFirst({
      where: owned(user, id),
      include: { stores: true, listings: { include: { account: { select: { provider: true, nickname: true } } } } },
    })
    if (!p) throw NotFound('Produto')
    return p
  },

  async create(user: AuthUser, input: z.infer<typeof productSchema>) {
    const plan = await plansService.assertLimit(user, 'maxProducts', () => db.product.count({ where: { ownerId: user.id } }))
    if (input.dropshipEnabled && plan && plan.type !== 'DISTRIBUTOR')
      throw BadRequest('Apenas distribuidores disponibilizam produtos para dropshipping')
    await assertStoresOwned(user, input.storeIds)
    return db.product.create({
      data: {
        ...toData(input),
        ownerId: user.id,
        stores: { create: input.storeIds.map((storeId) => ({ storeId })) },
        ...(input.stock > 0 && {
          movements: { create: { type: 'IN', quantity: input.stock, balance: input.stock, reason: 'Cadastro inicial' } },
        }),
      },
    })
  },

  async update(user: AuthUser, id: string, input: z.infer<typeof productUpdateSchema>) {
    const current = await this.get(user, id)
    if (current.sourceProductId && input.stock !== undefined)
      throw BadRequest('Estoque de produto dropshipping é controlado pelo distribuidor')
    if (input.storeIds) await assertStoresOwned(user, input.storeIds)

    const { stock, ...rest } = input
    return db.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: {
          ...toData(rest),
          ...(input.storeIds && {
            stores: { deleteMany: {}, create: input.storeIds.map((storeId) => ({ storeId })) },
          }),
        },
      })
      // estoque sempre passa pelo histórico (e propaga para importados do distribuidor)
      if (stock !== undefined && stock !== current.stock)
        await recordMovement(tx, id, 'ADJUST', stock - current.stock, 'Edição do produto')
      return tx.product.findUniqueOrThrow({ where: { id } })
    })
  },

  async remove(user: AuthUser, id: string) {
    await this.get(user, id)
    await db.product.delete({ where: { id } })
  },
}
