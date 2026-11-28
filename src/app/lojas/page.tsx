'use client'

import { useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { StoreEditor } from '@/components/store-editor/StoreEditor'

const stores = [
  {
    id: 'elegance',
    icon: 'diamond',
    iconBg: 'bg-brand-emerald text-light-on-primary',
    name: 'Elegance Store',
    domain: 'elegance.com.br',
    status: 'Publicada',
    statusVariant: 'success' as const,
    template: 'Minimal Verde',
    products: '842 ativos',
    ssl: 'Verificado',
    sslColor: 'text-on-success-container',
    primary: true,
  },
  {
    id: 'outlet',
    icon: 'storefront',
    iconBg: 'bg-light-surface-container text-light-on-surface',
    name: 'Elegance Outlet',
    domain: 'outlet.elegance.com.br',
    status: 'Em manutenção',
    statusVariant: 'warning' as const,
    template: 'Vitrine Ágil',
    products: '184 ativos',
    ssl: 'Verificado',
    sslColor: 'text-on-success-container',
    primary: false,
  },
]

type DomainModalStore = typeof stores[0]

export default function LojasPage() {
  const [editingStore, setEditingStore] = useState<typeof stores[0] | null>(null)
  const [domainModal, setDomainModal] = useState<DomainModalStore | null>(null)

  if (editingStore) {
    return <StoreEditor store={editingStore} onClose={() => setEditingStore(null)} />
  }

  return (
    <>
      <PageHeader
        title="Lojas virtuais"
        description="Gerencie suas vitrines próprias, domínios personalizados e aparência."
        actions={
          <button
            type="button"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container active:scale-95 transition-all duration-[120ms]"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
            <span>Criar nova loja</span>
          </button>
        }
      />

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch animate-fade-in">
        {stores.map((store) => (
          <article key={store.id} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 shadow-[0_1px_3px_rgba(0,78,52,0.06)] flex flex-col justify-between gap-5 transition-hover">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${store.iconBg}`}>
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">{store.icon}</span>
                </div>
                <div>
                  <h2 className="font-headline text-headline-md text-light-on-surface">{store.name}</h2>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">{store.domain}</span>
                </div>
              </div>
              <StatusBadge label={store.status} variant={store.statusVariant} />
            </div>

            <div className="grid grid-cols-3 gap-4 py-3 border-y border-light-outline-variant">
              <div>
                <span className="font-body text-body-sm text-light-on-surface-variant block">Template</span>
                <span className="font-title text-title-md text-light-on-surface">{store.template}</span>
              </div>
              <div>
                <span className="font-body text-body-sm text-light-on-surface-variant block">Produtos</span>
                <span className="font-title text-title-md text-light-on-surface tabular-nums">{store.products}</span>
              </div>
              <div>
                <span className="font-body text-body-sm text-light-on-surface-variant block">SSL / Domínio</span>
                <span className={`font-title text-title-md ${store.sslColor}`}>{store.ssl}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`https://${store.domain}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg font-label text-label-sm transition-all duration-[120ms] active:scale-95 ${store.primary ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container' : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'}`}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">open_in_new</span>
                <span>Visualizar loja</span>
              </a>
              <button
                type="button"
                onClick={() => setEditingStore(store)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-low active:scale-95 transition-all duration-[120ms]"
              >
                <span className="material-symbols-outlined text-[16px]">edit</span>
                <span>Editar loja</span>
              </button>
              <button
                type="button"
                onClick={() => setDomainModal(store)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-low active:scale-95 transition-all duration-[120ms]"
              >
                <span className="material-symbols-outlined text-[16px]">dns</span>
                <span>Configurar domínio</span>
              </button>
            </div>
          </article>
        ))}
      </section>

      {domainModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setDomainModal(null)}>
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" />
          <div className="relative bg-light-surface-container-lowest rounded-2xl shadow-[0_16px_48px_rgba(0,0,0,0.14)] w-full max-w-md p-6 flex flex-col gap-5 animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-light-on-surface">Configurar domínio</h2>
              <button type="button" onClick={() => setDomainModal(null)} className="w-8 h-8 rounded-xl flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors duration-[120ms]">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="p-4 rounded-xl bg-success-container border border-light-outline-variant flex items-start gap-3">
              <span className="material-symbols-outlined text-[20px] text-on-success-container shrink-0 mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
              <div>
                <p className="font-label text-label-md text-on-success-container">{domainModal.domain}</p>
                <p className="font-body text-body-sm text-on-success-container/70 mt-0.5">Domínio verificado · SSL ativo</p>
              </div>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Novo domínio personalizado</span>
              <div className="flex items-center rounded-xl border border-light-outline-variant overflow-hidden focus-within:border-light-primary transition-all duration-[120ms]">
                <span className="pl-3 pr-2 font-body text-body-md text-light-on-surface-variant bg-light-surface-container-low h-full flex items-center border-r border-light-outline-variant py-2">https://</span>
                <input type="text" defaultValue={domainModal.domain} className="flex-1 px-3 py-2 bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-sm focus:outline-none" />
              </div>
            </label>
            <div className="flex flex-col gap-2">
              <p className="font-label text-label-sm text-light-on-surface-variant">Adicione este registro DNS no seu provedor:</p>
              <div className="p-3 rounded-xl bg-[#1e1e1e] font-mono text-mono-sm border border-light-outline-variant">
                <span className="text-[#9cdcfe]">CNAME</span> <span className="text-[#d4d4d4]">@</span> <span className="text-[#4ec9b0]">integracert.cdn.net</span>
              </div>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setDomainModal(null)} className="flex-1 py-2.5 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low transition-colors duration-[120ms]">Cancelar</button>
              <button type="button" className="flex-1 py-2.5 rounded-xl bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container active:scale-95 transition-all duration-[120ms]">Verificar & Salvar</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
