'use client'

import { useState } from 'react'

type SelectedElement = {
  id: string
  label: string
  type: 'section' | 'text' | 'button' | 'image' | 'grid'
} | null

type PanelTab = 'estilo' | 'layout' | 'avancado'

export function ElementPanel({ selected }: { selected: SelectedElement }) {
  const [tab, setTab] = useState<PanelTab>('estilo')
  const [fontWeight, setFontWeight] = useState('600')
  const [fontSize, setFontSize] = useState('26')
  const [color, setColor] = useState('#181D1A')
  const [bgColor, setBgColor] = useState('#FFFFFF')
  const [borderRadius, setBorderRadius] = useState('12')
  const [paddingV, setPaddingV] = useState('24')
  const [paddingH, setPaddingH] = useState('32')

  if (!selected) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-light-surface-container flex items-center justify-center text-light-on-surface-variant">
          <span className="material-symbols-outlined text-[22px]">touch_app</span>
        </div>
        <p className="font-body text-body-md text-light-on-surface-variant">Clique em qualquer elemento da loja para editar suas propriedades.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="px-4 py-3 border-b border-light-outline-variant">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-light-surface-container flex items-center justify-center text-light-on-surface-variant shrink-0">
            <span className="material-symbols-outlined text-[14px]">
              {selected.type === 'text' ? 'title' : selected.type === 'button' ? 'smart_button' : selected.type === 'image' ? 'image' : selected.type === 'grid' ? 'grid_view' : 'table_rows'}
            </span>
          </div>
          <span className="font-title text-title-md text-light-on-surface truncate">{selected.label}</span>
        </div>
      </div>

      <div className="flex border-b border-light-outline-variant shrink-0">
        {(['estilo', 'layout', 'avancado'] as PanelTab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`flex-1 py-2.5 font-label text-label-sm capitalize border-b-2 transition-all duration-[120ms] -mb-px ${tab === t ? 'border-light-primary text-light-primary' : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'}`}
          >
            {t === 'avancado' ? 'Avançado' : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {tab === 'estilo' && (
          <>
            {(selected.type === 'text' || selected.type === 'button') && (
              <div className="flex flex-col gap-3">
                <span className="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">Tipografia</span>
                <div className="flex flex-col gap-1.5">
                  <label className="font-label text-label-sm text-light-on-surface">Tamanho (px)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="range" min={10} max={72} value={fontSize}
                      onChange={(e) => setFontSize(e.target.value)}
                      className="flex-1 accent-[#004E34]"
                    />
                    <input
                      type="number" value={fontSize}
                      onChange={(e) => setFontSize(e.target.value)}
                      className="w-14 px-2 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-sm text-center focus:border-light-primary focus:outline-none"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-label text-label-sm text-light-on-surface">Peso</label>
                  <div className="grid grid-cols-4 gap-1">
                    {['400', '500', '600', '700'].map((w) => (
                      <button key={w} type="button" onClick={() => setFontWeight(w)}
                        className={`py-1.5 rounded border font-label text-label-sm transition-all duration-[120ms] ${fontWeight === w ? 'border-light-primary bg-mint-tint text-on-mint-tint' : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'}`}
                        style={{ fontWeight: w }}>
                        {w}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-label text-label-sm text-light-on-surface">Cor do texto</label>
                  <div className="flex items-center gap-2">
                    <div className="relative w-9 h-9 rounded-lg border border-light-outline-variant overflow-hidden shrink-0">
                      <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="absolute -inset-1 w-[calc(100%+8px)] h-[calc(100%+8px)] cursor-pointer opacity-0" />
                      <div className="w-full h-full rounded-lg" style={{ background: color }} />
                    </div>
                    <input type="text" value={color} onChange={(e) => setColor(e.target.value)} className="flex-1 px-2 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-sm focus:border-light-primary focus:outline-none" />
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3 border-t border-light-outline-variant pt-3">
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">Fundo</span>
              <div className="flex items-center gap-2">
                <div className="relative w-9 h-9 rounded-lg border border-light-outline-variant overflow-hidden shrink-0">
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="absolute -inset-1 w-[calc(100%+8px)] h-[calc(100%+8px)] cursor-pointer opacity-0" />
                  <div className="w-full h-full rounded-lg" style={{ background: bgColor }} />
                </div>
                <input type="text" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="flex-1 px-2 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-sm focus:border-light-primary focus:outline-none" />
              </div>
            </div>

            <div className="flex flex-col gap-1.5 border-t border-light-outline-variant pt-3">
              <label className="font-label text-label-sm text-light-on-surface">Border radius (px)</label>
              <div className="flex items-center gap-2">
                <input type="range" min={0} max={48} value={borderRadius} onChange={(e) => setBorderRadius(e.target.value)} className="flex-1 accent-[#004E34]" />
                <input type="number" value={borderRadius} onChange={(e) => setBorderRadius(e.target.value)} className="w-14 px-2 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-sm text-center focus:border-light-primary focus:outline-none" />
              </div>
            </div>
          </>
        )}

        {tab === 'layout' && (
          <>
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">Espaçamento</span>
            <div className="border border-dashed border-light-outline-variant rounded-xl p-4 relative bg-light-surface-container-low h-36">
              <div className="absolute inset-6 border border-[#004E34] rounded-lg flex items-center justify-center">
                <div className="w-10 h-7 rounded bg-[#004E34] flex items-center justify-center">
                  <span className="font-mono text-mono-sm text-white">{selected.type[0].toUpperCase()}</span>
                </div>
              </div>
              <input type="number" value={paddingV} onChange={(e) => setPaddingV(e.target.value)} className="absolute top-1 left-1/2 -translate-x-1/2 w-10 text-center font-mono text-[10px] border border-light-outline-variant rounded bg-white focus:outline-none" />
              <input type="number" value={paddingV} onChange={(e) => setPaddingV(e.target.value)} className="absolute bottom-1 left-1/2 -translate-x-1/2 w-10 text-center font-mono text-[10px] border border-light-outline-variant rounded bg-white focus:outline-none" />
              <input type="number" value={paddingH} onChange={(e) => setPaddingH(e.target.value)} className="absolute left-1 top-1/2 -translate-y-1/2 w-10 text-center font-mono text-[10px] border border-light-outline-variant rounded bg-white focus:outline-none" />
              <input type="number" value={paddingH} onChange={(e) => setPaddingH(e.target.value)} className="absolute right-1 top-1/2 -translate-y-1/2 w-10 text-center font-mono text-[10px] border border-light-outline-variant rounded bg-white focus:outline-none" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-sm text-light-on-surface">Largura</label>
                <div className="flex h-9 rounded-lg border border-light-outline-variant overflow-hidden">
                  {['auto', '100%'].map((v, i) => (
                    <button key={v} type="button" className={`flex-1 font-label text-label-sm transition-colors duration-[120ms] ${i === 1 ? 'bg-light-surface-container-low font-semibold text-light-on-surface' : 'text-light-on-surface-variant hover:bg-light-surface-container-low'}`}>{v}</button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-sm text-light-on-surface">Alinhamento</label>
                <div className="flex h-9 rounded-lg border border-light-outline-variant overflow-hidden">
                  {['format_align_left', 'format_align_center', 'format_align_right'].map((icon, i) => (
                    <button key={icon} type="button" className={`flex-1 flex items-center justify-center font-label text-label-sm transition-colors duration-[120ms] ${i === 0 ? 'bg-light-surface-container-low text-light-on-surface' : 'text-light-on-surface-variant hover:bg-light-surface-container-low'}`}>
                      <span className="material-symbols-outlined text-[16px]">{icon}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {tab === 'avancado' && (
          <>
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">ID & Classes</span>
            <div className="flex flex-col gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-light-on-surface">ID do elemento</span>
                <input type="text" defaultValue={selected.id} className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-sm focus:border-light-primary focus:outline-none" />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-light-on-surface">Classes CSS</span>
                <input type="text" placeholder="ex: hero-section featured" className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-sm placeholder:text-light-outline focus:border-light-primary focus:outline-none" />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-light-on-surface">CSS inline</span>
                <textarea rows={4} placeholder="color: red; font-size: 18px;" className="px-3 py-2 rounded-lg border border-light-outline-variant bg-[#1e1e1e] text-[#d4d4d4] font-mono text-mono-sm placeholder:text-white/30 focus:border-light-primary focus:outline-none resize-none" />
              </label>
            </div>
          </>
        )}
      </div>

      <div className="p-4 border-t border-light-outline-variant shrink-0">
        <button type="button" className="w-full py-2.5 rounded-xl bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container active:scale-95 transition-all duration-[120ms]">
          Aplicar alterações
        </button>
      </div>
    </div>
  )
}
