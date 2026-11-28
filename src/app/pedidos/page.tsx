import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { DataTable } from '@/components/ui/DataTable'

const statusCounters = [
  { label: 'Todos os pedidos', value: '1.248', active: true },
  { label: 'Aguardando pagamento', value: '18' },
  { label: 'Em processamento', value: '24' },
  { label: 'Enviados', value: '96' },
  { label: 'Entregues', value: '1.110' },
]

const orders = [
  { id: '#1032', customer: 'Mariana Costa', channel: 'Loja virtual', date: '18/05/2025', value: 'R$ 329,00', payment: 'Pago', processing: 'Atendido', shipping: 'Em trânsito' },
  { id: '#1031', customer: 'Rafael Mendes', channel: 'Mercado Livre', date: '18/05/2025', value: 'R$ 189,90', payment: 'Pago', processing: 'Atendido', shipping: 'Em trânsito' },
  { id: '#1030', customer: 'Camila Almeida', channel: 'Loja virtual', date: '17/05/2025', value: 'R$ 489,00', payment: 'Pago', processing: 'Atendido', shipping: 'Entregue' },
  { id: '#1029', customer: 'Lucas Ferreira', channel: 'Shopee', date: '17/05/2025', value: 'R$ 245,00', payment: 'Aguardando', processing: 'Pendente', shipping: 'Aguardando envio' },
  { id: '#1028', customer: 'Ana Lima', channel: 'Amazon', date: '16/05/2025', value: 'R$ 890,00', payment: 'Pago', processing: 'Atendido', shipping: 'Entregue' },
  { id: '#1027', customer: 'Bruno Silveira', channel: 'Loja virtual', date: '16/05/2025', value: 'R$ 158,00', payment: 'Pago', processing: 'Em processamento', shipping: 'Aguardando envio' },
]

const shippingMap: Record<string, 'success' | 'info' | 'warning' | 'error' | 'neutral'> = {
  'Entregue': 'success',
  'Em trânsito': 'info',
  'Aguardando envio': 'warning',
  'Atrasado': 'error',
}

const paymentMap: Record<string, 'success' | 'warning' | 'neutral'> = {
  'Pago': 'success',
  'Aguardando': 'warning',
}

const processingMap: Record<string, 'success' | 'info' | 'warning' | 'neutral'> = {
  'Atendido': 'success',
  'Em processamento': 'info',
  'Pendente': 'warning',
}

const tableColumns = [
  { key: 'id', header: 'Pedido' },
  { key: 'customer', header: 'Cliente' },
  { key: 'channel', header: 'Canal de origem' },
  { key: 'date', header: 'Data' },
  { key: 'value', header: 'Valor', align: 'right' as const },
  { key: 'payment', header: 'Pagamento' },
  { key: 'processing', header: 'Processamento' },
  { key: 'shipping', header: 'Envio' },
]

export default function PedidosPage() {
  return (
    <>
      <PageHeader
        title="Pedidos"
        description="Gerencie os pedidos de todos os seus canais de venda."
        actions={
          <>
            <button type="button" className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-[120ms]">
              <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant" aria-hidden="true">calendar_today</span>
              <span className="font-label text-label-md">Últimos 30 dias</span>
              <span className="material-symbols-outlined text-[16px] text-light-on-surface-variant" aria-hidden="true">expand_more</span>
            </button>
            <button type="button" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-[120ms]">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">download</span>
              <span className="font-label text-label-lg">Exportar pedidos</span>
            </button>
          </>
        }
      />

      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 items-stretch">
        {statusCounters.map((s) => (
          <div
            key={s.label}
            className={`bg-light-surface-container-lowest border rounded-lg p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] ${s.active ? 'border-light-primary' : 'border-light-outline-variant'}`}
          >
            <span className={`font-label text-label-sm block ${s.active ? 'text-light-primary' : 'text-light-on-surface-variant'}`}>{s.label}</span>
            <span className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1 block">{s.value}</span>
          </div>
        ))}
      </section>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-[0_1px_2px_rgba(16,24,40,0.04)] overflow-hidden">
        <div className="p-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            <div className="relative min-w-[240px] flex-1 max-w-xs">
              <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true">search</span>
              <input type="search" placeholder="Buscar por nº ou cliente..." className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-light-on-surface placeholder:text-light-outline font-body text-body-sm focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary" />
            </div>
            <select aria-label="Filtrar por status" className="px-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface">
              <option>Status: Todos</option>
              <option>Aguardando pagamento</option>
              <option>Em processamento</option>
              <option>Enviados</option>
              <option>Entregues</option>
            </select>
            <select aria-label="Filtrar por canal" className="px-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface">
              <option>Canal: Todos</option>
              <option>Loja virtual</option>
              <option>Mercado Livre</option>
              <option>Shopee</option>
              <option>Amazon</option>
            </select>
          </div>
          <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">Mostrando 1–6 de 1.248 pedidos</span>
        </div>
        <DataTable columns={tableColumns}>
          {orders.map((order) => (
            <tr key={order.id} className="hover:bg-light-surface-container-low transition-colors duration-[120ms]">
              <td className="py-3.5 px-4 font-mono text-mono-sm text-light-on-surface tabular-nums">{order.id}</td>
              <td className="py-3.5 px-4 font-body text-body-md text-light-on-surface">{order.customer}</td>
              <td className="py-3.5 px-4 font-body text-body-sm text-light-on-surface-variant">{order.channel}</td>
              <td className="py-3.5 px-4 font-body text-body-sm text-light-on-surface-variant tabular-nums">{order.date}</td>
              <td className="py-3.5 px-4 font-body text-body-md text-light-on-surface text-right tabular-nums">{order.value}</td>
              <td className="py-3.5 px-4"><StatusBadge label={order.payment} variant={paymentMap[order.payment] ?? 'neutral'} /></td>
              <td className="py-3.5 px-4"><StatusBadge label={order.processing} variant={processingMap[order.processing] ?? 'neutral'} /></td>
              <td className="py-3.5 px-4"><StatusBadge label={order.shipping} variant={shippingMap[order.shipping] ?? 'neutral'} /></td>
            </tr>
          ))}
        </DataTable>
      </section>
    </>
  )
}
