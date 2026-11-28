'use client'

import { useState } from 'react'
import { StoreCanvas } from './StoreCanvas'
import { ElementPanel } from './ElementPanel'

type Store = {
  id: string
  name: string
  domain: string
}

type EditorMode = 'elementos' | 'templates' | 'css'

type SelectedElement = {
  id: string
  label: string
  type: 'section' | 'text' | 'button' | 'image' | 'grid'
}

const templates = [
  { id: 'minimal-verde', name: 'Minimal Verde', desc: 'Limpo, tipografia ampla, fundo branco com acentos esmeralda.' },
  { id: 'bold-dark', name: 'Bold Dark', desc: 'Fundo escuro, contraste alto, estilo premium moderno.' },
  { id: 'editorial', name: 'Editorial', desc: 'Layout de revista, fotos grandes, narrativa de marca.' },
  { id: 'vitrine-agil', name: 'Vitrine Ágil', desc: 'Grid denso de produtos, ideal para outlets e promoções.' },
]

type StoreEditorProps = {
  store: Store
  onClose: () => void
}

export function StoreEditor({ store, onClose }: StoreEditorProps) {
  const [mode, setMode] = useState<EditorMode>('elementos')
  const [selectedTemplate, setSelectedTemplate] = useState('minimal-verde')
  const [selected, setSelected] = useState<SelectedElement | null>(null)
  const [customCss, setCustomCss] = useState(`.hero {\n  background: linear-gradient(135deg, #004E34, #0A6847);\n  min-height: 480px;\n}\n\n.btn-primary {\n  border-radius: 24px;\n  letter-spacing: 0.08em;\n}\n\n.product-card {\n  border-radius: 16px;\n  overflow: hidden;\n}`)

  const railItems = [
    { icon: 'layers', label: 'Elementos', value: 'elementos' as EditorMode },
    { icon: 'style', label: 'Templates', value: 'templates' as EditorMode },
    { icon: 'code', label: 'CSS', value: 'css' as EditorMode },
  ]

  return (
    <div className="fixed inset-0 z-50 bg-[#e8eae8] flex flex-col animate-fade-in">
      <header className="h-13 bg-light-surface-container-lowest border-b border-light-outline-variant flex items-center px-4 gap-3 z-10 shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors duration-[120ms]"
        >
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
        </button>
        <div className="w-px h-5 bg-light-outline-variant" />
        <div>
          <span className="font-title text-title-md text-light-on-surface">{store.name}</span>
          <span className="font-body text-body-sm text-light-on-surface-variant ml-2">· {store.domain}</span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button type="button" className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors duration-[120ms]">
            <span className="material-symbols-outlined text-[18px]">undo</span>
          </button>
          <button type="button" className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors duration-[120ms]">
            <span className="material-symbols-outlined text-[18px]">redo</span>
          </button>
          <button type="button" className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors duration-[120ms]">
            <span className="material-symbols-outlined text-[18px]">visibility</span>
          </button>
          <div className="w-px h-5 bg-light-outline-variant" />
          <button type="button" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container active:scale-95 transition-all duration-[120ms]">
            <span className="material-symbols-outlined text-[16px]">publish</span>
            <span>Publicar</span>
          </button>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        <div className="w-14 bg-light-surface-container-lowest border-r border-light-outline-variant flex flex-col items-center py-3 gap-1 shrink-0">
          {railItems.map((item) => (
            <button
              key={item.value}
              type="button"
              title={item.label}
              onClick={() => setMode(item.value)}
              className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-[120ms] ${mode === item.value ? 'bg-light-primary text-light-on-primary' : 'text-light-on-surface-variant hover:bg-light-surface-container-low'}`}
            >
              <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
            </button>
          ))}
        </div>

        <div className="w-56 bg-light-surface-container-lowest border-r border-light-outline-variant flex flex-col overflow-hidden shrink-0">
          {mode === 'elementos' && (
            <div className="flex-1 overflow-y-auto">
              <div className="px-3 pt-4 pb-2">
                <span className="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">Páginas</span>
              </div>
              {['Home', 'Categoria', 'Produto', 'Carrinho', 'Checkout'].map((page, i) => (
                <button
                  key={page}
                  type="button"
                  className={`w-full flex items-center gap-2 px-3 py-2 text-left font-label text-label-md transition-colors duration-[120ms] ${i === 0 ? 'bg-mint-tint text-on-mint-tint' : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'}`}
                >
                  <span className="material-symbols-outlined text-[16px]">article</span>
                  {page}
                </button>
              ))}
              <div className="px-3 pt-4 pb-2 border-t border-light-outline-variant mt-2">
                <span className="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">Layouts</span>
              </div>
              {[
                { icon: 'table_rows', label: 'Seção', desc: 'Bloco de largura total' },
                { icon: 'grid_view', label: 'Grid', desc: 'Dividir em colunas' },
                { icon: 'crop_landscape', label: 'Container', desc: 'Área centralizada' },
                { icon: 'view_column', label: 'Colunas', desc: 'Layout side-by-side' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2.5 px-3 py-2.5 cursor-grab hover:bg-light-surface-container-low transition-colors duration-[120ms]">
                  <div className="w-8 h-8 rounded-lg bg-light-surface-container flex items-center justify-center text-light-on-surface-variant shrink-0">
                    <span className="material-symbols-outlined text-[17px]">{item.icon}</span>
                  </div>
                  <div>
                    <p className="font-label text-label-md text-light-on-surface">{item.label}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">{item.desc}</p>
                  </div>
                </div>
              ))}
              <div className="px-3 pt-4 pb-2 border-t border-light-outline-variant mt-2">
                <span className="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">Elementos</span>
              </div>
              {[
                { icon: 'title', label: 'Título', desc: 'H1, H2, H3' },
                { icon: 'text_fields', label: 'Parágrafo', desc: 'Texto corrido' },
                { icon: 'smart_button', label: 'Botão', desc: 'CTA clicável' },
                { icon: 'image', label: 'Imagem', desc: 'Foto ou banner' },
                { icon: 'inventory_2', label: 'Vitrine', desc: 'Grid de produtos' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2.5 px-3 py-2.5 cursor-grab hover:bg-light-surface-container-low transition-colors duration-[120ms]">
                  <div className="w-8 h-8 rounded-lg bg-light-surface-container flex items-center justify-center text-light-on-surface-variant shrink-0">
                    <span className="material-symbols-outlined text-[17px]">{item.icon}</span>
                  </div>
                  <div>
                    <p className="font-label text-label-md text-light-on-surface">{item.label}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {mode === 'templates' && (
            <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
              <p className="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider px-1 pt-2 pb-1">Templates</p>
              {templates.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedTemplate(tpl.id)}
                  className={`text-left p-3 rounded-xl border-2 transition-all duration-[120ms] ${selectedTemplate === tpl.id ? 'border-light-primary bg-mint-tint' : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary/40'}`}
                >
                  <div className={`h-16 rounded-lg mb-2 ${
                    tpl.id === 'minimal-verde' ? 'bg-gradient-to-br from-white to-[#E6F4EC]' :
                    tpl.id === 'bold-dark' ? 'bg-gradient-to-br from-[#1a1a1a] to-[#004E34]' :
                    tpl.id === 'editorial' ? 'bg-gradient-to-br from-[#FAFAFA] to-[#F0EDE8]' :
                    'bg-gradient-to-br from-[#F7FAF8] to-[#EBEFEA]'
                  }`} />
                  <div className="flex items-center justify-between">
                    <span className="font-title text-title-md text-light-on-surface">{tpl.name}</span>
                    {selectedTemplate === tpl.id && <span className="material-symbols-outlined text-[16px] text-light-primary" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>}
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">{tpl.desc}</p>
                </button>
              ))}
            </div>
          )}

          {mode === 'css' && (
            <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-3">
              <p className="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider px-1 pt-2">CSS personalizado</p>
              <div className="p-2.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex items-start gap-2">
                <span className="material-symbols-outlined text-[15px] text-light-on-surface-variant mt-0.5 shrink-0">info</span>
                <p className="font-body text-body-sm text-light-on-surface-variant text-[11px] leading-relaxed">Injetado após o tema do template, tem prioridade sobre estilos padrão.</p>
              </div>
              <textarea
                value={customCss}
                onChange={(e) => setCustomCss(e.target.value)}
                spellCheck={false}
                className="flex-1 min-h-[320px] p-3 rounded-xl border border-light-outline-variant bg-[#1e1e1e] text-[#d4d4d4] font-mono text-[11px] leading-relaxed focus:border-light-primary focus:outline-none resize-none"
              />
              <div className="flex flex-wrap gap-1.5">
                {['.hero {}', '.btn {}', '.card {}'].map((s) => (
                  <button key={s} type="button" onClick={() => setCustomCss((v) => `${v}\n\n${s}`)} className="px-2 py-1 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-mono text-[10px] text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors duration-[120ms]">{s}</button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-auto flex items-start justify-center py-6 px-8">
          <div className="w-full max-w-[800px] bg-white rounded-2xl overflow-hidden shadow-[0_4px_24px_rgba(0,0,0,0.12)] border border-light-outline-variant">
            <StoreCanvas onSelectElement={setSelected} selectedId={selected?.id ?? null} />
          </div>
        </div>

        <div className="w-64 bg-light-surface-container-lowest border-l border-light-outline-variant flex flex-col overflow-hidden shrink-0">
          <ElementPanel selected={selected} />
        </div>
      </div>
    </div>
  )
}
