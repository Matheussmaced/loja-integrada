'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { DataTable } from '@/components/ui/DataTable'
import { Button, Card, Field, Modal, Pager, TableState, filterCls, inputCls, notify, useAction } from '@/components/ui/kit'
import { api, qs, revalidate, useApi } from '@/lib/api'
import { channel, date, fromCents, money, storeStatus, toCents } from '@/lib/format'
import type { AccountDto, MeDto, Paged, PlanDto, StoreDto } from '@/types/api'

type Section = 'conta' | 'dominios' | 'plano' | 'recebimentos' | 'integracoes' | 'seguranca' | 'admin-planos' | 'admin-usuarios'

const categories: { id: Section; label: string; icon: string; admin?: boolean; noAdmin?: boolean }[] = [
  { id: 'conta', label: 'Dados da conta', icon: 'person' },
  { id: 'dominios', label: 'Lojas e domínios', icon: 'dns' },
  { id: 'plano', label: 'Plano e assinatura', icon: 'workspace_premium' },
  { id: 'recebimentos', label: 'Recebimentos', icon: 'account_balance', noAdmin: true },
  { id: 'integracoes', label: 'Integrações', icon: 'hub' },
  { id: 'seguranca', label: 'Segurança', icon: 'lock' },
  { id: 'admin-planos', label: 'Admin · Planos', icon: 'sell', admin: true },
  { id: 'admin-usuarios', label: 'Admin · Usuários', icon: 'admin_panel_settings', admin: true },
]

const roleLabel: Record<string, string> = { ADMIN: 'Administrador', SELLER: 'Vendedor', DISTRIBUTOR: 'Distribuidor' }
const planType: Record<string, string> = { SELLER: 'Vendedor', SELLER_DROP: 'Vendedor + Dropshipping', DISTRIBUTOR: 'Distribuidor' }
const subStatus: Record<string, ['success' | 'warning' | 'error' | 'neutral', string]> = {
  ACTIVE: ['success', 'Ativa'],
  TRIALING: ['success', 'Período de teste'],
  PAST_DUE: ['warning', 'Pagamento pendente'],
  INCOMPLETE: ['warning', 'Incompleta'],
  CANCELED: ['error', 'Cancelada'],
}

function ConfiguracoesPage() {
  const params = useSearchParams()
  const { data: me } = useApi<MeDto>('/auth/me')
  const [active, setActive] = useState<Section>(params.get('assinatura') ? 'plano' : params.get('recebimentos') ? 'recebimentos' : 'conta')

  useEffect(() => {
    const s = params.get('assinatura')
    if (s === 'ok') {
      notify('Assinatura confirmada! Pode levar alguns segundos para ativar.')
      revalidate('/auth/me')
    } else if (s === 'cancelada') notify('Checkout cancelado', true)
    const rec = params.get('recebimentos')
    if (rec === 'ok') notify('Cadastro de recebimentos enviado ao Stripe')
    if (rec === 'refazer') notify('O link expirou. Clique em continuar cadastro novamente.', true)
  }, [params])

  return (
    <>
      <PageHeader title="Configurações" description="Gerencie conta, lojas, plano, integrações e segurança." />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <nav aria-label="Categorias de configuração" className="lg:col-span-3 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-2 shadow-[0_1px_3px_rgba(0,78,52,0.06)] flex flex-col gap-0.5">
          {categories
            .filter((c) => (!c.admin || me?.role === 'ADMIN') && (!c.noAdmin || me?.role !== 'ADMIN'))
            .map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActive(cat.id)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg font-label text-label-md text-left ${active === cat.id ? 'bg-mint-tint text-on-mint-tint' : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'}`}
              >
                <span className="material-symbols-outlined text-[17px] shrink-0" style={active === cat.id ? { fontVariationSettings: "'FILL' 1" } : undefined} aria-hidden="true">{cat.icon}</span>
                {cat.label}
              </button>
            ))}
        </nav>
        <div className="lg:col-span-9 flex flex-col gap-6">
          {!me ? <p className="text-light-on-surface-variant">Carregando…</p> : (
            <>
              {active === 'conta' && <SectionConta me={me} />}
              {active === 'dominios' && <SectionLojas />}
              {active === 'plano' && <SectionPlano me={me} />}
              {active === 'recebimentos' && <SectionRecebimentos me={me} />}
              {active === 'integracoes' && <SectionIntegracoes />}
              {active === 'seguranca' && <SectionSeguranca />}
              {active === 'admin-planos' && <AdminPlanos />}
              {active === 'admin-usuarios' && <AdminUsuarios />}
            </>
          )}
        </div>
      </div>
    </>
  )
}

function SectionConta({ me }: { me: MeDto }) {
  const [name, setName] = useState(me.name)
  const { run, busy, err } = useAction()
  return (
    <Card title="Dados da conta">
      <div className="flex items-center gap-4 pb-4 border-b border-light-outline-variant">
        <div className="w-14 h-14 rounded-full bg-light-surface-container flex items-center justify-center font-headline text-title-lg text-light-on-surface-variant border border-light-outline-variant">
          {me.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()}
        </div>
        <div>
          <span className="font-title text-title-md text-light-on-surface block">{me.name}</span>
          <span className="font-body text-body-sm text-light-on-surface-variant">{roleLabel[me.role]} · cliente desde {date(me.createdAt)}</span>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Nome completo" error={err('name')}><input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="E-mail principal" hint="Usado para login; não pode ser alterado."><input className={inputCls} value={me.email} disabled /></Field>
      </div>
      <div className="flex justify-end">
        <Button loading={busy} disabled={name === me.name} onClick={async () => { await run(() => api.patch('/auth/me', { name }), 'Dados atualizados'); revalidate('/auth/me') }}>Salvar alterações</Button>
      </div>
    </Card>
  )
}

function SectionLojas() {
  const { data: stores, loading } = useApi<StoreDto[]>('/stores')
  return (
    <Card title="Lojas e domínios" actions={<Link href="/lojas" className="font-label text-label-md text-light-primary hover:underline">Gerenciar lojas</Link>}>
      {loading && <p className="text-light-on-surface-variant">Carregando…</p>}
      {stores?.length === 0 && <p className="font-body text-body-md text-light-on-surface-variant">Nenhuma loja criada.</p>}
      {stores?.map((s) => (
        <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg border border-light-outline-variant">
          <div>
            <p className="font-title text-title-md">{s.name}</p>
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-mono text-mono-sm text-light-primary hover:underline">{s.url.replace(/^https?:\/\//, '')}</a>
          </div>
          <StatusBadge label={storeStatus[s.status][0]} variant={storeStatus[s.status][1]} />
        </div>
      ))}
    </Card>
  )
}

function SectionPlano({ me }: { me: MeDto }) {
  const { data: plans } = useApi<PlanDto[]>('/plans')
  const { run, busy } = useAction()
  const sub = me.subscription
  const allowed = me.role === 'DISTRIBUTOR' ? ['DISTRIBUTOR'] : me.role === 'SELLER' ? ['SELLER', 'SELLER_DROP'] : ['SELLER', 'SELLER_DROP', 'DISTRIBUTOR']

  async function go(path: string, body?: unknown) {
    const res = await run(() => api.post<{ url: string | null; changed?: boolean }>(path, body))
    if (res?.url) window.location.assign(res.url)
    else if (res?.changed) {
      notify('Plano alterado. A diferença será cobrada/creditada na próxima fatura.')
      revalidate('/auth/me')
    }
  }

  return (
    <>
      <Card title="Plano atual">
        {sub ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-headline text-headline-md">{sub.plan.name}</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {money(sub.plan.priceCents)}/mês · até {sub.plan.maxProducts} produtos, {sub.plan.maxStores} loja(s), {sub.plan.maxMarketplaceAccounts} conta(s) de marketplace
                {sub.currentPeriodEnd && ` · renova em ${date(sub.currentPeriodEnd)}`}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge label={subStatus[sub.status][1]} variant={subStatus[sub.status][0]} />
              {sub.stripeCustomerId && <Button variant="secondary" icon="receipt_long" loading={busy} onClick={() => go('/subscriptions/portal')}>Faturas e cobrança</Button>}
            </div>
          </div>
        ) : (
          <p className="font-body text-body-md text-light-on-surface-variant">
            {me.role === 'ADMIN' ? 'Administradores não precisam de plano.' : 'Você ainda não tem um plano ativo. Escolha um abaixo para liberar os recursos.'}
          </p>
        )}
      </Card>
      {me.role !== 'ADMIN' && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {plans?.filter((p) => allowed.includes(p.type)).map((p) => {
            const current = sub?.planId === p.id && ['ACTIVE', 'TRIALING'].includes(sub.status)
            return (
              <article key={p.id} className={`bg-light-surface-container-lowest border rounded-xl p-5 flex flex-col gap-3 ${current ? 'border-light-primary' : 'border-light-outline-variant'}`}>
                <div>
                  <p className="font-label text-label-sm text-light-on-surface-variant">{planType[p.type]}</p>
                  <h3 className="font-headline text-headline-md">{p.name}</h3>
                  <p className="font-headline text-title-lg tabular-nums">{money(p.priceCents)}<span className="font-body text-body-sm text-light-on-surface-variant">/mês</span></p>
                </div>
                <ul className="font-body text-body-sm text-light-on-surface-variant flex flex-col gap-1">
                  <li>Até {p.maxProducts.toLocaleString('pt-BR')} produtos</li>
                  {p.type !== 'DISTRIBUTOR' && <li>{p.maxStores} loja(s) virtual(is)</li>}
                  {p.type !== 'DISTRIBUTOR' && <li>{p.maxMarketplaceAccounts} conta(s) de marketplace</li>}
                  {p.allowCustomDomain && <li>Domínio próprio</li>}
                  {p.type === 'SELLER_DROP' && <li>Catálogo de dropshipping</li>}
                </ul>
                <Button className="mt-auto" variant={current ? 'secondary' : 'primary'} disabled={current} loading={busy} onClick={() => go('/subscriptions/checkout', { planId: p.id })}>
                  {current ? 'Plano atual' : 'Assinar'}
                </Button>
              </article>
            )
          })}
        </section>
      )}
    </>
  )
}

function SectionIntegracoes() {
  const { data: accounts, loading } = useApi<AccountDto[]>('/marketplaces/accounts')
  return (
    <Card title="Integrações externas" actions={<Link href="/marketplaces" className="font-label text-label-md text-light-primary hover:underline">Conectar marketplaces</Link>}>
      {loading && <p className="text-light-on-surface-variant">Carregando…</p>}
      {accounts?.length === 0 && <p className="font-body text-body-md text-light-on-surface-variant">Nenhuma conta conectada.</p>}
      {accounts?.map((a) => (
        <div key={a.id} className="flex items-center justify-between gap-3 p-3 rounded-lg border border-light-outline-variant">
          <div>
            <p className="font-title text-title-md">{channel[a.provider]?.label}{a.nickname ? ` · ${a.nickname}` : ''}</p>
            <p className="font-body text-body-sm text-light-on-surface-variant">{a._count.listings} anúncio(s) · conectada em {date(a.createdAt)}</p>
          </div>
          <StatusBadge label={a.active ? 'Ativa' : 'Desconectada'} variant={a.active ? 'success' : 'neutral'} />
        </div>
      ))}
    </Card>
  )
}

function SectionSeguranca() {
  const [f, setF] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const { run, busy, err } = useAction()
  const mismatch = f.confirm && f.confirm !== f.newPassword

  async function submit() {
    const ok = await run(() => api.patch('/auth/me', { currentPassword: f.currentPassword, newPassword: f.newPassword }), 'Senha alterada')
    if (ok) setF({ currentPassword: '', newPassword: '', confirm: '' })
  }

  return (
    <>
      <Card title="Alterar senha">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="Senha atual" error={err('currentPassword')}><input type="password" autoComplete="current-password" className={inputCls} value={f.currentPassword} onChange={(e) => setF({ ...f, currentPassword: e.target.value })} /></Field>
          <Field label="Nova senha" error={err('newPassword')} hint="Mínimo de 8 caracteres."><input type="password" autoComplete="new-password" className={inputCls} value={f.newPassword} onChange={(e) => setF({ ...f, newPassword: e.target.value })} /></Field>
          <Field label="Confirmar nova senha" error={mismatch ? 'As senhas não conferem' : undefined}><input type="password" autoComplete="new-password" className={inputCls} value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} /></Field>
        </div>
        <div className="flex justify-end">
          <Button loading={busy} disabled={!f.currentPassword || f.newPassword.length < 8 || !!mismatch} onClick={submit}>Alterar senha</Button>
        </div>
      </Card>
      <Card title="Sessão">
        <div className="flex items-center justify-between gap-3">
          <p className="font-body text-body-md text-light-on-surface-variant">A sessão expira automaticamente em 7 dias.</p>
          <Button variant="danger" icon="logout" onClick={async () => { await api.post('/auth/logout'); window.location.href = '/login' }}>Encerrar sessão</Button>
        </div>
      </Card>
    </>
  )
}

type ConnectStatus = { connected: boolean; payoutsEnabled: boolean; detailsSubmitted: boolean; requirements: string[] }

function SectionRecebimentos({ me }: { me: MeDto }) {
  const { data, loading, error } = useApi<ConnectStatus>('/payments/connect')
  const { run, busy } = useAction()
  const open = async (path: string) => {
    const res = await run(() => api.post<{ url: string }>(path))
    if (res?.url) window.location.assign(res.url)
  }
  const who = me.role === 'DISTRIBUTOR' ? 'o valor de repasse dos seus produtos vendidos pelos lojistas' : 'o valor das suas vendas na loja virtual'

  return (
    <Card title="Recebimentos">
      <p className="font-body text-body-md text-light-on-surface-variant">
        Conecte uma conta para receber automaticamente {who}. O cadastro e os dados bancários ficam no Stripe — a plataforma não vê nem guarda essas informações.
      </p>
      {loading && <p className="text-light-on-surface-variant">Carregando…</p>}
      {error && <p className="text-light-error">{error.message}</p>}
      {data && (
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-lg border border-light-outline-variant">
          <div className="flex flex-col gap-1">
            <StatusBadge
              label={data.payoutsEnabled ? 'Recebimentos ativos' : data.connected ? 'Cadastro pendente' : 'Não conectado'}
              variant={data.payoutsEnabled ? 'success' : data.connected ? 'warning' : 'neutral'}
            />
            {data.connected && !data.payoutsEnabled && (
              <span className="font-body text-body-sm text-light-on-surface-variant">
                {data.requirements.length ? `Faltam ${data.requirements.length} informação(ões) no cadastro.` : 'O Stripe está analisando seus dados.'}
              </span>
            )}
            {!data.payoutsEnabled && <span className="font-body text-body-sm text-light-on-surface-variant">Enquanto isso, os valores ficam retidos na plataforma.</span>}
          </div>
          <div className="flex gap-2">
            {data.connected && data.detailsSubmitted && <Button variant="secondary" icon="open_in_new" loading={busy} onClick={() => open('/payments/connect/dashboard')}>Abrir painel de recebimentos</Button>}
            {!data.payoutsEnabled && <Button icon="account_balance" loading={busy} onClick={() => open('/payments/connect')}>{data.connected ? 'Continuar cadastro' : 'Configurar recebimentos'}</Button>}
          </div>
        </div>
      )}
    </Card>
  )
}

/* ---------- Admin ---------- */

function AdminPlanos() {
  const { data: plans, loading, error } = useApi<PlanDto[]>('/plans')
  const [editing, setEditing] = useState<PlanDto | 'new' | null>(null)
  const { run: runSync, busy: syncBusy } = useAction()
  async function sync() {
    const res = await runSync(() => api.post<unknown[]>('/plans/sync'))
    if (res) notify(`${res.length} plano(s) sincronizado(s) com o Stripe`)
    revalidate('/plans')
  }
  const cols = [
    { key: 'name', header: 'Plano' },
    { key: 'type', header: 'Tipo' },
    { key: 'price', header: 'Preço', align: 'right' as const },
    { key: 'limits', header: 'Limites' },
    { key: 'stripe', header: 'Stripe' },
    { key: 'status', header: 'Status' },
  ]
  return (
    <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between">
        <h2 className="font-title text-title-md">Planos</h2>
        <div className="flex gap-2">
          <Button variant="secondary" icon="sync" loading={syncBusy} onClick={sync}>Sincronizar com Stripe</Button>
          <Button icon="add" onClick={() => setEditing('new')}>Novo plano</Button>
        </div>
      </div>
      <DataTable columns={cols}>
        <TableState cols={6} loading={loading} error={error} empty={!plans?.length} />
        {plans?.map((p) => (
          <tr key={p.id} onClick={() => setEditing(p)} className="hover:bg-light-surface-container-low cursor-pointer">
            <td className="py-3 px-4 font-title text-title-md">{p.name}</td>
            <td className="py-3 px-4 font-body text-body-sm">{planType[p.type]}</td>
            <td className="py-3 px-4 text-right tabular-nums">{money(p.priceCents)}</td>
            <td className="py-3 px-4 font-body text-body-sm text-light-on-surface-variant">{p.maxProducts} prod · {p.maxStores} loja · {p.maxMarketplaceAccounts} mkt</td>
            <td className="py-3 px-4 font-mono text-mono-sm">{p.stripePriceId ?? <span className="text-warning">não configurado</span>}</td>
            <td className="py-3 px-4"><StatusBadge label={p.active ? 'Ativo' : 'Inativo'} variant={p.active ? 'success' : 'neutral'} /></td>
          </tr>
        ))}
      </DataTable>
      {editing && <PlanModal plan={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
    </section>
  )
}

function PlanModal({ plan, onClose }: { plan: PlanDto | null; onClose: () => void }) {
  const [f, setF] = useState({
    name: plan?.name ?? '',
    slug: plan?.slug ?? '',
    type: plan?.type ?? 'SELLER',
    price: fromCents(plan?.priceCents ?? 0),
    stripePriceId: plan?.stripePriceId ?? '',
    maxProducts: String(plan?.maxProducts ?? 100),
    maxStores: String(plan?.maxStores ?? 1),
    maxMarketplaceAccounts: String(plan?.maxMarketplaceAccounts ?? 2),
    allowCustomDomain: plan?.allowCustomDomain ?? false,
    active: plan?.active ?? true,
  })
  const { run, busy, err } = useAction()
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value })

  async function save() {
    const body = {
      ...f,
      priceCents: toCents(f.price) ?? 0,
      stripePriceId: f.stripePriceId || undefined,
      maxProducts: Number(f.maxProducts),
      maxStores: Number(f.maxStores),
      maxMarketplaceAccounts: Number(f.maxMarketplaceAccounts),
    }
    const ok = await run(() => (plan ? api.patch(`/plans/${plan.id}`, body) : api.post('/plans', body)), 'Plano salvo')
    if (ok) {
      revalidate('/plans')
      onClose()
    }
  }

  return (
    <Modal title={plan ? `Editar ${plan.name}` : 'Novo plano'} onClose={onClose} wide>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Nome" error={err('name')}><input className={inputCls} value={f.name} onChange={set('name')} /></Field>
        <Field label="Identificador (slug)" error={err('slug')}><input className={`${inputCls} font-mono`} value={f.slug} onChange={set('slug')} disabled={!!plan} /></Field>
        <Field label="Tipo">
          <select className={inputCls} value={f.type} onChange={set('type')}>
            {Object.entries(planType).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
        <Field label="Preço mensal" error={err('priceCents')}><input inputMode="decimal" className={inputCls} value={f.price} onChange={set('price')} /></Field>
        <Field label="Stripe Price ID" hint="price_... criado no painel do Stripe (recorrente mensal)."><input className={`${inputCls} font-mono`} value={f.stripePriceId} onChange={set('stripePriceId')} /></Field>
        <Field label="Máx. produtos"><input type="number" min={0} className={inputCls} value={f.maxProducts} onChange={set('maxProducts')} /></Field>
        <Field label="Máx. lojas"><input type="number" min={0} className={inputCls} value={f.maxStores} onChange={set('maxStores')} /></Field>
        <Field label="Máx. contas de marketplace"><input type="number" min={0} className={inputCls} value={f.maxMarketplaceAccounts} onChange={set('maxMarketplaceAccounts')} /></Field>
      </div>
      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2"><input type="checkbox" checked={f.allowCustomDomain} onChange={set('allowCustomDomain')} /> Permite domínio próprio</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={f.active} onChange={set('active')} /> Ativo (visível para assinatura)</label>
      </div>
      <div className="flex gap-3 justify-end">
        <Button variant="secondary" onClick={onClose}>Cancelar</Button>
        <Button loading={busy} onClick={save}>Salvar plano</Button>
      </div>
    </Modal>
  )
}

type AdminUser = MeDto
function AdminUsuarios() {
  const [role, setRole] = useState('')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const { data, loading, error } = useApi<Paged<AdminUser>>(`/admin/users${qs({ role, q, page })}`)
  const { run } = useAction()
  const cols = [
    { key: 'name', header: 'Nome' },
    { key: 'email', header: 'E-mail' },
    { key: 'role', header: 'Perfil' },
    { key: 'plan', header: 'Plano' },
    { key: 'created', header: 'Cadastro' },
    { key: 'status', header: 'Status' },
  ]

  async function toggle(u: AdminUser) {
    await run(() => api.patch(`/admin/users/${u.id}`, { active: !u.active }), u.active ? 'Usuário bloqueado' : 'Usuário reativado')
    revalidate('/admin/users')
  }

  return (
    <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden">
      <div className="p-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2.5">
          <input type="search" placeholder="Buscar nome ou e-mail..." value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} className="px-3 py-1.5 rounded-lg border border-light-outline-variant font-body text-body-sm" />
          <select aria-label="Perfil" value={role} onChange={(e) => { setRole(e.target.value); setPage(1) }} className={filterCls}>
            <option value="">Perfil: Todos</option>
            {Object.entries(roleLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <Pager meta={data?.meta} onPage={setPage} noun="usuário" />
      </div>
      <DataTable columns={cols}>
        <TableState cols={6} loading={loading} error={error} empty={!data?.items.length} />
        {data?.items.map((u) => (
          <tr key={u.id}>
            <td className="py-3 px-4 font-title text-title-md">{u.name}</td>
            <td className="py-3 px-4 font-body text-body-sm">{u.email}</td>
            <td className="py-3 px-4 font-body text-body-sm">{roleLabel[u.role]}</td>
            <td className="py-3 px-4 font-body text-body-sm">{u.subscription?.plan.name ?? '—'}</td>
            <td className="py-3 px-4 tabular-nums">{date(u.createdAt)}</td>
            <td className="py-3 px-4">
              <button type="button" onClick={() => toggle(u)} title={u.active ? 'Bloquear' : 'Reativar'}>
                <StatusBadge label={u.active ? 'Ativo' : 'Bloqueado'} variant={u.active ? 'success' : 'error'} />
              </button>
            </td>
          </tr>
        ))}
      </DataTable>
    </section>
  )
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ConfiguracoesPage />
    </Suspense>
  )
}
