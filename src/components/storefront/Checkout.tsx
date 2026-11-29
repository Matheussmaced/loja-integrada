'use client'

import { useState } from 'react'
import Link from 'next/link'
import { StorePage, type PublicStore } from './Storefront'
import type { PublicProduct } from './StoreRenderer'
import { useCart } from './cart'
import { UFS, isCep, isEmail, mask } from '@/lib/masks'

const brl = (c: number) => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const field: React.CSSProperties = { width: '100%', padding: '11px 12px', borderRadius: 8, border: '1px solid #ccc', fontSize: 15, background: '#fff', color: '#111' }
const methodLabel = { pix: 'Pix', card: 'Cartão de crédito', boleto: 'Boleto bancário' } as const
type Method = keyof typeof methodLabel

export function CartView({ host, base, store, products }: { host: string; base: string; store: PublicStore; products: PublicProduct[] }) {
  const cart = useCart(host)
  const g = store.theme.global
  const pay = store.theme.payments
  const methods = (['pix', 'card', 'boleto'] as const).filter((m) => pay[m])
  const [method, setMethod] = useState<Method | undefined>(methods[0])
  const [f, setF] = useState({ customerName: '', customerEmail: '', zip: '', street: '', number: '', complement: '', district: '', city: '', state: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const lines = cart.items
    .map((i) => ({ ...i, p: products.find((p) => p.id === i.productId) }))
    .filter((l): l is typeof l & { p: PublicProduct } => !!l.p)
  const total = lines.reduce((s, l) => s + (l.p.promoPriceCents ?? l.p.priceCents) * l.quantity, 0)
  const [cepInfo, setCepInfo] = useState<{ cep: string; status: 'loading' | 'ok' | 'general' | 'notfound' } | null>(null)
  const set = (k: keyof typeof f, fmt: (v: string) => string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF({ ...f, [k]: fmt(e.target.value) })

  /** Autocompleta pelo CEP: ViaCEP e, se falhar, BrasilAPI (ambas gratuitas e sem chave). */
  async function lookupCep(masked: string) {
    const cep = masked.replace(/\D/g, '')
    if (cep.length !== 8 || cepInfo?.cep === cep) return
    setCepInfo({ cep, status: 'loading' })
    type Addr = { street?: string; district?: string; city?: string; state?: string }
    const viaCep = () =>
      fetch(`https://viacep.com.br/ws/${cep}/json/`).then((r) => r.json()).then((d): Addr | null => (d.erro ? null : { street: d.logradouro, district: d.bairro, city: d.localidade, state: d.uf }))
    const brasilApi = () =>
      fetch(`https://brasilapi.com.br/api/cep/v1/${cep}`).then((r) => (r.ok ? r.json() : null)).then((d): Addr | null => (d ? { street: d.street, district: d.neighborhood, city: d.city, state: d.state } : null))
    const a = await viaCep().catch(() => null) ?? (await brasilApi().catch(() => null))
    if (!a?.city) return setCepInfo({ cep, status: 'notfound' })
    setF((cur) => ({
      ...cur,
      street: mask.text(a.street || cur.street, 120),
      district: mask.text(a.district || cur.district, 60),
      city: mask.name(a.city!, 60),
      state: a.state || cur.state,
    }))
    setCepInfo({ cep, status: a.street ? 'ok' : 'general' })
  }

  const emailInvalid = f.customerEmail.length > 0 && !isEmail(f.customerEmail)
  /** O que falta preencher (mostrado ao clicar em Pagar, em vez de desativar o botão em silêncio). */
  function problems() {
    const p: [string, string][] = []
    if (f.customerName.trim().split(/\s+/).length < 2) p.push(['customerName', 'Informe nome e sobrenome'])
    if (!isEmail(f.customerEmail)) p.push(['customerEmail', 'Informe um e-mail válido'])
    if (!isCep(f.zip)) p.push(['zip', 'Informe o CEP com 8 dígitos'])
    if (f.street.trim().length < 2) p.push(['street', 'Informe a rua'])
    if (!f.number) p.push(['number', 'Informe o número (ou S/N)'])
    if (f.district.trim().length < 2) p.push(['district', 'Informe o bairro'])
    if (f.city.trim().length < 2) p.push(['city', 'Informe a cidade'])
    if (!f.state) p.push(['state', 'Selecione a UF'])
    if (!method) p.push(['pay', 'Escolha a forma de pagamento'])
    return p
  }
  const [touched, setTouched] = useState(false)
  const invalid = touched ? Object.fromEntries(problems()) : {}
  const errBorder = (k: string): React.CSSProperties => (invalid[k] ? { ...field, borderColor: '#c00' } : field)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const p = problems()
    if (p.length) {
      setTouched(true)
      setError(p.map(([, m]) => m).join(' · '))
      document.querySelector<HTMLElement>(`[data-field="${p[0][0]}"]`)?.focus()
      return
    }
    setBusy(true)
    setError(null)
    const { customerName, customerEmail, ...addr } = f
    const res = await fetch(`/api/v1/storefront/checkout?host=${encodeURIComponent(host)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: customerName.trim(),
        customerEmail,
        shippingAddress: {
          ...addr,
          zip: addr.zip.replace(/\D/g, ''),
          street: addr.street.trim(),
          district: addr.district.trim(),
          city: addr.city.trim(),
          complement: addr.complement.trim() || undefined,
        },
        items: lines.map((l) => ({ productId: l.productId, quantity: l.quantity })),
        paymentMethod: method,
      }),
    })
    const data = await res.json().catch(() => ({}))
    setBusy(false)
    if (!res.ok) return setError(data?.error?.message ?? 'Não foi possível finalizar o pedido')
    cart.clear()
    window.location.assign(data.checkoutUrl) // checkout externo do Stripe
  }

  return (
    <StorePage host={host} base={base} store={store}>
      <title>{`Carrinho · ${store.name}`}</title>
      <h1 style={{ fontFamily: `'${g.fontHeading}', sans-serif`, fontSize: 32, marginTop: 0 }}>Seu carrinho</h1>
      {!cart.ready ? (
        <p style={{ opacity: 0.7 }}>Carregando carrinho…</p>
      ) : lines.length === 0 ? (
        <p>
          Seu carrinho está vazio. <Link href={base || '/'} style={{ color: g.primary }}>Continuar comprando</Link>
        </p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 40, alignItems: 'start' }}>
          <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {lines.map((l) => {
              const img = Array.isArray(l.p.images) ? (l.p.images[0] as string) : null
              return (
                <div key={l.productId} style={{ display: 'flex', gap: 14, alignItems: 'center', paddingBottom: 14, borderBottom: '1px solid rgba(127,127,127,.25)' }}>
                  <div style={{ width: 72, height: 72, borderRadius: 8, overflow: 'hidden', background: 'rgba(127,127,127,.12)', flexShrink: 0 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {img && <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500 }}>{l.p.title}</div>
                    <div style={{ opacity: 0.7, fontSize: 14 }}>{brl(l.p.promoPriceCents ?? l.p.priceCents)}</div>
                  </div>
                  <input type="number" min={0} max={l.p.stock} value={l.quantity} aria-label={`Quantidade de ${l.p.title}`} onChange={(e) => cart.set(l.productId, Math.min(l.p.stock, Number(e.target.value) || 0))} style={{ ...field, width: 70 }} />
                  <button type="button" aria-label="Remover" onClick={() => cart.set(l.productId, 0)} style={{ background: 'none', border: 0, cursor: 'pointer', color: 'inherit', opacity: 0.6 }}>✕</button>
                </div>
              )
            })}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20, fontWeight: 700 }}>
              <span>Total</span>
              <span>{brl(total)}</span>
            </div>
          </section>

          <form onSubmit={submit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 20 }}>Seus dados</h2>
            <input data-field="customerName" placeholder="Nome completo" title="Informe nome e sobrenome" value={f.customerName} onChange={set('customerName', (v) => mask.name(v))} style={errBorder('customerName')} autoComplete="name" maxLength={80} />
            <input
              data-field="customerEmail"
              type="email"
              placeholder="E-mail"
              value={f.customerEmail}
              onChange={set('customerEmail', mask.email)}
              style={{ ...field, borderColor: emailInvalid || invalid.customerEmail ? '#c00' : '#ccc' }}
              autoComplete="email"
              maxLength={120}
            />
            {emailInvalid && <small style={{ color: '#c00', marginTop: -6 }}>E-mail inválido</small>}
            <h2 style={{ margin: '8px 0 0', fontSize: 20 }}>Entrega</h2>
            <input
              data-field="zip"
              placeholder="CEP (00000-000)"
              value={f.zip}
              onChange={(e) => {
                const zip = mask.cep(e.target.value)
                setF({ ...f, zip })
                void lookupCep(zip)
              }}
              style={errBorder('zip')}
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={9}
            />
            {cepInfo?.status === 'loading' && <small style={{ opacity: 0.7, marginTop: -6 }}>Buscando endereço…</small>}
            {cepInfo?.status === 'general' && <small style={{ opacity: 0.8, marginTop: -6 }}>CEP geral da cidade: informe rua e bairro.</small>}
            {cepInfo?.status === 'notfound' && <small style={{ color: '#c00', marginTop: -6 }}>CEP não encontrado. Confira o número ou preencha o endereço manualmente.</small>}
            <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: 10 }}>
              <input data-field="street" placeholder="Rua" value={f.street} onChange={set('street', (v) => mask.text(v, 120))} style={errBorder('street')} autoComplete="address-line1" maxLength={120} />
              <input data-field="number" placeholder="Nº" title="Número ou S/N" value={f.number} onChange={set('number', mask.houseNumber)} style={errBorder('number')} inputMode="text" maxLength={7} />
            </div>
            <input placeholder="Complemento (opcional)" value={f.complement} onChange={set('complement', (v) => mask.text(v, 60))} style={field} autoComplete="address-line2" maxLength={60} />
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr', gap: 10 }}>
              <input data-field="district" placeholder="Bairro" value={f.district} onChange={set('district', (v) => mask.text(v, 60))} style={errBorder('district')} maxLength={60} />
              <input data-field="city" placeholder="Cidade" value={f.city} onChange={set('city', (v) => mask.name(v, 60))} style={errBorder('city')} autoComplete="address-level2" maxLength={60} />
              <select data-field="state" aria-label="UF" value={f.state} onChange={set('state', (v) => v)} style={errBorder('state')} autoComplete="address-level1">
                <option value="">UF</option>
                {UFS.map((uf) => <option key={uf}>{uf}</option>)}
              </select>
            </div>

            <h2 style={{ margin: '8px 0 0', fontSize: 20 }}>Pagamento</h2>
            {methods.length === 0 && <p style={{ color: '#c00' }}>Esta loja ainda não configurou formas de pagamento.</p>}
            {methods.map((m) => (
              <label key={m} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: 12, borderRadius: 8, border: `1px solid ${method === m ? g.primary : '#ccc'}`, cursor: 'pointer' }}>
                <input type="radio" name="pay" checked={method === m} onChange={() => setMethod(m)} />
                <span style={{ fontWeight: 500 }}>{methodLabel[m]}</span>
                <span style={{ marginLeft: 'auto', fontSize: 13, opacity: 0.7 }}>
                  {m === 'card' && pay.maxInstallments > 1 ? `até ${pay.maxInstallments}x` : m === 'pix' ? 'aprovação imediata' : m === 'boleto' ? 'vence em 3 dias' : ''}
                </span>
              </label>
            ))}
            {(touched && problems().length > 0) || error ? (
              <p role="alert" style={{ color: '#c00', margin: 0 }}>{touched && problems().length ? problems().map(([, m]) => m).join(' · ') : error}</p>
            ) : null}
            <button type="submit" disabled={busy} style={{ padding: '15px 18px', borderRadius: g.radius, border: 0, background: g.primary, color: '#fff', fontWeight: 700, fontSize: 16, cursor: 'pointer', opacity: busy ? 0.6 : 1 }}>
              {busy ? 'Redirecionando para o pagamento…' : `Pagar ${brl(total)}`}
            </button>
            <p style={{ fontSize: 12, opacity: 0.6, margin: 0 }}>Pagamento processado com segurança pelo Stripe.</p>
          </form>
        </div>
      )}
    </StorePage>
  )
}

export function OrderDone({ host, base, store, order }: { host: string; base: string; store: PublicStore; order: { id: string; status: string; totalCents: number } | null }) {
  const g = store.theme.global
  const paid = order && order.status !== 'PENDING' && order.status !== 'CANCELED'
  return (
    <StorePage host={host} base={base} store={store}>
      <title>{`Pedido · ${store.name}`}</title>
      <div style={{ maxWidth: 520, margin: '40px auto', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontSize: 48 }}>{paid ? '✓' : '⏳'}</div>
        <h1 style={{ fontFamily: `'${g.fontHeading}', sans-serif`, margin: 0 }}>{!order ? 'Pedido não encontrado' : paid ? 'Pagamento confirmado!' : 'Pedido recebido'}</h1>
        {order && (
          <p style={{ opacity: 0.8 }}>
            Pedido #{order.id.slice(-6).toUpperCase()} · {brl(order.totalCents)}
            <br />
            {paid ? 'Você receberá a confirmação e o rastreio por e-mail.' : 'Assim que o pagamento for confirmado (Pix e boleto podem levar alguns minutos), você receberá um e-mail.'}
          </p>
        )}
        <Link href={base || '/'} style={{ color: g.primary }}>Voltar à loja</Link>
      </div>
    </StorePage>
  )
}
