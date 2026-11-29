'use client'

import { Suspense, useEffect } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { ListingsTable } from '@/components/marketplaces/ListingsTable'
import { Button, notify, useAction } from '@/components/ui/kit'
import { api, revalidate, useApi } from '@/lib/api'
import { ago, channel, money } from '@/lib/format'
import type { AccountDto, Dashboard, ListingRow, ProviderDto } from '@/types/api'

function MarketplacesPage() {
  const params = useSearchParams()
  const providers = useApi<ProviderDto[]>('/marketplaces')
  const accounts = useApi<AccountDto[]>('/marketplaces/accounts')
  const listings = useApi<ListingRow[]>('/marketplaces/listings')
  const { data: dash } = useApi<Dashboard>('/dashboard?days=30')
  const { run, busy } = useAction()

  useEffect(() => {
    const ok = params.get('conectado')
    if (ok) notify(`Conta ${ok.replace('-', ' ')} conectada com sucesso`)
  }, [params])

  const active = (accounts.data ?? []).filter((a) => a.active)

  async function syncAll() {
    const res = await run(() => Promise.all(active.map((a) => api.post<{ synced: number }>(`/marketplaces/accounts/${a.id}/sync`))))
    if (res) notify(`${res.reduce((s, r) => s + r.synced, 0)} anúncio(s) sincronizado(s)`)
    revalidate('/marketplaces/listings')
  }

  return (
    <>
      <PageHeader
        title="Marketplaces"
        description="Central de integrações com canais externos e sincronização de anúncios."
        actions={<Button icon="sync" loading={busy} disabled={!active.length} onClick={syncAll}>{busy ? 'Sincronizando…' : 'Sincronizar todos'}</Button>}
      />

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        {providers.data?.map((mp) => {
          const acc = active.find((a) => a.provider === mp.provider)
          const c = channel[mp.provider]
          const revenue = dash?.bySource.find((s) => s.source === mp.provider)?.totalCents
          return (
            <article key={mp.provider} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 shadow-[0_1px_3px_rgba(0,78,52,0.06)] flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-headline text-title-md shrink-0 ${c.color}`}>{c.code}</div>
                  <div className="min-w-0">
                    <h2 className="font-title text-title-md text-light-on-surface whitespace-nowrap">{mp.label}</h2>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {acc ? `Atualizado ${ago(acc.updatedAt).toLowerCase()}` : mp.configured ? 'Não conectado' : 'App não configurado'}
                    </span>
                  </div>
                </div>
                <StatusBadge label={acc ? 'Conectado' : 'Inativo'} variant={acc ? 'success' : 'neutral'} />
              </div>
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-light-outline-variant">
                <div>
                  <span className="font-body text-body-sm text-light-on-surface-variant block">Publicados</span>
                  <span className="font-title text-title-md text-light-on-surface tabular-nums">{acc?._count.listings ?? 0}</span>
                </div>
                <div>
                  <span className="font-body text-body-sm text-light-on-surface-variant block">Receita (30d)</span>
                  <span className="font-title text-title-md text-light-on-surface tabular-nums">{revenue ? money(revenue) : '—'}</span>
                </div>
              </div>
              <Link
                href={`/marketplaces/${mp.slug}`}
                className={`w-full py-2 rounded-lg font-label text-label-md text-center active:scale-95 transition-all duration-[120ms] ${acc ? 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low' : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'}`}
              >
                {acc ? 'Gerenciar' : 'Conectar'}
              </Link>
            </article>
          )
        })}
      </section>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-[0_1px_3px_rgba(0,78,52,0.06)] overflow-hidden">
        <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between">
          <h2 className="font-title text-title-md text-light-on-surface">Produtos publicados nos marketplaces</h2>
          <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            {listings.data?.filter((l) => l.status === 'PUBLISHED').length ?? 0} anúncios ativos
          </span>
        </div>
        <ListingsTable rows={listings.data} loading={listings.loading} error={listings.error} />
      </section>
    </>
  )
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <MarketplacesPage />
    </Suspense>
  )
}
