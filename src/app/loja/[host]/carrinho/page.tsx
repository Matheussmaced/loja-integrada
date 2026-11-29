import { Suspense } from 'react'
import { CartView } from '@/components/storefront/Checkout'
import { Maintenance } from '@/components/storefront/Storefront'
import { orNotFound, storeContext } from '@/components/storefront/server'
import { storesService } from '@/server/modules/stores/stores.service'

type Props = { params: Promise<{ host: string }> }

async function Cart({ params }: Props) {
  const { host, base } = await storeContext(params)
  const { store, products } = await orNotFound(storesService.storefront(host))
  if (store.status !== 'ACTIVE') return <Maintenance store={store} />
  return <CartView host={host} base={base} store={store} products={products} />
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={null}>
      <Cart {...props} />
    </Suspense>
  )
}
