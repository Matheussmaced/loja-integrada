'use client'

import { useRef } from 'react'
import Link from 'next/link'
import type { ElementStyle, StoreElement, StoreSection, StoreTheme } from '@/lib/store-theme'

export type PublicProduct = {
  id: string
  title: string
  priceCents: number
  promoPriceCents: number | null
  images: unknown
  stock: number
}

export type Selection = { sectionId: string; elementId?: string } | null

type EditApi = {
  selected: Selection
  onSelect: (s: Selection) => void
  onElementChange: (sectionId: string, elementId: string, patch: Partial<StoreElement>) => void
  onDragEnd: () => void
  /** zoom aplicado ao canvas do editor (converte pixels de tela em pixels da página) */
  scale?: number
}

type Props = {
  theme: StoreTheme
  storeName: string
  products: PublicProduct[]
  basePath?: string
  cartCount?: number
  onAddToCart?: (p: PublicProduct) => void
  edit?: EditApi
}

const brl = (c: number) => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const img = (images: unknown) => (Array.isArray(images) && typeof images[0] === 'string' ? images[0] : null)

export function elementCss(s: ElementStyle, fallbackFont: string, fallbackColor: string): React.CSSProperties {
  return {
    fontFamily: `'${s.fontFamily ?? fallbackFont}', sans-serif`,
    fontSize: s.fontSize,
    fontWeight: s.fontWeight,
    fontStyle: s.italic ? 'italic' : 'normal',
    color: s.color ?? fallbackColor,
    background: s.bg ?? undefined,
    borderRadius: s.radius,
    textAlign: s.align,
    padding: `${s.padY}px ${s.padX}px`,
    boxShadow: s.shadow ? '0 10px 30px rgba(0,0,0,.18)' : undefined,
    lineHeight: 1.2,
    whiteSpace: 'pre-wrap',
  }
}

/** CSS estrutural: em telas estreitas os elementos livres viram uma coluna. */
const baseCss = `
.ic-store *{box-sizing:border-box}
.ic-canvas{position:relative;container-type:inline-size;overflow:hidden}
.ic-el{position:absolute}
.ic-grid{display:grid;gap:20px;grid-template-columns:repeat(var(--cols),minmax(0,1fr))}
@container (max-width: 640px){
  .ic-canvas{height:auto!important;padding:32px 20px;display:flex;flex-direction:column;gap:14px}
  .ic-el{position:static!important;width:auto!important;transform:none!important}
  .ic-el[data-kind=button]{align-self:flex-start}
}
@container ic-root (max-width: 640px){ .ic-grid{grid-template-columns:repeat(2,minmax(0,1fr))} }
`

export function StoreRenderer({ theme, storeName, products, basePath = '', cartCount = 0, onAddToCart, edit }: Props) {
  const g = theme.global
  return (
    <div className="ic-store" style={{ background: g.background, color: g.text, fontFamily: `'${g.fontBody}', sans-serif`, containerType: 'inline-size', containerName: 'ic-root' }}>
      <style>{baseCss + (theme.css ?? '')}</style>
      {theme.sections.map((s) => (
        <SectionView key={s.id} s={s} theme={theme} storeName={storeName} products={products} basePath={basePath} cartCount={cartCount} onAddToCart={onAddToCart} edit={edit} />
      ))}
    </div>
  )
}

function SectionView({ s, theme, storeName, products, basePath, cartCount, onAddToCart, edit }: Props & { s: StoreSection }) {
  const g = theme.global
  const selected = edit?.selected?.sectionId === s.id && !edit.selected.elementId
  const wrap = (children: React.ReactNode, style: React.CSSProperties = {}, className = '') => (
    <section
      data-section={s.kind}
      className={className}
      onClick={edit ? (e) => { e.stopPropagation(); edit.onSelect({ sectionId: s.id }) } : undefined}
      style={{
        background: s.bgImage ? `linear-gradient(rgba(0,0,0,${s.overlay}),rgba(0,0,0,${s.overlay})), url("${s.bgImage}") center/cover` : s.bg,
        color: s.color,
        outline: selected ? '2px solid #2563eb' : undefined,
        outlineOffset: -2,
        ...style,
      }}
    >
      {children}
    </section>
  )

  if (s.kind === 'header')
    return wrap(
      <div style={{ maxWidth: 1200, margin: '0 auto', height: s.height, padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link href={basePath || '/'} style={{ fontFamily: `'${g.fontHeading}', sans-serif`, fontSize: 24, fontWeight: 700, color: s.color, textDecoration: 'none' }}>{storeName}</Link>
        <nav style={{ display: 'flex', gap: 20, alignItems: 'center', fontSize: 15 }}>
          <a href="#produtos" style={{ color: s.color, textDecoration: 'none' }}>Produtos</a>
          <Link href={`${basePath}/carrinho`} style={{ color: s.color, textDecoration: 'none', display: 'inline-flex', gap: 6, alignItems: 'center' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 22 }}>shopping_bag</span>
            {!!cartCount && <span style={{ background: g.primary, color: '#fff', borderRadius: 999, fontSize: 12, padding: '1px 7px' }}>{cartCount}</span>}
          </Link>
        </nav>
      </div>,
    )

  if (s.kind === 'footer')
    return wrap(
      <div style={{ maxWidth: 1200, margin: '0 auto', minHeight: s.height, padding: '28px 24px', display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between', fontSize: 14 }}>
        <span>© {new Date().getFullYear()} {storeName}</span>
        <span style={{ display: 'flex', gap: 8, opacity: 0.85 }}>
          {theme.payments.pix && <span>Pix</span>}
          {theme.payments.card && <span>· Cartão {theme.payments.maxInstallments > 1 ? `em até ${theme.payments.maxInstallments}x` : ''}</span>}
          {theme.payments.boleto && <span>· Boleto</span>}
        </span>
      </div>,
    )

  if (s.kind === 'products') {
    const list = products.slice(0, s.limit)
    return wrap(
      <div id="produtos" style={{ maxWidth: 1200, margin: '0 auto', padding: '56px 24px' }}>
        {s.title && <h2 style={{ fontFamily: `'${g.fontHeading}', sans-serif`, fontSize: 32, margin: '0 0 28px', fontWeight: 700 }}>{s.title}</h2>}
        {list.length === 0 && <p style={{ opacity: 0.7 }}>Nenhum produto publicado nesta loja ainda.</p>}
        <div className="ic-grid" style={{ ['--cols' as string]: s.columns }}>
          {list.map((p) => {
            const price = p.promoPriceCents ?? p.priceCents
            const src = img(p.images)
            return (
              <article key={p.id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <Link href={`${basePath}/produto/${p.id}`} onClick={edit ? (e) => e.preventDefault() : undefined} style={{ color: 'inherit', textDecoration: 'none' }}>
                  <div style={{ aspectRatio: '1', borderRadius: g.radius, overflow: 'hidden', background: 'rgba(127,127,127,.12)' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {src && <img src={src} alt={p.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                  </div>
                  <h3 style={{ fontSize: 15, fontWeight: 500, margin: '10px 0 4px' }}>{p.title}</h3>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'baseline' }}>
                    <strong style={{ fontSize: 17 }}>{brl(price)}</strong>
                    {p.promoPriceCents && <s style={{ opacity: 0.6, fontSize: 13 }}>{brl(p.priceCents)}</s>}
                  </div>
                </Link>
                <button
                  type="button"
                  disabled={p.stock === 0}
                  onClick={(e) => { e.stopPropagation(); if (!edit) onAddToCart?.(p) }}
                  style={{ marginTop: 'auto', padding: '10px 12px', borderRadius: g.radius, border: 0, background: g.primary, color: '#fff', fontWeight: 600, cursor: 'pointer', opacity: p.stock === 0 ? 0.5 : 1 }}
                >
                  {p.stock === 0 ? 'Esgotado' : 'Adicionar ao carrinho'}
                </button>
              </article>
            )
          })}
        </div>
      </div>,
    )
  }

  // canvas: elementos livres
  return wrap(
    <div className="ic-canvas" style={{ height: s.height, maxWidth: 1200, margin: '0 auto' }}>
      {s.elements.map((e) => (
        <ElementView key={e.id} e={e} s={s} theme={theme} edit={edit} />
      ))}
    </div>,
  )
}

function ElementView({ e, s, theme, edit }: { e: StoreElement; s: StoreSection; theme: StoreTheme; edit?: EditApi }) {
  const ref = useRef<HTMLDivElement>(null)
  const selected = edit?.selected?.elementId === e.id
  const css = elementCss(e.style, theme.global.fontBody, s.color)

  /** Arrasta (mover) ou redimensiona (alça à direita) usando pointer events. */
  function startDrag(ev: React.PointerEvent, mode: 'move' | 'resize') {
    if (!edit || (ev.target as HTMLElement).isContentEditable) return
    ev.stopPropagation()
    ev.preventDefault()
    edit.onSelect({ sectionId: s.id, elementId: e.id })
    const canvas = ref.current?.parentElement
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const start = { x: ev.clientX, y: ev.clientY, ex: e.x, ey: e.y, ew: e.w }
    const move = (m: PointerEvent) => {
      const dx = ((m.clientX - start.x) / rect.width) * 100
      const dy = (m.clientY - start.y) / (edit.scale ?? 1)
      if (mode === 'move') {
        edit.onElementChange(s.id, e.id, {
          x: Math.round(Math.min(Math.max(0, start.ex + dx), 100 - e.w) * 10) / 10,
          y: Math.round(Math.min(Math.max(0, start.ey + dy), s.height - 10)),
        })
      } else {
        edit.onElementChange(s.id, e.id, { w: Math.round(Math.min(Math.max(3, start.ew + dx), 100 - e.x) * 10) / 10 })
      }
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      edit.onDragEnd()
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  const content =
    e.kind === 'image' ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={e.src} alt="" draggable={false} style={{ width: '100%', height: e.h ?? 200, objectFit: 'cover', borderRadius: e.style.radius, display: 'block', boxShadow: css.boxShadow }} />
    ) : e.kind === 'button' ? (
      <a
        href={edit ? undefined : e.href || '#'}
        style={{ ...css, display: 'block', textDecoration: 'none', cursor: edit ? 'move' : 'pointer' }}
        contentEditable={!!edit && selected}
        suppressContentEditableWarning
        onBlur={edit ? (b) => edit.onElementChange(s.id, e.id, { text: b.currentTarget.innerText }) : undefined}
      >
        {e.text}
      </a>
    ) : (
      <div
        style={{ ...css, margin: 0 }}
        contentEditable={!!edit && selected}
        suppressContentEditableWarning
        onBlur={edit ? (b) => edit.onElementChange(s.id, e.id, { text: b.currentTarget.innerText }) : undefined}
      >
        {e.text}
      </div>
    )

  return (
    <div
      ref={ref}
      className="ic-el"
      data-kind={e.kind}
      onPointerDown={edit ? (ev) => startDrag(ev, 'move') : undefined}
      onClick={edit ? (ev) => ev.stopPropagation() : undefined}
      style={{
        left: `${e.x}%`,
        top: e.y,
        width: `${e.w}%`,
        cursor: edit ? (selected ? 'text' : 'move') : undefined,
        outline: selected ? '2px solid #2563eb' : edit ? '1px dashed transparent' : undefined,
        outlineOffset: 2,
        touchAction: edit ? 'none' : undefined,
        userSelect: edit && !selected ? 'none' : undefined,
      }}
    >
      {content}
      {selected && (
        <span
          title="Arraste para redimensionar"
          onPointerDown={(ev) => startDrag(ev, 'resize')}
          style={{ position: 'absolute', right: -7, top: '50%', width: 12, height: 24, marginTop: -12, background: '#2563eb', borderRadius: 4, cursor: 'ew-resize' }}
        />
      )}
      {selected && (
        <span
          title="Arraste para mover"
          onPointerDown={(ev) => startDrag(ev, 'move')}
          style={{ position: 'absolute', left: -2, top: -24, background: '#2563eb', color: '#fff', fontSize: 11, padding: '2px 6px', borderRadius: 4, cursor: 'move', fontFamily: 'sans-serif' }}
        >
          ✥ {e.kind === 'text' ? 'Texto' : e.kind === 'button' ? 'Botão' : 'Imagem'}
        </span>
      )}
    </div>
  )
}
