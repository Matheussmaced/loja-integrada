'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Button, Card, Field, inputCls, notify, useAction } from '@/components/ui/kit'
import { api, revalidate, useApi } from '@/lib/api'
import { channel, fromCents, listingStatus, money, pct, toCents } from '@/lib/format'
import type { AccountDto, ListingDto, MeDto, ProductDto, StoreDto } from '@/types/api'

export type ProductFull = Omit<ProductDto, 'listings'> & { listings?: ListingDto[] }
type Full = ProductFull

const str = (v: unknown) => (v == null ? '' : String(v))

export function ProductForm({ product }: { product?: Full }) {
  const router = useRouter()
  const { data: me } = useApi<MeDto>('/auth/me')
  const isDistributor = me?.role === 'DISTRIBUTOR'
  const { data: stores } = useApi<StoreDto[]>(me && !isDistributor ? '/stores' : null)
  const { data: accounts } = useApi<AccountDto[]>(me && !isDistributor ? '/marketplaces/accounts' : null)
  const { run, busy, err } = useAction()

  const [f, setF] = useState(() => ({
    title: str(product?.title),
    description: str(product?.description),
    category: str(product?.category),
    brand: str(product?.brand),
    sku: str(product?.sku),
    gtin: str(product?.gtin),
    price: fromCents(product?.priceCents),
    cost: fromCents(product?.costCents),
    promo: fromCents(product?.promoPriceCents),
    stock: str(product?.stock ?? 0),
    minStock: str(product?.minStock ?? 0),
    location: str(product?.location),
    weight: str(product?.weightGrams),
    width: str(product?.widthCm),
    height: str(product?.heightCm),
    length: str(product?.lengthCm),
    images: Array.isArray(product?.images) ? (product.images as string[]).join('\n') : '',
    status: product?.status ?? 'ACTIVE',
    dropshipEnabled: product?.dropshipEnabled ?? false,
    dropshipPrice: fromCents(product?.dropshipPriceCents),
    mlCategory: '',
  }))
  const [storeIds, setStoreIds] = useState<string[]>(product?.stores?.map((s) => s.storeId) ?? [])
  const [accountIds, setAccountIds] = useState<string[]>(product?.listings?.map((l) => l.accountId) ?? [])
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF({ ...f, [k]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value })
  const toggle = (list: string[], setList: (v: string[]) => void, id: string) =>
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id])

  const isDrop = !!product?.sourceProductId
  const price = toCents(f.price) ?? 0
  const cost = toCents(f.cost) ?? 0
  const margin = price && cost ? `${money(price - cost)} (${pct((price - cost) / price)})` : '—'
  const numOrUndef = (v: string) => (v.trim() === '' ? undefined : Number(v.replace(',', '.')))
  const activeAccounts = (accounts ?? []).filter((a) => a.active)
  const mlSelected = activeAccounts.some((a) => a.provider === 'MERCADO_LIVRE' && accountIds.includes(a.id))

  async function save(mode: 'draft' | 'save' | 'publish') {
    const body = {
      title: f.title,
      description: f.description || undefined,
      category: f.category || undefined,
      brand: f.brand || undefined,
      sku: f.sku,
      gtin: f.gtin || undefined,
      priceCents: toCents(f.price),
      costCents: toCents(f.cost),
      promoPriceCents: toCents(f.promo) ?? null,
      ...(!isDrop && { stock: Number(f.stock) || 0 }),
      minStock: Number(f.minStock) || 0,
      location: f.location || undefined,
      weightGrams: numOrUndef(f.weight),
      widthCm: numOrUndef(f.width),
      heightCm: numOrUndef(f.height),
      lengthCm: numOrUndef(f.length),
      images: f.images.split('\n').map((s) => s.trim()).filter(Boolean),
      status: mode === 'draft' ? 'DRAFT' : mode === 'publish' ? 'ACTIVE' : f.status,
      ...(isDistributor ? { dropshipEnabled: f.dropshipEnabled, dropshipPriceCents: toCents(f.dropshipPrice) } : { storeIds }),
    }
    const saved = await run(() =>
      product ? api.patch<ProductDto>(`/products/${product.id}`, body) : api.post<ProductDto>('/products', body),
    )
    if (!saved) return

    if (mode === 'publish' && accountIds.length) {
      const res = await run(() =>
        api.post<ListingDto[]>(`/products/${saved.id}/publish`, {
          accountIds,
          channelData: f.mlCategory ? { MERCADO_LIVRE: { category_id: f.mlCategory } } : {},
        }),
      )
      const failed = res?.filter((l) => l.status === 'ERROR') ?? []
      notify(failed.length ? `Salvo. ${failed.length} canal(is) com erro — veja os detalhes no produto.` : 'Produto salvo e publicado nos canais', failed.length > 0)
    } else notify(mode === 'draft' ? 'Rascunho salvo' : 'Produto salvo')

    revalidate('/products', '/stock', '/dashboard')
    router.push(`/produtos/${saved.id}`)
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/produtos" aria-label="Voltar para Produtos" className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
          </Link>
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">{product ? 'Editar produto' : 'Cadastro de produto'}</h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">Configure informações, precificação, estoque e canais de publicação.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="secondary" disabled={busy} onClick={() => save('draft')}>Salvar rascunho</Button>
          <Button variant="outline" disabled={busy} onClick={() => save('save')}>Salvar produto</Button>
          {!isDistributor && <Button loading={busy} onClick={() => save('publish')}>Publicar nos canais</Button>}
        </div>
      </div>

      {isDrop && (
        <div className="rounded-lg bg-info-container px-4 py-3 font-body text-body-md text-on-info-container">
          Produto de dropshipping: o estoque é controlado pelo distribuidor e atualizado automaticamente.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 flex flex-col gap-6">
          <Card title="Informações básicas">
            <Field label="Nome do produto" error={err('title')}>
              <input className={inputCls} value={f.title} onChange={set('title')} maxLength={120} />
            </Field>
            <Field label="Descrição" error={err('description')}>
              <textarea rows={4} className={inputCls} value={f.description} onChange={set('description')} />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field label="Categoria"><input className={inputCls} value={f.category} onChange={set('category')} placeholder="Ex.: Calçados" /></Field>
              <Field label="Marca"><input className={inputCls} value={f.brand} onChange={set('brand')} /></Field>
              <Field label="SKU" error={err('sku')}><input className={`${inputCls} font-mono`} value={f.sku} onChange={set('sku')} /></Field>
            </div>
            <Field label="Imagens" hint="Uma URL por linha. A primeira é a imagem principal." error={err('images')}>
              <textarea rows={3} className={`${inputCls} font-mono text-mono-sm`} value={f.images} onChange={set('images')} placeholder="https://..." />
            </Field>
          </Card>

          <Card title="Precificação">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field label="Preço de venda" error={err('priceCents')}><input inputMode="decimal" className={inputCls} value={f.price} onChange={set('price')} placeholder="0,00" /></Field>
              <Field label="Preço de custo" hint={`Margem: ${margin}`}><input inputMode="decimal" className={inputCls} value={f.cost} onChange={set('cost')} placeholder="0,00" disabled={isDrop} /></Field>
              <Field label="Preço promocional"><input inputMode="decimal" className={inputCls} value={f.promo} onChange={set('promo')} placeholder="Opcional" /></Field>
            </div>
          </Card>

          <Card title="Estoque">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field label="Quantidade disponível" error={err('stock')}><input type="number" min={0} className={inputCls} value={f.stock} onChange={set('stock')} disabled={isDrop} /></Field>
              <Field label="Estoque mínimo"><input type="number" min={0} className={inputCls} value={f.minStock} onChange={set('minStock')} /></Field>
              <Field label="Localização"><input className={inputCls} value={f.location} onChange={set('location')} placeholder="Ex.: CD São Paulo · A12" /></Field>
            </div>
          </Card>

          <Card title="Dimensões e peso">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              <Field label="Peso (g)"><input type="number" min={0} className={inputCls} value={f.weight} onChange={set('weight')} /></Field>
              <Field label="Largura (cm)"><input inputMode="decimal" className={inputCls} value={f.width} onChange={set('width')} /></Field>
              <Field label="Altura (cm)"><input inputMode="decimal" className={inputCls} value={f.height} onChange={set('height')} /></Field>
              <Field label="Comprimento (cm)"><input inputMode="decimal" className={inputCls} value={f.length} onChange={set('length')} /></Field>
              <Field label="EAN / GTIN"><input className={inputCls} value={f.gtin} onChange={set('gtin')} maxLength={14} /></Field>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-6">
          <Card title="Status de publicação">
            <Field label="Status">
              <select className={inputCls} value={f.status} onChange={set('status')}>
                <option value="ACTIVE">Ativo</option>
                <option value="DRAFT">Rascunho</option>
                <option value="ARCHIVED">Arquivado</option>
              </select>
            </Field>
          </Card>

          {isDistributor ? (
            <Card title="Dropshipping">
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={f.dropshipEnabled} onChange={set('dropshipEnabled')} className="w-4 h-4" />
                <span className="font-body text-body-md text-light-on-surface">Disponibilizar para lojistas</span>
              </label>
              <Field label="Preço de repasse" hint="Valor que você recebe por unidade vendida pelo lojista."><input inputMode="decimal" className={inputCls} value={f.dropshipPrice} onChange={set('dropshipPrice')} placeholder="0,00" /></Field>
            </Card>
          ) : (
            <Card title="Canais de publicação">
              <div className="flex flex-col gap-2">
                {stores?.map((s) => (
                  <label key={s.id} className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" checked={storeIds.includes(s.id)} onChange={() => toggle(storeIds, setStoreIds, s.id)} className="w-4 h-4" />
                    <span className="font-body text-body-md text-light-on-surface">Loja virtual ({s.name})</span>
                  </label>
                ))}
                {activeAccounts.map((a) => (
                  <label key={a.id} className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" checked={accountIds.includes(a.id)} onChange={() => toggle(accountIds, setAccountIds, a.id)} className="w-4 h-4" />
                    <span className="font-body text-body-md text-light-on-surface">{channel[a.provider]?.label}{a.nickname ? ` · ${a.nickname}` : ''}</span>
                  </label>
                ))}
                {!stores?.length && !activeAccounts.length && (
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Nenhum canal ainda. <Link href="/lojas" className="text-light-primary hover:underline">Crie uma loja</Link> ou{' '}
                    <Link href="/marketplaces" className="text-light-primary hover:underline">conecte um marketplace</Link>.
                  </p>
                )}
              </div>
              {mlSelected && (
                <Field label="Categoria no Mercado Livre" hint="ID da categoria (ex.: MLB1055). Obrigatório no 1º envio.">
                  <input className={`${inputCls} font-mono`} value={f.mlCategory} onChange={set('mlCategory')} />
                </Field>
              )}
            </Card>
          )}

          {!!product?.listings?.length && (
            <Card title="Anúncios">
              {product.listings.map((l) => (
                <div key={l.id} className="flex flex-col gap-1 pb-3 border-b border-light-outline-variant last:border-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-md text-light-on-surface">{channel[l.account.provider]?.label}</span>
                    <StatusBadge label={listingStatus[l.status][0]} variant={listingStatus[l.status][1]} />
                  </div>
                  {l.url && <a href={l.url} target="_blank" rel="noopener noreferrer" className="font-mono text-mono-sm text-light-primary hover:underline truncate">{l.externalId}</a>}
                  {l.error && <span className="font-body text-body-sm text-light-error break-words">{l.error.slice(0, 240)}</span>}
                </div>
              ))}
            </Card>
          )}
        </div>
      </div>
    </>
  )
}
