import { z } from 'zod'
import type { Prisma } from '@prisma/client'
import { db } from '../../db'
import type { AuthUser } from '../../auth/jwt'
import { pageQuery, paged } from '../../lib/pagination'

export const periodQuery = z.object({ days: z.coerce.number().int().min(1).max(365).default(30) })

const PAID = ['PAID', 'SHIPPED', 'DELIVERED'] as const
const seller = (user: AuthUser): Prisma.OrderWhereInput => (user.role === 'ADMIN' ? {} : { sellerId: user.id })
const since = (days: number) => new Date(Date.now() - days * 86_400_000)
const pct = (cur: number, prev: number) => (prev ? Math.round(((cur - prev) / prev) * 1000) / 10 : null)

type SoldItem = { productId: string | null; title: string; quantity: number; unitPriceCents: number; order: { source: string } }

/** Top 5 por unidades, com receita e canal que mais vendeu. */
function topProducts(items: SoldItem[]) {
  const map = new Map<string, { productId: string | null; title: string; quantity: number; revenueCents: number; bySource: Record<string, number> }>()
  for (const i of items) {
    const k = i.productId ?? i.title
    const e = map.get(k) ?? { productId: i.productId, title: i.title, quantity: 0, revenueCents: 0, bySource: {} }
    e.quantity += i.quantity
    e.revenueCents += i.quantity * i.unitPriceCents
    e.bySource[i.order.source] = (e.bySource[i.order.source] ?? 0) + i.quantity
    map.set(k, e)
  }
  return [...map.values()]
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5)
    .map(({ bySource, ...e }) => ({ ...e, leader: Object.entries(bySource).sort((a, b) => b[1] - a[1])[0]?.[0] }))
}

export const reportsService = {
  /** Indicadores do painel e das análises no período, comparados ao período anterior. */
  async dashboard(user: AuthUser, days: number) {
    const from = since(days)
    const prevFrom = since(days * 2)
    const base = { ...seller(user), status: { in: [...PAID] } }
    const owner = user.role === 'ADMIN' ? {} : { ownerId: user.id }

    const [cur, prev, orders, products, customers, prevCustomers, bySource, top, recent, listingErrors] = await db.$transaction([
      db.order.aggregate({ where: { ...base, createdAt: { gte: from } }, _sum: { totalCents: true }, _count: true }),
      db.order.aggregate({ where: { ...base, createdAt: { gte: prevFrom, lt: from } }, _sum: { totalCents: true }, _count: true }),
      db.order.findMany({ where: { ...base, createdAt: { gte: from } }, select: { totalCents: true, createdAt: true } }),
      db.product.groupBy({ by: ['status'], where: owner, _count: true, orderBy: { status: 'asc' } }),
      db.order.groupBy({ by: ['customerEmail'], where: { ...seller(user), createdAt: { gte: from } }, orderBy: { customerEmail: 'asc' } }),
      db.order.groupBy({ by: ['customerEmail'], where: { ...seller(user), createdAt: { gte: prevFrom, lt: from } }, orderBy: { customerEmail: 'asc' } }),
      db.order.groupBy({
        by: ['source'],
        where: { ...base, createdAt: { gte: from } },
        _sum: { totalCents: true },
        _count: true,
        orderBy: { source: 'asc' },
      }),
      db.orderItem.findMany({
        where: { order: { ...base, createdAt: { gte: from } } },
        select: { productId: true, title: true, quantity: true, unitPriceCents: true, order: { select: { source: true } } },
      }),
      db.order.findMany({ where: seller(user), orderBy: { createdAt: 'desc' }, take: 5 }),
      db.listing.count({ where: { status: 'ERROR', product: owner } }),
    ])

    // série diária (preenche dias sem venda)
    const series = Array.from({ length: Math.min(days, 31) }, (_, i) => {
      const d = new Date(Date.now() - (Math.min(days, 31) - 1 - i) * 86_400_000)
      const key = d.toISOString().slice(0, 10)
      return { date: key, totalCents: orders.filter((o) => o.createdAt.toISOString().slice(0, 10) === key).reduce((s, o) => s + o.totalCents, 0) }
    })
    const revenue = cur._sum.totalCents ?? 0
    const productCount = products.reduce((s, p) => s + (p._count as number), 0)

    return {
      revenueCents: revenue,
      revenueTrend: pct(revenue, prev._sum.totalCents ?? 0),
      orders: cur._count,
      ordersTrend: pct(cur._count, prev._count),
      avgTicketCents: cur._count ? Math.round(revenue / cur._count) : 0,
      customers: customers.length,
      customersTrend: pct(customers.length, prevCustomers.length),
      products: productCount,
      productsByStatus: Object.fromEntries(products.map((p) => [p.status, p._count])),
      listingErrors,
      series,
      bySource: bySource.map((s) => ({ source: s.source, totalCents: s._sum?.totalCents ?? 0, orders: s._count })),
      topProducts: topProducts(top),
      recentOrders: recent,
    }
  },

  /** Clientes derivados dos pedidos (agrupados por e-mail). */
  async customers(user: AuthUser, q: z.infer<typeof pageQuery>) {
    const where: Prisma.OrderWhereInput = {
      ...seller(user),
      ...(q.q && { OR: [{ customerName: { contains: q.q } }, { customerEmail: { contains: q.q } }] }),
    }
    const groups = await db.order.groupBy({
      by: ['customerEmail'],
      where,
      _count: true,
      _sum: { totalCents: true },
      _max: { createdAt: true, customerName: true },
      _min: { createdAt: true },
      orderBy: { _max: { createdAt: 'desc' } },
    })
    const items = groups.map((g) => ({
      email: g.customerEmail,
      name: g._max.customerName,
      orders: g._count,
      totalCents: g._sum.totalCents ?? 0,
      lastPurchase: g._max.createdAt,
      firstPurchase: g._min.createdAt,
    }))
    const start = (q.page - 1) * q.pageSize
    const recent = since(30)
    return {
      ...paged(items.slice(start, start + q.pageSize), items.length, q),
      summary: {
        total: items.length,
        new30d: items.filter((c) => c.firstPurchase && c.firstPurchase >= recent).length,
        recurring: items.filter((c) => c.orders > 1).length,
      },
    }
  },
}
