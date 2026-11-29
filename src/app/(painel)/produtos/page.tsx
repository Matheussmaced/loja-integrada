'use client'

import { Suspense, useDeferredValue, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { DataTable } from '@/components/ui/DataTable'
import { Button, Modal, Pager, Stat, TableState, Thumb, filterCls, notify, useAction } from '@/components/ui/kit'
import { api, qs, revalidate, useApi } from '@/lib/api'
import { channel, firstImage, int, money, productStatus, toCents } from '@/lib/format'
import type { Dashboard, Paged, ProductDto, StockList } from '@/types/api'

const tableColumns = [
  { key: 'name', header: 'Produto' },
  { key: 'sku', header: 'SKU' },
  { key: 'category', header: 'Categoria' },
  { key: 'price', header: 'Preço', align: 'right' as const },
  { key: 'stock', header: 'Estoque', align: 'right' as const },
  { key: 'channels', header: 'Canais' },
  { key: 'status', header: 'Status' },
  { key: 'actions', header: '' },
]

function ProdutosPage() {
  const params = useSearchParams()
  const [search, setSearch] = useState(params.get('q') ?? '')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [importOpen, setImportOpen] = useState(false)
  const q = useDeferredValue(search)
  const { run } = useAction()

  const list = useApi<Paged<ProductDto>>(`/products${qs({ q, status, page, pageSize: 20 })}`)
  const { data: dash } = useApi<Dashboard>('/dashboard?days=30')
  const { data: stock } = useApi<StockList>('/stock?pageSize=1')
  const items = list.data?.items ?? []

  async function archive(p: ProductDto) {
    if (!confirm(`Arquivar "${p.title}"? Ele sai da loja e não poderá ser publicado.`)) return
    await run(() => api.patch(`/products/${p.id}`, { status: 'ARCHIVED' }), 'Produto arquivado')
    revalidate('/products', '/stock', '/dashboard')
  }

  return (
    <>
      <PageHeader
        title="Produtos"
        description="Catálogo centralizado sincronizado com sua loja e marketplaces."
        actions={
          <>
            <Button variant="secondary" icon="upload_file" onClick={() => setImportOpen(true)}>Importar produtos</Button>
            <Link href="/produtos/novo" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container active:scale-95 transition-all duration-[120ms]">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
              <span className="font-label text-label-lg">Adicionar produto</span>
            </Link>
          </>
        }
      />

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <Stat label="Total de produtos" value={int(dash?.products)} />
        <Stat label="Produtos ativos" value={int(dash?.productsByStatus.ACTIVE ?? 0)} color="text-on-success-container" />
        <Stat label="Produtos sem estoque" value={int(stock?.summary.out)} color="text-warning" />
        <Stat label="Problemas de sincronização" value={int(dash?.listingErrors)} color="text-light-error" />
      </section>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-[0_1px_3px_rgba(0,78,52,0.06)] overflow-hidden">
        <div className="p-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            <div className="relative min-w-[240px] flex-1 max-w-xs">
              <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true">search</span>
              <input
                type="search"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                placeholder="Buscar por nome ou SKU..."
                className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-light-on-surface placeholder:text-light-outline font-body text-body-sm focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
              />
            </div>
            <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }} aria-label="Status" className={filterCls}>
              <option value="">Status: Todos</option>
              <option value="ACTIVE">Ativo</option>
              <option value="DRAFT">Rascunho</option>
              <option value="ARCHIVED">Arquivado</option>
            </select>
          </div>
          <Pager meta={list.data?.meta} onPage={setPage} noun="produto" />
        </div>
        <DataTable columns={tableColumns}>
          <TableState cols={8} loading={list.loading} error={list.error} empty={!items.length} emptyText="Nenhum produto encontrado. Cadastre o primeiro em “Adicionar produto”." />
          {items.map((product) => {
            const st = productStatus[product.status]
            const hasError = product.listings?.some((l) => l.status === 'ERROR')
            const channels = ['Loja', ...new Set(product.listings?.map((l) => channel[l.account.provider]?.label))].join(', ')
            return (
              <tr key={product.id} className="hover:bg-light-surface-container-low transition-colors duration-[120ms] group">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <Thumb src={firstImage(product.images)} alt={product.title} />
                    <Link href={`/produtos/${product.id}`} className="font-title text-title-md text-light-on-surface hover:text-light-primary">
                      {product.title}
                    </Link>
                    {product.sourceProductId && <span className="font-label text-label-sm px-1.5 rounded bg-info-container text-on-info-container">Drop</span>}
                  </div>
                </td>
                <td className="py-3 px-4 font-mono text-mono-sm text-light-on-surface-variant">{product.sku}</td>
                <td className="py-3 px-4 font-body text-body-sm text-light-on-surface-variant">{product.category ?? '—'}</td>
                <td className="py-3 px-4 font-body text-body-md text-light-on-surface text-right tabular-nums">{money(product.priceCents)}</td>
                <td className="py-3 px-4 font-body text-body-md text-right tabular-nums">
                  <span className={product.stock === 0 ? 'text-light-error font-medium' : product.stock < Math.max(product.minStock, 1) ? 'text-warning font-medium' : 'text-light-on-surface'}>
                    {product.stock} un.
                  </span>
                </td>
                <td className="py-3 px-4 font-body text-body-sm text-light-on-surface-variant">{channels}</td>
                <td className="py-3 px-4">
                  <StatusBadge label={hasError ? 'Erro de sincronização' : product.stock === 0 && product.status === 'ACTIVE' ? 'Sem estoque' : st[0]} variant={hasError ? 'error' : product.stock === 0 && product.status === 'ACTIVE' ? 'warning' : st[1]} />
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-[120ms]">
                    <Link href={`/produtos/${product.id}`} title="Editar produto" className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-primary">
                      <span className="material-symbols-outlined text-[16px]">edit</span>
                    </Link>
                    {product.status !== 'ARCHIVED' && (
                      <button type="button" onClick={() => archive(product)} title="Arquivar produto" className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-light-on-surface-variant hover:bg-light-error-container hover:text-light-error">
                        <span className="material-symbols-outlined text-[16px]">archive</span>
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            )
          })}
        </DataTable>
      </section>

      {importOpen && <ImportModal onClose={() => setImportOpen(false)} />}
    </>
  )
}

/** CSV com cabeçalho: sku;titulo;preco;estoque;categoria;marca (separador ; ou ,) */
function ImportModal({ onClose }: { onClose: () => void }) {
  const [rows, setRows] = useState<Record<string, string>[]>([])
  const [busy, setBusy] = useState(false)

  async function read(file?: File) {
    if (!file) return
    const lines = (await file.text()).split(/\r?\n/).filter((l) => l.trim())
    const sep = lines[0].includes(';') ? ';' : ','
    const head = lines[0].split(sep).map((h) => h.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''))
    setRows(lines.slice(1).map((l) => Object.fromEntries(l.split(sep).map((v, i) => [head[i], v.trim()]))))
  }

  async function importAll() {
    setBusy(true)
    let ok = 0
    const fails: string[] = []
    for (const r of rows) {
      try {
        await api.post('/products', {
          sku: r.sku,
          title: r.titulo ?? r.title ?? r.nome,
          priceCents: toCents(r.preco ?? r.price ?? ''),
          stock: Number(r.estoque ?? r.stock ?? 0) || 0,
          category: r.categoria || undefined,
          brand: r.marca || undefined,
        })
        ok++
      } catch (e) {
        fails.push(`${r.sku}: ${(e as Error).message}`)
      }
    }
    setBusy(false)
    revalidate('/products', '/stock', '/dashboard')
    notify(`${ok} produto(s) importado(s)${fails.length ? `, ${fails.length} com erro` : ''}`, fails.length > 0 && ok === 0)
    if (fails.length) console.warn('Falhas na importação', fails)
    onClose()
  }

  return (
    <Modal title="Importar produtos" onClose={onClose}>
      <label className="border-2 border-dashed border-light-outline-variant rounded-xl p-8 flex flex-col items-center gap-3 text-center hover:border-light-primary hover:bg-mint-tint/30 transition-colors duration-[200ms] cursor-pointer">
        <div className="w-12 h-12 rounded-xl bg-mint-tint text-on-mint-tint flex items-center justify-center">
          <span className="material-symbols-outlined text-[24px]">upload_file</span>
        </div>
        <div>
          <p className="font-label text-label-md text-light-on-surface">{rows.length ? `${rows.length} produto(s) prontos para importar` : 'Arraste um arquivo CSV'}</p>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-1">Colunas: sku; titulo; preco; estoque; categoria; marca</p>
        </div>
        <input type="file" accept=".csv" className="sr-only" onChange={(e) => read(e.target.files?.[0])} />
      </label>
      <div className="flex gap-3">
        <Button variant="secondary" className="flex-1" onClick={onClose}>Cancelar</Button>
        <Button className="flex-1" disabled={!rows.length} loading={busy} onClick={importAll}>Importar</Button>
      </div>
    </Modal>
  )
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ProdutosPage />
    </Suspense>
  )
}
