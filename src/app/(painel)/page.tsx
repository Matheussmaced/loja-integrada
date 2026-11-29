'use client'

import { useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { KpiCard } from '@/components/ui/KpiCard'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { DataTable } from '@/components/ui/DataTable'
import { SalesChart } from '@/components/ui/SalesChart'
import { TableState, filterCls } from '@/components/ui/kit'
import { useApi } from '@/lib/api'
import { channel, int, money, paymentStatus, shippingStatus, shortId, trend } from '@/lib/format'
import type { Dashboard, MeDto } from '@/types/api'

const tableColumns = [
  { key: 'id', header: 'Pedido' },
  { key: 'customer', header: 'Cliente' },
  { key: 'channel', header: 'Canal' },
  { key: 'value', header: 'Valor', align: 'right' as const },
  { key: 'payment', header: 'Pagamento' },
  { key: 'shipping', header: 'Envio' },
]

const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'
}
const noop = () => () => {}

/** Hora só existe no navegador: no prerender usa "Olá". */
const useGreeting = () => useSyncExternalStore(noop, greeting, () => 'Olá')

export default function DashboardPage() {
  const [days, setDays] = useState(7)
  const hello = useGreeting()
  const { data: me } = useApi<MeDto>('/auth/me')
  const { data, error, loading } = useApi<Dashboard>(`/dashboard?days=${days}`)
  const t = (v?: number | null) => ({ trend: trend(v), trendUp: (v ?? 0) >= 0 })
  const totalBySource = data?.bySource.reduce((s, c) => s + c.totalCents, 0) || 1

  return (
    <>
      <PageHeader
        title={`${hello}${me ? `, ${me.name.split(' ')[0]}` : ''}`}
        description="Veja o resumo da sua operação."
        actions={
          <select aria-label="Período" value={days} onChange={(e) => setDays(Number(e.target.value))} className={filterCls}>
            <option value={7}>Últimos 7 dias</option>
            <option value={30}>Últimos 30 dias</option>
            <option value={90}>Últimos 90 dias</option>
          </select>
        }
      />

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <KpiCard label="Vendas totais" value={loading ? '…' : money(data?.revenueCents)} icon="trending_up" {...t(data?.revenueTrend)} />
        <KpiCard label="Pedidos" value={loading ? '…' : int(data?.orders)} icon="shopping_bag" {...t(data?.ordersTrend)} />
        <KpiCard label="Produtos cadastrados" value={loading ? '…' : int(data?.products)} icon="inventory_2" />
        <KpiCard label="Clientes" value={loading ? '…' : int(data?.customers)} icon="person" {...t(data?.customersTrend)} />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col gap-4">
          <div>
            <h2 className="font-title text-title-md text-light-on-surface">Vendas nos últimos {days} dias</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">Receita consolidada de todos os canais (pedidos pagos)</p>
          </div>
          {error ? <p className="text-light-error">{error.message}</p> : <SalesChart series={data?.series ?? []} />}
        </div>

        <div className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col gap-4">
          <h2 className="font-title text-title-md text-light-on-surface">Vendas por canal</h2>
          <div className="flex flex-col gap-3.5">
            {!data?.bySource.length && <p className="font-body text-body-sm text-light-on-surface-variant">Nenhuma venda no período.</p>}
            {data?.bySource.map((ch) => {
              const pct = Math.round((ch.totalCents / totalBySource) * 100)
              const c = channel[ch.source]
              return (
                <div key={ch.source}>
                  <div className="flex justify-between font-label text-label-sm mb-1">
                    <span className="text-light-on-surface">{c?.label ?? ch.source}</span>
                    <span className="tabular-nums text-light-on-surface">{pct}% · {money(ch.totalCents)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-light-surface-container overflow-hidden">
                    <div className={`h-full ${c?.bar ?? 'bg-light-primary'} rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-[0_1px_2px_rgba(16,24,40,0.04)] overflow-hidden">
        <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between">
          <h2 className="font-title text-title-md text-light-on-surface">Pedidos recentes</h2>
          <Link href="/pedidos" className="font-label text-label-sm text-light-primary hover:underline">Ver todos</Link>
        </div>
        <DataTable columns={tableColumns}>
          <TableState cols={6} loading={loading} error={error} empty={data?.recentOrders.length === 0} emptyText="Nenhum pedido ainda." />
          {data?.recentOrders.map((order) => (
            <tr key={order.id} className="hover:bg-light-surface-container-low transition-colors duration-[120ms]">
              <td className="py-3.5 px-4 font-mono text-mono-sm text-light-on-surface tabular-nums">{shortId(order.id)}</td>
              <td className="py-3.5 px-4 font-body text-body-md text-light-on-surface">{order.customerName}</td>
              <td className="py-3.5 px-4 font-body text-body-sm text-light-on-surface-variant">{channel[order.source]?.label}</td>
              <td className="py-3.5 px-4 font-body text-body-md text-light-on-surface text-right tabular-nums">{money(order.totalCents)}</td>
              <td className="py-3.5 px-4">
                <StatusBadge label={paymentStatus[order.status][0]} variant={paymentStatus[order.status][1]} />
              </td>
              <td className="py-3.5 px-4">
                <StatusBadge label={shippingStatus[order.status][0]} variant={shippingStatus[order.status][1]} />
              </td>
            </tr>
          ))}
        </DataTable>
      </section>
    </>
  )
}
