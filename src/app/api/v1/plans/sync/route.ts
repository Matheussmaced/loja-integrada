import { route } from '@/server/http/route'
import { db } from '@/server/db'
import { plansService } from '@/server/modules/plans/plans.service'

/** Cria/atualiza no Stripe o produto e o preço mensal de todos os planos ativos + portal do cliente. */
export const POST = route({ auth: ['ADMIN'] }, async () => {
  const plans = await db.plan.findMany({ where: { active: true } })
  const synced = []
  for (const p of plans) synced.push(await plansService.syncStripe(p))
  await plansService.ensurePortalConfig()
  return synced.map((p) => ({ slug: p.slug, stripePriceId: p.stripePriceId }))
})
