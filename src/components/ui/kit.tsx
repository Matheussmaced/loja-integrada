'use client'

import { useState, useSyncExternalStore } from 'react'
import { ApiError, type Paged } from '@/lib/api'
import { cn } from '@/lib/utils'

export const inputCls =
  'w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md placeholder:text-light-outline focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-[120ms] disabled:opacity-60'

export const filterCls =
  'px-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface cursor-pointer'

export function Card({ title, actions, children, className }: { title?: string; actions?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn('bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 shadow-[0_1px_3px_rgba(0,78,52,0.06)] flex flex-col gap-4', className)}>
      {(title || actions) && (
        <div className="flex items-center justify-between gap-3">
          {title && <h2 className="font-title text-title-md text-light-on-surface">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  )
}

export function Field({ label, error, children, hint }: { label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="font-label text-label-md text-light-on-surface">{label}</span>
      {children}
      {hint && !error && <span className="font-body text-body-sm text-light-on-surface-variant">{hint}</span>}
      {error && <span className="font-body text-body-sm text-light-error">{error}</span>}
    </label>
  )
}

const btnVariants = {
  primary: 'bg-light-primary text-light-on-primary hover:bg-light-primary-container',
  secondary: 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low',
  outline: 'border border-light-primary bg-light-surface-container-lowest text-light-primary hover:bg-mint-tint',
  danger: 'border border-light-outline-variant bg-light-surface-container-lowest text-light-error hover:bg-light-error-container',
}

export function Button({
  variant = 'primary',
  icon,
  loading,
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof btnVariants; icon?: string; loading?: boolean }) {
  return (
    <button
      type="button"
      {...props}
      disabled={props.disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-label text-label-lg active:scale-95 disabled:opacity-60 disabled:active:scale-100 transition-all duration-[120ms]',
        btnVariants[variant],
        className,
      )}
    >
      {(icon || loading) && (
        <span className={cn('material-symbols-outlined text-[18px]', loading && 'animate-spin')} aria-hidden="true">
          {loading ? 'progress_activity' : icon}
        </span>
      )}
      {children}
    </button>
  )
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn('relative bg-light-surface-container-lowest rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] w-full p-6 flex flex-col gap-5 animate-scale-in max-h-[90vh] overflow-y-auto', wide ? 'max-w-2xl' : 'max-w-md')}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-light-on-surface">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Fechar" className="w-8 h-8 rounded-lg flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Stat({ label, value, color, hint }: { label: string; value: React.ReactNode; color?: string; hint?: string }) {
  return (
    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4 shadow-[0_1px_3px_rgba(0,78,52,0.06)]">
      <span className="font-label text-label-md text-light-on-surface-variant block">{label}</span>
      <span className={cn('font-headline text-headline-md tabular-nums mt-1 block', color ?? 'text-light-on-surface')}>{value}</span>
      {hint && <span className="font-body text-body-sm text-light-on-surface-variant">{hint}</span>}
    </div>
  )
}

/** Linha de tabela para carregando / erro / vazio. Retorna null quando há dados. */
export function TableState({ cols, loading, error, empty, emptyText = 'Nenhum registro encontrado.' }: { cols: number; loading?: boolean; error?: Error; empty?: boolean; emptyText?: string }) {
  if (!loading && !error && !empty) return null
  return (
    <tr>
      <td colSpan={cols} className={cn('py-12 text-center font-body text-body-md', error ? 'text-light-error' : 'text-light-on-surface-variant')}>
        {loading ? 'Carregando…' : error ? error.message : emptyText}
      </td>
    </tr>
  )
}

export function Empty({ icon = 'inbox', title, text, action }: { icon?: string; title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 py-10 text-center">
      <span className="material-symbols-outlined text-[32px] text-light-outline">{icon}</span>
      <p className="font-title text-title-md text-light-on-surface">{title}</p>
      {text && <p className="font-body text-body-sm text-light-on-surface-variant max-w-sm">{text}</p>}
      {action}
    </div>
  )
}

export function Thumb({ src, alt, size = 40 }: { src: string | null; alt: string; size?: number }) {
  return (
    <div className="rounded-lg overflow-hidden border border-light-outline-variant shrink-0 bg-light-surface-container-low flex items-center justify-center" style={{ width: size, height: size }}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- URLs arbitrárias de lojistas
        <img src={src} alt={alt} className="w-full h-full object-cover" />
      ) : (
        <span className="material-symbols-outlined text-[18px] text-light-outline" aria-hidden="true">image</span>
      )}
    </div>
  )
}

/* ---------- toast ---------- */

type Toast = { id: number; text: string; error?: boolean }
let toasts: Toast[] = []
const subs = new Set<() => void>()
const emit = () => subs.forEach((s) => s())

export function notify(text: string, error = false) {
  const id = Date.now() + Math.random()
  toasts = [...toasts, { id, text, error }]
  emit()
  setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id)
    emit()
  }, 4500)
}

export function Toaster() {
  const list = useSyncExternalStore(
    (cb) => (subs.add(cb), () => subs.delete(cb)),
    () => toasts,
    () => toasts,
  )
  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 z-[90] flex flex-col gap-2" aria-live="polite">
      {list.map((t) => (
        <div key={t.id} className={cn('px-4 py-3 rounded-lg shadow-lg font-body text-body-md max-w-sm animate-scale-in', t.error ? 'bg-light-error text-white' : 'bg-light-on-surface text-light-surface')}>
          {t.text}
        </div>
      ))}
    </div>
  )
}

/** Executa uma mutação com estado de carregamento, toast e erros de campo. */
export function useAction() {
  const [busy, setBusy] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  async function run<T>(fn: () => Promise<T>, success?: string): Promise<T | undefined> {
    setBusy(true)
    setFieldErrors({})
    try {
      const r = await fn()
      if (success) notify(success)
      return r
    } catch (e) {
      if (e instanceof ApiError && e.details && typeof e.details === 'object') setFieldErrors(e.details)
      notify(e instanceof Error ? e.message : 'Erro inesperado', true)
    } finally {
      setBusy(false)
    }
  }
  const err = (k: string) => fieldErrors[k]?.[0]
  return { run, busy, err }
}

export function Pager({ meta, onPage, noun }: { meta?: Paged<unknown>['meta']; onPage: (p: number) => void; noun: string }) {
  if (!meta) return null
  return (
    <div className="flex items-center gap-2 font-body text-body-sm text-light-on-surface-variant tabular-nums">
      <span>{meta.total} {noun}{meta.total !== 1 ? 's' : ''}</span>
      {meta.pages > 1 && (
        <>
          <button type="button" aria-label="Página anterior" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)} className="w-7 h-7 rounded-lg border border-light-outline-variant disabled:opacity-40">‹</button>
          <span>{meta.page}/{meta.pages}</span>
          <button type="button" aria-label="Próxima página" disabled={meta.page >= meta.pages} onClick={() => onPage(meta.page + 1)} className="w-7 h-7 rounded-lg border border-light-outline-variant disabled:opacity-40">›</button>
        </>
      )}
    </div>
  )
}
