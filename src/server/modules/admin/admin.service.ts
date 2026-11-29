import { z } from 'zod'
import { db } from '../../db'
import { pageQuery, paginate, paged } from '../../lib/pagination'

export const userQuery = pageQuery.extend({ role: z.enum(['ADMIN', 'SELLER', 'DISTRIBUTOR']).optional() })
export const userUpdateSchema = z.object({
  active: z.boolean().optional(),
  role: z.enum(['ADMIN', 'SELLER', 'DISTRIBUTOR']).optional(),
})

export const adminService = {
  async users(q: z.infer<typeof userQuery>) {
    const where = {
      ...(q.role && { role: q.role }),
      ...(q.q && { OR: [{ name: { contains: q.q } }, { email: { contains: q.q } }] }),
    }
    const [items, total] = await db.$transaction([
      db.user.findMany({
        where,
        ...paginate(q),
        omit: { passwordHash: true },
        include: { subscription: { include: { plan: { select: { name: true } } } } },
        orderBy: { createdAt: 'desc' },
      }),
      db.user.count({ where }),
    ])
    return paged(items, total, q)
  },

  updateUser: (id: string, data: z.infer<typeof userUpdateSchema>) =>
    db.user.update({ where: { id }, data, omit: { passwordHash: true } }),

  async stats() {
    const [users, stores, products, paid, subs] = await db.$transaction([
      db.user.groupBy({ by: ['role'], _count: true, orderBy: { role: 'asc' } }),
      db.store.count(),
      db.product.count(),
      db.order.aggregate({ where: { status: { in: ['PAID', 'SHIPPED', 'DELIVERED'] } }, _sum: { totalCents: true }, _count: true }),
      db.subscription.groupBy({ by: ['status'], _count: true, orderBy: { status: 'asc' } }),
    ])
    return { users, stores, products, gmvCents: paid._sum.totalCents ?? 0, paidOrders: paid._count, subscriptions: subs }
  },
}
