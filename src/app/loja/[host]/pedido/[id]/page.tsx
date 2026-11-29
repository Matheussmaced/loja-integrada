import { Suspense } from 'react'
import { OrderDone } from '@/components/storefront/Checkout'
import { orNotFound, storeContext } from '@/components/storefront/server'
import { storesService } from '@/server/modules/stores/stores.service'

type Props = { params: Promise<{ host: string; id: string }> }

async function Order({ params }: Props) {
  const { host, base } = await storeContext(params)
  const { store, order } = await orNotFound(storesService.storefrontOrder(host, (await params).id))
  return <OrderDone host={host} base={base} store={store} order={order} />
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={null}>
      <Order {...props} />
    </Suspense>
  )
}
