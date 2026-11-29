import type { StatusVariant } from '@/types'

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const num = new Intl.NumberFormat('pt-BR')

export const money = (cents?: number | null) => (cents == null ? '—' : brl.format(cents / 100))
export const int = (n?: number | null) => (n == null ? '—' : num.format(n))
export const date = (d?: string | null) => (d ? new Date(d).toLocaleDateString('pt-BR') : '—')
export const dateTime = (d?: string | null) =>
  d ? new Date(d).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—'
/** 0.583 → "58,3%" */
export const pct = (ratio: number) => `${(Number.isFinite(ratio) ? Math.round(ratio * 1000) / 10 : 0).toLocaleString('pt-BR')}%`
export const shortId =(id: string) => `#${id.slice(-6).toUpperCase()}`
export const trend = (v?: number | null) => (v == null ? undefined : `${v >= 0 ? '↑' : '↓'} ${Math.abs(v).toLocaleString('pt-BR')}%`)

/** "289,90" → 28990 */
export const toCents = (s: string) => {
  const n = Number(s.replace(/\./g, '').replace(',', '.'))
  return Number.isFinite(n) && s.trim() ? Math.round(n * 100) : undefined
}
export const fromCents = (c?: number | null) => (c == null ? '' : (c / 100).toFixed(2).replace('.', ','))

export function ago(d?: string | null) {
  if (!d) return '—'
  const m = Math.round((Date.now() - new Date(d).getTime()) / 60000)
  if (m < 1) return 'Agora'
  if (m < 60) return `Há ${m} min`
  if (m < 1440) return `Há ${Math.round(m / 60)} h`
  return date(d)
}

type Label = [string, StatusVariant]

export const orderStatus: Record<string, Label> = {
  PENDING: ['Aguardando pagamento', 'warning'],
  PAID: ['Pago', 'success'],
  SHIPPED: ['Enviado', 'info'],
  DELIVERED: ['Entregue', 'success'],
  CANCELED: ['Cancelado', 'error'],
  REFUNDED: ['Reembolsado', 'neutral'],
}

export const paymentStatus: Record<string, Label> = {
  PENDING: ['Aguardando', 'warning'],
  PAID: ['Pago', 'success'],
  SHIPPED: ['Pago', 'success'],
  DELIVERED: ['Pago', 'success'],
  CANCELED: ['Cancelado', 'error'],
  REFUNDED: ['Reembolsado', 'neutral'],
}

export const shippingStatus: Record<string, Label> = {
  PENDING: ['Aguardando pagamento', 'neutral'],
  PAID: ['Aguardando envio', 'warning'],
  SHIPPED: ['Em trânsito', 'info'],
  DELIVERED: ['Entregue', 'success'],
  CANCELED: ['Cancelado', 'error'],
  REFUNDED: ['Devolvido', 'neutral'],
}

export const productStatus: Record<string, Label> = {
  ACTIVE: ['Ativo', 'success'],
  DRAFT: ['Rascunho', 'neutral'],
  ARCHIVED: ['Arquivado', 'warning'],
}

export const listingStatus: Record<string, Label> = {
  PUBLISHED: ['Sincronizado', 'success'],
  PENDING: ['Pendente', 'warning'],
  PAUSED: ['Pausado', 'neutral'],
  ERROR: ['Erro de sincronização', 'error'],
}

export const storeStatus: Record<string, Label> = {
  ACTIVE: ['Publicada', 'success'],
  MAINTENANCE: ['Em manutenção', 'warning'],
  DISABLED: ['Desativada', 'error'],
}

export const channel: Record<string, { label: string; code: string; color: string; bar: string }> = {
  STORE: { label: 'Loja virtual', code: 'LV', color: 'bg-mint-tint text-on-mint-tint', bar: 'bg-light-primary' },
  MERCADO_LIVRE: { label: 'Mercado Livre', code: 'ML', color: 'bg-warning-container text-on-warning-container', bar: 'bg-warning' },
  SHOPEE: { label: 'Shopee', code: 'SH', color: 'bg-light-error-container text-light-on-error-container', bar: 'bg-light-error' },
  AMAZON: { label: 'Amazon', code: 'AZ', color: 'bg-info-container text-on-info-container', bar: 'bg-info' },
  MAGALU: { label: 'Magalu', code: 'MG', color: 'bg-light-surface-container text-light-on-surface', bar: 'bg-light-on-surface-variant' },
}

export const movementType: Record<string, string> = { IN: 'Entrada', OUT: 'Saída', ADJUST: 'Ajuste manual', SALE: 'Venda' }

export const firstImage = (images: unknown) => (Array.isArray(images) && typeof images[0] === 'string' ? (images[0] as string) : null)
