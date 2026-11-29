import { route } from '@/server/http/route'
import { pageQuery } from '@/server/lib/pagination'
import { reportsService } from '@/server/modules/reports/reports.service'

export const GET = route({ query: pageQuery }, ({ user, query }) => reportsService.customers(user, query))
