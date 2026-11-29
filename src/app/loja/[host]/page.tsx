import { Suspense } from 'react'
import { Maintenance, StoreHome } from '@/components/storefront/Storefront'
import { orNotFound, storeContext } from '@/components/storefront/server'
import { storesService } from '@/server/modules/stores/stores.service'

type Props = { params: Promise<{ host: string }> }

async function Home({ params }: Props) {
  const { host, base } = await storeContext(params)
  const { store, products } = await orNotFound(storesService.storefront(host))
  if (store.status !== 'ACTIVE') return <Maintenance store={store} />
  return <StoreHome host={host} base={base} store={store} products={products} />
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={null}>
      <Home {...props} />
    </Suspense>
  )
}
