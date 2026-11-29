'use client'

import { Suspense, useDeferredValue, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { PageHeader } from '@/components/ui/PageHeader'
import { DataTable } from '@/components/ui/DataTable'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Button, Empty, Field, Modal, Pager, TableState, Thumb, inputCls, useAction } from '@/components/ui/kit'
import { api, qs, revalidate, useApi } from '@/lib/api'
import { date, firstImage, fromCents, money, pct, orderStatus, shortId, toCents } from '@/lib/format'
import type { CatalogItem, MeDto, OrderDto, Paged, StoreDto } from '@/types/api'

function DropshippingPage() {
  const { data: me } = useApi<MeDto>('/auth/me')
  if (!me) return <p className="text-light-on-surface-variant">Carregando…</p>
  return me.role === 'DISTRIBUTOR' ? <SupplierOrders /> : <Catalog me={me} />
}

function Catalog({ me }: { me: MeDto }) {
  const params = useSearchParams()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [importing, setImporting] = useState<CatalogItem | null>(null)
  const q = useDeferredValue(search)
  const allowed = me.role === 'ADMIN' || me.subscription?.plan.type === 'SELLER_DROP'
  const { data, error, loading } = useApi<Paged<CatalogItem>>(
    allowed ? `/dropship/catalog${qs({ q, page, pageSize: 12, distributorId: params.get('distribuidor') })}` : null,
  )

  return (
    <>
      <PageHeader title="Dropshipping Nacional" description="Importe produtos prontos para revenda sem estoque próprio e defina sua margem." />

      <div className="rounded-lg bg-mint-tint border border-light-outline-variant px-4 py-3 flex items-center gap-3">
        <span className="material-symbols-outlined text-[20px] text-on-mint-tint" aria-hidden="true">tune</span>
        <p className="font-body text-body-md text-on-mint-tint">
          <strong>Autonomia comercial total:</strong> ao importar um item, você define seu preço de venda. O distribuidor envia direto ao seu cliente.
        </p>
      </div>

      {!allowed ? (
        <Empty icon="lock" title="Recurso do plano Vendedor Drop" text="Assine o plano com dropshipping para acessar o catálogo dos distribuidores." action={<Link href="/configuracoes" className="text-light-primary hover:underline">Ver planos</Link>} />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input type="search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="Buscar no catálogo..." className="min-w-[240px] max-w-xs flex-1 px-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm focus:border-light-primary focus:outline-none" />
            <Pager meta={data?.meta} onPage={setPage} noun="produto" />
          </div>
          {loading && <p className="text-light-on-surface-variant">Carregando…</p>}
          {error && <p className="text-light-error">{error.message}</p>}
          {data?.items.length === 0 && <Empty icon="package_2" title="Nenhum produto no catálogo" />}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {data?.items.map((p) => {
              const supply = p.dropshipPriceCents ?? p.priceCents
              const margin = p.priceCents - supply
              const img = firstImage(p.images)
              return (
                <article key={p.id} className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col justify-between">
                  <div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {img ? <img src={img} alt={p.title} className="h-44 w-full object-cover" /> : <div className="h-44 bg-light-surface-container-low" />}
                    <div className="p-4 flex flex-col gap-2">
                      <span className="font-label text-label-sm text-light-on-surface-variant">{p.owner.name}{p.category ? ` · ${p.category}` : ''}</span>
                      <h2 className="font-title text-title-md text-light-on-surface">{p.title}</h2>
                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-light-outline-variant">
                        <div>
                          <span className="font-body text-body-sm text-light-on-surface-variant block">Fornecimento</span>
                          <span className="font-title text-title-md tabular-nums">{money(supply)}</span>
                        </div>
                        <div>
                          <span className="font-body text-body-sm text-light-on-surface-variant block">Sugestão revenda</span>
                          <span className="font-title text-title-md tabular-nums">{money(p.priceCents)}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums">
                          Margem: {money(margin)} ({pct(margin / p.priceCents)})
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">{p.stock} un.</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 pt-0">
                    <Button className="w-full" disabled={p.stock === 0} onClick={() => setImporting(p)}>Adicionar à minha loja</Button>
                  </div>
                </article>
              )
            })}
          </section>
        </>
      )}
      {importing && <ImportModal item={importing} onClose={() => setImporting(null)} />}
    </>
  )
}

function ImportModal({ item, onClose }: { item: CatalogItem; onClose: () => void }) {
  const { data: stores } = useApi<StoreDto[]>('/stores')
  const [price, setPrice] = useState(fromCents(item.priceCents))
  const [storeIds, setStoreIds] = useState<string[]>([])
  const { run, busy, err } = useAction()
  const supply = item.dropshipPriceCents ?? item.priceCents
  const cents = toCents(price) ?? 0

  async function submit() {
    const ok = await run(() => api.post('/dropship/import', { productId: item.id, priceCents: cents, storeIds }), 'Produto adicionado ao seu catálogo')
    if (ok) {
      revalidate('/products', '/stock', '/dashboard')
      onClose()
    }
  }

  return (
    <Modal title="Adicionar à minha loja" onClose={onClose}>
      <div className="flex items-center gap-3">
        <Thumb src={firstImage(item.images)} alt={item.title} size={48} />
        <div>
          <p className="font-title text-title-md">{item.title}</p>
          <p className="font-body text-body-sm text-light-on-surface-variant">Custo de fornecimento: {money(supply)}</p>
        </div>
      </div>
      <Field label="Seu preço de venda" error={err('priceCents')} hint={cents ? `Sua margem: ${money(cents - supply)}` : undefined}>
        <input inputMode="decimal" className={inputCls} value={price} onChange={(e) => setPrice(e.target.value)} />
      </Field>
      {!!stores?.length && (
        <div className="flex flex-col gap-2">
          <span className="font-label text-label-md">Exibir nas lojas</span>
          {stores.map((s) => (
            <label key={s.id} className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="w-4 h-4" checked={storeIds.includes(s.id)} onChange={() => setStoreIds(storeIds.includes(s.id) ? storeIds.filter((x) => x !== s.id) : [...storeIds, s.id])} />
              <span className="font-body text-body-md">{s.name}</span>
            </label>
          ))}
        </div>
      )}
      <div className="flex gap-3">
        <Button variant="secondary" className="flex-1" onClick={onClose}>Cancelar</Button>
        <Button className="flex-1" loading={busy} disabled={cents < supply} onClick={submit}>Importar</Button>
      </div>
    </Modal>
  )
}

type SupplierItem = { id: string; title: string; quantity: number; supplierCents: number | null; order: Pick<OrderDto, 'id' | 'status' | 'customerName' | 'shippingAddress' | 'createdAt'> }

function SupplierOrders() {
  const [page, setPage] = useState(1)
  const { data, error, loading } = useApi<Paged<SupplierItem>>(`/dropship/orders?page=${page}`)
  const cols = [
    { key: 'order', header: 'Pedido' },
    { key: 'product', header: 'Produto' },
    { key: 'qty', header: 'Qtd.', align: 'right' as const },
    { key: 'value', header: 'Repasse', align: 'right' as const },
    { key: 'customer', header: 'Destinatário' },
    { key: 'date', header: 'Data' },
    { key: 'status', header: 'Status' },
  ]
  return (
    <>
      <PageHeader title="Pedidos de dropshipping" description="Itens vendidos pelos lojistas que você precisa enviar ao cliente final." />
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden">
        <div className="p-4 border-b border-light-outline-variant flex justify-end"><Pager meta={data?.meta} onPage={setPage} noun="item" /></div>
        <DataTable columns={cols}>
          <TableState cols={7} loading={loading} error={error} empty={!data?.items.length} emptyText="Nenhum pedido para atender ainda." />
          {data?.items.map((i) => {
            const a = (i.order.shippingAddress ?? {}) as Record<string, string>
            return (
              <tr key={i.id}>
                <td className="py-3 px-4 font-mono text-mono-sm">{shortId(i.order.id)}</td>
                <td className="py-3 px-4">{i.title}</td>
                <td className="py-3 px-4 text-right tabular-nums">{i.quantity}</td>
                <td className="py-3 px-4 text-right tabular-nums">{money(i.supplierCents)}</td>
                <td className="py-3 px-4 font-body text-body-sm">{i.order.customerName}<br /><span className="text-light-on-surface-variant">{a.city ? `${a.street}, ${a.number} · ${a.city}/${a.state} · ${a.zip}` : ''}</span></td>
                <td className="py-3 px-4 tabular-nums">{date(i.order.createdAt)}</td>
                <td className="py-3 px-4"><StatusBadge label={orderStatus[i.order.status][0]} variant={orderStatus[i.order.status][1]} /></td>
              </tr>
            )
          })}
        </DataTable>
      </section>
    </>
  )
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <DropshippingPage />
    </Suspense>
  )
}
