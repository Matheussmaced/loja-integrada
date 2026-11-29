'use client'

import { useState } from 'react'
import Link from 'next/link'
import { PageHeader } from '@/components/ui/PageHeader'
import { Empty, filterCls } from '@/components/ui/kit'
import { useApi } from '@/lib/api'
import type { Supplier } from '@/types/api'

const colors = ['bg-mint-tint text-on-mint-tint', 'bg-info-container text-on-info-container', 'bg-warning-container text-on-warning-container']

export default function FornecedoresPage() {
  const { data, error, loading } = useApi<Supplier[]>('/dropship/suppliers')
  const [category, setCategory] = useState('')
  const categories = [...new Set(data?.flatMap((s) => s.categories))].sort()
  const list = data?.filter((s) => !category || s.categories.includes(category))

  return (
    <>
      <PageHeader title="Central de fornecedores" description="Distribuidores parceiros que fornecem produtos para dropshipping." />

      <div className="flex flex-wrap items-center gap-3">
        <select aria-label="Categoria" value={category} onChange={(e) => setCategory(e.target.value)} className={filterCls}>
          <option value="">Categoria: Todas</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      {loading && <p className="text-light-on-surface-variant">Carregando…</p>}
      {error && <p className="text-light-error">{error.message}</p>}
      {list?.length === 0 && <Empty icon="factory" title="Nenhum distribuidor disponível" text="Distribuidores aparecem aqui ao criar conta do tipo Distribuidor e disponibilizar produtos." />}

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
        {list?.map((s, i) => (
          <article key={s.id} className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className={`w-11 h-11 rounded-lg flex items-center justify-center font-headline text-title-md ${colors[i % colors.length]}`}>
                {s.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()}
              </div>
              <div>
                <h2 className="font-title text-title-md text-light-on-surface">{s.name}</h2>
                <span className="font-body text-body-sm text-light-on-surface-variant">{s.categories.join(', ') || 'Sem categoria'}</span>
              </div>
            </div>
            <div className="pt-3 border-t border-light-outline-variant">
              <span className="font-body text-body-sm text-light-on-surface-variant block">Produtos disponíveis</span>
              <span className="font-title text-title-md text-light-on-surface tabular-nums">{s.products}</span>
            </div>
            <Link href={`/dropshipping?distribuidor=${s.id}`} className="w-full py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-center text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low">
              Ver catálogo
            </Link>
          </article>
        ))}
      </section>
    </>
  )
}
