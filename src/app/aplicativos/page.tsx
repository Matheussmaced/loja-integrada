import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'

const apps = [
  { name: 'Tiny ERP', category: 'Gestão empresarial', description: 'Sincronize pedidos, estoque e notas fiscais com seu sistema ERP.', status: 'Instalado', statusVariant: 'success' as const, icon: 'business' },
  { name: 'Bling', category: 'Gestão financeira', description: 'Automatize emissão de NFe e controle financeiro integrado.', status: 'Instalado', statusVariant: 'success' as const, icon: 'receipt_long' },
  { name: 'Melhor Envio', category: 'Logística', description: 'Compare fretes de múltiplas transportadoras e gere etiquetas.', status: 'Disponível', statusVariant: 'neutral' as const, icon: 'local_shipping' },
  { name: 'RD Station', category: 'Marketing', description: 'Automatize campanhas de e-mail e recuperação de carrinho.', status: 'Disponível', statusVariant: 'neutral' as const, icon: 'campaign' },
  { name: 'Pagar.me', category: 'Pagamentos', description: 'Gateway de pagamento com checkout transparente.', status: 'Disponível', statusVariant: 'neutral' as const, icon: 'payments' },
  { name: 'Typeform', category: 'Pesquisa & NPS', description: 'Colete feedback de clientes com formulários personalizados.', status: 'Disponível', statusVariant: 'neutral' as const, icon: 'quiz' },
]

export default function AplicativosPage() {
  return (
    <>
      <PageHeader
        title="Aplicativos"
        description="Expanda as funcionalidades da sua loja com integrações certificadas."
      />

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
        {apps.map((app) => (
          <article key={app.name} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-mint-tint text-on-mint-tint flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">{app.icon}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-title text-title-md text-light-on-surface">{app.name}</h2>
                  <StatusBadge label={app.status} variant={app.statusVariant} />
                </div>
                <span className="font-body text-body-sm text-light-on-surface-variant">{app.category}</span>
              </div>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant">{app.description}</p>
            <button
              type="button"
              className={`w-full py-2 rounded-lg font-label text-label-md transition-colors duration-[120ms] ${
                app.status === 'Instalado'
                  ? 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                  : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
              }`}
            >
              {app.status === 'Instalado' ? 'Gerenciar' : 'Instalar'}
            </button>
          </article>
        ))}
      </section>
    </>
  )
}
