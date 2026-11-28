'use client'

import { Suspense, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { DataTable } from '@/components/ui/DataTable'

const marketplaceData = {
  mercadolivre: {
    code: 'ML',
    name: 'Mercado Livre',
    description: 'Maior marketplace da América Latina. Venda para milhões de compradores com integração automática de pedidos, estoque e frete.',
    bgColor: 'bg-warning-container text-on-warning-container',
    accentColor: '#FFE600',
    status: 'Conectado' as const,
    seller: 'elegance_oficial',
    sellerId: 'MLB-294810482',
    plan: 'Clássico',
    commission: '14,5%',
    lastSync: 'Hoje às 14:32',
    listed: 482,
    orders: 128,
    revenue: 'R$ 30.510',
    pendingOrders: 8,
    syncErrors: 3,
    features: ['Frete Mercado Envios', 'Perguntas e respostas automáticas', 'Estoque sincronizado', 'Precificação automática'],
  },
  shopee: {
    code: 'SH',
    name: 'Shopee',
    description: 'Marketplace em rápido crescimento com frete grátis e grande base de compradores jovens no Brasil.',
    bgColor: 'bg-light-error-container text-light-on-error-container',
    accentColor: '#EE4D2D',
    status: 'Conectado' as const,
    seller: 'elegance.store',
    sellerId: 'SHP-10492018',
    plan: 'Padrão',
    commission: '12,0%',
    lastSync: 'Hoje às 14:27',
    listed: 364,
    orders: 94,
    revenue: 'R$ 15.747',
    pendingOrders: 5,
    syncErrors: 1,
    features: ['Frete Shopee Xpress', 'Flash Sales automáticas', 'Estoque sincronizado', 'Chat automatizado'],
  },
  amazon: {
    code: 'AZ',
    name: 'Amazon',
    description: 'Marketplace global com reputação premium. Acesso a compradores de alto ticket e programa FBA.',
    bgColor: 'bg-info-container text-on-info-container',
    accentColor: '#FF9900',
    status: 'Conectado' as const,
    seller: 'Elegance Brasil',
    sellerId: 'AMZ-B09X7K2M1',
    plan: 'Professional',
    commission: '15,0%',
    lastSync: 'Hoje às 14:18',
    listed: 190,
    orders: 41,
    revenue: 'R$ 6.890',
    pendingOrders: 2,
    syncErrors: 0,
    features: ['Amazon FBA disponível', 'Buy Box automático', 'Estoque sincronizado', 'A+ Content'],
  },
  aliexpress: {
    code: 'AE',
    name: 'AliExpress',
    description: 'Marketplace global da Alibaba com alcance internacional. Conecte sua loja e venda para o mundo.',
    bgColor: 'bg-light-surface-container text-light-on-surface-variant',
    accentColor: '#E62E04',
    status: 'Inativo' as const,
    seller: null,
    sellerId: null,
    plan: null,
    commission: '8,0%',
    lastSync: null,
    listed: 0,
    orders: 0,
    revenue: '—',
    pendingOrders: 0,
    syncErrors: 0,
    features: ['Envio internacional', 'Proteção ao comprador', 'Estoque sincronizado', 'Gestão de disputas'],
  },
}

const recentOrders = [
  { id: '#1032', customer: 'Mariana Costa', product: 'Vestido Linho Off-White', value: 'R$ 329,00', date: '18/05/2025', payStatus: 'Pago', shipStatus: 'Em trânsito' },
  { id: '#1028', customer: 'Ana Lima', product: 'Blazer Oversized Caramelo', value: 'R$ 479,00', date: '16/05/2025', payStatus: 'Pago', shipStatus: 'Entregue' },
  { id: '#1021', customer: 'Carlos Souza', product: 'Calça Wide Leg Preta', value: 'R$ 289,00', date: '14/05/2025', payStatus: 'Pago', shipStatus: 'Em trânsito' },
]

const syncLog = [
  { time: 'Hoje 14:32', event: 'Sincronização completa', type: 'success', detail: '482 anúncios verificados, 0 erros' },
  { time: 'Hoje 11:15', event: 'Estoque atualizado', type: 'success', detail: '12 produtos com saldo ajustado' },
  { time: 'Ontem 18:40', event: 'Erro de preço em 3 anúncios', type: 'error', detail: 'Preço abaixo do mínimo permitido pelo canal' },
  { time: 'Ontem 14:00', event: 'Sincronização completa', type: 'success', detail: '480 anúncios verificados, 3 erros' },
]

type Tab = 'visao-geral' | 'anuncios' | 'pedidos' | 'configuracoes' | 'logs'

const payMap: Record<string, 'success' | 'warning' | 'neutral'> = { 'Pago': 'success', 'Aguardando': 'warning' }
const shipMap: Record<string, 'success' | 'info' | 'warning' | 'error' | 'neutral'> = { 'Entregue': 'success', 'Em trânsito': 'info', 'Aguardando envio': 'warning' }

export default function MarketplacePageWrapper() {
  return (
    <Suspense fallback={null}>
      <MarketplacePage />
    </Suspense>
  )
}

function MarketplacePage() {
  const params = useParams()
  const id = params.id as string
  const mp = marketplaceData[id as keyof typeof marketplaceData]

  const [tab, setTab] = useState<Tab>('visao-geral')
  const [connecting, setConnecting] = useState(false)
  const [connected, setConnected] = useState(mp?.status === 'Conectado')
  const [disconnectModal, setDisconnectModal] = useState(false)
  const [syncing, setSyncing] = useState(false)

  if (!mp) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
        <span className="font-headline text-headline-lg text-light-on-surface">Marketplace não encontrado</span>
        <Link href="/marketplaces" className="font-label text-label-md text-light-primary hover:underline">← Voltar para Marketplaces</Link>
      </div>
    )
  }

  function handleConnect() {
    setConnecting(true)
    setTimeout(() => { setConnecting(false); setConnected(true) }, 2500)
  }

  function handleSync() {
    setSyncing(true)
    setTimeout(() => setSyncing(false), 2000)
  }

  const tabs: { key: Tab; label: string; icon: string }[] = [
    { key: 'visao-geral', label: 'Visão geral', icon: 'dashboard' },
    { key: 'anuncios', label: 'Anúncios', icon: 'inventory_2' },
    { key: 'pedidos', label: 'Pedidos', icon: 'shopping_bag' },
    { key: 'configuracoes', label: 'Configurações', icon: 'settings' },
    { key: 'logs', label: 'Logs', icon: 'history' },
  ]

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/marketplaces" className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-[120ms]">
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          </Link>
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-headline text-title-lg shrink-0 ${mp.bgColor}`}>{mp.code}</div>
            <div>
              <h1 className="font-headline text-headline-lg text-light-on-surface">{mp.name}</h1>
              <div className="flex items-center gap-2 mt-0.5">
                <StatusBadge label={connected ? 'Conectado' : 'Não conectado'} variant={connected ? 'success' : 'neutral'} />
                {mp.seller && connected && (
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">@{mp.seller}</span>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {connected && (
            <>
              <button
                type="button"
                onClick={handleSync}
                disabled={syncing}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low active:scale-95 disabled:opacity-60 transition-all duration-[120ms]"
              >
                <span className={`material-symbols-outlined text-[17px] ${syncing ? 'animate-spin' : ''}`}>sync</span>
                <span>{syncing ? 'Sincronizando…' : 'Sincronizar agora'}</span>
              </button>
              <button
                type="button"
                onClick={() => setDisconnectModal(true)}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-light-error/30 bg-light-surface-container-lowest text-light-error font-label text-label-md hover:bg-light-error-container transition-all duration-[120ms]"
              >
                <span className="material-symbols-outlined text-[17px]">link_off</span>
                <span>Desconectar</span>
              </button>
            </>
          )}
          {!connected && (
            <button
              type="button"
              onClick={handleConnect}
              disabled={connecting}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container active:scale-95 disabled:opacity-70 transition-all duration-[120ms]"
            >
              {connecting ? (
                <>
                  <span className="material-symbols-outlined text-[18px] animate-spin">sync</span>
                  <span>Conectando…</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">link</span>
                  <span>Conectar ao {mp.name}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {!connected && (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(0,78,52,0.06)]">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            <div className="p-8 flex flex-col gap-6">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface mb-2">Conecte sua conta {mp.name}</h2>
                <p className="font-body text-body-md text-light-on-surface-variant">{mp.description}</p>
              </div>
              <div className="flex flex-col gap-3">
                {mp.features.map((f) => (
                  <div key={f} className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-[18px] text-on-success-container shrink-0" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                    <span className="font-body text-body-md text-light-on-surface">{f}</span>
                  </div>
                ))}
              </div>
              <div className="p-4 rounded-xl bg-mint-tint border border-light-outline-variant">
                <p className="font-label text-label-md text-on-mint-tint">Comissão do canal: <strong>{mp.commission}</strong> por venda</p>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">O IntegraCert não cobra taxas adicionais sobre suas vendas.</p>
              </div>
              <button
                type="button"
                onClick={handleConnect}
                disabled={connecting}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container active:scale-95 disabled:opacity-70 transition-all duration-[120ms] w-full"
              >
                {connecting ? (
                  <>
                    <span className="material-symbols-outlined text-[20px] animate-spin">sync</span>
                    <span>Aguarde, autorizando…</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[20px]">open_in_new</span>
                    <span>Autorizar via {mp.name}</span>
                  </>
                )}
              </button>
              <p className="font-body text-body-sm text-light-on-surface-variant text-center">Você será redirecionado para a página oficial do {mp.name} para autorizar o acesso.</p>
            </div>
            <div className="bg-light-surface-container-low p-8 flex flex-col gap-4 border-l border-light-outline-variant">
              <h3 className="font-title text-title-md text-light-on-surface">Como funciona</h3>
              {[
                { step: '1', title: 'Autorize o acesso', desc: 'Clique em "Autorizar" e faça login na sua conta do marketplace.' },
                { step: '2', title: 'Primeira sincronização', desc: 'O IntegraCert importa seus anúncios, pedidos e estoque automaticamente.' },
                { step: '3', title: 'Gestão centralizada', desc: 'Gerencie preços, estoque e pedidos de todos os canais em um único lugar.' },
              ].map((s) => (
                <div key={s.step} className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-label text-label-sm shrink-0">{s.step}</div>
                  <div>
                    <p className="font-label text-label-md text-light-on-surface">{s.title}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {connected && (
        <>
          <div className="border-b border-light-outline-variant -mx-6 px-6">
            <div className="flex gap-1 overflow-x-auto">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className={`inline-flex items-center gap-1.5 px-4 py-3 font-label text-label-md border-b-2 whitespace-nowrap transition-all duration-[120ms] -mb-px ${tab === t.key ? 'border-light-primary text-light-primary' : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'}`}
                >
                  <span className="material-symbols-outlined text-[17px]">{t.icon}</span>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {tab === 'visao-geral' && (
            <div className="flex flex-col gap-6">
              <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Anúncios publicados', value: String(mp.listed), icon: 'inventory_2', color: 'text-light-on-surface' },
                  { label: 'Pedidos (30d)', value: String(mp.orders), icon: 'shopping_bag', color: 'text-light-on-surface' },
                  { label: 'Receita (30d)', value: mp.revenue, icon: 'payments', color: 'text-on-success-container' },
                  { label: 'Pendentes envio', value: String(mp.pendingOrders), icon: 'local_shipping', color: mp.pendingOrders > 0 ? 'text-warning' : 'text-light-on-surface' },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4 shadow-[0_1px_3px_rgba(0,78,52,0.06)] flex items-center justify-between gap-3">
                    <div>
                      <span className="font-label text-label-md text-light-on-surface-variant block">{kpi.label}</span>
                      <span className={`font-headline text-headline-md tabular-nums mt-1 block ${kpi.color}`}>{kpi.value}</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-mint-tint text-on-mint-tint flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[20px]">{kpi.icon}</span>
                    </div>
                  </div>
                ))}
              </section>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 shadow-[0_1px_3px_rgba(0,78,52,0.06)]">
                  <h3 className="font-title text-title-md text-light-on-surface mb-4">Detalhes da conta</h3>
                  <div className="flex flex-col gap-3">
                    {[
                      { label: 'Vendedor', value: mp.seller ?? '—' },
                      { label: 'ID do vendedor', value: mp.sellerId ?? '—', mono: true },
                      { label: 'Plano', value: mp.plan ?? '—' },
                      { label: 'Comissão', value: mp.commission },
                      { label: 'Última sincronização', value: mp.lastSync ?? '—' },
                    ].map((item) => (
                      <div key={item.label} className="flex items-center justify-between py-2 border-b border-light-outline-variant last:border-0">
                        <span className="font-body text-body-md text-light-on-surface-variant">{item.label}</span>
                        <span className={`${item.mono ? 'font-mono text-mono-sm' : 'font-label text-label-md'} text-light-on-surface`}>{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 shadow-[0_1px_3px_rgba(0,78,52,0.06)]">
                  <h3 className="font-title text-title-md text-light-on-surface mb-4">Funcionalidades ativas</h3>
                  <div className="flex flex-col gap-2.5">
                    {mp.features.map((f) => (
                      <div key={f} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-[17px] text-on-success-container" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                          <span className="font-body text-body-md text-light-on-surface">{f}</span>
                        </div>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">Ativo</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'anuncios' && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[200px] max-w-sm">
                  <span className="material-symbols-outlined text-[17px] text-light-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">search</span>
                  <input type="search" placeholder="Buscar anúncio…" className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface placeholder:text-light-outline font-body text-body-sm focus:border-light-primary focus:outline-none" />
                </div>
                <select className="px-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface">
                  <option>Status: Todos</option>
                  <option>Sincronizado</option>
                  <option>Erro</option>
                  <option>Pausado</option>
                </select>
                <button type="button" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container active:scale-95 transition-all duration-[120ms]">
                  <span className="material-symbols-outlined text-[16px]">add</span>
                  Publicar produto
                </button>
              </div>
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-[0_1px_3px_rgba(0,78,52,0.06)] overflow-hidden">
                <DataTable columns={[
                  { key: 'product', header: 'Produto' },
                  { key: 'adId', header: 'ID do anúncio' },
                  { key: 'price', header: 'Preço', align: 'right' as const },
                  { key: 'status', header: 'Status' },
                  { key: 'actions', header: '' },
                ]}>
                  {[
                    { product: 'Vestido Linho Off-White', adId: 'MLB-4829104', price: 'R$ 329,00', status: 'Sincronizado' },
                    { product: 'Blazer Oversized Caramelo', adId: 'MLB-5102948', price: 'R$ 479,00', status: 'Sincronizado' },
                    { product: 'Calça Wide Leg Preta', adId: 'MLB-5021044', price: 'R$ 289,00', status: 'Erro de sincronização' },
                    { product: 'Camisa Cropped Branca', adId: 'MLB-4910284', price: 'R$ 189,00', status: 'Sincronizado' },
                    { product: 'Blazer Slim Cinza', adId: 'MLB-5204819', price: 'R$ 429,00', status: 'Pausado' },
                  ].map((item) => (
                    <tr key={item.adId} className="hover:bg-light-surface-container-low transition-colors duration-[120ms] group">
                      <td className="py-3 px-4 font-body text-body-md text-light-on-surface">{item.product}</td>
                      <td className="py-3 px-4 font-mono text-mono-sm text-light-on-surface-variant">{item.adId}</td>
                      <td className="py-3 px-4 font-body text-body-md text-light-on-surface text-right tabular-nums">{item.price}</td>
                      <td className="py-3 px-4">
                        <StatusBadge
                          label={item.status}
                          variant={item.status === 'Sincronizado' ? 'success' : item.status === 'Pausado' ? 'neutral' : 'error'}
                        />
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-[120ms]">
                          <button type="button" className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-primary transition-colors duration-[120ms]">
                            <span className="material-symbols-outlined text-[15px]">edit</span>
                          </button>
                          <button type="button" className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-primary transition-colors duration-[120ms]">
                            <span className="material-symbols-outlined text-[15px]">sync</span>
                          </button>
                          <button type="button" className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-light-on-surface-variant hover:bg-light-error-container hover:text-light-error transition-colors duration-[120ms]">
                            <span className="material-symbols-outlined text-[15px]">pause</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </DataTable>
              </div>
            </div>
          )}

          {tab === 'pedidos' && (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-[0_1px_3px_rgba(0,78,52,0.06)] overflow-hidden">
              <DataTable columns={[
                { key: 'id', header: 'Pedido' },
                { key: 'customer', header: 'Cliente' },
                { key: 'product', header: 'Produto' },
                { key: 'value', header: 'Valor', align: 'right' as const },
                { key: 'date', header: 'Data' },
                { key: 'payStatus', header: 'Pagamento' },
                { key: 'shipStatus', header: 'Envio' },
              ]}>
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-light-surface-container-low transition-colors duration-[120ms]">
                    <td className="py-3.5 px-4 font-mono text-mono-sm text-light-on-surface">{order.id}</td>
                    <td className="py-3.5 px-4 font-body text-body-md text-light-on-surface">{order.customer}</td>
                    <td className="py-3.5 px-4 font-body text-body-sm text-light-on-surface-variant">{order.product}</td>
                    <td className="py-3.5 px-4 font-body text-body-md text-light-on-surface text-right tabular-nums">{order.value}</td>
                    <td className="py-3.5 px-4 font-body text-body-sm text-light-on-surface-variant tabular-nums">{order.date}</td>
                    <td className="py-3.5 px-4"><StatusBadge label={order.payStatus} variant={payMap[order.payStatus] ?? 'neutral'} /></td>
                    <td className="py-3.5 px-4"><StatusBadge label={order.shipStatus} variant={shipMap[order.shipStatus] ?? 'neutral'} /></td>
                  </tr>
                ))}
              </DataTable>
            </div>
          )}

          {tab === 'configuracoes' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 shadow-[0_1px_3px_rgba(0,78,52,0.06)] flex flex-col gap-4">
                <h3 className="font-title text-title-md text-light-on-surface">Sincronização</h3>
                {[
                  { label: 'Sincronização automática de estoque', desc: 'Atualiza o estoque nos anúncios em tempo real', checked: true },
                  { label: 'Sincronização automática de preço', desc: 'Propaga alterações de preço para todos os anúncios', checked: true },
                  { label: 'Importar novos pedidos automaticamente', desc: 'Pedidos do marketplace entram no IntegraCert', checked: true },
                  { label: 'Pausar anúncios sem estoque', desc: 'Pausa automaticamente quando o estoque chega a zero', checked: false },
                ].map((item) => (
                  <label key={item.label} className="flex items-start gap-3 cursor-pointer">
                    <input type="checkbox" defaultChecked={item.checked} className="mt-0.5 w-4 h-4 rounded-lg border-light-outline-variant text-light-primary" />
                    <div>
                      <p className="font-label text-label-md text-light-on-surface">{item.label}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">{item.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 shadow-[0_1px_3px_rgba(0,78,52,0.06)] flex flex-col gap-4">
                <h3 className="font-title text-title-md text-light-on-surface">Precificação</h3>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Regra de preço</span>
                  <select className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none">
                    <option>Usar preço padrão do produto</option>
                    <option>Adicionar margem fixa</option>
                    <option>Adicionar margem percentual</option>
                    <option>Preço personalizado por canal</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Ajuste de preço (%)</span>
                  <input type="number" defaultValue={0} className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md tabular-nums focus:border-light-primary focus:outline-none" />
                </label>
                <div className="pt-2">
                  <button type="button" className="px-4 py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container active:scale-95 transition-all duration-[120ms]">
                    Salvar configurações
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'logs' && (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-[0_1px_3px_rgba(0,78,52,0.06)] overflow-hidden">
              <div className="px-5 py-4 border-b border-light-outline-variant">
                <h3 className="font-title text-title-md text-light-on-surface">Histórico de sincronização</h3>
              </div>
              <div className="divide-y divide-light-outline-variant">
                {syncLog.map((log, i) => (
                  <div key={i} className="flex items-start gap-3 px-5 py-3.5">
                    <span className={`material-symbols-outlined text-[18px] mt-0.5 shrink-0 ${log.type === 'success' ? 'text-on-success-container' : 'text-light-error'}`} style={{ fontVariationSettings: "'FILL' 1" }}>
                      {log.type === 'success' ? 'check_circle' : 'error'}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-label-md text-light-on-surface">{log.event}</span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant shrink-0">{log.time}</span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">{log.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {disconnectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setDisconnectModal(false)}>
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" />
          <div className="relative bg-light-surface-container-lowest rounded-2xl shadow-[0_16px_48px_rgba(0,0,0,0.14)] w-full max-w-sm p-6 flex flex-col gap-5 animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-light-error-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px] text-light-error">link_off</span>
              </div>
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">Desconectar {mp.name}?</h2>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">Seus anúncios continuarão ativos no marketplace, mas o IntegraCert deixará de sincronizar pedidos e estoque.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setDisconnectModal(false)} className="flex-1 py-2.5 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low transition-colors duration-[120ms]">Cancelar</button>
              <button type="button" onClick={() => { setConnected(false); setDisconnectModal(false) }} className="flex-1 py-2.5 rounded-xl bg-light-error text-light-on-error font-label text-label-md hover:bg-light-error/90 active:scale-95 transition-all duration-[120ms]">Desconectar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
