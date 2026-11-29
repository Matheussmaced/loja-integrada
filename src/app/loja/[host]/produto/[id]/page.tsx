import { Suspense } from 'react'
import { Maintenance, ProductView } from '@/components/storefront/Storefront'
import { orNotFound, storeContext } from '@/components/storefront/server'
import { storesService } from '@/server/modules/stores/stores.service'

type Props = { params: Promise<{ host: string; id: string }> }

async function Product({ params }: Props) {
  const { host, base } = await storeContext(params)
  const { store, product } = await orNotFound(storesService.storefrontProduct(host, (await params).id))
  if (store.status !== 'ACTIVE') return <Maintenance store={store} />
  return <ProductView host={host} base={base} store={store} product={product} />
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={null}>
      <Product {...props} />
    </Suspense>
  )
}
