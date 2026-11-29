'use client'

import { Suspense, use } from 'react'
import { ProductForm, type ProductFull } from '@/components/products/ProductForm'
import { Empty } from '@/components/ui/kit'
import { useApi } from '@/lib/api'

function EditarProduto({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { data, error } = useApi<ProductFull>(`/products/${id}`)
  if (error) return <Empty icon="error" title="Produto não encontrado" text={error.message} />
  if (!data) return <p className="text-light-on-surface-variant">Carregando…</p>
  // key: remonta o formulário com os dados atualizados após salvar
  return <ProductForm key={data.updatedAt} product={data} />
}

export default function EditarProdutoPage(props: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="text-light-on-surface-variant">Carregando…</p>}>
      <EditarProduto {...props} />
    </Suspense>
  )
}
