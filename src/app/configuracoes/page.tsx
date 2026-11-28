'use client'

import { useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'

type Section =
  | 'conta'
  | 'empresa'
  | 'loja'
  | 'dominios'
  | 'usuarios'
  | 'plano'
  | 'notificacoes'
  | 'integracoes'
  | 'seguranca'

const categories: { id: Section; label: string; icon: string }[] = [
  { id: 'conta', label: 'Dados da conta', icon: 'person' },
  { id: 'empresa', label: 'Dados da empresa', icon: 'business' },
  { id: 'loja', label: 'Configurações da loja', icon: 'storefront' },
  { id: 'dominios', label: 'Domínios', icon: 'dns' },
  { id: 'usuarios', label: 'Usuários e permissões', icon: 'group' },
  { id: 'plano', label: 'Plano e assinatura', icon: 'workspace_premium' },
  { id: 'notificacoes', label: 'Notificações', icon: 'notifications' },
  { id: 'integracoes', label: 'Integrações', icon: 'hub' },
  { id: 'seguranca', label: 'Segurança', icon: 'lock' },
]

export default function ConfiguracoesPage() {
  const [active, setActive] = useState<Section>('conta')

  return (
    <>
      <PageHeader
        title="Configurações"
        description="Gerencie conta, empresa, loja, domínios, equipe e segurança da plataforma."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <nav
          aria-label="Categorias de configuração"
          className="lg:col-span-3 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-2 shadow-[0_1px_3px_rgba(0,78,52,0.06)] flex flex-col gap-0.5"
        >
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActive(cat.id)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg font-label text-label-md text-left transition-all duration-[120ms] ${
                active === cat.id
                  ? 'bg-mint-tint text-on-mint-tint'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
              }`}
            >
              <span
                className="material-symbols-outlined text-[17px] shrink-0"
                style={active === cat.id ? { fontVariationSettings: "'FILL' 1" } : undefined}
                aria-hidden="true"
              >
                {cat.icon}
              </span>
              {cat.label}
            </button>
          ))}
        </nav>

        <div className="lg:col-span-9 animate-fade-in">
          {active === 'conta' && <SectionConta />}
          {active === 'empresa' && <SectionEmpresa />}
          {active === 'loja' && <SectionLoja />}
          {active === 'dominios' && <SectionDominios />}
          {active === 'usuarios' && <SectionUsuarios />}
          {active === 'plano' && <SectionPlano />}
          {active === 'notificacoes' && <SectionNotificacoes />}
          {active === 'integracoes' && <SectionIntegracoes />}
          {active === 'seguranca' && <SectionSeguranca />}
        </div>
      </div>
    </>
  )
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 shadow-[0_1px_3px_rgba(0,78,52,0.06)] flex flex-col gap-4">
      <h2 className="font-title text-title-md text-light-on-surface">{title}</h2>
      {children}
    </div>
  )
}

function SaveButton({ label = 'Salvar alterações' }: { label?: string }) {
  return (
    <div className="flex justify-end pt-2">
      <button type="button" className="px-4 py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container active:scale-95 transition-all duration-[120ms]">
        {label}
      </button>
    </div>
  )
}

function FieldGroup({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{children}</div>
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="font-label text-label-md text-light-on-surface">{label}</span>
      {children}
    </label>
  )
}

const inputCls = 'px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-[120ms]'

function SectionConta() {
  return (
    <Card title="Dados da conta">
      <div className="flex items-center gap-4 pb-4 border-b border-light-outline-variant">
        <div className="w-14 h-14 rounded-full bg-light-surface-container flex items-center justify-center font-headline text-title-lg text-light-on-surface-variant border border-light-outline-variant">
          OR
        </div>
        <div>
          <span className="font-title text-title-md text-light-on-surface block">Olivia Rhye</span>
          <span className="font-body text-body-sm text-light-on-surface-variant">Proprietária da loja · olivia@elegance.com.br</span>
        </div>
        <button type="button" className="ml-auto px-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-low transition-colors duration-[120ms]">
          Trocar foto
        </button>
      </div>
      <FieldGroup>
        <Field label="Nome completo">
          <input type="text" defaultValue="Olivia Rhye" className={inputCls} />
        </Field>
        <Field label="E-mail principal">
          <input type="email" defaultValue="olivia@elegance.com.br" className={inputCls} />
        </Field>
        <Field label="Telefone">
          <input type="tel" defaultValue="(11) 99999-0000" className={inputCls} />
        </Field>
        <Field label="Fuso horário">
          <select className={inputCls}>
            <option>America/Sao_Paulo (UTC-3)</option>
            <option>America/Manaus (UTC-4)</option>
            <option>America/Fortaleza (UTC-3)</option>
          </select>
        </Field>
      </FieldGroup>
      <SaveButton />
    </Card>
  )
}

function SectionEmpresa() {
  return (
    <div className="flex flex-col gap-6">
      <Card title="Dados da empresa">
        <FieldGroup>
          <Field label="Razão social">
            <input type="text" defaultValue="Elegance Comércio Digital Ltda." className={inputCls} />
          </Field>
          <Field label="CNPJ">
            <input type="text" defaultValue="42.189.304/0001-12" className={`${inputCls} font-mono`} />
          </Field>
          <Field label="Telefone comercial">
            <input type="tel" defaultValue="(11) 3000-0000" className={inputCls} />
          </Field>
          <Field label="Site">
            <input type="url" defaultValue="https://elegance.com.br" className={inputCls} />
          </Field>
        </FieldGroup>
        <SaveButton />
      </Card>
      <Card title="Endereço fiscal">
        <FieldGroup>
          <Field label="CEP">
            <input type="text" defaultValue="01310-100" className={inputCls} />
          </Field>
          <Field label="Estado">
            <select className={inputCls}><option>São Paulo</option></select>
          </Field>
          <Field label="Cidade">
            <input type="text" defaultValue="São Paulo" className={inputCls} />
          </Field>
          <Field label="Bairro">
            <input type="text" defaultValue="Bela Vista" className={inputCls} />
          </Field>
        </FieldGroup>
        <Field label="Endereço completo">
          <input type="text" defaultValue="Av. Paulista, 1234, Sala 501" className={inputCls} />
        </Field>
        <SaveButton label="Salvar endereço" />
      </Card>
    </div>
  )
}

function SectionLoja() {
  return (
    <Card title="Configurações da loja">
      <FieldGroup>
        <Field label="Nome da loja">
          <input type="text" defaultValue="Elegance Store" className={inputCls} />
        </Field>
        <Field label="Moeda">
          <select className={inputCls}>
            <option>BRL — Real brasileiro</option>
            <option>USD — Dólar americano</option>
          </select>
        </Field>
        <Field label="Idioma padrão">
          <select className={inputCls}>
            <option>Português (Brasil)</option>
            <option>English</option>
          </select>
        </Field>
        <Field label="Fuso horário">
          <select className={inputCls}>
            <option>America/Sao_Paulo (UTC-3)</option>
          </select>
        </Field>
      </FieldGroup>
      <Field label="Descrição da loja">
        <textarea rows={3} defaultValue="Moda feminina contemporânea com propósito." className={`${inputCls} resize-none`} />
      </Field>
      <div className="flex flex-col gap-3 pt-2 border-t border-light-outline-variant">
        <span className="font-label text-label-md text-light-on-surface">Funcionalidades</span>
        {[
          { label: 'Avaliações de produtos', desc: 'Permite que clientes avaliem os produtos comprados', checked: true },
          { label: 'Lista de desejos', desc: 'Clientes podem salvar produtos para comprar depois', checked: true },
          { label: 'Comparação de produtos', desc: 'Habilita comparação lado a lado de até 4 produtos', checked: false },
        ].map((f) => (
          <label key={f.label} className="flex items-start gap-3 cursor-pointer">
            <input type="checkbox" defaultChecked={f.checked} className="mt-0.5 w-4 h-4 rounded" />
            <div>
              <p className="font-label text-label-md text-light-on-surface">{f.label}</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">{f.desc}</p>
            </div>
          </label>
        ))}
      </div>
      <SaveButton />
    </Card>
  )
}

function SectionDominios() {
  return (
    <div className="flex flex-col gap-6">
      <Card title="Domínios ativos">
        <div className="flex flex-col gap-3">
          {[
            { domain: 'elegance.com.br', ssl: true, primary: true },
            { domain: 'outlet.elegance.com.br', ssl: true, primary: false },
          ].map((d) => (
            <div key={d.domain} className="flex items-center justify-between p-4 rounded-xl border border-light-outline-variant bg-light-surface-container-low gap-3">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px] text-on-success-container" style={{ fontVariationSettings: "'FILL' 1" }}>lock</span>
                <div>
                  <span className="font-mono text-mono-sm text-light-on-surface block">{d.domain}</span>
                  <span className="font-body text-body-sm text-on-success-container">SSL ativo{d.primary ? ' · Principal' : ''}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {!d.primary && (
                  <button type="button" className="px-2.5 py-1 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-low transition-colors duration-[120ms]">
                    Definir como principal
                  </button>
                )}
                <button type="button" className="px-2.5 py-1 rounded-lg border border-light-error/30 bg-light-surface-container-lowest text-light-error font-label text-label-sm hover:bg-light-error-container transition-colors duration-[120ms]">
                  Remover
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>
      <Card title="Adicionar domínio">
        <Field label="Novo domínio">
          <div className="flex items-center rounded-xl border border-light-outline-variant overflow-hidden focus-within:border-light-primary focus-within:ring-2 focus-within:ring-light-primary/20 transition-all duration-[120ms]">
            <span className="pl-3 pr-2 font-body text-body-md text-light-on-surface-variant bg-light-surface-container-low h-full flex items-center border-r border-light-outline-variant py-2">https://</span>
            <input type="text" placeholder="meudominio.com.br" className="flex-1 px-3 py-2 bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-sm placeholder:text-light-outline focus:outline-none" />
          </div>
        </Field>
        <div className="p-4 rounded-xl bg-light-surface-container-low border border-light-outline-variant">
          <p className="font-label text-label-md text-light-on-surface mb-2">Adicione este registro DNS no seu provedor:</p>
          <div className="p-3 rounded-lg bg-[#1e1e1e] font-mono text-mono-sm">
            <span className="text-[#9cdcfe]">CNAME</span> <span className="text-[#d4d4d4]">@</span> <span className="text-[#4ec9b0]">integracert.cdn.net</span>
          </div>
        </div>
        <SaveButton label="Verificar & Adicionar" />
      </Card>
    </div>
  )
}

function SectionUsuarios() {
  return (
    <div className="flex flex-col gap-6">
      <Card title="Usuários da equipe">
        <div className="flex flex-col divide-y divide-light-outline-variant">
          {[
            { name: 'Olivia Rhye', email: 'olivia@elegance.com.br', role: 'Proprietária', initials: 'OR' },
            { name: 'Marcus Silva', email: 'marcus@elegance.com.br', role: 'Gerente de estoque', initials: 'MS' },
            { name: 'Carla Fonseca', email: 'carla@elegance.com.br', role: 'Atendimento', initials: 'CF' },
          ].map((u) => (
            <div key={u.email} className="flex items-center gap-3 py-3">
              <div className="w-9 h-9 rounded-full bg-light-surface-container flex items-center justify-center font-label text-label-md text-light-on-surface-variant border border-light-outline-variant shrink-0">
                {u.initials}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-label text-label-md text-light-on-surface">{u.name}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">{u.email}</p>
              </div>
              <span className="font-label text-label-sm text-light-on-surface-variant bg-light-surface-container-low px-2.5 py-1 rounded-lg">{u.role}</span>
              {u.role !== 'Proprietária' && (
                <button type="button" className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-light-on-surface-variant hover:bg-light-error-container hover:text-light-error transition-colors duration-[120ms]">
                  <span className="material-symbols-outlined text-[16px]">person_remove</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </Card>
      <Card title="Convidar usuário">
        <FieldGroup>
          <Field label="E-mail">
            <input type="email" placeholder="email@exemplo.com" className={inputCls} />
          </Field>
          <Field label="Perfil de acesso">
            <select className={inputCls}>
              <option>Administrador</option>
              <option>Gerente de estoque</option>
              <option>Atendimento</option>
              <option>Somente leitura</option>
            </select>
          </Field>
        </FieldGroup>
        <SaveButton label="Enviar convite" />
      </Card>
    </div>
  )
}

function SectionPlano() {
  return (
    <div className="flex flex-col gap-6">
      <Card title="Plano atual">
        <div className="p-5 rounded-xl bg-mint-tint border border-light-outline-variant flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="material-symbols-outlined text-[20px] text-on-mint-tint" style={{ fontVariationSettings: "'FILL' 1" }}>workspace_premium</span>
              <span className="font-headline text-headline-md text-on-mint-tint">Plano Scale</span>
            </div>
            <span className="font-body text-body-md text-light-on-surface-variant">R$ 249,00/mês · Próxima cobrança: 01/06/2025</span>
          </div>
          <button type="button" className="px-4 py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container active:scale-95 transition-all duration-[120ms]">
            Alterar plano
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {[
            { label: 'Lojas virtuais', value: 'Ilimitadas' },
            { label: 'Marketplaces', value: 'Todos inclusos' },
            { label: 'Dropshipping', value: 'Nacional liberado' },
          ].map((f) => (
            <div key={f.label} className="p-3 rounded-xl bg-light-surface-container-low border border-light-outline-variant">
              <span className="font-body text-body-sm text-light-on-surface-variant block">{f.label}</span>
              <span className="font-label text-label-md text-light-on-surface">{f.value}</span>
            </div>
          ))}
        </div>
      </Card>
      <Card title="Histórico de faturas">
        <div className="flex flex-col divide-y divide-light-outline-variant">
          {[
            { date: '01/05/2025', desc: 'Plano Scale — maio 2025', value: 'R$ 249,00', status: 'Pago' },
            { date: '01/04/2025', desc: 'Plano Scale — abril 2025', value: 'R$ 249,00', status: 'Pago' },
            { date: '01/03/2025', desc: 'Plano Scale — março 2025', value: 'R$ 249,00', status: 'Pago' },
          ].map((inv) => (
            <div key={inv.date} className="flex items-center justify-between py-3 gap-3">
              <div>
                <p className="font-label text-label-md text-light-on-surface">{inv.desc}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">{inv.date}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-title text-title-md text-light-on-surface tabular-nums">{inv.value}</span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">{inv.status}</span>
                <button type="button" className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors duration-[120ms]">
                  <span className="material-symbols-outlined text-[16px]">download</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

function SectionNotificacoes() {
  return (
    <Card title="Preferências de notificação">
      <div className="flex flex-col gap-5">
        {[
          {
            group: 'Pedidos',
            items: [
              { label: 'Novo pedido recebido', email: true, push: true },
              { label: 'Pedido cancelado', email: true, push: false },
              { label: 'Pedido com pagamento pendente', email: true, push: true },
            ],
          },
          {
            group: 'Estoque',
            items: [
              { label: 'Produto com estoque baixo', email: true, push: true },
              { label: 'Produto sem estoque', email: true, push: true },
            ],
          },
          {
            group: 'Marketplaces',
            items: [
              { label: 'Erro de sincronização', email: true, push: false },
              { label: 'Anúncio pausado pelo canal', email: true, push: false },
            ],
          },
        ].map((group) => (
          <div key={group.group}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-label text-label-md text-light-on-surface">{group.group}</span>
              <div className="flex gap-6">
                <span className="font-label text-label-sm text-light-on-surface-variant w-10 text-center">E-mail</span>
                <span className="font-label text-label-sm text-light-on-surface-variant w-10 text-center">Push</span>
              </div>
            </div>
            <div className="flex flex-col gap-1 divide-y divide-light-outline-variant border border-light-outline-variant rounded-xl overflow-hidden">
              {group.items.map((item) => (
                <div key={item.label} className="flex items-center justify-between px-4 py-2.5 bg-light-surface-container-lowest">
                  <span className="font-body text-body-md text-light-on-surface">{item.label}</span>
                  <div className="flex gap-6">
                    <div className="w-10 flex justify-center"><input type="checkbox" defaultChecked={item.email} className="w-4 h-4 rounded accent-[#004E34]" /></div>
                    <div className="w-10 flex justify-center"><input type="checkbox" defaultChecked={item.push} className="w-4 h-4 rounded accent-[#004E34]" /></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <SaveButton label="Salvar preferências" />
    </Card>
  )
}

function SectionIntegracoes() {
  return (
    <Card title="Integrações externas">
      <div className="flex flex-col gap-3">
        {[
          { name: 'Google Analytics', desc: 'Rastreamento de tráfego e conversões da loja.', connected: true, icon: 'analytics' },
          { name: 'Meta Pixel', desc: 'Remarketing e rastreamento de conversões no Facebook/Instagram.', connected: true, icon: 'campaign' },
          { name: 'Google Tag Manager', desc: 'Gerencie scripts e tags sem código.', connected: false, icon: 'code' },
          { name: 'Mailchimp', desc: 'Automação de e-mail marketing e newsletters.', connected: false, icon: 'email' },
          { name: 'Hotjar', desc: 'Mapas de calor e gravações de sessão.', connected: false, icon: 'touch_app' },
        ].map((int) => (
          <div key={int.name} className="flex items-center gap-4 p-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest">
            <div className="w-10 h-10 rounded-xl bg-mint-tint text-on-mint-tint flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">{int.icon}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-label text-label-md text-light-on-surface">{int.name}</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">{int.desc}</p>
            </div>
            <button
              type="button"
              className={`px-3 py-1.5 rounded-lg font-label text-label-sm transition-all duration-[120ms] active:scale-95 shrink-0 ${
                int.connected
                  ? 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                  : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
              }`}
            >
              {int.connected ? 'Configurar' : 'Conectar'}
            </button>
          </div>
        ))}
      </div>
    </Card>
  )
}

function SectionSeguranca() {
  return (
    <div className="flex flex-col gap-6">
      <Card title="Alterar senha">
        <FieldGroup>
          <Field label="Senha atual">
            <input type="password" className={inputCls} />
          </Field>
          <div />
          <Field label="Nova senha">
            <input type="password" className={inputCls} />
          </Field>
          <Field label="Confirmar nova senha">
            <input type="password" className={inputCls} />
          </Field>
        </FieldGroup>
        <SaveButton label="Alterar senha" />
      </Card>
      <Card title="Autenticação em dois fatores">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-label text-label-md text-light-on-surface">Autenticação via app (TOTP)</p>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-1">Use Google Authenticator ou Authy para gerar códigos de verificação.</p>
          </div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm shrink-0">Inativo</span>
        </div>
        <button type="button" className="self-start px-4 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low active:scale-95 transition-all duration-[120ms]">
          Ativar 2FA
        </button>
      </Card>
      <Card title="Sessões ativas">
        <div className="flex flex-col divide-y divide-light-outline-variant">
          {[
            { device: 'Chrome — Windows 11', location: 'São Paulo, SP', time: 'Agora', current: true },
            { device: 'Safari — iPhone 15', location: 'São Paulo, SP', time: 'Há 2 horas', current: false },
            { device: 'Firefox — macOS', location: 'Campinas, SP', time: 'Ontem às 18:30', current: false },
          ].map((s) => (
            <div key={s.device} className="flex items-center gap-3 py-3">
              <span className="material-symbols-outlined text-[22px] text-light-on-surface-variant shrink-0">
                {s.device.includes('iPhone') ? 'smartphone' : 'computer'}
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-label text-label-md text-light-on-surface">{s.device}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">{s.location} · {s.time}</p>
              </div>
              {s.current
                ? <span className="font-label text-label-sm text-on-success-container bg-success-container px-2.5 py-0.5 rounded-full shrink-0">Esta sessão</span>
                : <button type="button" className="px-2.5 py-1 rounded-lg border border-light-error/30 bg-light-surface-container-lowest text-light-error font-label text-label-sm hover:bg-light-error-container transition-colors duration-[120ms] shrink-0">Encerrar</button>
              }
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
