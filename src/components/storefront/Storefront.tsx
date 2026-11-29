'use client'

import { useState } from 'react'
import Link from 'next/link'
import { StoreRenderer, type PublicProduct } from './StoreRenderer'
import { useCart } from './cart'
import { fontsHref, type StoreTheme } from '@/lib/store-theme'

export type PublicStore = { name: string; status: string; theme: StoreTheme; url: string }

const brl = (c: number) => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

function Toast({ text }: { text: string | null }) {
  if (!text) return null
  return <div style={{ position: 'fixed', bottom: 20, left: '50%', transform: 'translateX(-50%)', background: '#111', color: '#fff', padding: '12px 18px', borderRadius: 10, zIndex: 50, fontSize: 14 }}>{text}</div>
}

function useFlash() {
  const [text, setText] = useState<string | null>(null)
  return { text, show: (t: string) => { setText(t); setTimeout(() => setText(null), 2200) } }
}

/** Mantém só cabeçalho e rodapé do tema (páginas internas: produto, carrinho, pedido). */
export const chrome = (t: StoreTheme): StoreTheme => ({ ...t, sections: t.sections.filter((s) => s.kind === 'header') })
export const footerOnly = (t: StoreTheme): StoreTheme => ({ ...t, css: '', sections: t.sections.filter((s) => s.kind === 'footer') })

export function Maintenance({ store }: { store: PublicStore }) {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', fontFamily: 'sans-serif', textAlign: 'center', padding: 24 }}>
      <title>{store.name}</title>
      <div>
        <h1 style={{ fontSize: 28 }}>{store.name}</h1>
        <p style={{ color: '#666' }}>Estamos em manutenção. Voltamos em breve!</p>
      </div>
    </main>
  )
}

export function StoreHome({ host, base, store, products }: { host: string; base: string; store: PublicStore; products: PublicProduct[] }) {
  const cart = useCart(host)
  const flash = useFlash()
  return (
    <>
      <title>{store.name}</title>
      <link rel="stylesheet" href={fontsHref(store.theme)} />
      <StoreRenderer
        theme={store.theme}
        storeName={store.name}
        products={products}
        basePath={base}
        cartCount={cart.count}
        onAddToCart={(p) => { cart.add(p.id); flash.show(`${p.title} adicionado ao carrinho`) }}
      />
      <Toast text={flash.text} />
    </>
  )
}

export function StorePage({ host, base, store, children }: { host: string; base: string; store: PublicStore; children: React.ReactNode }) {
  const cart = useCart(host)
  const t = store.theme
  return (
    <div style={{ background: t.global.background, color: t.global.text, minHeight: '100vh', display: 'flex', flexDirection: 'column', fontFamily: `'${t.global.fontBody}', sans-serif` }}>
      <link rel="stylesheet" href={fontsHref(t)} />
      <StoreRenderer theme={chrome(t)} storeName={store.name} products={[]} basePath={base} cartCount={cart.count} />
      <main style={{ flex: 1, maxWidth: 1200, width: '100%', margin: '0 auto', padding: '40px 24px' }}>{children}</main>
      <StoreRenderer theme={footerOnly(t)} storeName={store.name} products={[]} basePath={base} />
    </div>
  )
}

type Detail = PublicProduct & { description: string | null; brand: string | null }

export function ProductView({ host, base, store, product }: { host: string; base: string; store: PublicStore; product: Detail }) {
  const cart = useCart(host)
  const flash = useFlash()
  const [qty, setQty] = useState(1)
  const [img, setImg] = useState(0)
  const g = store.theme.global
  const images = (Array.isArray(product.images) ? product.images : []) as string[]
  const price = product.promoPriceCents ?? product.priceCents
  const p = store.theme.payments

  return (
    <StorePage host={host} base={base} store={store}>
      <title>{`${product.title} · ${store.name}`}</title>
      <Link href={base || '/'} style={{ color: 'inherit', opacity: 0.7, fontSize: 14 }}>← Voltar à loja</Link>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 40, marginTop: 20 }}>
        <div>
          <div style={{ aspectRatio: '1', borderRadius: g.radius, overflow: 'hidden', background: 'rgba(127,127,127,.12)' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {images[img] && <img src={images[img]} alt={product.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
          </div>
          {images.length > 1 && (
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              {images.map((src, i) => (
                <button key={src} type="button" onClick={() => setImg(i)} style={{ width: 64, height: 64, padding: 0, border: i === img ? `2px solid ${g.primary}` : '1px solid #ddd', borderRadius: 8, overflow: 'hidden', cursor: 'pointer' }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {product.brand && <span style={{ fontSize: 13, opacity: 0.6, textTransform: 'uppercase', letterSpacing: 1 }}>{product.brand}</span>}
          <h1 style={{ fontFamily: `'${g.fontHeading}', sans-serif`, fontSize: 34, margin: 0 }}>{product.title}</h1>
          <div style={{ display: 'flex', gap: 10, alignItems: 'baseline' }}>
            <strong style={{ fontSize: 28 }}>{brl(price)}</strong>
            {product.promoPriceCents && <s style={{ opacity: 0.55 }}>{brl(product.priceCents)}</s>}
          </div>
          {p.card && p.maxInstallments > 1 && <span style={{ fontSize: 14, opacity: 0.75 }}>ou até {p.maxInstallments}x de {brl(Math.ceil(price / p.maxInstallments))} no cartão</span>}
          {p.pix && <span style={{ fontSize: 14, opacity: 0.75 }}>Pix com aprovação imediata</span>}
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <input type="number" min={1} max={Math.max(1, product.stock)} value={qty} onChange={(e) => setQty(Math.max(1, Math.min(product.stock, Number(e.target.value) || 1)))} aria-label="Quantidade" style={{ width: 72, padding: 10, borderRadius: g.radius, border: '1px solid #ccc' }} />
            <button
              type="button"
              disabled={product.stock === 0}
              onClick={() => { cart.add(product.id, qty); flash.show('Adicionado ao carrinho') }}
              style={{ flex: 1, padding: '14px 18px', borderRadius: g.radius, border: 0, background: g.primary, color: '#fff', fontWeight: 600, fontSize: 16, cursor: 'pointer', opacity: product.stock === 0 ? 0.5 : 1 }}
            >
              {product.stock === 0 ? 'Esgotado' : 'Adicionar ao carrinho'}
            </button>
          </div>
          <Link href={`${base}/carrinho`} style={{ color: g.primary, fontSize: 14 }}>Ir para o carrinho ({cart.count})</Link>
          {product.description && <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6, opacity: 0.85 }}>{product.description}</p>}
        </div>
      </div>
      <Toast text={flash.text} />
    </StorePage>
  )
}
