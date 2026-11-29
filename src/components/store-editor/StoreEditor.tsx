'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { StoreRenderer, type PublicProduct, type Selection } from '@/components/storefront/StoreRenderer'
import { useApi, type Paged } from '@/lib/api'
import {
  FONTS,
  TEMPLATES,
  applyTemplate,
  fontsHref,
  newElement,
  newSection,
  normalizeTheme,
  uid,
  type ElementStyle,
  type StoreElement,
  type StoreSection,
  type StoreTheme,
} from '@/lib/store-theme'

type Props = {
  store: { id: string; name: string; domain: string; url: string; theme: unknown }
  onClose: () => void
  onSave: (theme: StoreTheme) => Promise<unknown>
}

type Panel = 'secoes' | 'templates' | 'estilo' | 'pagamentos' | 'css'

const PAGE_WIDTH = 1200
const input = 'w-full px-2.5 py-1.5 rounded-md border border-light-outline-variant bg-white text-[13px] focus:border-light-primary focus:outline-none'
const sectionLabel: Record<StoreSection['kind'], string> = { header: 'Cabeçalho', canvas: 'Seção livre', products: 'Vitrine de produtos', footer: 'Rodapé' }

export function StoreEditor({ store, onClose, onSave }: Props) {
  const [theme, setTheme] = useState<StoreTheme>(() => normalizeTheme(store.theme, store.name))
  const [panel, setPanel] = useState<Panel>('secoes')
  const [sel, setSel] = useState<Selection>(null)
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [zoom, setZoom] = useState(1)
  const canvasArea = useRef<HTMLElement>(null)

  // a loja publicada tem 1200px de largura útil: o editor desenha igual e aplica zoom para caber
  useEffect(() => {
    const el = canvasArea.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setZoom(Math.min(1, (entry.contentRect.width - 8) / PAGE_WIDTH)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const past = useRef<StoreTheme[]>([])
  const future = useRef<StoreTheme[]>([])
  const lastPush = useRef(0)

  const { data: prods } = useApi<Paged<PublicProduct>>(`/products?storeId=${store.id}&status=ACTIVE&pageSize=48`)

  /** Aplica mudança; agrupa alterações rápidas (arrastar) num único passo do histórico. */
  const change = useCallback((fn: (t: StoreTheme) => StoreTheme) => {
    setTheme((cur) => {
      const now = Date.now()
      if (now - lastPush.current > 400) {
        past.current = [...past.current.slice(-49), cur]
        future.current = []
      }
      lastPush.current = now
      return fn(cur)
    })
    setDirty(true)
  }, [])

  const undo = useCallback(() => {
    const prev = past.current.pop()
    if (!prev) return
    setTheme((cur) => {
      future.current.push(cur)
      return prev
    })
    lastPush.current = 0
  }, [])
  const redo = useCallback(() => {
    const next = future.current.pop()
    if (!next) return
    setTheme((cur) => {
      past.current.push(cur)
      return next
    })
    lastPush.current = 0
  }, [])

  const section = sel ? theme.sections.find((s) => s.id === sel.sectionId) : undefined
  const element = sel?.elementId ? section?.elements.find((e) => e.id === sel.elementId) : undefined

  const patchSection = (id: string, p: Partial<StoreSection>) =>
    change((t) => ({ ...t, sections: t.sections.map((s) => (s.id === id ? { ...s, ...p } : s)) }))
  const patchElement = useCallback(
    (sid: string, eid: string, p: Partial<StoreElement>) =>
      change((t) => ({
        ...t,
        sections: t.sections.map((s) => (s.id !== sid ? s : { ...s, elements: s.elements.map((e) => (e.id === eid ? { ...e, ...p } : e)) })),
      })),
    [change],
  )
  const patchStyle = (p: Partial<ElementStyle>) => element && section && patchElement(section.id, element.id, { style: { ...element.style, ...p } })

  const removeSelected = useCallback(() => {
    if (!sel) return
    change((t) => ({
      ...t,
      sections: sel.elementId
        ? t.sections.map((s) => (s.id === sel.sectionId ? { ...s, elements: s.elements.filter((e) => e.id !== sel.elementId) } : s))
        : t.sections.filter((s) => s.id !== sel.sectionId),
    }))
    setSel(null)
  }, [sel, change])

  // atalhos: Ctrl+Z / Ctrl+Y / Delete / Esc
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest('input,textarea,select,[contenteditable=true]')
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !typing) { e.preventDefault(); if (e.shiftKey) redo(); else undo() }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y' && !typing) { e.preventDefault(); redo() }
      if ((e.key === 'Delete' || e.key === 'Backspace') && sel?.elementId && !typing) { e.preventDefault(); removeSelected() }
      if (e.key === 'Escape') setSel(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [undo, redo, removeSelected, sel])

  // aviso ao fechar a aba com alterações não publicadas
  useEffect(() => {
    if (!dirty) return
    const h = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [dirty])

  function addElement(kind: StoreElement['kind']) {
    const target = section?.kind === 'canvas' ? section : theme.sections.find((s) => s.kind === 'canvas')
    if (!target) return
    const y = Math.max(10, Math.min(target.height - 60, (target.elements.at(-1)?.y ?? 0) + 60))
    const el = newElement(kind, y, theme.global.primary)
    change((t) => ({ ...t, sections: t.sections.map((s) => (s.id === target.id ? { ...s, elements: [...s.elements, el] } : s)) }))
    setSel({ sectionId: target.id, elementId: el.id })
  }

  function duplicate() {
    if (!element || !section) return
    const copy = { ...element, id: uid(), y: Math.min(element.y + 30, section.height - 20), style: { ...element.style } }
    change((t) => ({ ...t, sections: t.sections.map((s) => (s.id === section.id ? { ...s, elements: [...s.elements, copy] } : s)) }))
    setSel({ sectionId: section.id, elementId: copy.id })
  }

  function addSection(kind: StoreSection['kind']) {
    const s = newSection(kind, theme.global.primary)
    change((t) => {
      const footer = t.sections.findIndex((x) => x.kind === 'footer')
      const at = kind === 'header' ? 0 : footer >= 0 && kind !== 'footer' ? footer : t.sections.length
      const sections = [...t.sections]
      sections.splice(at, 0, s)
      return { ...t, sections }
    })
    setSel({ sectionId: s.id })
  }

  const dragSection = useRef<number | null>(null)
  function dropSection(to: number) {
    const from = dragSection.current
    dragSection.current = null
    if (from === null || from === to) return
    change((t) => {
      const sections = [...t.sections]
      const [moved] = sections.splice(from, 1)
      sections.splice(to, 0, moved)
      return { ...t, sections }
    })
  }

  async function publish() {
    setSaving(true)
    const ok = await onSave(theme)
    setSaving(false)
    if (ok) setDirty(false)
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#e8eae8] flex flex-col">
      <link rel="stylesheet" href={fontsHref(theme)} />
      <header className="h-14 bg-light-surface-container-lowest border-b border-light-outline-variant flex items-center px-4 gap-3 shrink-0">
        <button type="button" aria-label="Voltar" onClick={() => (!dirty || confirm('Sair sem publicar as alterações?')) && onClose()} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-light-surface-container-low">
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
        </button>
        <div className="min-w-0">
          <span className="font-title text-title-md">{store.name}</span>
          <span className="font-body text-body-sm text-light-on-surface-variant ml-2">· {store.domain}</span>
          {dirty && <span className="ml-2 font-label text-label-sm text-warning">não publicado</span>}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-light-outline-variant p-0.5 bg-white">
            {(['desktop', 'mobile'] as const).map((d) => (
              <button key={d} type="button" title={d === 'desktop' ? 'Computador' : 'Celular'} onClick={() => setDevice(d)} className={`w-8 h-7 rounded-md flex items-center justify-center ${device === d ? 'bg-mint-tint text-on-mint-tint' : 'text-light-on-surface-variant'}`}>
                <span className="material-symbols-outlined text-[18px]">{d === 'desktop' ? 'desktop_windows' : 'smartphone'}</span>
              </button>
            ))}
          </div>
          <IconBtn icon="undo" title="Desfazer (Ctrl+Z)" onClick={undo} />
          <IconBtn icon="redo" title="Refazer (Ctrl+Y)" onClick={redo} />
          <a href={store.url} target="_blank" rel="noopener noreferrer" title="Ver loja publicada" className="w-8 h-8 rounded-lg border border-light-outline-variant bg-white flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low">
            <span className="material-symbols-outlined text-[18px]">visibility</span>
          </a>
          <button type="button" disabled={saving} onClick={publish} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container disabled:opacity-60">
            <span className="material-symbols-outlined text-[16px]">publish</span>
            {saving ? 'Publicando…' : 'Publicar'}
          </button>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        <div className="w-14 bg-white border-r border-light-outline-variant flex flex-col items-center py-3 gap-1 shrink-0">
          {([['secoes', 'layers', 'Seções'], ['templates', 'style', 'Templates'], ['estilo', 'palette', 'Estilo global'], ['pagamentos', 'payments', 'Pagamentos'], ['css', 'code', 'CSS']] as const).map(([v, icon, label]) => (
            <button key={v} type="button" title={label} aria-label={label} onClick={() => setPanel(v)} className={`w-9 h-9 rounded-lg flex items-center justify-center ${panel === v ? 'bg-light-primary text-light-on-primary' : 'text-light-on-surface-variant hover:bg-light-surface-container-low'}`}>
              <span className="material-symbols-outlined text-[18px]">{icon}</span>
            </button>
          ))}
        </div>
        <aside className="w-64 bg-white border-r border-light-outline-variant overflow-y-auto p-4 flex flex-col gap-4 shrink-0 text-[13px]">
          {panel === 'secoes' && (
            <>
              <PanelTitle>Seções da página</PanelTitle>
              <p className="text-light-on-surface-variant">Arraste para reordenar. Clique para editar.</p>
              <ul className="flex flex-col gap-1">
                {theme.sections.map((s, i) => (
                  <li
                    key={s.id}
                    draggable
                    onDragStart={() => (dragSection.current = i)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => dropSection(i)}
                    onClick={() => setSel({ sectionId: s.id })}
                    className={`flex items-center gap-2 px-2 py-2 rounded-md border cursor-grab ${sel?.sectionId === s.id ? 'border-light-primary bg-mint-tint' : 'border-light-outline-variant hover:bg-light-surface-container-low'}`}
                  >
                    <span className="material-symbols-outlined text-[16px] text-light-outline">drag_indicator</span>
                    <span className="flex-1 truncate">{s.name || sectionLabel[s.kind]}</span>
                    {s.kind === 'canvas' && <span className="text-[11px] text-light-on-surface-variant">{s.elements.length}</span>}
                  </li>
                ))}
              </ul>
              <PanelTitle>Adicionar seção</PanelTitle>
              <div className="grid grid-cols-2 gap-2">
                {(['canvas', 'products', 'header', 'footer'] as const).map((k) => (
                  <button key={k} type="button" onClick={() => addSection(k)} className="px-2 py-2 rounded-md border border-light-outline-variant hover:bg-light-surface-container-low text-left">+ {sectionLabel[k]}</button>
                ))}
              </div>
              <PanelTitle>Adicionar elemento</PanelTitle>
              <div className="grid grid-cols-3 gap-2">
                {([['text', 'title', 'Texto'], ['button', 'smart_button', 'Botão'], ['image', 'image', 'Imagem']] as const).map(([k, icon, l]) => (
                  <button key={k} type="button" onClick={() => addElement(k)} className="flex flex-col items-center gap-1 py-2 rounded-md border border-light-outline-variant hover:bg-light-surface-container-low">
                    <span className="material-symbols-outlined text-[18px]">{icon}</span>{l}
                  </button>
                ))}
              </div>
              <p className="text-light-on-surface-variant">Vai para a seção livre selecionada (ou a primeira).</p>
            </>
          )}

          {panel === 'templates' && (
            <>
              <PanelTitle>Templates</PanelTitle>
              <p className="text-light-on-surface-variant">Aplicar substitui o layout atual (dá para desfazer). Pagamentos e CSS são mantidos.</p>
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => { change((cur) => ({ ...applyTemplate(t.id, store.name), payments: cur.payments, css: cur.css })); setSel(null) }}
                  className={`text-left rounded-lg border p-3 flex flex-col gap-2 ${theme.template === t.id ? 'border-light-primary bg-mint-tint' : 'border-light-outline-variant hover:bg-light-surface-container-low'}`}
                >
                  <span className="flex gap-1">
                    {[t.palette.primary, t.palette.heroBg, t.palette.background, t.palette.text].map((c, i) => <span key={i} className="w-5 h-5 rounded border border-black/10" style={{ background: c }} />)}
                  </span>
                  <span className="font-semibold" style={{ fontFamily: t.palette.fontHeading }}>{t.name}</span>
                  <span className="text-light-on-surface-variant">{t.desc}</span>
                </button>
              ))}
            </>
          )}

          {panel === 'estilo' && (
            <>
              <PanelTitle>Tipografia</PanelTitle>
              <Row label="Fonte dos títulos"><FontSelect value={theme.global.fontHeading} onChange={(v) => change((t) => ({ ...t, global: { ...t.global, fontHeading: v } }))} /></Row>
              <Row label="Fonte do texto"><FontSelect value={theme.global.fontBody} onChange={(v) => change((t) => ({ ...t, global: { ...t.global, fontBody: v } }))} /></Row>
              <PanelTitle>Cores</PanelTitle>
              {([['primary', 'Cor principal (botões)'], ['background', 'Fundo da página'], ['text', 'Texto']] as const).map(([k, l]) => (
                <Row key={k} label={l}><ColorInput value={theme.global[k]} onChange={(v) => change((t) => ({ ...t, global: { ...t.global, [k]: v } }))} /></Row>
              ))}
              <Row label={`Arredondamento: ${theme.global.radius}px`}>
                <input type="range" min={0} max={40} value={theme.global.radius} onChange={(e) => change((t) => ({ ...t, global: { ...t.global, radius: Number(e.target.value) } }))} className="w-full" />
              </Row>
            </>
          )}

          {panel === 'pagamentos' && (
            <>
              <PanelTitle>Formas de pagamento</PanelTitle>
              <p className="text-light-on-surface-variant">Oferecidas no checkout da loja, processadas pelo Stripe.</p>
              {([['pix', 'Pix'], ['card', 'Cartão de crédito'], ['boleto', 'Boleto bancário']] as const).map(([k, l]) => (
                <label key={k} className="flex items-center gap-2.5 py-1 cursor-pointer">
                  <input type="checkbox" checked={theme.payments[k]} onChange={(e) => change((t) => ({ ...t, payments: { ...t.payments, [k]: e.target.checked } }))} />
                  {l}
                </label>
              ))}
              {theme.payments.card && (
                <Row label="Parcelamento máximo no cartão">
                  <select className={input} value={theme.payments.maxInstallments} onChange={(e) => change((t) => ({ ...t, payments: { ...t.payments, maxInstallments: Number(e.target.value) } }))}>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n === 1 ? 'À vista' : `Até ${n}x`}</option>)}
                  </select>
                </Row>
              )}
              {!theme.payments.pix && !theme.payments.card && !theme.payments.boleto && <p className="text-light-error">Ative ao menos uma forma de pagamento.</p>}
            </>
          )}

          {panel === 'css' && (
            <>
              <PanelTitle>CSS personalizado</PanelTitle>
              <p className="text-light-on-surface-variant">Aplicado por último. Classes: .ic-store, .ic-canvas, .ic-el, [data-section=products].</p>
              <textarea value={theme.css} onChange={(e) => change((t) => ({ ...t, css: e.target.value }))} spellCheck={false} className="w-full h-80 p-3 rounded-lg bg-[#1e1e1e] text-[#d4d4d4] font-mono text-[12px] focus:outline-none" />
            </>
          )}
        </aside>

        <main ref={canvasArea} className="flex-1 overflow-auto p-6" onClick={() => setSel(null)}>
          <div className="mx-auto bg-white shadow-[0_4px_24px_rgba(0,0,0,0.12)] transition-[width] duration-200" style={{ width: device === 'mobile' ? 390 : PAGE_WIDTH, zoom: device === 'mobile' ? 1 : zoom }}>
            <StoreRenderer
              theme={theme}
              storeName={store.name}
              products={prods?.items ?? []}
              edit={{ selected: sel, onSelect: setSel, onElementChange: patchElement, onDragEnd: () => {}, scale: device === 'mobile' ? 1 : zoom }}
            />
          </div>
        </main>

        <aside className="w-72 bg-white border-l border-light-outline-variant overflow-y-auto p-4 flex flex-col gap-3 shrink-0 text-[13px]">
          {!section && (
            <p className="text-light-on-surface-variant">
              Clique numa seção ou elemento para editar. Arraste os elementos para posicioná-los, use a alça azul à direita para a largura e clique duas vezes num texto para escrever direto na página.
            </p>
          )}

          {section && !element && (
            <>
              <PanelTitle>{sectionLabel[section.kind]}</PanelTitle>
              <Row label="Nome da seção"><input className={input} value={section.name} onChange={(e) => patchSection(section.id, { name: e.target.value })} /></Row>
              {section.kind !== 'products' && (
                <Row label={`Altura: ${section.height}px`}><input type="range" min={section.kind === 'canvas' ? 120 : 40} max={1200} value={section.height} onChange={(e) => patchSection(section.id, { height: Number(e.target.value) })} className="w-full" /></Row>
              )}
              <Row label="Cor de fundo"><ColorInput value={section.bg} onChange={(v) => patchSection(section.id, { bg: v })} /></Row>
              <Row label="Cor do texto"><ColorInput value={section.color} onChange={(v) => patchSection(section.id, { color: v })} /></Row>
              <Row label="Imagem de fundo (URL)"><input className={input} value={section.bgImage} onChange={(e) => patchSection(section.id, { bgImage: e.target.value })} placeholder="https://..." /></Row>
              {section.bgImage && (
                <Row label={`Escurecer imagem: ${Math.round(section.overlay * 100)}%`}><input type="range" min={0} max={0.9} step={0.05} value={section.overlay} onChange={(e) => patchSection(section.id, { overlay: Number(e.target.value) })} className="w-full" /></Row>
              )}
              {section.kind === 'products' && (
                <>
                  <Row label="Título"><input className={input} value={section.title} onChange={(e) => patchSection(section.id, { title: e.target.value })} /></Row>
                  <Row label="Colunas"><select className={input} value={section.columns} onChange={(e) => patchSection(section.id, { columns: Number(e.target.value) })}>{[2, 3, 4, 5].map((n) => <option key={n}>{n}</option>)}</select></Row>
                  <Row label="Quantidade de produtos"><input type="number" min={1} max={48} className={input} value={section.limit} onChange={(e) => patchSection(section.id, { limit: Number(e.target.value) || 1 })} /></Row>
                </>
              )}
              {section.kind === 'canvas' && (
                <div className="grid grid-cols-3 gap-2">
                  {(['text', 'button', 'image'] as const).map((k) => (
                    <button key={k} type="button" onClick={() => addElement(k)} className="py-1.5 rounded-md border border-light-outline-variant hover:bg-light-surface-container-low">+ {k === 'text' ? 'Texto' : k === 'button' ? 'Botão' : 'Imagem'}</button>
                  ))}
                </div>
              )}
              <button type="button" onClick={removeSelected} className="mt-2 py-2 rounded-md border border-light-outline-variant text-light-error hover:bg-light-error-container">Excluir seção</button>
            </>
          )}

          {section && element && (
            <>
              <PanelTitle>{element.kind === 'text' ? 'Texto' : element.kind === 'button' ? 'Botão' : 'Imagem'}</PanelTitle>
              {element.kind !== 'image' && <Row label="Conteúdo"><textarea rows={3} className={input} value={element.text} onChange={(e) => patchElement(section.id, element.id, { text: e.target.value })} /></Row>}
              {element.kind === 'button' && <Row label="Link ao clicar"><input className={input} value={element.href} onChange={(e) => patchElement(section.id, element.id, { href: e.target.value })} placeholder="#produtos ou https://..." /></Row>}
              {element.kind === 'image' && (
                <>
                  <Row label="URL da imagem"><input className={input} value={element.src} onChange={(e) => patchElement(section.id, element.id, { src: e.target.value })} /></Row>
                  <Row label={`Altura: ${element.h ?? 200}px`}><input type="range" min={40} max={900} value={element.h ?? 200} onChange={(e) => patchElement(section.id, element.id, { h: Number(e.target.value) })} className="w-full" /></Row>
                </>
              )}

              {element.kind !== 'image' && (
                <>
                  <PanelTitle>Tipografia</PanelTitle>
                  <Row label="Fonte"><FontSelect value={element.style.fontFamily ?? theme.global.fontBody} onChange={(v) => patchStyle({ fontFamily: v })} /></Row>
                  <div className="grid grid-cols-2 gap-2">
                    <Row label="Tamanho"><input type="number" min={8} max={160} className={input} value={element.style.fontSize} onChange={(e) => patchStyle({ fontSize: Number(e.target.value) || 16 })} /></Row>
                    <Row label="Peso">
                      <select className={input} value={element.style.fontWeight} onChange={(e) => patchStyle({ fontWeight: Number(e.target.value) })}>
                        {[300, 400, 500, 600, 700, 800, 900].map((w) => <option key={w} value={w}>{w}</option>)}
                      </select>
                    </Row>
                  </div>
                  <div className="flex gap-1">
                    {(['left', 'center', 'right'] as const).map((a) => (
                      <button key={a} type="button" aria-label={`Alinhar ${a}`} onClick={() => patchStyle({ align: a })} className={`flex-1 py-1.5 rounded-md border ${element.style.align === a ? 'border-light-primary bg-mint-tint' : 'border-light-outline-variant'}`}>
                        <span className="material-symbols-outlined text-[16px]">{`format_align_${a}`}</span>
                      </button>
                    ))}
                    <button type="button" aria-label="Itálico" onClick={() => patchStyle({ italic: !element.style.italic })} className={`flex-1 py-1.5 rounded-md border ${element.style.italic ? 'border-light-primary bg-mint-tint' : 'border-light-outline-variant'}`}>
                      <span className="material-symbols-outlined text-[16px]">format_italic</span>
                    </button>
                  </div>
                  <PanelTitle>Cores</PanelTitle>
                  <Row label="Cor do texto"><ColorInput value={element.style.color ?? section.color} onChange={(v) => patchStyle({ color: v })} /></Row>
                  <Row label="Fundo">
                    <span className="flex items-center gap-2">
                      <ColorInput value={element.style.bg ?? '#ffffff'} onChange={(v) => patchStyle({ bg: v })} />
                      <button type="button" onClick={() => patchStyle({ bg: null })} className="px-2 py-1 rounded border border-light-outline-variant whitespace-nowrap">Sem fundo</button>
                    </span>
                  </Row>
                </>
              )}

              <PanelTitle>Forma e espaçamento</PanelTitle>
              <Row label={`Arredondamento: ${element.style.radius}px`}><input type="range" min={0} max={100} value={Math.min(element.style.radius, 100)} onChange={(e) => patchStyle({ radius: Number(e.target.value) })} className="w-full" /></Row>
              {element.kind !== 'image' && (
                <div className="grid grid-cols-2 gap-2">
                  <Row label="Espaço lateral"><input type="number" min={0} max={120} className={input} value={element.style.padX} onChange={(e) => patchStyle({ padX: Number(e.target.value) || 0 })} /></Row>
                  <Row label="Espaço vertical"><input type="number" min={0} max={120} className={input} value={element.style.padY} onChange={(e) => patchStyle({ padY: Number(e.target.value) || 0 })} /></Row>
                </div>
              )}
              <label className="flex items-center gap-2"><input type="checkbox" checked={element.style.shadow} onChange={(e) => patchStyle({ shadow: e.target.checked })} /> Sombra</label>

              <PanelTitle>Posição</PanelTitle>
              <div className="grid grid-cols-3 gap-2">
                <Row label="X (%)"><input type="number" className={input} value={element.x} onChange={(e) => patchElement(section.id, element.id, { x: Math.max(0, Math.min(100 - element.w, Number(e.target.value))) })} /></Row>
                <Row label="Y (px)"><input type="number" className={input} value={element.y} onChange={(e) => patchElement(section.id, element.id, { y: Math.max(0, Number(e.target.value)) })} /></Row>
                <Row label="Larg. (%)"><input type="number" className={input} value={element.w} onChange={(e) => patchElement(section.id, element.id, { w: Math.max(3, Math.min(100 - element.x, Number(e.target.value))) })} /></Row>
              </div>
              <button type="button" onClick={() => patchElement(section.id, element.id, { x: Math.round(((100 - element.w) / 2) * 10) / 10 })} className="py-1.5 rounded-md border border-light-outline-variant">Centralizar na horizontal</button>

              <div className="grid grid-cols-2 gap-2 mt-2">
                <button type="button" onClick={duplicate} className="py-2 rounded-md border border-light-outline-variant hover:bg-light-surface-container-low">Duplicar</button>
                <button type="button" onClick={removeSelected} className="py-2 rounded-md border border-light-outline-variant text-light-error hover:bg-light-error-container">Excluir</button>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  )
}

function IconBtn({ icon, title, onClick }: { icon: string; title: string; onClick: () => void }) {
  return (
    <button type="button" title={title} aria-label={title} onClick={onClick} className="w-8 h-8 rounded-lg border border-light-outline-variant bg-white flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low">
      <span className="material-symbols-outlined text-[18px]">{icon}</span>
    </button>
  )
}

const PanelTitle = ({ children }: { children: React.ReactNode }) => <h3 className="font-label text-label-md text-light-on-surface pt-1">{children}</h3>

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="flex flex-col gap-1">
    <span className="text-[12px] text-light-on-surface-variant">{label}</span>
    {children}
  </label>
)

function ColorInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <span className="flex items-center gap-2">
      <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="w-9 h-8 shrink-0 rounded border border-light-outline-variant p-0.5 bg-white cursor-pointer" />
      <input className={input} defaultValue={value} key={value} onBlur={(e) => /^#[0-9a-f]{6}$/i.test(e.target.value) && onChange(e.target.value)} maxLength={7} />
    </span>
  )
}

function FontSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <select className={input} value={value} onChange={(e) => onChange(e.target.value)} style={{ fontFamily: value }}>
      {FONTS.map((f) => <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>)}
    </select>
  )
}
