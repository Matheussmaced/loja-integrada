import type {
  Listing,
  MarketplaceAccount,
  Order,
  OrderItem,
  Plan,
  Product,
  StockMovement,
  Store,
  Subscription,
  User,
} from '@prisma/client'
import type { Json, Paged } from '@/lib/api'

export type { Paged }
export type ProductDto = Json<Product> & {
  listings?: { status: string; account: { provider: string } }[]
  stores?: { storeId: string }[]
}
export type StoreDto = Json<Store> & { url: string; _count?: { products: number; orders: number } }
export type OrderDto = Json<Order> & { items: Json<OrderItem>[]; store?: { name: string } | null }
export type PlanDto = Json<Plan>
export type MeDto = Json<Omit<User, 'passwordHash'>> & { subscription: (Json<Subscription> & { plan: PlanDto }) | null }
export type AccountDto = Json<Omit<MarketplaceAccount, 'accessToken' | 'refreshToken'>> & { _count: { listings: number } }
export type ListingDto = Json<Listing> & { account: { provider: string; nickname: string | null } }
export type ListingRow = Json<Listing> & {
  product: { id: string; title: string; priceCents: number; stock: number }
  account: { provider: string; nickname: string | null }
}
export type ProviderDto = { provider: string; slug: string; label: string; configured: boolean }
export type MovementDto = Json<StockMovement> & { product: { title: string; sku: string } }

export type StockItem = Pick<ProductDto, 'id' | 'title' | 'sku' | 'stock' | 'minStock' | 'location' | 'images' | 'updatedAt' | 'sourceProductId'> & {
  reserved: number
}
export type StockList = Paged<StockItem> & { summary: { inStock: number; low: number; out: number; units: number } }

export type Dashboard = {
  revenueCents: number
  revenueTrend: number | null
  orders: number
  ordersTrend: number | null
  avgTicketCents: number
  customers: number
  customersTrend: number | null
  products: number
  productsByStatus: Record<string, number>
  listingErrors: number
  series: { date: string; totalCents: number }[]
  bySource: { source: string; totalCents: number; orders: number }[]
  topProducts: { productId: string | null; title: string; quantity: number; revenueCents: number; leader?: string }[]
  recentOrders: Json<Order>[]
}

export type Customer = {
  email: string
  name: string | null
  orders: number
  totalCents: number
  lastPurchase: string | null
  firstPurchase: string | null
}
export type CustomerList = Paged<Customer> & { summary: { total: number; new30d: number; recurring: number } }

export type CatalogItem = Omit<ProductDto, 'costCents'> & { owner: { id: string; name: string } }
export type Supplier = { id: string; name: string; products: number; categories: string[] }
