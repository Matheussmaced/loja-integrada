import { route } from '@/server/http/route'
import { storeHost } from '@/server/http/host'
import { storesService } from '@/server/modules/stores/stores.service'

/** Vitrine pública. Host vem do proxy (x-store-host) ou de ?host= em dev. */
export const GET = route({ auth: false }, ({ req }) => storesService.storefront(storeHost(req)))
