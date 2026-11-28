'use client'

import { useState } from 'react'
import Link from 'next/link'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { DataTable } from '@/components/ui/DataTable'

type MarketplaceStatus = 'Conectado' | 'Inativo'

type Marketplace = {
  id: string
  code: string
  name: string
  lastSync: string
  listed: number
  orders: number
  status: MarketplaceStatus
  bgColor: string
  revenue: string
}

const allMarketplaces: Marketplace[] = [
  { id: 'mercadolivre', code: 'ML', name: 'Mercado Livre', lastSync: 'Há 4 min', listed: 482, orders: 128, status: 'Conectado', bgColor: 'bg-warning-container text-on-warning-container', revenue: 'R$ 30.510' },
  { id: 'shopee', code: 'SH', name: 'Shopee', lastSync: 'Há 9 min', listed: 364, orders: 94, status: 'Conectado', bgColor: 'bg-light-error-container text-light-on-error-container', revenue: 'R$ 15.747' },
  { id: 'amazon', code: 'AZ', name: 'Amazon', lastSync: 'Há 18 min', listed: 190, orders: 41, status: 'Conectado', bgColor: 'bg-info-container text-on-info-container', revenue: 'R$ 6.890' },
  { id: 'aliexpress', code: 'AE', name: 'AliExpress', lastSync: 'Não conectado', listed: 0, orders: 0, status: 'Inativo', bgColor: 'bg-light-surface-container text-light-on-surface-variant', revenue: '—' },
]

const listings = [
  { product: 'Vestido Linho Off-White', marketplace: 'Mercado Livre', adId: 'MLB-4829104', price: 'R$ 329,00', status: 'Sincronizado' },
  { product: 'Blazer Oversized Caramelo', marketplace: 'Amazon', adId: 'B09X7K2M1', price: 'R$ 479,00', status: 'Sincronizado' },
  { product: 'Calça Wide Leg Preta', marketplace: 'Shopee', adId: 'SPE-10294821', price: 'R$ 289,00', status: 'Erro de sincronização' },
  { product: 'Camisa Cropped Branca', marketplace: 'Mercado Livre', adId: 'MLB-5021044', price: 'R$ 189,00', status: 'Sincronizado' },
]

const syncStatusMap: Record<string, 'success' | 'error'> = {
  'Sincronizado': 'success',
  'Erro de sincronização': 'error',
}

const tableColumns = [
  { key: 'product', header: 'Produto' },
  { key: 'marketplace', header: 'Marketplace' },
  { key: 'adId', header: 'ID do anúncio' },
  { key: 'price', header: 'Preço no canal', align: 'right' as const },
  { key: 'status', header: 'Sincronização' },
  { key: 'actions', header: '' },
]

export default function MarketplacesPage() {
  const [syncing, setSyncing] = useState(false)

  function handleSyncAll() {
    setSyncing(true)
    setTimeout(() => setSyncing(false), 2000)
  }

  return (
    <>
      <PageHeader
        title="Marketplaces"
        description="Central de integrações com canais externos e sincronização de anúncios."
        actions={
          <button
            type="button"
            onClick={handleSyncAll}
            disabled={syncing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container active:scale-95 disabled:opacity-60 transition-all duration-[120ms]"
          >
            <span className={`material-symbols-outlined text-[18px] ${syncing ? 'animate-spin' : ''}`} aria-hidden="true">sync</span>
            <span>{syncing ? 'Sincronizando…' : 'Sincronizar todos'}</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch animate-fade-in">
        {allMarketplaces.map((mp) => (
          <article key={mp.id} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 shadow-[0_1px_3px_rgba(0,78,52,0.06)] flex flex-col justify-between gap-4 transition-hover">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-headline text-title-md shrink-0 ${mp.bgColor}`}>{mp.code}</div>
                <div className="min-w-0">
                  <h2 className="font-title text-title-md text-light-on-surface whitespace-nowrap">{mp.name}</h2>
                  <span className="font-body text-body-sm text-light-on-surface-variant">{mp.lastSync}</span>
                </div>
              </div>
              <StatusBadge label={mp.status} variant={mp.status === 'Conectado' ? 'success' : 'neutral'} />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-light-outline-variant">
              <div>
                <span className="font-body text-body-sm text-light-on-surface-variant block">Publicados</span>
                <span className="font-title text-title-md text-light-on-surface tabular-nums">{mp.listed}</span>
              </div>
              <div>
                <span className="font-body text-body-sm text-light-on-surface-variant block">Receita</span>
                <span className="font-title text-title-md text-light-on-surface tabular-nums">{mp.revenue}</span>
              </div>
            </div>

            <Link
              href={`/marketplaces/${mp.id}`}
              className={`w-full py-2 rounded-lg font-label text-label-md text-center transition-all duration-[120ms] active:scale-95 ${
                mp.status === 'Inativo'
                  ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                  : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
              }`}
            >
              {mp.status === 'Inativo' ? 'Conectar' : 'Gerenciar'}
            </Link>
          </article>
        ))}
      </section>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-[0_1px_3px_rgba(0,78,52,0.06)] overflow-hidden animate-fade-in">
        <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between">
          <h2 className="font-title text-title-md text-light-on-surface">Produtos publicados nos marketplaces</h2>
          <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">1.036 anúncios ativos</span>
        </div>
        <DataTable columns={tableColumns}>
          {listings.map((listing) => (
            <tr key={listing.adId} className="hover:bg-light-surface-container-low transition-colors duration-[120ms] group">
              <td className="py-3.5 px-4 font-body text-body-md text-light-on-surface">{listing.product}</td>
              <td className="py-3.5 px-4 font-body text-body-sm text-light-on-surface-variant">{listing.marketplace}</td>
              <td className="py-3.5 px-4 font-mono text-mono-sm text-light-on-surface-variant">{listing.adId}</td>
              <td className="py-3.5 px-4 font-body text-body-md text-light-on-surface text-right tabular-nums">{listing.price}</td>
              <td className="py-3.5 px-4">
                <StatusBadge label={listing.status} variant={syncStatusMap[listing.status] ?? 'neutral'} />
              </td>
              <td className="py-3.5 px-4">
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-[120ms]">
                  <button type="button" className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-primary transition-colors duration-[120ms]" title="Editar anúncio">
                    <span className="material-symbols-outlined text-[15px]">edit</span>
                  </button>
                  <button type="button" className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-primary transition-colors duration-[120ms]" title="Sincronizar">
                    <span className="material-symbols-outlined text-[15px]">sync</span>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      </section>
    </>
  )
}
