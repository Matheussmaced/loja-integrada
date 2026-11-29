/**
 * Cria/atualiza no Stripe os produtos e preços mensais dos planos e o Portal do Cliente.
 * Uso: npm run stripe:sync   (lê STRIPE_SECRET_KEY do .env)
 */
import { db } from '../src/server/db'
import { plansService } from '../src/server/modules/plans/plans.service'

async function main() {
  const plans = await db.plan.findMany({ where: { active: true }, orderBy: { priceCents: 'asc' } })
  for (const p of plans) {
    const synced = await plansService.syncStripe(p)
    console.log(`✓ ${p.name.padEnd(16)} R$ ${(p.priceCents / 100).toFixed(2).padStart(8)}  →  ${synced.stripePriceId}`)
  }
  const portal = await plansService.ensurePortalConfig()
  console.log(`✓ Portal do cliente configurado (${portal.id})`)
}

main()
  .catch((e) => {
    console.error('Falhou:', e.message ?? e)
    process.exitCode = 1
  })
  .finally(() => db.$disconnect())
