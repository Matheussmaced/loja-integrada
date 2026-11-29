import { env } from '../../env'
import { expiresIn, http, images, toMoney, type MarketplaceAdapter, type Tokens } from './types'

const API = 'https://api.mercadolibre.com'
type TokenRes = { access_token: string; refresh_token: string; expires_in: number; user_id: number }

async function token(body: Record<string, string>): Promise<Tokens> {
  const t = await http<TokenRes>(`${API}/oauth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: env().ML_CLIENT_ID!, client_secret: env().ML_CLIENT_SECRET!, ...body }),
  })
  const me = await http<{ nickname: string }>(`${API}/users/me`, { headers: { Authorization: `Bearer ${t.access_token}` } })
  return {
    accessToken: t.access_token,
    refreshToken: t.refresh_token,
    expiresAt: expiresIn(t.expires_in),
    externalSellerId: String(t.user_id),
    nickname: me.nickname,
  }
}

/** Docs: https://developers.mercadolivre.com.br/pt_br/publicacao-de-produtos */
export const mercadoLivre: MarketplaceAdapter = {
  provider: 'MERCADO_LIVRE',
  slug: 'mercado-livre',
  label: 'Mercado Livre',
  isConfigured: () => !!(env().ML_CLIENT_ID && env().ML_CLIENT_SECRET),

  authUrl: (state, redirectUri) =>
    `https://auth.mercadolivre.com.br/authorization?${new URLSearchParams({
      response_type: 'code',
      client_id: env().ML_CLIENT_ID!,
      redirect_uri: redirectUri,
      state,
    })}`,

  exchange: (q, redirectUri) => token({ grant_type: 'authorization_code', code: q.get('code')!, redirect_uri: redirectUri }),
  refresh: (refreshToken) => token({ grant_type: 'refresh_token', refresh_token: refreshToken }),

  async publish({ accessToken, product: p, extra, externalId }) {
    const auth = { Authorization: `Bearer ${accessToken}` }
    const common = {
      title: p.title,
      price: toMoney(p.priceCents),
      available_quantity: p.stock,
      pictures: images(p).map((source) => ({ source })),
    }
    if (externalId) {
      await http(`${API}/items/${externalId}`, { method: 'PUT', headers: auth, body: JSON.stringify(common) })
      return { externalId }
    }
    const item = await http<{ id: string; permalink: string }>(`${API}/items`, {
      method: 'POST',
      headers: auth,
      body: JSON.stringify({
        ...common,
        category_id: extra.category_id,
        currency_id: 'BRL',
        buying_mode: 'buy_it_now',
        listing_type_id: extra.listing_type_id ?? 'gold_special',
        condition: extra.condition ?? 'new',
        seller_custom_field: p.sku,
        attributes: [
          ...(p.brand ? [{ id: 'BRAND', value_name: p.brand }] : []),
          ...(p.gtin ? [{ id: 'GTIN', value_name: p.gtin }] : []),
          ...((extra.attributes as unknown[]) ?? []),
        ],
      }),
    })
    if (p.description)
      await http(`${API}/items/${item.id}/description`, {
        method: 'POST',
        headers: auth,
        body: JSON.stringify({ plain_text: p.description }),
      })
    return { externalId: item.id, url: item.permalink }
  },

  async updateStock({ accessToken, externalId, product }) {
    await http(`${API}/items/${externalId}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({ available_quantity: product.stock }),
    })
  },
}
