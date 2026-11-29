'use client'

import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { common, findTour, normalize } from './tours'

type Step = { el: Element | null; title: string; text: string }

const SELECTOR = 'main h1, main h2, main h3, main label, main button, main table, main [data-tour]'

/** Texto "próprio" do elemento (label sem o valor do input, botão sem ícone). */
function ownText(el: Element) {
  const tour = el.getAttribute('data-tour')
  if (tour) return tour
  const first = el.matches('label') ? el.querySelector('span, p') ?? el : el
  const clone = first.cloneNode(true) as Element
  clone.querySelectorAll('.material-symbols-outlined, input, select, textarea, svg').forEach((n) => n.remove())
  return (clone.textContent ?? el.getAttribute('aria-label') ?? '').split('\n')[0]
}

function visible(el: Element) {
  const r = el.getBoundingClientRect()
  return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'
}

function buildSteps(pathname: string): Step[] {
  const tour = findTour(pathname)
  const dict = { ...common, ...tour?.steps }
  const steps: Step[] = [
    { el: document.querySelector('main h1'), title: tour?.title ?? 'Esta página', text: tour?.intro ?? 'Visão geral da página.' },
  ]
  const seen = new Set<string>()
  document.querySelectorAll(SELECTOR).forEach((el) => {
    if (el.matches('h1') || !visible(el)) return
    const label = ownText(el).trim()
    const key = normalize(label)
    if (!key || seen.has(key)) return
    let text = dict[key]
    if (!text && el.matches('table')) text = 'Lista de registros. Clique em uma linha para ver os detalhes.'
    if (!text && el.querySelector('input[type=checkbox], input[type=radio]')) text = `Marque para ativar "${label}".`
    if (!text && el.matches('label')) text = `Preencha o campo "${label}".`
    if (!text) return
    seen.add(key)
    steps.push({ el, title: el.matches('table') ? 'Tabela' : label, text })
  })
  return steps
}

/** Montado só quando aberto: os passos são lidos do DOM atual da página. */
export function PageTour({ onClose }: { onClose: () => void }) {
  const open = true
  const pathname = usePathname()
  const [steps] = useState<Step[]>(() => buildSteps(pathname))
  const [i, setI] = useState(0)
  const [rect, setRect] = useState<DOMRect | null>(null)

  const step = steps[i]

  const measure = useCallback(() => setRect(step?.el?.getBoundingClientRect() ?? null), [step])

  useLayoutEffect(() => {
    if (!open || !step) return
    step.el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    const t = setTimeout(measure, 300)
    const raf = requestAnimationFrame(measure)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, true)
    return () => {
      clearTimeout(t)
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure, true)
    }
  }, [open, step, measure])

  const next = useCallback(() => (i < steps.length - 1 ? setI(i + 1) : onClose()), [i, steps.length, onClose])
  const prev = useCallback(() => setI((v) => Math.max(0, v - 1)), [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight' || e.key === 'Enter') next()
      if (e.key === 'ArrowLeft') prev()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, next, prev, onClose])

  if (!open || !step) return null

  const pad = 6
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1024
  const vh = typeof window !== 'undefined' ? window.innerHeight : 768
  const below = !rect || rect.bottom + 200 < vh
  const tipStyle: React.CSSProperties = rect
    ? {
        left: Math.min(Math.max(12, rect.left), vw - 352),
        top: below ? rect.bottom + pad + 10 : undefined,
        bottom: below ? undefined : vh - rect.top + pad + 10,
      }
    : { left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }

  return (
    <div className="fixed inset-0 z-[100]" role="dialog" aria-modal="true" aria-label="Tutorial da página">
      {rect ? (
        <div
          className="absolute rounded-lg ring-2 ring-brand-emerald transition-all duration-200 pointer-events-none"
          style={{
            left: rect.left - pad,
            top: rect.top - pad,
            width: rect.width + pad * 2,
            height: rect.height + pad * 2,
            boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.6)',
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-slate-900/60" />
      )}
      <div className="absolute inset-0" onClick={onClose} />

      <div
        className="absolute w-[340px] max-w-[calc(100vw-24px)] rounded-lg bg-white text-slate-900 shadow-xl p-4 flex flex-col gap-3"
        style={tipStyle}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-headline text-base font-semibold">{step.title}</h2>
          <span className="text-xs text-slate-500 whitespace-nowrap">
            {i + 1} / {steps.length}
          </span>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed">{step.text}</p>
        <div className="flex items-center justify-between gap-2">
          <button type="button" onClick={onClose} className="text-sm text-slate-500 hover:text-slate-800">
            Pular
          </button>
          <div className="flex gap-2">
            {i > 0 && (
              <button type="button" onClick={prev} className="px-3 py-1.5 text-sm rounded-md border border-slate-300 hover:bg-slate-50">
                Voltar
              </button>
            )}
            <button
              type="button"
              onClick={next}
              autoFocus
              className="px-3 py-1.5 text-sm rounded-md bg-emerald-600 text-white hover:bg-emerald-700"
            >
              {i < steps.length - 1 ? 'Próximo' : 'Concluir'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
