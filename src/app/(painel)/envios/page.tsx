'use client'

import { useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { DataTable } from '@/components/ui/DataTable'
import { Pager, Stat, TableState, filterCls } from '@/components/ui/kit'
import { OrderModal } from '@/components/orders/OrderModal'
import { qs, useApi } from '@/lib/api'
import { channel, date, int, shippingStatus, shortId } from '@/lib/format'
import type { OrderDto, Paged } from '@/types/api'

type OrderList = Paged<OrderDto> & { counts: Record<string, number> }
const LATE_DAYS = 10
const isLate = (o: OrderDto) => o.status === 'SHIPPED' && Date.now() - new Date(o.updatedAt).getTime() > LATE_DAYS * 86_400_000

const tableColumns = [
  { key: 'order', header: 'Pedido' },
  { key: 'customer', header: 'Cliente' },
  { key: 'channel', header: 'Canal' },
  { key: 'tracking', header: 'Código de rastreamento' },
  { key: 'sent', header: 'Última atualização' },
  { key: 'status', header: 'Status' },
]

export default function EnviosPage() {
  const [status, setStatus] = useState('PAID')
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState<OrderDto | null>(null)
  const { data, error, loading } = useApi<OrderList>(`/orders${qs({ status, page, pageSize: 20 })}`)
  const c = data?.counts ?? {}

  return (
    <>
      <PageHeader title="Central de envios" description="Acompanhe a expedição e informe o rastreio dos pedidos pagos." />

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <Stat label="Aguardando envio" value={int(c.PAID ?? 0)} color="text-warning" />
        <Stat label="Em trânsito" value={int(c.SHIPPED ?? 0)} color="text-info" />
        <Stat label="Entregues" value={int(c.DELIVERED ?? 0)} color="text-on-success-container" />
        <Stat label="Atrasados (nesta página)" value={int(data?.items.filter(isLate).length ?? 0)} color="text-light-error" hint={`Em trânsito há mais de ${LATE_DAYS} dias`} />
      </section>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-[0_1px_2px_rgba(16,24,40,0.04)] overflow-hidden">
        <div className="p-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
          <select aria-label="Filtrar por status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }} className={filterCls}>
            <option value="PAID">Aguardando envio</option>
            <option value="SHIPPED">Em trânsito</option>
            <option value="DELIVERED">Entregues</option>
          </select>
          <Pager meta={data?.meta} onPage={setPage} noun="envio" />
        </div>
        <DataTable columns={tableColumns}>
          <TableState cols={6} loading={loading} error={error} empty={!data?.items.length} emptyText="Nenhum envio neste status." />
          {data?.items.map((o) => {
            const late = isLate(o)
            return (
              <tr key={o.id} onClick={() => setOpen(o)} className="hover:bg-light-surface-container-low cursor-pointer">
                <td className="py-3.5 px-4 font-mono text-mono-sm tabular-nums">{shortId(o.id)}</td>
                <td className="py-3.5 px-4 font-body text-body-md">{o.customerName}</td>
                <td className="py-3.5 px-4 font-body text-body-sm text-light-on-surface-variant">{channel[o.source]?.label}</td>
                <td className="py-3.5 px-4 font-mono text-mono-sm text-light-on-surface-variant">{o.trackingCode ?? (o.status === 'PAID' ? 'Clique para informar' : '—')}</td>
                <td className={`py-3.5 px-4 font-body text-body-sm tabular-nums ${late ? 'text-light-error' : 'text-light-on-surface-variant'}`}>{date(o.updatedAt)}</td>
                <td className="py-3.5 px-4"><StatusBadge label={late ? 'Atrasado' : shippingStatus[o.status][0]} variant={late ? 'error' : shippingStatus[o.status][1]} /></td>
              </tr>
            )
          })}
        </DataTable>
      </section>

      {open && <OrderModal order={open} onClose={() => setOpen(null)} />}
    </>
  )
}
