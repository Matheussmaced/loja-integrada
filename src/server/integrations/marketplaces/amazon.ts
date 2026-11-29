import { env } from '../../env'
import { expiresIn, http, images, toMoney, type MarketplaceAdapter, type Tokens } from './types'

type TokenRes = { access_token: string; refresh_token: string; expires_in: number }

async function lwa(body: Record<string, string>, sellerId: string): Promise<Tokens> {
  const t = await http<TokenRes>('https://api.amazon.com/auth/o2/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: env().AMAZON_LWA_CLIENT_ID!,
      client_secret: env().AMAZON_LWA_CLIENT_SECRET!,
      ...body,
    }),
  })
  return {
    accessToken: t.access_token,
    refreshToken: t.refresh_token ?? body.refresh_token,
    expiresAt: expiresIn(t.expires_in),
    externalSellerId: sellerId,
  }
}

const listingUrl = (sellerId: string, sku: string) =>
  `${env().AMAZON_SPAPI_HOST}/listings/2021-08-01/items/${sellerId}/${encodeURIComponent(sku)}?marketplaceIds=${env().AMAZON_MARKETPLACE_ID}`

/** Amazon SP-API (Listings Items API 2021-08-01) com Login with Amazon. */
export const amazon: MarketplaceAdapter = {
  provider: 'AMAZON',
  slug: 'amazon',
  label: 'Amazon',
  isConfigured: () => !!(env().AMAZON_LWA_CLIENT_ID && env().AMAZON_LWA_CLIENT_SECRET && env().AMAZON_APP_ID),

  authUrl: (state, redirectUri) =>
    `https://sellercentral.amazon.com.br/apps/authorize/consent?${new URLSearchParams({
      application_id: env().AMAZON_APP_ID!,
      redirect_uri: redirectUri,
      state,
      version: 'beta',
    })}`,

  exchange: (q, redirectUri) =>
    lwa(
      { grant_type: 'authorization_code', code: q.get('spapi_oauth_code')!, redirect_uri: redirectUri },
      q.get('selling_partner_id')!,
    ),
  refresh: (refreshToken, sellerId) => lwa({ grant_type: 'refresh_token', refresh_token: refreshToken }, sellerId),

  async publish({ accessToken, externalSellerId, product: p, extra }) {
    const mp = env().AMAZON_MARKETPLACE_ID
    const v = (value: unknown) => [{ value, marketplace_id: mp }]
    await http(listingUrl(externalSellerId, p.sku), {
      method: 'PUT',
      headers: { 'x-amz-access-token': accessToken },
      body: JSON.stringify({
        productType: extra.productType ?? 'PRODUCT',
        requirements: 'LISTING',
        attributes: {
          item_name: v(p.title),
          brand: v(p.brand ?? 'Genérico'),
          product_description: v(p.description ?? p.title),
          condition_type: v('new_new'),
          ...(p.gtin && { externally_assigned_product_identifier: [{ type: 'ean', value: p.gtin, marketplace_id: mp }] }),
          purchasable_offer: [
            { marketplace_id: mp, currency: 'BRL', our_price: [{ schedule: [{ value_with_tax: toMoney(p.priceCents) }] }] },
          ],
          fulfillment_availability: [{ fulfillment_channel_code: 'DEFAULT', quantity: p.stock }],
          main_product_image_locator: images(p)[0] ? v(images(p)[0]).map((x) => ({ ...x, media_location: x.value })) : undefined,
          ...((extra.attributes as object) ?? {}),
        },
      }),
    })
    return { externalId: p.sku }
  },

  async updateStock({ accessToken, externalSellerId, product }) {
    await http(listingUrl(externalSellerId, product.sku), {
      method: 'PATCH',
      headers: { 'x-amz-access-token': accessToken },
      body: JSON.stringify({
        productType: 'PRODUCT',
        patches: [
          {
            op: 'replace',
            path: '/attributes/fulfillment_availability',
            value: [{ fulfillment_channel_code: 'DEFAULT', quantity: product.stock }],
          },
        ],
      }),
    })
  },
}
