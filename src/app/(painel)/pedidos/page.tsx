'use client'

import { useDeferredValue, useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { DataTable } from '@/components/ui/DataTable'
import { Button, Pager, TableState, filterCls } from '@/components/ui/kit'
import { OrderModal } from '@/components/orders/OrderModal'
import { qs, useApi } from '@/lib/api'
import { channel, date, int, money, paymentStatus, shippingStatus, shortId } from '@/lib/format'
import type { OrderDto, Paged } from '@/types/api'

const counters = [
  { label: 'Todos os pedidos', status: '' },
  { label: 'Aguardando pagamento', status: 'PENDING' },
  { label: 'Aguardando envio', status: 'PAID' },
  { label: 'Enviados', status: 'SHIPPED' },
  { label: 'Entregues', status: 'DELIVERED' },
]

const tableColumns = [
  { key: 'id', header: 'Pedido' },
  { key: 'customer', header: 'Cliente' },
  { key: 'channel', header: 'Canal de origem' },
  { key: 'date', header: 'Data' },
  { key: 'value', header: 'Valor', align: 'right' as const },
  { key: 'payment', header: 'Pagamento' },
  { key: 'shipping', header: 'Envio' },
]

type OrderList = Paged<OrderDto> & { counts: Record<string, number> }

function exportCsv(orders: OrderDto[]) {
  const rows = [['pedido', 'cliente', 'email', 'canal', 'data', 'valor', 'status']].concat(
    orders.map((o) => [shortId(o.id), o.customerName, o.customerEmail, channel[o.source]?.label, date(o.createdAt), (o.totalCents / 100).toFixed(2).replace('.', ','), o.status]),
  )
  const blob = new Blob(['﻿' + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n')], { type: 'text/csv' })
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'pedidos.csv' })
  a.click()
  URL.revokeObjectURL(a.href)
}

export default function PedidosPage() {
  const [status, setStatus] = useState('')
  const [source, setSource] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState<OrderDto | null>(null)
  const q = useDeferredValue(search)
  const { data, error, loading } = useApi<OrderList>(`/orders${qs({ status, source, q, page, pageSize: 20 })}`)
  const counts = data?.counts ?? {}
  const total = Object.values(counts).reduce((s, n) => s + n, 0)
  const filter = (fn: (v: string) => void) => (v: string) => { fn(v); setPage(1) }

  return (
    <>
      <PageHeader
        title="Pedidos"
        description="Gerencie os pedidos de todos os seus canais de venda."
        actions={<Button variant="secondary" icon="download" disabled={!data?.items.length} onClick={() => exportCsv(data!.items)}>Exportar pedidos</Button>}
      />

      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 items-stretch">
        {counters.map((s) => {
          const active = status === s.status
          return (
            <button
              type="button"
              key={s.label}
              onClick={() => filter(setStatus)(s.status)}
              className={`text-left bg-light-surface-container-lowest border rounded-lg p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] ${active ? 'border-light-primary' : 'border-light-outline-variant hover:border-light-outline'}`}
            >
              <span className={`font-label text-label-sm block ${active ? 'text-light-primary' : 'text-light-on-surface-variant'}`}>{s.label}</span>
              <span className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1 block">{int(s.status ? counts[s.status] ?? 0 : total)}</span>
            </button>
          )
        })}
      </section>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-[0_1px_2px_rgba(16,24,40,0.04)] overflow-hidden">
        <div className="p-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            <div className="relative min-w-[240px] flex-1 max-w-xs">
              <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true">search</span>
              <input type="search" value={search} onChange={(e) => filter(setSearch)(e.target.value)} placeholder="Buscar por cliente ou e-mail..." className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-light-on-surface placeholder:text-light-outline font-body text-body-sm focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none" />
            </div>
            <select aria-label="Filtrar por status" value={status} onChange={(e) => filter(setStatus)(e.target.value)} className={filterCls}>
              <option value="">Status: Todos</option>
              {counters.slice(1).map((c) => <option key={c.status} value={c.status}>{c.label}</option>)}
              <option value="CANCELED">Cancelados</option>
            </select>
            <select aria-label="Filtrar por canal" value={source} onChange={(e) => filter(setSource)(e.target.value)} className={filterCls}>
              <option value="">Canal: Todos</option>
              {Object.entries(channel).map(([k, c]) => <option key={k} value={k}>{c.label}</option>)}
            </select>
          </div>
          <Pager meta={data?.meta} onPage={setPage} noun="pedido" />
        </div>
        <DataTable columns={tableColumns}>
          <TableState cols={7} loading={loading} error={error} empty={!data?.items.length} emptyText="Nenhum pedido encontrado." />
          {data?.items.map((order) => (
            <tr key={order.id} onClick={() => setOpen(order)} className="hover:bg-light-surface-container-low transition-colors duration-[120ms] cursor-pointer">
              <td className="py-3.5 px-4 font-mono text-mono-sm text-light-on-surface tabular-nums">{shortId(order.id)}</td>
              <td className="py-3.5 px-4 font-body text-body-md text-light-on-surface">{order.customerName}</td>
              <td className="py-3.5 px-4 font-body text-body-sm text-light-on-surface-variant">{channel[order.source]?.label}</td>
              <td className="py-3.5 px-4 font-body text-body-sm text-light-on-surface-variant tabular-nums">{date(order.createdAt)}</td>
              <td className="py-3.5 px-4 font-body text-body-md text-light-on-surface text-right tabular-nums">{money(order.totalCents)}</td>
              <td className="py-3.5 px-4"><StatusBadge label={paymentStatus[order.status][0]} variant={paymentStatus[order.status][1]} /></td>
              <td className="py-3.5 px-4"><StatusBadge label={shippingStatus[order.status][0]} variant={shippingStatus[order.status][1]} /></td>
            </tr>
          ))}
        </DataTable>
      </section>

      {open && <OrderModal order={open} onClose={() => setOpen(null)} />}
    </>
  )
}
