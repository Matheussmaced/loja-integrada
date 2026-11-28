'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { DataTable } from '@/components/ui/DataTable'

const kpis = [
  { label: 'Total de produtos', value: '1.204', color: 'text-light-on-surface' },
  { label: 'Produtos ativos', value: '1.158', color: 'text-on-success-container' },
  { label: 'Produtos sem estoque', value: '32', color: 'text-warning' },
  { label: 'Problemas de sincronização', value: '14', color: 'text-light-error' },
]

const allProducts = [
  { name: 'Tênis Urbano Minimalista', sku: 'TEN-URB-041', category: 'Calçados', price: 'R$ 289,90', stock: 64, channels: 'Loja, Mercado Livre, Shopee', status: 'Ativo', img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=80&h=80&fit=crop&auto=format' },
  { name: 'Mochila Executiva Oliva', sku: 'MOC-OLI-112', category: 'Acessórios', price: 'R$ 249,00', stock: 28, channels: 'Loja, Amazon', status: 'Ativo', img: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=80&h=80&fit=crop&auto=format' },
  { name: 'Headphone Bluetooth ANC', sku: 'FON-ANC-209', category: 'Eletrônicos', price: 'R$ 379,00', stock: 0, channels: 'Loja, Mercado Livre', status: 'Sem estoque', img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=80&h=80&fit=crop&auto=format' },
  { name: 'Garrafa Térmica Inox 750ml', sku: 'GAR-INX-015', category: 'Casa & Escritório', price: 'R$ 89,90', stock: 142, channels: 'Loja, Shopee, Amazon', status: 'Ativo', img: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=80&h=80&fit=crop&auto=format' },
  { name: 'Luminária de Mesa LED', sku: 'LUM-LED-033', category: 'Casa & Escritório', price: 'R$ 179,90', stock: 12, channels: 'Loja', status: 'Erro de sincronização', img: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=80&h=80&fit=crop&auto=format' },
]

const statusMap: Record<string, 'success' | 'warning' | 'error' | 'neutral'> = {
  'Ativo': 'success',
  'Sem estoque': 'warning',
  'Erro de sincronização': 'error',
}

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

export default function ProdutosPage() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Todas')
  const [status, setStatus] = useState('Todos')
  const [importOpen, setImportOpen] = useState(false)

  const filtered = allProducts.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase())
    const matchCategory = category === 'Todas' || p.category === category
    const matchStatus = status === 'Todos' || p.status === status
    return matchSearch && matchCategory && matchStatus
  })

  return (
    <>
      <PageHeader
        title="Produtos"
        description="Catálogo centralizado sincronizado com sua loja e marketplaces."
        actions={
          <>
            <button
              type="button"
              onClick={() => setImportOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low active:scale-95 transition-all duration-[120ms]"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">upload_file</span>
              <span className="font-label text-label-lg">Importar produtos</span>
            </button>
            <Link
              href="/produtos/novo"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container active:scale-95 transition-all duration-[120ms]"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
              <span className="font-label text-label-lg">Adicionar produto</span>
            </Link>
          </>
        }
      />

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch animate-fade-in">
        {kpis.map((kpi, i) => (
          <div
            key={kpi.label}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4 shadow-[0_1px_3px_rgba(0,78,52,0.06)] transition-hover"
            style={{ animationDelay: `${i * 40}ms` }}
          >
            <span className="font-label text-label-md text-light-on-surface-variant block">{kpi.label}</span>
            <span className={`font-headline text-headline-md tabular-nums mt-1 block ${kpi.color}`}>{kpi.value}</span>
          </div>
        ))}
      </section>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-[0_1px_3px_rgba(0,78,52,0.06)] overflow-hidden animate-fade-in">
        <div className="p-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            <div className="relative min-w-[240px] flex-1 max-w-xs">
              <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true">search</span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por nome ou SKU..."
                className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-light-on-surface placeholder:text-light-outline font-body text-body-sm focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-[120ms]"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Categoria"
              className="px-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface cursor-pointer"
            >
              <option value="Todas">Categoria: Todas</option>
              <option value="Calçados">Calçados</option>
              <option value="Acessórios">Acessórios</option>
              <option value="Eletrônicos">Eletrônicos</option>
              <option value="Casa & Escritório">Casa & Escritório</option>
            </select>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              aria-label="Status"
              className="px-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface cursor-pointer"
            >
              <option value="Todos">Status: Todos</option>
              <option value="Ativo">Ativo</option>
              <option value="Sem estoque">Sem estoque</option>
              <option value="Erro de sincronização">Erro de sincronização</option>
            </select>
          </div>
          <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            {filtered.length} produto{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>
        <DataTable columns={tableColumns}>
          {filtered.length === 0 ? (
            <tr>
              <td colSpan={8} className="py-12 text-center font-body text-body-md text-light-on-surface-variant">
                Nenhum produto encontrado para os filtros selecionados.
              </td>
            </tr>
          ) : filtered.map((product) => (
            <tr key={product.sku} className="hover:bg-light-surface-container-low transition-colors duration-[120ms] group">
              <td className="py-3 px-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg overflow-hidden border border-light-outline-variant shrink-0 bg-light-surface-container-low">
                    <Image src={product.img} alt={product.name} width={40} height={40} className="w-full h-full object-cover" />
                  </div>
                  <Link href="/produtos/novo" className="font-title text-title-md text-light-on-surface hover:text-light-primary transition-colors duration-[120ms]">
                    {product.name}
                  </Link>
                </div>
              </td>
              <td className="py-3 px-4 font-mono text-mono-sm text-light-on-surface-variant">{product.sku}</td>
              <td className="py-3 px-4 font-body text-body-sm text-light-on-surface-variant">{product.category}</td>
              <td className="py-3 px-4 font-body text-body-md text-light-on-surface text-right tabular-nums">{product.price}</td>
              <td className="py-3 px-4 font-body text-body-md text-right tabular-nums">
                <span className={product.stock === 0 ? 'text-light-error font-medium' : product.stock < 10 ? 'text-warning font-medium' : 'text-light-on-surface'}>
                  {product.stock} un.
                </span>
              </td>
              <td className="py-3 px-4 font-body text-body-sm text-light-on-surface-variant">{product.channels}</td>
              <td className="py-3 px-4">
                <StatusBadge label={product.status} variant={statusMap[product.status] ?? 'neutral'} />
              </td>
              <td className="py-3 px-4">
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-[120ms]">
                  <Link
                    href="/produtos/novo"
                    className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-primary transition-colors duration-[120ms]"
                    title="Editar produto"
                  >
                    <span className="material-symbols-outlined text-[16px]">edit</span>
                  </Link>
                  <button
                    type="button"
                    className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-light-on-surface-variant hover:bg-light-error-container hover:text-light-error transition-colors duration-[120ms]"
                    title="Arquivar produto"
                  >
                    <span className="material-symbols-outlined text-[16px]">archive</span>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      </section>

      {importOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setImportOpen(false)}>
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" />
          <div className="relative bg-light-surface-container-lowest rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] w-full max-w-md p-6 flex flex-col gap-5 animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-light-on-surface">Importar produtos</h2>
              <button type="button" onClick={() => setImportOpen(false)} className="w-8 h-8 rounded-lg flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors duration-[120ms]">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="border-2 border-dashed border-light-outline-variant rounded-xl p-8 flex flex-col items-center gap-3 text-center hover:border-light-primary hover:bg-mint-tint/30 transition-colors duration-[200ms] cursor-pointer">
              <div className="w-12 h-12 rounded-xl bg-mint-tint text-on-mint-tint flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">upload_file</span>
              </div>
              <div>
                <p className="font-label text-label-md text-light-on-surface">Arraste um arquivo CSV ou XLSX</p>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">ou clique para selecionar do computador</p>
              </div>
              <input type="file" accept=".csv,.xlsx" className="sr-only" />
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setImportOpen(false)} className="flex-1 py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low transition-colors duration-[120ms]">
                Cancelar
              </button>
              <button type="button" className="flex-1 py-2.5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-[120ms]">
                Importar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
