'use client'

import { useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { DataTable } from '@/components/ui/DataTable'
import { SalesChart } from '@/components/ui/SalesChart'
import { TableState, filterCls } from '@/components/ui/kit'
import { useApi } from '@/lib/api'
import { channel, int, money, trend } from '@/lib/format'
import type { Dashboard } from '@/types/api'

const tableColumns = [
  { key: 'product', header: 'Produto' },
  { key: 'leader', header: 'Canal líder' },
  { key: 'units', header: 'Unidades', align: 'right' as const },
  { key: 'revenue', header: 'Receita gerada', align: 'right' as const },
]

export default function AnalisesPage() {
  const [days, setDays] = useState(30)
  const { data, error, loading } = useApi<Dashboard>(`/dashboard?days=${days}`)
  const total = data?.bySource.reduce((s, c) => s + c.totalCents, 0) || 1
  const kpis = [
    { label: `Faturamento bruto (${days}d)`, value: money(data?.revenueCents), trend: data?.revenueTrend },
    { label: 'Pedidos pagos', value: int(data?.orders), trend: data?.ordersTrend },
    { label: 'Ticket médio', value: money(data?.avgTicketCents), trend: undefined },
  ]

  return (
    <>
      <PageHeader
        title="Análises e relatórios"
        description="Desempenho financeiro, vendas por canal e produtos líderes."
        actions={
          <select aria-label="Período" value={days} onChange={(e) => setDays(Number(e.target.value))} className={filterCls}>
            <option value={7}>Últimos 7 dias</option>
            <option value={30}>Últimos 30 dias</option>
            <option value={90}>Últimos 90 dias</option>
            <option value={365}>Últimos 12 meses</option>
          </select>
        }
      />

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <span className="font-label text-label-md text-light-on-surface-variant block">{kpi.label}</span>
            <div className="flex items-baseline gap-2.5 mt-1">
              <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">{loading ? '…' : kpi.value}</span>
              {kpi.trend != null && <span className={`font-label text-label-sm tabular-nums ${kpi.trend >= 0 ? 'text-on-success-container' : 'text-light-error'}`}>{trend(kpi.trend)}</span>}
            </div>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col gap-4">
          <h2 className="font-title text-title-md text-light-on-surface">Faturamento ao longo do tempo</h2>
          {error ? <p className="text-light-error">{error.message}</p> : <SalesChart series={data?.series ?? []} />}
          {days > 31 && <p className="font-body text-body-sm text-light-on-surface-variant">O gráfico mostra os últimos 31 dias.</p>}
        </div>

        <div className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col gap-4">
          <h2 className="font-title text-title-md text-light-on-surface">Comparação entre canais</h2>
          <div className="flex flex-col gap-3.5">
            {!data?.bySource.length && <p className="font-body text-body-sm text-light-on-surface-variant">Nenhuma venda no período.</p>}
            {data?.bySource.map((ch) => {
              const pct = Math.round((ch.totalCents / total) * 100)
              return (
                <div key={ch.source}>
                  <div className="flex justify-between font-label text-label-sm mb-1">
                    <span className="text-light-on-surface">{channel[ch.source]?.label} · {ch.orders} pedido(s)</span>
                    <span className="tabular-nums text-light-on-surface">{pct}% · {money(ch.totalCents)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-light-surface-container overflow-hidden">
                    <div className={`h-full ${channel[ch.source]?.bar} rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-[0_1px_2px_rgba(16,24,40,0.04)] overflow-hidden">
        <div className="px-5 py-4 border-b border-light-outline-variant">
          <h2 className="font-title text-title-md text-light-on-surface">Produtos mais vendidos</h2>
        </div>
        <DataTable columns={tableColumns}>
          <TableState cols={4} loading={loading} error={error} empty={!data?.topProducts.length} emptyText="Nenhuma venda no período." />
          {data?.topProducts.map((p) => (
            <tr key={p.productId ?? p.title}>
              <td className="py-3 px-4 font-body text-body-md text-light-on-surface">{p.title}</td>
              <td className="py-3 px-4 font-body text-body-sm text-light-on-surface-variant">{p.leader ? channel[p.leader]?.label : '—'}</td>
              <td className="py-3 px-4 font-body text-body-md text-light-on-surface text-right tabular-nums">{int(p.quantity)}</td>
              <td className="py-3 px-4 font-title text-title-md text-light-on-surface text-right tabular-nums">{money(p.revenueCents)}</td>
            </tr>
          ))}
        </DataTable>
      </section>
    </>
  )
}
