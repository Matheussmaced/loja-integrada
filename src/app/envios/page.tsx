import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { DataTable } from '@/components/ui/DataTable'

const kpis = [
  { label: 'Aguardando envio', value: '24', color: 'text-warning' },
  { label: 'Em trânsito', value: '96', color: 'text-info' },
  { label: 'Entregues', value: '1.110', color: 'text-on-success-container' },
  { label: 'Atrasados', value: '4', color: 'text-light-error' },
]

const shipments = [
  { order: '#1032', customer: 'Mariana Costa', carrier: 'Jadlog Expresso', tracking: 'JAD849201948BR', sent: '18/05/2025', eta: '21/05/2025', status: 'Em trânsito', etaColor: '' },
  { order: '#1030', customer: 'Camila Almeida', carrier: 'Correios SEDEX', tracking: 'NX482019283BR', sent: '15/05/2025', eta: '17/05/2025', status: 'Entregue', etaColor: '' },
  { order: '#1024', customer: 'Bruno Silveira', carrier: 'Loggi Coleta', tracking: 'LOG291048221BR', sent: '12/05/2025', eta: '16/05/2025', status: 'Atrasado', etaColor: 'text-light-error' },
  { order: '#1031', customer: 'Rafael Mendes', carrier: 'Mercado Envios', tracking: 'Aguardando etiqueta', sent: '—', eta: '22/05/2025', status: 'Aguardando envio', etaColor: '' },
]

const statusMap: Record<string, 'success' | 'info' | 'warning' | 'error'> = {
  'Entregue': 'success',
  'Em trânsito': 'info',
  'Aguardando envio': 'warning',
  'Atrasado': 'error',
}

const tableColumns = [
  { key: 'order', header: 'Pedido' },
  { key: 'customer', header: 'Cliente' },
  { key: 'carrier', header: 'Transportadora' },
  { key: 'tracking', header: 'Código de rastreamento' },
  { key: 'sent', header: 'Data de envio' },
  { key: 'eta', header: 'Previsão de entrega' },
  { key: 'status', header: 'Status' },
]

export default function EnviosPage() {
  return (
    <>
      <PageHeader
        title="Central de envios"
        description="Acompanhe etiquetas, transportadoras e prazos de entrega em tempo real."
        actions={
          <button type="button" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-[120ms]">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">print</span>
            <span>Gerar etiquetas em lote</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <span className="font-label text-label-md text-light-on-surface-variant block">{kpi.label}</span>
            <span className={`font-headline text-headline-md tabular-nums mt-1 block ${kpi.color}`}>{kpi.value}</span>
          </div>
        ))}
      </section>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-[0_1px_2px_rgba(16,24,40,0.04)] overflow-hidden">
        <DataTable columns={tableColumns}>
          {shipments.map((shipment) => (
            <tr key={shipment.order} className="hover:bg-light-surface-container-low transition-colors duration-[120ms]">
              <td className="py-3.5 px-4 font-mono text-mono-sm text-light-on-surface tabular-nums">{shipment.order}</td>
              <td className="py-3.5 px-4 font-body text-body-md text-light-on-surface">{shipment.customer}</td>
              <td className="py-3.5 px-4 font-body text-body-sm text-light-on-surface-variant">{shipment.carrier}</td>
              <td className="py-3.5 px-4 font-mono text-mono-sm text-light-primary">{shipment.tracking}</td>
              <td className="py-3.5 px-4 font-body text-body-sm text-light-on-surface-variant tabular-nums">{shipment.sent}</td>
              <td className={`py-3.5 px-4 font-body text-body-sm tabular-nums ${shipment.etaColor || 'text-light-on-surface-variant'}`}>{shipment.eta}</td>
              <td className="py-3.5 px-4">
                <StatusBadge label={shipment.status} variant={statusMap[shipment.status] ?? 'neutral'} />
              </td>
            </tr>
          ))}
        </DataTable>
      </section>
    </>
  )
}
