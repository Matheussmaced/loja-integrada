import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { DataTable } from '@/components/ui/DataTable'

const kpis = [
  { label: 'Total de clientes', value: '856' },
  { label: 'Novos clientes (30 dias)', value: '142', color: 'text-on-success-container' },
  { label: 'Clientes recorrentes', value: '318 (37,1%)' },
]

const customers = [
  { name: 'Mariana Costa', email: 'mariana.costa@gmail.com', phone: '(11) 98412-3044', orders: 6, total: 'R$ 1.842,00', lastPurchase: '18/05/2025', active: true },
  { name: 'Rafael Mendes', email: 'rafael.mendes@uol.com.br', phone: '(21) 99103-7721', orders: 3, total: 'R$ 749,90', lastPurchase: '18/05/2025', active: false },
  { name: 'Camila Almeida', email: 'camila.almeida@outlook.com', phone: '(31) 98820-1190', orders: 4, total: 'R$ 924,50', lastPurchase: '17/05/2025', active: false },
  { name: 'Lucas Ferreira', email: 'lucas.ferreira@gmail.com', phone: '(41) 99741-5502', orders: 1, total: 'R$ 245,00', lastPurchase: '17/05/2025', active: false },
]

const tableColumns = [
  { key: 'name', header: 'Nome' },
  { key: 'email', header: 'E-mail' },
  { key: 'phone', header: 'Telefone' },
  { key: 'orders', header: 'Pedidos', align: 'right' as const },
  { key: 'total', header: 'Total gasto', align: 'right' as const },
  { key: 'lastPurchase', header: 'Última compra' },
]

const selectedCustomer = customers[0]

const purchaseHistory = [
  { id: '#1032', channel: 'Loja virtual', date: '18/05/2025', items: '2 itens', value: 'R$ 329,00' },
  { id: '#0984', channel: 'Loja virtual', date: '02/04/2025', items: '1 item', value: 'R$ 289,90' },
  { id: '#0911', channel: 'Mercado Livre', date: '14/02/2025', items: '3 itens', value: 'R$ 512,10' },
]

export default function ClientesPage() {
  return (
    <>
      <PageHeader
        title="Clientes"
        description="Base unificada de compradores da loja virtual e marketplaces."
        actions={
          <button type="button" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-[120ms]">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">download</span>
            <span>Exportar clientes</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <span className="font-label text-label-md text-light-on-surface-variant block">{kpi.label}</span>
            <span className={`font-headline text-headline-md tabular-nums mt-1 block ${kpi.color ?? 'text-light-on-surface'}`}>{kpi.value}</span>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-[0_1px_2px_rgba(16,24,40,0.04)] overflow-hidden">
          <DataTable columns={tableColumns}>
            {customers.map((customer) => (
              <tr key={customer.email} className={`hover:bg-light-surface-container-low transition-colors duration-[120ms] ${customer.active ? 'bg-mint-tint/40' : ''}`}>
                <td className="py-3.5 px-4 font-title text-title-md text-light-on-surface">{customer.name}</td>
                <td className="py-3.5 px-4 font-body text-body-sm text-light-on-surface-variant">{customer.email}</td>
                <td className="py-3.5 px-4 font-body text-body-sm text-light-on-surface-variant tabular-nums">{customer.phone}</td>
                <td className="py-3.5 px-4 font-body text-body-md text-light-on-surface text-right tabular-nums">{customer.orders}</td>
                <td className="py-3.5 px-4 font-body text-body-md text-light-on-surface text-right tabular-nums">{customer.total}</td>
                <td className="py-3.5 px-4 font-body text-body-sm text-light-on-surface-variant tabular-nums">{customer.lastPurchase}</td>
              </tr>
            ))}
          </DataTable>
        </section>

        <aside className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col gap-4">
          <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
            <div>
              <h2 className="font-title text-title-md text-light-on-surface">{selectedCustomer.name}</h2>
              <span className="font-body text-body-sm text-light-on-surface-variant">São Paulo, SP · Cliente VIP</span>
            </div>
            <StatusBadge label="Recorrente" variant="success" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-lg bg-light-surface-container-low">
              <span className="font-body text-body-sm text-light-on-surface-variant block">Total gasto</span>
              <span className="font-headline text-title-lg text-light-on-surface tabular-nums">{selectedCustomer.total}</span>
            </div>
            <div className="p-3 rounded-lg bg-light-surface-container-low">
              <span className="font-body text-body-sm text-light-on-surface-variant block">Ticket médio</span>
              <span className="font-headline text-title-lg text-light-on-surface tabular-nums">R$ 307,00</span>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 pt-2 border-t border-light-outline-variant">
            <h3 className="font-label text-label-md text-light-on-surface">Histórico de compras</h3>
            {purchaseHistory.map((p) => (
              <div key={p.id} className="flex items-center justify-between py-2 border-b border-light-outline-variant last:border-0">
                <div>
                  <span className="font-mono text-mono-sm text-light-on-surface block">{p.id} · {p.channel}</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">{p.date} · {p.items}</span>
                </div>
                <span className="font-title text-title-md text-light-on-surface tabular-nums">{p.value}</span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </>
  )
}
