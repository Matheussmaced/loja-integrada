import { env } from '../../env'
import { expiresIn, http, images, toMoney, type MarketplaceAdapter, type Tokens } from './types'

const API = 'https://api.magalu.com'
type TokenRes = { access_token: string; refresh_token: string; expires_in: number }

async function token(body: Record<string, string>): Promise<Tokens> {
  const t = await http<TokenRes>('https://id.magalu.com/oauth/token', {
    method: 'POST',
    body: JSON.stringify({ client_id: env().MAGALU_CLIENT_ID, client_secret: env().MAGALU_CLIENT_SECRET, ...body }),
  })
  // o tenant (seller) vem no JWT do access_token
  const claims = JSON.parse(Buffer.from(t.access_token.split('.')[1] ?? '', 'base64url').toString() || '{}')
  return {
    accessToken: t.access_token,
    refreshToken: t.refresh_token,
    expiresAt: expiresIn(t.expires_in),
    externalSellerId: String(claims.tenant ?? claims.sub ?? 'magalu'),
  }
}

/**
 * Magalu Open API (portfolios/skus). Os endpoints de catálogo variam por
 * escopo contratado — confira em https://developers.magalu.com antes de produção.
 */
export const magalu: MarketplaceAdapter = {
  provider: 'MAGALU',
  slug: 'magalu',
  label: 'Magalu',
  isConfigured: () => !!(env().MAGALU_CLIENT_ID && env().MAGALU_CLIENT_SECRET),

  authUrl: (state, redirectUri) =>
    `https://id.magalu.com/login?${new URLSearchParams({
      client_id: env().MAGALU_CLIENT_ID!,
      redirect_uri: redirectUri,
      response_type: 'code',
      choose_tenants: 'true',
      scope: 'open:portfolio:read open:portfolio-skus-seller:write open:portfolio-stocks-seller:write open:order-order:read',
      state,
    })}`,

  exchange: (q, redirectUri) => token({ grant_type: 'authorization_code', code: q.get('code')!, redirect_uri: redirectUri }),
  refresh: (refreshToken) => token({ grant_type: 'refresh_token', refresh_token: refreshToken }),

  async publish({ accessToken, product: p, extra }) {
    await http(`${API}/seller/v1/portfolios/skus`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({
        sku: p.sku,
        title: p.title,
        description: p.description,
        brand: p.brand,
        gtin: p.gtin,
        price: { list_price: toMoney(p.priceCents), currency: 'BRL' },
        images: images(p),
        dimensions: { weight: p.weightGrams, width: p.widthCm, height: p.heightCm, length: p.lengthCm },
        ...extra,
      }),
    })
    await this.updateStock({ accessToken, product: p, extra, externalId: p.sku, externalSellerId: '' })
    return { externalId: p.sku }
  },

  async updateStock({ accessToken, product }) {
    await http(`${API}/seller/v1/portfolios/stocks`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify([{ sku: product.sku, quantity: product.stock }]),
    })
  },
}
