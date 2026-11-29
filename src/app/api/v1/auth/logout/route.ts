import { withSession } from '@/server/http/route'

export function POST() {
  return withSession({ ok: true }, null)
}
