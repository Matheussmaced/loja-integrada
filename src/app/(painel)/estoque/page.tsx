'use client'

import { useDeferredValue, useState } from 'react'
import Link from 'next/link'
import { PageHeader } from '@/components/ui/PageHeader'
import { Button, Field, Modal, Pager, Stat, TableState, Thumb, inputCls, useAction } from '@/components/ui/kit'
import { api, qs, revalidate, useApi } from '@/lib/api'
import { ago, dateTime, firstImage, int, movementType } from '@/lib/format'
import type { MovementDto, Paged, StockItem, StockList } from '@/types/api'

function stockColor(available: number, minimum: number): string {
  if (available === 0) return 'text-light-error font-medium'
  if (available < minimum) return 'text-warning font-medium'
  return 'text-light-on-surface'
}

const th = 'py-3 px-4 font-label text-label-sm text-light-on-surface-variant'

export default function EstoquePage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [adjust, setAdjust] = useState<StockItem | 'new' | null>(null)
  const [selected, setSelected] = useState<StockItem | null>(null)
  const q = useDeferredValue(search)
  const { data, error, loading } = useApi<StockList>(`/stock${qs({ q, page, pageSize: 20 })}`)
  const moves = useApi<Paged<MovementDto>>(`/stock/movements${qs({ productId: selected?.id, pageSize: 8 })}`)
  const s = data?.summary

  return (
    <>
      <PageHeader
        title="Controle de estoque"
        description="Saldo unificado da loja e dos canais conectados."
        actions={<Button icon="sync" onClick={() => setAdjust('new')}>Ajustar inventário</Button>}
      />

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <Stat label="Produtos em estoque" value={int(s?.inStock)} />
        <Stat label="Estoque baixo" value={int(s?.low)} color="text-warning" />
        <Stat label="Produtos sem estoque" value={int(s?.out)} color="text-light-error" />
        <Stat label="Total de unidades" value={int(s?.units)} />
      </section>

      {!!s?.low && (
        <div className="rounded-xl bg-warning-container border border-light-outline-variant px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-[20px] text-on-warning-container" aria-hidden="true">warning</span>
            <span className="font-label text-label-md text-on-warning-container">{s.low} item(ns) abaixo do estoque mínimo e exigem reposição.</span>
          </div>
          <Link href="/fornecedores" className="font-label text-label-sm text-on-warning-container underline hover:no-underline">Solicitar reposição</Link>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative max-w-sm flex-1">
          <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true">search</span>
          <input type="search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="Buscar produto ou SKU..." className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface placeholder:text-light-outline font-body text-body-sm focus:border-light-primary focus:outline-none" />
        </div>
        <Pager meta={data?.meta} onPage={setPage} noun="item" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-[0_1px_3px_rgba(0,78,52,0.06)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                  <th scope="col" className={th}>Produto</th>
                  <th scope="col" className={th}>SKU</th>
                  <th scope="col" className={`${th} text-right`}>Disponível</th>
                  <th scope="col" className={`${th} text-right`}>Reservada</th>
                  <th scope="col" className={`${th} text-right`}>Mínimo</th>
                  <th scope="col" className={th}>Localização</th>
                  <th scope="col" className={th}>Atualização</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                <TableState cols={7} loading={loading} error={error} empty={!data?.items.length} emptyText="Nenhum item encontrado." />
                {data?.items.map((item) => (
                  <tr key={item.id} onClick={() => setSelected(item)} className={`hover:bg-light-surface-container-low cursor-pointer ${selected?.id === item.id ? 'bg-mint-tint/40' : ''}`}>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <Thumb src={firstImage(item.images)} alt={item.title} size={36} />
                        <span className="font-body text-body-md text-light-on-surface">{item.title}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-mono-sm text-light-on-surface-variant">{item.sku}</td>
                    <td className={`py-3 px-4 text-right tabular-nums ${stockColor(item.stock, item.minStock)}`}>{item.stock}</td>
                    <td className="py-3 px-4 font-body text-body-md text-light-on-surface-variant text-right tabular-nums">{item.reserved}</td>
                    <td className="py-3 px-4 font-body text-body-md text-light-on-surface-variant text-right tabular-nums">{item.minStock}</td>
                    <td className="py-3 px-4 font-body text-body-sm text-light-on-surface-variant">{item.location ?? (item.sourceProductId ? 'Distribuidor' : '—')}</td>
                    <td className="py-3 px-4 font-body text-body-sm text-light-on-surface-variant tabular-nums">{ago(item.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 shadow-[0_1px_3px_rgba(0,78,52,0.06)] flex flex-col gap-4">
          {selected && (
            <>
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-light-on-surface">Detalhe do item</h2>
                <button type="button" aria-label="Fechar detalhe" onClick={() => setSelected(null)} className="w-7 h-7 rounded-lg flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low">
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-light-surface-container-low">
                <Thumb src={firstImage(selected.images)} alt={selected.title} size={56} />
                <div>
                  <p className="font-title text-title-md text-light-on-surface">{selected.title}</p>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant">{selected.sku}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                {[['Disponível', selected.stock], ['Reservada', selected.reserved], ['Mínimo', selected.minStock]].map(([l, v]) => (
                  <div key={l} className="p-3 rounded-xl bg-light-surface-container-low">
                    <span className="font-body text-body-sm text-light-on-surface-variant block">{l}</span>
                    <span className="font-headline text-headline-md tabular-nums text-light-on-surface">{v}</span>
                  </div>
                ))}
              </div>
              {!selected.sourceProductId && <Button onClick={() => setAdjust(selected)}>Ajustar estoque</Button>}
            </>
          )}
          <h2 className="font-title text-title-md text-light-on-surface">Histórico de movimentações</h2>
          <div className="flex flex-col gap-3">
            {moves.data?.items.length === 0 && <p className="font-body text-body-sm text-light-on-surface-variant">Sem movimentações.</p>}
            {moves.data?.items.map((m) => (
              <div key={m.id} className="flex items-start justify-between gap-2 pb-3 border-b border-light-outline-variant last:border-0 last:pb-0">
                <div>
                  <span className="font-label text-label-md text-light-on-surface block">{movementType[m.type]}{m.reason ? ` · ${m.reason}` : ''}</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">{m.product.title} · {dateTime(m.createdAt)}</span>
                </div>
                <span className={`font-mono text-mono-sm tabular-nums shrink-0 ${m.quantity < 0 ? 'text-light-error' : 'text-on-success-container'}`}>
                  {m.quantity > 0 ? '+' : ''}{m.quantity} un.
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {adjust && <AdjustModal item={adjust === 'new' ? null : adjust} items={data?.items ?? []} onClose={() => setAdjust(null)} onDone={(p) => selected?.id === p.id && setSelected({ ...selected, stock: p.stock })} />}
    </>
  )
}

function AdjustModal({ item, items, onClose, onDone }: { item: StockItem | null; items: StockItem[]; onClose: () => void; onDone: (p: { id: string; stock: number }) => void }) {
  const editable = items.filter((i) => !i.sourceProductId)
  const [f, setF] = useState({ productId: item?.id ?? editable[0]?.id ?? '', type: 'IN', quantity: '1', reason: '' })
  const { run, busy, err } = useAction()

  async function submit() {
    const p = await run(
      () => api.post<{ id: string; stock: number }>('/stock/adjust', { ...f, quantity: Number(f.quantity), reason: f.reason || undefined }),
      'Estoque atualizado',
    )
    if (p) {
      revalidate('/stock', '/products', '/dashboard')
      onDone(p)
      onClose()
    }
  }

  return (
    <Modal title="Ajustar inventário" onClose={onClose}>
      <Field label="Produto" error={err('productId')}>
        <select className={inputCls} value={f.productId} onChange={(e) => setF({ ...f, productId: e.target.value })}>
          {editable.map((i) => <option key={i.id} value={i.id}>{i.title} ({i.stock} un.)</option>)}
        </select>
      </Field>
      <Field label="Tipo de ajuste">
        <select className={inputCls} value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>
          <option value="IN">Entrada</option>
          <option value="OUT">Saída</option>
          <option value="ADJUST">Balanço (definir saldo exato)</option>
        </select>
      </Field>
      <Field label="Quantidade" error={err('quantity')}>
        <input type="number" min={0} className={inputCls} value={f.quantity} onChange={(e) => setF({ ...f, quantity: e.target.value })} />
      </Field>
      <Field label="Motivo">
        <input className={inputCls} value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} placeholder="Ex: Contagem física, devolução..." />
      </Field>
      <div className="flex gap-3">
        <Button variant="secondary" className="flex-1" onClick={onClose}>Cancelar</Button>
        <Button className="flex-1" loading={busy} disabled={!f.productId} onClick={submit}>Confirmar</Button>
      </div>
    </Modal>
  )
}
