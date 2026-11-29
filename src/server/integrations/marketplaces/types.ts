import type { MarketplaceProvider, Product } from '@prisma/client'
import { AppError } from '../../http/errors'

export type Tokens = {
  accessToken: string
  refreshToken?: string
  expiresAt?: Date
  externalSellerId: string
  nickname?: string
}

export type ChannelCtx = {
  accessToken: string
  externalSellerId: string
  product: Product
  /** campos específicos do canal enviados no publish (categoria, frete, etc.) */
  extra: Record<string, unknown>
  externalId?: string | null
}

/** Contrato que toda integração de marketplace implementa (Strategy/Adapter). */
export interface MarketplaceAdapter {
  provider: MarketplaceProvider
  slug: string
  label: string
  isConfigured(): boolean
  authUrl(state: string, redirectUri: string): string
  exchange(query: URLSearchParams, redirectUri: string): Promise<Tokens>
  refresh(refreshToken: string, externalSellerId: string): Promise<Tokens>
  /** cria ou atualiza o anúncio (externalId presente = atualização) */
  publish(ctx: ChannelCtx): Promise<{ externalId: string; url?: string }>
  updateStock(ctx: ChannelCtx & { externalId: string }): Promise<void>
}

export async function http<T = Record<string, unknown>>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...init.headers },
  })
  const text = await res.text()
  const data = text ? JSON.parse(text) : {}
  if (!res.ok) throw new AppError(502, `Marketplace respondeu ${res.status}`, 'MARKETPLACE_ERROR', data)
  return data as T
}

export const toMoney = (cents: number) => Math.round(cents) / 100
export const images = (p: Product) => (Array.isArray(p.images) ? (p.images as string[]) : [])
export const expiresIn = (seconds?: number) => (seconds ? new Date(Date.now() + seconds * 1000) : undefined)
