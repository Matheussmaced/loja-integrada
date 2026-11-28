import { PageHeader } from '@/components/ui/PageHeader'
import { DataTable } from '@/components/ui/DataTable'

const kpis = [
  { label: 'Faturamento bruto (30d)', value: 'R$ 98.420,00', trend: '↑ 22,4%' },
  { label: 'Evolução de pedidos', value: '1.248', trend: '↑ 16,1%' },
  { label: 'Ticket médio', value: 'R$ 264,50', trend: '↑ 5,4%' },
]

const channels = [
  { label: 'Loja virtual (Elegance)', pct: 46, revenue: 'R$ 45.273', color: 'bg-light-primary' },
  { label: 'Mercado Livre', pct: 31, revenue: 'R$ 30.510', color: 'bg-warning' },
  { label: 'Shopee', pct: 16, revenue: 'R$ 15.747', color: 'bg-light-error' },
  { label: 'Amazon Brasil', pct: 7, revenue: 'R$ 6.890', color: 'bg-info' },
]

const topProducts = [
  { product: 'Tênis Urbano Minimalista', leader: 'Loja virtual', units: 184, revenue: 'R$ 53.341,60' },
  { product: 'Smartwatch Pulse Esmeralda', leader: 'Mercado Livre', units: 72, revenue: 'R$ 39.528,00' },
]

const tableColumns = [
  { key: 'product', header: 'Produto' },
  { key: 'leader', header: 'Canal líder' },
  { key: 'units', header: 'Unidades', align: 'right' as const },
  { key: 'revenue', header: 'Receita gerada', align: 'right' as const },
]

export default function AnalisesPage() {
  return (
    <>
      <PageHeader
        title="Análises e relatórios"
        description="Desempenho financeiro, conversão por canal e produtos líderes."
        actions={
          <button type="button" className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low transition-colors duration-[120ms]">
            <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant" aria-hidden="true">calendar_today</span>
            <span>Últimos 30 dias</span>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">expand_more</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <span className="font-label text-label-md text-light-on-surface-variant block">{kpi.label}</span>
            <div className="flex items-baseline gap-2.5 mt-1">
              <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">{kpi.value}</span>
              <span className="font-label text-label-sm text-on-success-container tabular-nums">{kpi.trend}</span>
            </div>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col gap-4">
          <h2 className="font-title text-title-md text-light-on-surface">Faturamento ao longo do tempo</h2>
          <svg viewBox="0 0 600 180" className="w-full h-44" role="img" aria-label="Faturamento mensal">
            <g stroke="#E2E6E3" strokeWidth="1" strokeDasharray="3 3">
              <line x1="0" y1="30" x2="600" y2="30" />
              <line x1="0" y1="80" x2="600" y2="80" />
              <line x1="0" y1="130" x2="600" y2="130" />
            </g>
            <path d="M20,130 L110,110 L200,95 L290,104 L380,68 L470,54 L560,28" fill="none" stroke="#0A6847" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="560" cy="28" r="4" fill="#0A6847" />
            <g fill="#6F7A72" fontFamily="Commissioner, sans-serif" fontSize="11" textAnchor="middle">
              <text x="20" y="165">Sem 1</text>
              <text x="200" y="165">Sem 2</text>
              <text x="380" y="165">Sem 3</text>
              <text x="560" y="165">Sem 4</text>
            </g>
          </svg>
        </div>

        <div className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col gap-4">
          <h2 className="font-title text-title-md text-light-on-surface">Comparação entre canais</h2>
          <div className="flex flex-col gap-3.5">
            {channels.map((ch) => (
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
        <div className="px-5 py-4 border-b border-light-outline-variant">
          <h2 className="font-title text-title-md text-light-on-surface">Produtos mais vendidos</h2>
        </div>
        <DataTable columns={tableColumns}>
          {topProducts.map((p) => (
            <tr key={p.product}>
              <td className="py-3 px-4 font-body text-body-md text-light-on-surface">{p.product}</td>
              <td className="py-3 px-4 font-body text-body-sm text-light-on-surface-variant">{p.leader}</td>
              <td className="py-3 px-4 font-body text-body-md text-light-on-surface text-right tabular-nums">{p.units}</td>
              <td className="py-3 px-4 font-title text-title-md text-light-on-surface text-right tabular-nums">{p.revenue}</td>
            </tr>
          ))}
        </DataTable>
      </section>
    </>
  )
}
