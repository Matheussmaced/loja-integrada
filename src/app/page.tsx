import { KpiCard } from '@/components/ui/KpiCard'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { DataTable } from '@/components/ui/DataTable'

const kpis = [
  { label: 'Vendas totais', value: 'R$ 24.580,00', trend: '↑ 18,2%', trendUp: true, icon: 'trending_up' },
  { label: 'Pedidos', value: '312', trend: '↑ 14,7%', trendUp: true, icon: 'shopping_bag' },
  { label: 'Produtos cadastrados', value: '1.204', trend: '↑ 6,4%', trendUp: true, icon: 'inventory_2' },
  { label: 'Clientes', value: '856', trend: '↑ 20,6%', trendUp: true, icon: 'person' },
]

const recentOrders = [
  { id: '#1032', customer: 'Mariana Costa', channel: 'Loja virtual', value: 'R$ 329,00', payment: 'Pago', shipping: 'Em trânsito' },
  { id: '#1031', customer: 'Rafael Mendes', channel: 'Mercado Livre', value: 'R$ 189,90', payment: 'Pago', shipping: 'Em trânsito' },
  { id: '#1030', customer: 'Camila Almeida', channel: 'Loja virtual', value: 'R$ 489,00', payment: 'Pago', shipping: 'Entregue' },
  { id: '#1029', customer: 'Lucas Ferreira', channel: 'Shopee', value: 'R$ 245,00', payment: 'Aguardando', shipping: 'Aguardando envio' },
]

const shippingStatusMap: Record<string, 'success' | 'info' | 'warning' | 'error' | 'neutral'> = {
  'Entregue': 'success',
  'Em trânsito': 'info',
  'Aguardando envio': 'warning',
  'Atrasado': 'error',
}

const tableColumns = [
  { key: 'id', header: 'Pedido' },
  { key: 'customer', header: 'Cliente' },
  { key: 'channel', header: 'Canal' },
  { key: 'value', header: 'Valor', align: 'right' as const },
  { key: 'payment', header: 'Pagamento' },
  { key: 'shipping', header: 'Envio' },
]

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Bom dia, Olivia"
        description="Veja o resumo da sua operação hoje."
        actions={
          <button
            type="button"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-[120ms]"
          >
            <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant" aria-hidden="true">calendar_today</span>
            <span className="font-label text-label-md tabular-nums">12 a 18 de mai, 2025</span>
            <span className="material-symbols-outlined text-[16px] text-light-on-surface-variant" aria-hidden="true">expand_more</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.label} {...kpi} />
        ))}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-title text-title-md text-light-on-surface">Vendas nos últimos 7 dias</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">Receita consolidada de todos os canais conectados</p>
            </div>
            <div className="inline-flex rounded-lg border border-light-outline-variant bg-light-surface-container-low p-0.5">
              <button type="button" className="px-3 py-1 rounded-sm bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm shadow-[0_1px_2px_rgba(16,24,40,0.04)]">Dia</button>
              <button type="button" className="px-3 py-1 rounded-sm text-light-on-surface-variant font-label text-label-sm hover:text-light-on-surface">Semana</button>
              <button type="button" className="px-3 py-1 rounded-sm text-light-on-surface-variant font-label text-label-sm hover:text-light-on-surface">Mês</button>
            </div>
          </div>
          <svg viewBox="0 0 720 220" className="w-full h-52 overflow-visible" role="img" aria-label="Gráfico de vendas nos últimos sete dias">
            <defs>
              <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0A6847" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#0A6847" stopOpacity="0" />
              </linearGradient>
            </defs>
            <g stroke="#E2E6E3" strokeWidth="1" strokeDasharray="3 3">
              <line x1="48" y1="20" x2="700" y2="20" />
              <line x1="48" y1="65" x2="700" y2="65" />
              <line x1="48" y1="110" x2="700" y2="110" />
              <line x1="48" y1="155" x2="700" y2="155" />
              <line x1="48" y1="190" x2="700" y2="190" strokeDasharray="0" />
            </g>
            <path
              d="M60,160 C110,148 160,130 220,118 C280,106 330,88 390,80 C450,72 500,56 560,42 C610,30 660,22 700,16"
              fill="none"
              stroke="#0A6847"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M60,160 C110,148 160,130 220,118 C280,106 330,88 390,80 C450,72 500,56 560,42 C610,30 660,22 700,16 L700,190 L60,190 Z"
              fill="url(#salesFill)"
            />
            <circle cx="700" cy="16" r="4" fill="#0A6847" />
            <g fill="#6F7A72" fontFamily="Commissioner, sans-serif" fontSize="11" textAnchor="middle">
              <text x="60" y="208">12 mai</text>
              <text x="170" y="208">13 mai</text>
              <text x="280" y="208">14 mai</text>
              <text x="390" y="208">15 mai</text>
              <text x="500" y="208">16 mai</text>
              <text x="610" y="208">17 mai</text>
              <text x="700" y="208">18 mai</text>
            </g>
          </svg>
        </div>

        <div className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col gap-4">
          <h2 className="font-title text-title-md text-light-on-surface">Vendas por canal</h2>
          <div className="flex flex-col gap-3.5">
            {[
              { label: 'Loja virtual (Elegance)', pct: 46, revenue: 'R$ 11.307', color: 'bg-light-primary' },
              { label: 'Mercado Livre', pct: 31, revenue: 'R$ 7.620', color: 'bg-warning' },
              { label: 'Shopee', pct: 16, revenue: 'R$ 3.933', color: 'bg-light-error' },
              { label: 'Amazon Brasil', pct: 7, revenue: 'R$ 1.721', color: 'bg-info' },
            ].map((ch) => (
              <div key={ch.label}>
                <div className="flex justify-between font-label text-label-sm mb-1">
                  <span className="text-light-on-surface">{ch.label}</span>
                  <span className="tabular-nums text-light-on-surface">{ch.pct}% · {ch.revenue}</span>
                </div>
                <div className="h-2 rounded-full bg-light-surface-container overflow-hidden">
                  <div className={`h-full ${ch.color} rounded-full`} style={{ width: `${ch.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-[0_1px_2px_rgba(16,24,40,0.04)] overflow-hidden">
        <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between">
          <h2 className="font-title text-title-md text-light-on-surface">Pedidos recentes</h2>
          <a href="/pedidos" className="font-label text-label-sm text-light-primary hover:underline">Ver todos</a>
        </div>
        <DataTable columns={tableColumns}>
          {recentOrders.map((order) => (
            <tr key={order.id} className="hover:bg-light-surface-container-low transition-colors duration-[120ms]">
              <td className="py-3.5 px-4 font-mono text-mono-sm text-light-on-surface tabular-nums">{order.id}</td>
              <td className="py-3.5 px-4 font-body text-body-md text-light-on-surface">{order.customer}</td>
              <td className="py-3.5 px-4 font-body text-body-sm text-light-on-surface-variant">{order.channel}</td>
              <td className="py-3.5 px-4 font-body text-body-md text-light-on-surface text-right tabular-nums">{order.value}</td>
              <td className="py-3.5 px-4">
                <StatusBadge label={order.payment} variant={order.payment === 'Pago' ? 'success' : 'warning'} />
              </td>
              <td className="py-3.5 px-4">
                <StatusBadge label={order.shipping} variant={shippingStatusMap[order.shipping] ?? 'neutral'} />
              </td>
            </tr>
          ))}
        </DataTable>
      </section>
    </>
  )
}
