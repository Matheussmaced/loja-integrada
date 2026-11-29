import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const db = new PrismaClient()

async function main() {
  const plans = [
    { slug: 'vendedor', name: 'Vendedor', type: 'SELLER', priceCents: 9900, maxProducts: 500, maxStores: 1, maxMarketplaceAccounts: 3 },
    { slug: 'vendedor-drop', name: 'Vendedor Drop', type: 'SELLER_DROP', priceCents: 14900, maxProducts: 2000, maxStores: 2, maxMarketplaceAccounts: 5, allowCustomDomain: true },
    { slug: 'distribuidor', name: 'Distribuidor', type: 'DISTRIBUTOR', priceCents: 29900, maxProducts: 10000, maxStores: 0, maxMarketplaceAccounts: 0 },
  ] as const
  for (const p of plans) await db.plan.upsert({ where: { slug: p.slug }, create: p, update: {} })

  const email = process.env.SEED_ADMIN_EMAIL ?? 'admin@integracert.local'
  const password = process.env.SEED_ADMIN_PASSWORD ?? 'admin12345'
  await db.user.upsert({
    where: { email },
    create: { email, name: 'Administrador', role: 'ADMIN', passwordHash: await bcrypt.hash(password, 10) },
    update: {},
  })
  console.log(`Seed ok. Admin: ${email} (senha definida em SEED_ADMIN_PASSWORD ou padrão de dev)`)
}

main().finally(() => db.$disconnect())
