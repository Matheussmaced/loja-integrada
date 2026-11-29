import { z } from 'zod'

export const pageQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().optional(),
})
export type PageQuery = z.infer<typeof pageQuery>

export const paginate = ({ page, pageSize }: PageQuery) => ({ skip: (page - 1) * pageSize, take: pageSize })

export const paged = <T>(items: T[], total: number, { page, pageSize }: PageQuery) => ({
  items,
  meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) },
})
