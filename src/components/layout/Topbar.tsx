'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { TourButton } from '@/components/tour/TourButton'
import { api, useApi } from '@/lib/api'
import type { MeDto } from '@/types/api'

const roleLabel: Record<string, string> = { ADMIN: 'Administrador', SELLER: 'Vendedor', DISTRIBUTOR: 'Distribuidor' }

export function Topbar() {
  const router = useRouter()
  const { data: me } = useApi<MeDto>('/auth/me')
  const [open, setOpen] = useState(false)
  const initials = me?.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase() ?? '··'

  async function logout() {
    await api.post('/auth/logout')
    window.location.href = '/login'
  }

  return (
    <header className="sticky top-0 z-30 h-16 bg-light-surface-container-lowest border-b border-light-outline-variant px-6 flex items-center justify-between gap-4">
      <form
        className="flex-1 max-w-md"
        onSubmit={(e) => {
          e.preventDefault()
          const q = new FormData(e.currentTarget).get('q')
          if (q) router.push(`/produtos?q=${encodeURIComponent(String(q))}`)
        }}
      >
        <label className="relative flex items-center">
          <span className="sr-only">Pesquisar</span>
          <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3 pointer-events-none" aria-hidden="true">search</span>
          <input
            type="search"
            name="q"
            placeholder="Pesquisar produtos por nome ou SKU..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-light-on-surface placeholder:text-light-outline font-body text-body-md focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          />
        </label>
      </form>
      <div className="flex items-center gap-2.5">
        <TourButton />
        <div className="h-6 w-px bg-light-outline-variant mx-1" />
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-lg hover:bg-light-surface-container-low transition-colors duration-[120ms]"
          >
            <span className="w-8 h-8 rounded-full bg-light-surface-container flex items-center justify-center font-label text-label-sm text-light-on-surface-variant border border-light-outline-variant">
              {initials}
            </span>
            <span className="hidden sm:flex flex-col items-start">
              <span className="font-label text-label-md text-light-on-surface whitespace-nowrap">{me?.name ?? 'Carregando…'}</span>
              {me && <span className="font-body text-body-sm text-light-on-surface-variant leading-none">{roleLabel[me.role]}</span>}
            </span>
            <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant" aria-hidden="true">expand_more</span>
          </button>
          {open && (
            <div className="absolute right-0 top-full mt-1 w-56 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-[0_4px_16px_rgba(0,0,0,0.08)] z-50 overflow-hidden animate-scale-in">
              <div className="px-3 py-2.5 border-b border-light-outline-variant">
                <p className="font-label text-label-md text-light-on-surface truncate">{me?.email}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">{me?.subscription?.plan.name ?? 'Sem plano ativo'}</p>
              </div>
              <Link href="/configuracoes" onClick={() => setOpen(false)} className="flex items-center gap-2 px-3 py-2.5 font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low">
                <span className="material-symbols-outlined text-[18px]">settings</span> Configurações
              </Link>
              <button type="button" onClick={logout} className="w-full flex items-center gap-2 px-3 py-2.5 font-label text-label-md text-light-error hover:bg-light-error-container">
                <span className="material-symbols-outlined text-[18px]">logout</span> Sair
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
