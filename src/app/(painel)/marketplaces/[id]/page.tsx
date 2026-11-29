'use client'

import { Suspense, use, useState } from 'react'
import Link from 'next/link'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { DataTable } from '@/components/ui/DataTable'
import { ListingsTable } from '@/components/marketplaces/ListingsTable'
import { Button, Card, Empty, Modal, TableState, notify, useAction } from '@/components/ui/kit'
import { api, qs, revalidate, useApi } from '@/lib/api'
import { channel, date, dateTime, money, paymentStatus, shippingStatus, shortId } from '@/lib/format'
import type { AccountDto, ListingRow, OrderDto, Paged, ProviderDto } from '@/types/api'

const info: Record<string, { description: string; commission: string; env: string }> = {
  MERCADO_LIVRE: { description: 'Maior marketplace da América Latina. Pedidos, estoque e preço sincronizados automaticamente.', commission: '10% a 19% conforme categoria e tipo de anúncio', env: 'ML_CLIENT_ID e ML_CLIENT_SECRET' },
  SHOPEE: { description: 'Marketplace com grande alcance mobile e forte presença em moda, casa e eletrônicos.', commission: '14% a 20% + taxa por item', env: 'SHOPEE_PARTNER_ID e SHOPEE_PARTNER_KEY' },
  AMAZON: { description: 'Venda para clientes Amazon com integração pela Selling Partner API.', commission: '8% a 15% conforme categoria', env: 'AMAZON_LWA_CLIENT_ID, AMAZON_LWA_CLIENT_SECRET e AMAZON_APP_ID' },
  MAGALU: { description: 'Marketplace do Magazine Luiza, forte em eletro, casa e tecnologia.', commission: '12% a 20% conforme categoria', env: 'MAGALU_CLIENT_ID e MAGALU_CLIENT_SECRET' },
}

const orderCols = [
  { key: 'id', header: 'Pedido' },
  { key: 'customer', header: 'Cliente' },
  { key: 'date', header: 'Data' },
  { key: 'value', header: 'Valor', align: 'right' as const },
  { key: 'payment', header: 'Pagamento' },
  { key: 'shipping', header: 'Envio' },
]

function Marketplace({ params }: { params: Promise<{ id: string }> }) {
  const { id: slug } = use(params)
  const { data: providers } = useApi<ProviderDto[]>('/marketplaces')
  const accounts = useApi<AccountDto[]>('/marketplaces/accounts')
  const mp = providers?.find((p) => p.slug === slug)
  const account = accounts.data?.find((a) => a.provider === mp?.provider && a.active)
  const listings = useApi<ListingRow[]>(mp && account ? `/marketplaces/listings?provider=${mp.provider}` : null)
  const orders = useApi<Paged<OrderDto>>(mp && account ? `/orders${qs({ source: mp.provider, pageSize: 5 })}` : null)
  const [disconnectOpen, setDisconnectOpen] = useState(false)
  const { run, busy } = useAction()

  if (providers && !mp) {
    return <Empty icon="hub" title="Marketplace não encontrado" action={<Link href="/marketplaces" className="text-light-primary hover:underline">← Voltar para Marketplaces</Link>} />
  }
  if (!mp || accounts.loading) return <p className="text-light-on-surface-variant">Carregando…</p>

  const c = channel[mp.provider]
  const i = info[mp.provider]

  async function connect() {
    const res = await run(() => api.get<{ url: string }>(`/marketplaces/${slug}/connect`))
    if (res) window.location.href = res.url
  }

  async function sync() {
    const res = await run(() => api.post<{ synced: number }>(`/marketplaces/accounts/${account!.id}/sync`))
    if (res) notify(`${res.synced} anúncio(s) sincronizado(s)`)
    revalidate('/marketplaces/listings')
  }

  async function disconnect() {
    if (await run(() => api.del(`/marketplaces/accounts/${account!.id}`), `${mp!.label} desconectado`)) {
      setDisconnectOpen(false)
      revalidate('/marketplaces')
    }
  }

  return (
    <>
      <Link href="/marketplaces" className="font-label text-label-md text-light-primary hover:underline w-fit">← Voltar para Marketplaces</Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-headline text-title-lg ${c.color}`}>{c.code}</div>
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">{mp.label}</h1>
            <p className="font-body text-body-sm text-light-on-surface-variant max-w-xl">{i.description}</p>
          </div>
        </div>
        {account && (
          <div className="flex gap-2">
            <Button variant="secondary" icon="sync" loading={busy} onClick={sync}>Sincronizar</Button>
            <Button variant="danger" onClick={() => setDisconnectOpen(true)}>Desconectar</Button>
          </div>
        )}
      </div>

      {!account ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <Card className="lg:col-span-8 items-center text-center py-10">
            <h2 className="font-headline text-headline-md text-light-on-surface">Conecte sua conta {mp.label}</h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
              Você será levado ao login oficial do {mp.label} para autorizar o acesso. Não armazenamos sua senha.
            </p>
            {mp.configured ? (
              <Button icon="link" loading={busy} onClick={connect}>Conectar com {mp.label}</Button>
            ) : (
              <p className="font-body text-body-sm text-warning max-w-md">
                Integração ainda não configurada pela plataforma. O administrador precisa definir {i.env} no servidor.
              </p>
            )}
          </Card>
          <Card title="Como funciona" className="lg:col-span-4">
            <ol className="list-decimal pl-5 flex flex-col gap-2 font-body text-body-md text-light-on-surface-variant">
              <li>Autorize o acesso à sua conta de vendedor.</li>
              <li>Publique produtos pelo cadastro, marcando o canal.</li>
              <li>Estoque e preço passam a ser sincronizados a cada alteração e venda.</li>
            </ol>
            <p className="font-body text-body-sm text-light-on-surface-variant">Comissão do canal: {i.commission}</p>
          </Card>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <Card title="Detalhes da conta" className="lg:col-span-6">
              <dl className="grid grid-cols-2 gap-3 font-body text-body-md">
                <dt className="text-light-on-surface-variant">Conta</dt><dd className="text-light-on-surface">{account.nickname ?? '—'}</dd>
                <dt className="text-light-on-surface-variant">ID do vendedor</dt><dd className="font-mono text-mono-sm">{account.externalSellerId}</dd>
                <dt className="text-light-on-surface-variant">Conectada em</dt><dd>{date(account.createdAt)}</dd>
                <dt className="text-light-on-surface-variant">Token válido até</dt><dd>{dateTime(account.expiresAt)} <span className="text-light-on-surface-variant">(renovação automática)</span></dd>
              </dl>
            </Card>
            <Card title="Sincronização" className="lg:col-span-6">
              <p className="font-body text-body-md text-light-on-surface-variant">
                Estoque e preço são enviados automaticamente a cada alteração do produto e a cada venda confirmada. Use “Sincronizar” para reenviar tudo.
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">Comissão do canal: {i.commission}</p>
            </Card>
          </div>

          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden">
            <h2 className="px-5 py-4 border-b border-light-outline-variant font-title text-title-md">Anúncios</h2>
            <ListingsTable rows={listings.data} loading={listings.loading} error={listings.error} />
          </section>

          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden">
            <h2 className="px-5 py-4 border-b border-light-outline-variant font-title text-title-md">Pedidos recentes do canal</h2>
            <DataTable columns={orderCols}>
              <TableState cols={6} loading={orders.loading} error={orders.error} empty={!orders.data?.items.length} emptyText="Nenhum pedido deste canal ainda." />
              {orders.data?.items.map((o) => (
                <tr key={o.id}>
                  <td className="py-3 px-4 font-mono text-mono-sm">{shortId(o.id)}</td>
                  <td className="py-3 px-4">{o.customerName}</td>
                  <td className="py-3 px-4 tabular-nums">{date(o.createdAt)}</td>
                  <td className="py-3 px-4 text-right tabular-nums">{money(o.totalCents)}</td>
                  <td className="py-3 px-4"><StatusBadge label={paymentStatus[o.status][0]} variant={paymentStatus[o.status][1]} /></td>
                  <td className="py-3 px-4"><StatusBadge label={shippingStatus[o.status][0]} variant={shippingStatus[o.status][1]} /></td>
                </tr>
              ))}
            </DataTable>
          </section>
        </>
      )}

      {disconnectOpen && (
        <Modal title={`Desconectar ${mp.label}?`} onClose={() => setDisconnectOpen(false)}>
          <p className="font-body text-body-md text-light-on-surface-variant">A sincronização para. Os anúncios já publicados continuam no {mp.label}.</p>
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setDisconnectOpen(false)}>Cancelar</Button>
            <Button variant="danger" className="flex-1" loading={busy} onClick={disconnect}>Desconectar</Button>
          </div>
        </Modal>
      )}
    </>
  )
}

export default function MarketplacePage(props: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="text-light-on-surface-variant">Carregando…</p>}>
      <Marketplace {...props} />
    </Suspense>
  )
}
