import { route } from '@/server/http/route'
import { periodQuery, reportsService } from '@/server/modules/reports/reports.service'

export const GET = route({ query: periodQuery }, ({ user, query }) => reportsService.dashboard(user, query.days))
