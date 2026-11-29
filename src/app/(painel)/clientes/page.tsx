'use client'

import { useDeferredValue, useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { DataTable } from '@/components/ui/DataTable'
import { Button, Empty, Pager, Stat, TableState } from '@/components/ui/kit'
import { qs, useApi } from '@/lib/api'
import { channel, date, int, money, pct, shortId } from '@/lib/format'
import type { Customer, CustomerList, OrderDto, Paged } from '@/types/api'

const tableColumns = [
  { key: 'name', header: 'Nome' },
  { key: 'email', header: 'E-mail' },
  { key: 'orders', header: 'Pedidos', align: 'right' as const },
  { key: 'total', header: 'Total gasto', align: 'right' as const },
  { key: 'lastPurchase', header: 'Última compra' },
]

function exportCsv(list: Customer[]) {
  const rows = [['nome', 'email', 'pedidos', 'total', 'ultima_compra'], ...list.map((c) => [c.name ?? '', c.email, c.orders, (c.totalCents / 100).toFixed(2).replace('.', ','), date(c.lastPurchase)])]
  const blob = new Blob(['﻿' + rows.map((r) => r.join(';')).join('\n')], { type: 'text/csv' })
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'clientes.csv' })
  a.click()
  URL.revokeObjectURL(a.href)
}

export default function ClientesPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<Customer | null>(null)
  const q = useDeferredValue(search)
  const { data, error, loading } = useApi<CustomerList>(`/customers${qs({ q, page, pageSize: 20 })}`)
  const history = useApi<Paged<OrderDto>>(selected ? `/orders${qs({ q: selected.email, pageSize: 10 })}` : null)
  const s = data?.summary
  const current = selected ?? data?.items[0] ?? null

  return (
    <>
      <PageHeader
        title="Clientes"
        description="Base unificada de compradores da loja virtual e marketplaces."
        actions={<Button variant="secondary" icon="download" disabled={!data?.items.length} onClick={() => exportCsv(data!.items)}>Exportar clientes</Button>}
      />

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        <Stat label="Total de clientes" value={int(s?.total)} />
        <Stat label="Novos clientes (30 dias)" value={int(s?.new30d)} color="text-on-success-container" />
        <Stat label="Clientes recorrentes" value={s ? `${int(s.recurring)} (${pct(s.recurring / s.total)})` : '—'} />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-[0_1px_2px_rgba(16,24,40,0.04)] overflow-hidden">
          <div className="p-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
            <input type="search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="Buscar por nome ou e-mail..." className="min-w-[240px] flex-1 max-w-xs px-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-low font-body text-body-sm focus:border-light-primary focus:outline-none" />
            <Pager meta={data?.meta} onPage={setPage} noun="cliente" />
          </div>
          <DataTable columns={tableColumns}>
            <TableState cols={5} loading={loading} error={error} empty={!data?.items.length} emptyText="Nenhum cliente ainda — eles aparecem aqui após o primeiro pedido." />
            {data?.items.map((c) => (
              <tr key={c.email} onClick={() => setSelected(c)} className={`hover:bg-light-surface-container-low cursor-pointer ${current?.email === c.email ? 'bg-mint-tint/40' : ''}`}>
                <td className="py-3.5 px-4 font-title text-title-md text-light-on-surface">{c.name}</td>
                <td className="py-3.5 px-4 font-body text-body-sm text-light-on-surface-variant">{c.email}</td>
                <td className="py-3.5 px-4 font-body text-body-md text-light-on-surface text-right tabular-nums">{c.orders}</td>
                <td className="py-3.5 px-4 font-body text-body-md text-light-on-surface text-right tabular-nums">{money(c.totalCents)}</td>
                <td className="py-3.5 px-4 font-body text-body-sm text-light-on-surface-variant tabular-nums">{date(c.lastPurchase)}</td>
              </tr>
            ))}
          </DataTable>
        </section>

        <aside className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col gap-4">
          {!current ? (
            <Empty icon="person" title="Selecione um cliente" />
          ) : (
            <>
              <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
                <div>
                  <h2 className="font-title text-title-md text-light-on-surface">{current.name}</h2>
                  <span className="font-body text-body-sm text-light-on-surface-variant">{current.email}</span>
                </div>
                <StatusBadge label={current.orders > 1 ? 'Recorrente' : 'Novo'} variant={current.orders > 1 ? 'success' : 'info'} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-light-surface-container-low">
                  <span className="font-body text-body-sm text-light-on-surface-variant block">Total gasto</span>
                  <span className="font-headline text-title-lg text-light-on-surface tabular-nums">{money(current.totalCents)}</span>
                </div>
                <div className="p-3 rounded-lg bg-light-surface-container-low">
                  <span className="font-body text-body-sm text-light-on-surface-variant block">Ticket médio</span>
                  <span className="font-headline text-title-lg text-light-on-surface tabular-nums">{money(Math.round(current.totalCents / current.orders))}</span>
                </div>
              </div>
              <div className="flex flex-col gap-2.5 pt-2 border-t border-light-outline-variant">
                <h3 className="font-label text-label-md text-light-on-surface">Histórico de compras</h3>
                {!selected && <p className="font-body text-body-sm text-light-on-surface-variant">Clique no cliente para ver os pedidos.</p>}
                {history.data?.items.map((o) => (
                  <div key={o.id} className="flex items-center justify-between py-2 border-b border-light-outline-variant last:border-0">
                    <div>
                      <span className="font-mono text-mono-sm text-light-on-surface block">{shortId(o.id)} · {channel[o.source]?.label}</span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">{date(o.createdAt)} · {o.items.length} {o.items.length === 1 ? 'item' : 'itens'}</span>
                    </div>
                    <span className="font-title text-title-md text-light-on-surface tabular-nums">{money(o.totalCents)}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </aside>
      </div>
    </>
  )
}
