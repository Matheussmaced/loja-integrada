import { createHmac } from 'node:crypto'
import { env } from '../../env'
import { BadRequest } from '../../http/errors'
import { expiresIn, http, toMoney, type MarketplaceAdapter } from './types'

/** Shopee Open Platform v2: toda chamada é assinada com HMAC-SHA256. */
function signed(path: string, extra: { access_token?: string; shop_id?: string } = {}) {
  const partner_id = env().SHOPEE_PARTNER_ID!
  const timestamp = Math.floor(Date.now() / 1000).toString()
  const base = `${partner_id}${path}${timestamp}${extra.access_token ?? ''}${extra.shop_id ?? ''}`
  const sign = createHmac('sha256', env().SHOPEE_PARTNER_KEY!).update(base).digest('hex')
  return `${env().SHOPEE_HOST}${path}?${new URLSearchParams({ partner_id, timestamp, sign, ...extra })}`
}

type TokenRes = { access_token: string; refresh_token: string; expire_in: number; error?: string; message?: string }

function check<T extends { error?: string; message?: string }>(r: T) {
  if (r.error) throw BadRequest(`Shopee: ${r.message ?? r.error}`)
  return r
}

export const shopee: MarketplaceAdapter = {
  provider: 'SHOPEE',
  slug: 'shopee',
  label: 'Shopee',
  isConfigured: () => !!(env().SHOPEE_PARTNER_ID && env().SHOPEE_PARTNER_KEY),

  // Shopee não devolve "state": embutimos no redirect
  authUrl: (state, redirectUri) =>
    `${signed('/api/v2/shop/auth_partner')}&redirect=${encodeURIComponent(`${redirectUri}?state=${state}`)}`,

  async exchange(q) {
    const shop_id = q.get('shop_id')!
    const t = check(
      await http<TokenRes>(signed('/api/v2/auth/token/get'), {
        method: 'POST',
        body: JSON.stringify({ code: q.get('code'), shop_id: Number(shop_id), partner_id: Number(env().SHOPEE_PARTNER_ID) }),
      }),
    )
    return { accessToken: t.access_token, refreshToken: t.refresh_token, expiresAt: expiresIn(t.expire_in), externalSellerId: shop_id }
  },

  async refresh(refreshToken, shopId) {
    const t = check(
      await http<TokenRes>(signed('/api/v2/auth/access_token/get'), {
        method: 'POST',
        body: JSON.stringify({ refresh_token: refreshToken, shop_id: Number(shopId), partner_id: Number(env().SHOPEE_PARTNER_ID) }),
      }),
    )
    return { accessToken: t.access_token, refreshToken: t.refresh_token, expiresAt: expiresIn(t.expire_in), externalSellerId: shopId }
  },

  async publish({ accessToken, externalSellerId, product: p, extra, externalId }) {
    const auth = { access_token: accessToken, shop_id: externalSellerId }
    const body = {
      item_name: p.title,
      description: p.description ?? p.title,
      original_price: toMoney(p.priceCents),
      item_sku: p.sku,
      weight: (p.weightGrams ?? 0) / 1000,
      dimension: { package_length: p.lengthCm, package_width: p.widthCm, package_height: p.heightCm },
      // Shopee exige upload prévio: extra.image_id_list (via /media_space/upload_image)
      image: { image_id_list: (extra.image_id_list as string[]) ?? [] },
      category_id: extra.category_id,
      logistic_info: extra.logistic_info,
      brand: { brand_id: 0, original_brand_name: p.brand ?? 'No brand' },
      seller_stock: [{ stock: p.stock }],
    }
    if (externalId) {
      check(
        await http(signed('/api/v2/product/update_item', auth), {
          method: 'POST',
          body: JSON.stringify({ ...body, item_id: Number(externalId) }),
        }),
      )
      return { externalId }
    }
    const r = check(
      await http<{ response: { item_id: number }; error?: string }>(signed('/api/v2/product/add_item', auth), {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    )
    return { externalId: String(r.response.item_id), url: `https://shopee.com.br/product/${externalSellerId}/${r.response.item_id}` }
  },

  async updateStock({ accessToken, externalSellerId, externalId, product }) {
    check(
      await http(signed('/api/v2/product/update_stock', { access_token: accessToken, shop_id: externalSellerId }), {
        method: 'POST',
        body: JSON.stringify({ item_id: Number(externalId), stock_list: [{ seller_stock: [{ stock: product.stock }] }] }),
      }),
    )
  },
}
