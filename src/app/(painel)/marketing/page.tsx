import { PageHeader } from '@/components/ui/PageHeader'

export default function MarketingPage() {
  return (
    <>
      <PageHeader
        title="Marketing"
        description="Gerencie campanhas, cupons e comunicação com seus clientes."
      />
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-8 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col items-center justify-center gap-4 text-center min-h-[320px]">
        <div className="w-14 h-14 rounded-lg bg-mint-tint text-on-mint-tint flex items-center justify-center">
          <span className="material-symbols-outlined text-[28px]" aria-hidden="true">campaign</span>
        </div>
        <h2 className="font-headline text-headline-md text-light-on-surface">Módulo em desenvolvimento</h2>
        <p className="font-body text-body-md text-light-on-surface-variant max-w-sm">As funcionalidades de marketing estarão disponíveis em breve. Fique atento às novidades do plano Scale.</p>
      </div>
    </>
  )
}
