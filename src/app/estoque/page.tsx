'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { PageHeader } from '@/components/ui/PageHeader'

const kpis = [
  { label: 'Produtos em estoque', value: '1.124', color: 'text-light-on-surface' },
  { label: 'Estoque baixo', value: '48', color: 'text-warning' },
  { label: 'Produtos sem estoque', value: '32', color: 'text-light-error' },
  { label: 'Total de unidades', value: '18.420', color: 'text-light-on-surface' },
]

const allItems = [
  { name: 'Tênis Urbano Minimalista', sku: 'TEN-URB-041', available: 64, reserved: 8, minimum: 10, location: 'CD São Paulo · A12', updated: 'Hoje, 14:20', img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=56&h=56&fit=crop&auto=format' },
  { name: 'Mochila Executiva Oliva', sku: 'MOC-OLI-112', available: 6, reserved: 4, minimum: 12, location: 'CD São Paulo · B04', updated: 'Hoje, 11:05', img: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=56&h=56&fit=crop&auto=format' },
  { name: 'Headphone Bluetooth ANC', sku: 'FON-ANC-209', available: 0, reserved: 2, minimum: 15, location: 'Full Mercado Livre', updated: 'Ontem, 18:40', img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=56&h=56&fit=crop&auto=format' },
  { name: 'Garrafa Térmica Inox 750ml', sku: 'GAR-INX-015', available: 142, reserved: 11, minimum: 20, location: 'CD Curitiba · C02', updated: '16/05/2025', img: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=56&h=56&fit=crop&auto=format' },
]

const movements = [
  { type: 'Saída', ref: 'Pedido #1032', product: 'Tênis Urbano Minimalista · Loja virtual', qty: '-2 un.', qtyColor: 'text-light-error' },
  { type: 'Entrada', ref: 'Nota Fiscal #4821', product: 'Garrafa Térmica Inox · Fornecedor Sul', qty: '+50 un.', qtyColor: 'text-on-success-container' },
  { type: 'Reserva', ref: 'Pedido #1031', product: 'Mochila Executiva Oliva · Mercado Livre', qty: '-1 un.', qtyColor: 'text-warning' },
  { type: 'Ajuste manual', ref: 'Inventário', product: 'Headphone Bluetooth ANC · Contagem física', qty: '+3 un.', qtyColor: 'text-on-success-container' },
]

function stockColor(available: number, minimum: number): string {
  if (available === 0) return 'text-light-error font-medium'
  if (available < minimum) return 'text-warning font-medium'
  return 'text-light-on-surface'
}

export default function EstoquePage() {
  const [search, setSearch] = useState('')
  const [adjustOpen, setAdjustOpen] = useState(false)
  const [selected, setSelected] = useState<typeof allItems[0] | null>(null)

  const filtered = allItems.filter(
    (i) => i.name.toLowerCase().includes(search.toLowerCase()) || i.sku.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <>
      <PageHeader
        title="Controle de estoque"
        description="Saldo unificado entre centro de distribuição e canais conectados."
        actions={
          <button
            type="button"
            onClick={() => setAdjustOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container active:scale-95 transition-all duration-[120ms]"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">sync</span>
            <span>Ajustar inventário</span>
          </button>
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

      <div className="rounded-xl bg-warning-container border border-light-outline-variant px-4 py-3 flex flex-wrap items-center justify-between gap-3 animate-fade-in">
        <div className="flex items-center gap-2.5">
          <span className="material-symbols-outlined text-[20px] text-on-warning-container" aria-hidden="true">warning</span>
          <span className="font-label text-label-md text-on-warning-container">3 itens atingiram o estoque mínimo nas últimas 24 horas e exigem reposição.</span>
        </div>
        <Link href="/fornecedores" className="font-label text-label-sm text-on-warning-container underline hover:no-underline transition-all duration-[120ms]">Solicitar reposição</Link>
      </div>

      <div className="mb-2">
        <div className="relative max-w-sm">
          <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true">search</span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar produto ou SKU..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface placeholder:text-light-outline font-body text-body-sm focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-[120ms]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in">
        <section className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-[0_1px_3px_rgba(0,78,52,0.06)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                  <th scope="col" className="py-3 px-4 font-label text-label-sm text-light-on-surface-variant">Produto</th>
                  <th scope="col" className="py-3 px-4 font-label text-label-sm text-light-on-surface-variant">SKU</th>
                  <th scope="col" className="py-3 px-4 font-label text-label-sm text-light-on-surface-variant text-right">Disponível</th>
                  <th scope="col" className="py-3 px-4 font-label text-label-sm text-light-on-surface-variant text-right">Reservada</th>
                  <th scope="col" className="py-3 px-4 font-label text-label-sm text-light-on-surface-variant text-right">Mínimo</th>
                  <th scope="col" className="py-3 px-4 font-label text-label-sm text-light-on-surface-variant">Localização</th>
                  <th scope="col" className="py-3 px-4 font-label text-label-sm text-light-on-surface-variant">Atualização</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} className="py-10 text-center font-body text-body-md text-light-on-surface-variant">Nenhum item encontrado.</td></tr>
                ) : filtered.map((item) => (
                  <tr
                    key={item.sku}
                    onClick={() => setSelected(item)}
                    className="hover:bg-light-surface-container-low transition-colors duration-[120ms] cursor-pointer group"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg overflow-hidden border border-light-outline-variant shrink-0 bg-light-surface-container-low">
                          <Image src={item.img} alt={item.name} width={36} height={36} className="w-full h-full object-cover" />
                        </div>
                        <span className="font-body text-body-md text-light-on-surface">{item.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-mono-sm text-light-on-surface-variant">{item.sku}</td>
                    <td className={`py-3 px-4 text-right tabular-nums ${stockColor(item.available, item.minimum)}`}>{item.available}</td>
                    <td className="py-3 px-4 font-body text-body-md text-light-on-surface-variant text-right tabular-nums">{item.reserved}</td>
                    <td className="py-3 px-4 font-body text-body-md text-light-on-surface-variant text-right tabular-nums">{item.minimum}</td>
                    <td className="py-3 px-4 font-body text-body-sm text-light-on-surface-variant">{item.location}</td>
                    <td className="py-3 px-4 font-body text-body-sm text-light-on-surface-variant tabular-nums">{item.updated}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 shadow-[0_1px_3px_rgba(0,78,52,0.06)] flex flex-col gap-4">
          {selected ? (
            <>
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-light-on-surface">Detalhe do item</h2>
                <button type="button" onClick={() => setSelected(null)} className="w-7 h-7 rounded-lg flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors">
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-light-surface-container-low">
                <div className="w-14 h-14 rounded-xl overflow-hidden border border-light-outline-variant shrink-0">
                  <Image src={selected.img} alt={selected.name} width={56} height={56} className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="font-title text-title-md text-light-on-surface">{selected.name}</p>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant">{selected.sku}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-light-surface-container-low text-center">
                  <span className="font-body text-body-sm text-light-on-surface-variant block">Disponível</span>
                  <span className={`font-headline text-headline-md tabular-nums ${stockColor(selected.available, selected.minimum)}`}>{selected.available}</span>
                </div>
                <div className="p-3 rounded-xl bg-light-surface-container-low text-center">
                  <span className="font-body text-body-sm text-light-on-surface-variant block">Reservada</span>
                  <span className="font-headline text-headline-md tabular-nums text-light-on-surface">{selected.reserved}</span>
                </div>
                <div className="p-3 rounded-xl bg-light-surface-container-low text-center">
                  <span className="font-body text-body-sm text-light-on-surface-variant block">Mínimo</span>
                  <span className="font-headline text-headline-md tabular-nums text-light-on-surface">{selected.minimum}</span>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">Localização</span>
                <span className="font-body text-body-md text-light-on-surface">{selected.location}</span>
              </div>
              <button type="button" onClick={() => setAdjustOpen(true)} className="w-full py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container active:scale-95 transition-all duration-[120ms]">
                Ajustar estoque
              </button>
            </>
          ) : (
            <>
              <h2 className="font-title text-title-md text-light-on-surface">Histórico de movimentações</h2>
              <div className="flex flex-col gap-3">
                {movements.map((m, i) => (
                  <div key={i} className="flex items-start justify-between gap-2 pb-3 border-b border-light-outline-variant last:border-0 last:pb-0">
                    <div>
                      <span className="font-label text-label-md text-light-on-surface block">{m.type} · {m.ref}</span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">{m.product}</span>
                    </div>
                    <span className={`font-mono text-mono-sm tabular-nums shrink-0 ${m.qtyColor}`}>{m.qty}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      {adjustOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setAdjustOpen(false)}>
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" />
          <div className="relative bg-light-surface-container-lowest rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] w-full max-w-sm p-6 flex flex-col gap-5 animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-light-on-surface">Ajustar inventário</h2>
              <button type="button" onClick={() => setAdjustOpen(false)} className="w-8 h-8 rounded-lg flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors duration-[120ms]">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Produto</span>
              <select className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none">
                {allItems.map((i) => <option key={i.sku}>{i.name}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Tipo de ajuste</span>
              <select className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none">
                <option>Entrada</option>
                <option>Saída</option>
                <option>Ajuste manual</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Quantidade</span>
              <input type="number" min={1} defaultValue={1} className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md tabular-nums focus:border-light-primary focus:outline-none" />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Motivo</span>
              <input type="text" placeholder="Ex: Contagem física, devolução..." className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md placeholder:text-light-outline focus:border-light-primary focus:outline-none" />
            </label>
            <div className="flex gap-3">
              <button type="button" onClick={() => setAdjustOpen(false)} className="flex-1 py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low transition-colors duration-[120ms]">Cancelar</button>
              <button type="button" className="flex-1 py-2.5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-[120ms]">Confirmar</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
