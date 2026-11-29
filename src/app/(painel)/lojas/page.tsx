'use client'

import { useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { StoreEditor } from '@/components/store-editor/StoreEditor'
import { Button, Empty, Field, Modal, inputCls, useAction } from '@/components/ui/kit'
import { api, revalidate, useApi } from '@/lib/api'
import { int, storeStatus } from '@/lib/format'
import type { MeDto, StoreDto } from '@/types/api'

type Theme = { template?: string; css?: string } | null
const templateName: Record<string, string> = { 'minimal-verde': 'Minimal Verde', 'bold-dark': 'Bold Dark', editorial: 'Editorial', 'vitrine-agil': 'Vitrine Ágil' }
const host = (url: string) => url.replace(/^https?:\/\//, '')
const refresh = () => revalidate('/stores')

export default function LojasPage() {
  const { data: stores, error, loading } = useApi<StoreDto[]>('/stores')
  const { data: me } = useApi<MeDto>('/auth/me')
  const [editing, setEditing] = useState<StoreDto | null>(null)
  const [domainModal, setDomainModal] = useState<StoreDto | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const { run } = useAction()

  if (editing) {
    return (
      <StoreEditor
        store={{ id: editing.id, name: editing.name, domain: host(editing.url), url: editing.url, theme: editing.theme }}
        onClose={() => setEditing(null)}
        onSave={async (theme) => {
          const ok = await run(() => api.patch<StoreDto>(`/stores/${editing.id}`, { theme }), 'Loja publicada')
          if (ok) {
            setEditing(ok)
            refresh()
          }
          return ok
        }}
      />
    )
  }

  async function toggleStatus(s: StoreDto) {
    const status = s.status === 'ACTIVE' ? 'MAINTENANCE' : 'ACTIVE'
    await run(() => api.patch(`/stores/${s.id}`, { status }), status === 'ACTIVE' ? 'Loja publicada' : 'Loja em manutenção')
    refresh()
  }

  return (
    <>
      <PageHeader
        title="Lojas virtuais"
        description="Gerencie suas vitrines próprias, domínios personalizados e aparência."
        actions={<Button icon="add" onClick={() => setCreateOpen(true)}>Criar nova loja</Button>}
      />

      {loading && <p className="text-light-on-surface-variant">Carregando…</p>}
      {error && <p className="text-light-error">{error.message}</p>}
      {stores?.length === 0 && (
        <Empty icon="storefront" title="Você ainda não tem uma loja" text="Crie sua loja: ela ganha um endereço gratuito no nosso domínio e pode usar um domínio próprio depois." action={<Button icon="add" onClick={() => setCreateOpen(true)}>Criar minha loja</Button>} />
      )}

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {stores?.map((store, i) => {
          const st = storeStatus[store.status]
          const theme = store.theme as Theme
          return (
            <article key={store.id} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 shadow-[0_1px_3px_rgba(0,78,52,0.06)] flex flex-col justify-between gap-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${i === 0 ? 'bg-brand-emerald text-light-on-primary' : 'bg-light-surface-container text-light-on-surface'}`}>
                    <span className="material-symbols-outlined text-[22px]" aria-hidden="true">storefront</span>
                  </div>
                  <div>
                    <h2 className="font-headline text-headline-md text-light-on-surface">{store.name}</h2>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">{host(store.url)}</span>
                  </div>
                </div>
                <StatusBadge label={st[0]} variant={st[1]} />
              </div>

              <div className="grid grid-cols-3 gap-4 py-3 border-y border-light-outline-variant">
                <div>
                  <span className="font-body text-body-sm text-light-on-surface-variant block">Template</span>
                  <span className="font-title text-title-md text-light-on-surface">{templateName[theme?.template ?? 'minimal-verde']}</span>
                </div>
                <div>
                  <span className="font-body text-body-sm text-light-on-surface-variant block">Produtos</span>
                  <span className="font-title text-title-md text-light-on-surface tabular-nums">{int(store._count?.products)}</span>
                </div>
                <div>
                  <span className="font-body text-body-sm text-light-on-surface-variant block">Domínio</span>
                  <span className="font-title text-title-md text-light-on-surface">{store.customDomain ? 'Próprio' : 'Subdomínio'}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a href={store.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg font-label text-label-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">open_in_new</span>
                  <span>Visualizar loja</span>
                </a>
                <Button variant="secondary" icon="edit" className="px-3 text-label-sm" onClick={() => setEditing(store)}>Editar loja</Button>
                <Button variant="secondary" icon="dns" className="px-3 text-label-sm" onClick={() => setDomainModal(store)}>Configurar domínio</Button>
                <Button variant="secondary" icon={store.status === 'ACTIVE' ? 'construction' : 'public'} className="px-3 text-label-sm" onClick={() => toggleStatus(store)}>
                  {store.status === 'ACTIVE' ? 'Manutenção' : 'Publicar'}
                </Button>
              </div>
            </article>
          )
        })}
      </section>

      {createOpen && <CreateModal onClose={() => setCreateOpen(false)} />}
      {domainModal && <DomainModal store={domainModal} allowed={!!me?.subscription?.plan.allowCustomDomain || me?.role === 'ADMIN'} onClose={() => setDomainModal(null)} />}
    </>
  )
}

function CreateModal({ onClose }: { onClose: () => void }) {
  const [f, setF] = useState({ name: '', subdomain: '' })
  const { run, busy, err } = useAction()
  const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32)

  async function submit() {
    if (await run(() => api.post('/stores', f), 'Loja criada')) {
      refresh()
      onClose()
    }
  }

  return (
    <Modal title="Criar nova loja" onClose={onClose}>
      <Field label="Nome da loja" error={err('name')}>
        <input className={inputCls} value={f.name} onChange={(e) => setF({ name: e.target.value, subdomain: f.subdomain || slug(e.target.value) })} onBlur={() => !f.subdomain && setF({ ...f, subdomain: slug(f.name) })} />
      </Field>
      <Field label="Endereço da loja" error={err('subdomain')} hint="Letras minúsculas, números e hífen.">
        <div className="flex items-center rounded-lg border border-light-outline-variant overflow-hidden focus-within:border-light-primary">
          <input className="flex-1 px-3 py-2 bg-light-surface-container-lowest font-mono text-mono-sm focus:outline-none" value={f.subdomain} onChange={(e) => setF({ ...f, subdomain: slug(e.target.value) })} />
          <span className="px-3 py-2 font-mono text-mono-sm text-light-on-surface-variant bg-light-surface-container-low border-l border-light-outline-variant">.{typeof window !== 'undefined' ? window.location.host : ''}</span>
        </div>
      </Field>
      <div className="flex gap-3">
        <Button variant="secondary" className="flex-1" onClick={onClose}>Cancelar</Button>
        <Button className="flex-1" loading={busy} disabled={!f.name || f.subdomain.length < 3} onClick={submit}>Criar loja</Button>
      </div>
    </Modal>
  )
}

function DomainModal({ store, allowed, onClose }: { store: StoreDto; allowed: boolean; onClose: () => void }) {
  const [domain, setDomain] = useState(store.customDomain ?? '')
  const { run, busy, err } = useAction()

  async function save(value: string | null) {
    if (await run(() => api.patch(`/stores/${store.id}`, { customDomain: value }), value ? 'Domínio salvo' : 'Domínio removido')) {
      refresh()
      onClose()
    }
  }

  return (
    <Modal title="Configurar domínio" onClose={onClose}>
      <div className="p-4 rounded-xl bg-success-container flex items-start gap-3">
        <span className="material-symbols-outlined text-[20px] text-on-success-container shrink-0 mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
        <div>
          <p className="font-label text-label-md text-on-success-container">{host(store.url)}</p>
          <p className="font-body text-body-sm text-on-success-container/70 mt-0.5">Endereço atual da loja</p>
        </div>
      </div>
      {!allowed ? (
        <p className="font-body text-body-md text-light-on-surface-variant">Seu plano não inclui domínio próprio. Faça upgrade em Configurações → Plano.</p>
      ) : (
        <>
          <Field label="Novo domínio personalizado" error={err('customDomain')}>
            <div className="flex items-center rounded-xl border border-light-outline-variant overflow-hidden focus-within:border-light-primary">
              <span className="pl-3 pr-2 font-body text-body-md text-light-on-surface-variant bg-light-surface-container-low flex items-center border-r border-light-outline-variant py-2">https://</span>
              <input className="flex-1 px-3 py-2 bg-light-surface-container-lowest font-mono text-mono-sm focus:outline-none" value={domain} onChange={(e) => setDomain(e.target.value.trim().toLowerCase())} placeholder="www.minhaloja.com.br" />
            </div>
          </Field>
          <div className="flex flex-col gap-2">
            <p className="font-label text-label-sm text-light-on-surface-variant">Adicione este registro DNS no seu provedor:</p>
            <div className="p-3 rounded-xl bg-[#1e1e1e] font-mono text-mono-sm">
              <span className="text-[#9cdcfe]">CNAME</span> <span className="text-[#d4d4d4]">{domain.split('.')[0] || 'www'}</span> <span className="text-[#4ec9b0]">{store.subdomain}.{typeof window !== 'undefined' ? window.location.host : ''}</span>
            </div>
          </div>
        </>
      )}
      <div className="flex gap-3">
        {store.customDomain ? <Button variant="danger" className="flex-1" loading={busy} onClick={() => save(null)}>Remover domínio</Button> : <Button variant="secondary" className="flex-1" onClick={onClose}>Cancelar</Button>}
        {allowed && <Button className="flex-1" loading={busy} disabled={!domain} onClick={() => save(domain)}>Verificar & Salvar</Button>}
      </div>
    </Modal>
  )
}
