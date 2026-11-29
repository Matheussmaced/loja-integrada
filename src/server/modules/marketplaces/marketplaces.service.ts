import { SignJWT, jwtVerify } from 'jose'
import type { MarketplaceAccount, MarketplaceProvider } from '@prisma/client'
import { db } from '../../db'
import { env } from '../../env'
import type { AuthUser } from '../../auth/jwt'
import { encrypt, decrypt } from '../../lib/crypto'
import { BadRequest, NotConfigured, NotFound } from '../../http/errors'
import { adapterByProvider, adapterBySlug, adapters } from '../../integrations/marketplaces'
import { plansService } from '../plans/plans.service'
import { productsService } from '../products/products.service'

const key = () => new TextEncoder().encode(env().JWT_SECRET)
const redirectUri = (slug: string) => `${env().APP_URL}/api/v1/marketplaces/${slug}/callback`

const safeAccount = ({ accessToken: _a, refreshToken: _r, ...rest }: MarketplaceAccount) => rest

/** Token válido do canal; renova automaticamente quando faltam < 5 min. */
async function accessTokenFor(account: MarketplaceAccount) {
  if (!account.expiresAt || account.expiresAt.getTime() - Date.now() > 5 * 60_000) return decrypt(account.accessToken)
  if (!account.refreshToken) throw BadRequest('Conta expirada: reconecte o marketplace')
  const t = await adapterByProvider(account.provider).refresh(decrypt(account.refreshToken), account.externalSellerId)
  await db.marketplaceAccount.update({
    where: { id: account.id },
    data: {
      accessToken: encrypt(t.accessToken),
      refreshToken: t.refreshToken ? encrypt(t.refreshToken) : undefined,
      expiresAt: t.expiresAt,
    },
  })
  return t.accessToken
}

export const marketplacesService = {
  providers: () =>
    adapters.map((a) => ({ provider: a.provider, slug: a.slug, label: a.label, configured: a.isConfigured() })),

  async accounts(user: AuthUser) {
    const list = await db.marketplaceAccount.findMany({
      where: { userId: user.id },
      include: { _count: { select: { listings: true } } },
    })
    return list.map(safeAccount)
  },

  async connectUrl(user: AuthUser, slug: string) {
    const adapter = adapterBySlug(slug)
    if (!adapter.isConfigured()) throw NotConfigured(adapter.label)
    await plansService.assertLimit(user, 'maxMarketplaceAccounts', () =>
      db.marketplaceAccount.count({ where: { userId: user.id, active: true } }),
    )
    const state = await new SignJWT({ provider: adapter.provider })
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(user.id)
      .setExpirationTime('15m')
      .sign(key())
    return { url: adapter.authUrl(state, redirectUri(slug)) }
  },

  /** Retorno do OAuth (redirect do navegador, sem bearer): o "state" assinado identifica o usuário. */
  async callback(slug: string, query: URLSearchParams) {
    const adapter = adapterBySlug(slug)
    const { payload } = await jwtVerify(query.get('state') ?? '', key()).catch(() => {
      throw BadRequest('State inválido ou expirado')
    })
    if (payload.provider !== adapter.provider) throw BadRequest('State não corresponde ao marketplace')

    const t = await adapter.exchange(query, redirectUri(slug))
    const data = {
      userId: payload.sub!,
      nickname: t.nickname,
      accessToken: encrypt(t.accessToken),
      refreshToken: t.refreshToken ? encrypt(t.refreshToken) : null,
      expiresAt: t.expiresAt,
      active: true,
    }
    await db.marketplaceAccount.upsert({
      where: { provider_externalSellerId: { provider: adapter.provider, externalSellerId: t.externalSellerId } },
      create: { ...data, provider: adapter.provider, externalSellerId: t.externalSellerId },
      update: data,
    })
    return `${env().APP_URL}/marketplaces?conectado=${slug}`
  },

  async disconnect(user: AuthUser, id: string) {
    const { count } = await db.marketplaceAccount.updateMany({ where: { id, userId: user.id }, data: { active: false } })
    if (!count) throw NotFound('Conta')
  },

  /** Publica (ou atualiza) um produto nas contas escolhidas. Falhas não interrompem os demais canais. */
  async publish(
    user: AuthUser,
    productId: string,
    accountIds: string[],
    channelData: Record<string, Record<string, unknown>>,
  ) {
    const product = await productsService.get(user, productId)
    if (product.status !== 'ACTIVE') throw BadRequest('Ative o produto antes de publicar')
    const accounts = await db.marketplaceAccount.findMany({ where: { id: { in: accountIds }, userId: user.id, active: true } })
    if (accounts.length !== accountIds.length) throw NotFound('Conta de marketplace')

    return Promise.all(
      accounts.map(async (account) => {
        const existing = product.listings.find((l) => l.accountId === account.id)
        try {
          const res = await adapterByProvider(account.provider).publish({
            accessToken: await accessTokenFor(account),
            externalSellerId: account.externalSellerId,
            product,
            extra: channelData[account.provider] ?? {},
            externalId: existing?.externalId,
          })
          return this.saveListing(product.id, account.id, { ...res, status: 'PUBLISHED', error: null })
        } catch (e) {
          const error = e instanceof Error ? `${e.message} ${JSON.stringify((e as { details?: unknown }).details ?? '')}` : String(e)
          return this.saveListing(product.id, account.id, { status: 'ERROR', error })
        }
      }),
    )
  },

  saveListing(
    productId: string,
    accountId: string,
    data: { externalId?: string; url?: string; status: 'PUBLISHED' | 'ERROR'; error: string | null },
  ) {
    const d = { ...data, lastSyncAt: new Date() }
    return db.listing.upsert({
      where: { productId_accountId: { productId, accountId } },
      create: { productId, accountId, ...d },
      update: d,
      include: { account: { select: { provider: true, nickname: true } } },
    })
  },

  /** Anúncios do usuário (opcionalmente de um canal). */
  listings(user: AuthUser, provider?: MarketplaceProvider) {
    return db.listing.findMany({
      where: { account: { userId: user.id, ...(provider && { provider }) } },
      include: {
        product: { select: { id: true, title: true, priceCents: true, stock: true } },
        account: { select: { provider: true, nickname: true } },
      },
      orderBy: { updatedAt: 'desc' },
      take: 200,
    })
  },

  /** Reenvia estoque/preço de todos os anúncios publicados de uma conta. */
  async syncAccount(user: AuthUser, accountId: string) {
    const account = await db.marketplaceAccount.findFirst({ where: { id: accountId, userId: user.id, active: true } })
    if (!account) throw NotFound('Conta')
    const listings = await db.listing.findMany({ where: { accountId, externalId: { not: null } }, select: { productId: true } })
    for (const l of listings) await this.syncStock(l.productId)
    return { synced: listings.length }
  },

  /** Sincroniza estoque de um produto em todos os canais publicados. */
  async syncStock(productId: string) {
    const listings = await db.listing.findMany({
      where: { productId, status: 'PUBLISHED', externalId: { not: null } },
      include: { account: true, product: true },
    })
    await Promise.allSettled(
      listings.map(async (l) =>
        adapterByProvider(l.account.provider).updateStock({
          accessToken: await accessTokenFor(l.account),
          externalSellerId: l.account.externalSellerId,
          product: l.product,
          extra: {},
          externalId: l.externalId!,
        }),
      ),
    )
  },

  isProvider: (p: string): p is MarketplaceProvider => adapters.some((a) => a.provider === p),
}
