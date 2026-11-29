'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { useApi } from '@/lib/api'
import type { MeDto, StoreDto } from '@/types/api'

type NavItem = {
  href: string
  label: string
  icon: string
  badge?: number
}

const primaryNav: NavItem[] = [
  { href: '/', label: 'Início', icon: 'home' },
  { href: '/pedidos', label: 'Pedidos', icon: 'shopping_bag' },
  { href: '/produtos', label: 'Produtos', icon: 'inventory_2' },
  { href: '/estoque', label: 'Estoque', icon: 'warehouse' },
  { href: '/clientes', label: 'Clientes', icon: 'group' },
]

const channelsNav: NavItem[] = [
  { href: '/lojas', label: 'Lojas virtuais', icon: 'storefront' },
  { href: '/marketplaces', label: 'Marketplaces', icon: 'hub' },
  { href: '/fornecedores', label: 'Fornecedores', icon: 'factory' },
  { href: '/dropshipping', label: 'Dropshipping', icon: 'package_2' },
  { href: '/envios', label: 'Envios', icon: 'local_shipping' },
]

const analyticsNav: NavItem[] = [
  { href: '/analises', label: 'Análises', icon: 'bar_chart' },
  { href: '/marketing', label: 'Marketing', icon: 'campaign' },
  { href: '/aplicativos', label: 'Aplicativos', icon: 'apps' },
  { href: '/configuracoes', label: 'Configurações', icon: 'settings' },
]

function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))

  return (
    <Link
      href={item.href}
      className={cn(
        'flex items-center justify-between px-3 py-2 rounded-lg transition-all duration-[120ms] ease-out',
        isActive
          ? 'bg-mint-tint text-on-mint-tint font-medium'
          : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface',
      )}
    >
      <span className="flex items-center gap-2.5">
        <span
          className="material-symbols-outlined text-[19px]"
          style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
          aria-hidden="true"
        >
          {item.icon}
        </span>
        <span className="font-label text-label-md">{item.label}</span>
      </span>
      {item.badge !== undefined && (
        <span
          className={cn(
            'inline-flex items-center justify-center min-w-6 h-5 px-1.5 rounded-full font-label text-label-sm tabular-nums transition-colors duration-[120ms]',
            isActive
              ? 'bg-light-surface-container-lowest text-on-mint-tint'
              : 'bg-light-surface-container text-light-on-surface',
          )}
        >
          {item.badge}
        </span>
      )}
    </Link>
  )
}

function NavDivider() {
  return <div className="my-1.5 border-t border-light-outline-variant" />
}

const statusLabel: Record<string, string> = { ACTIVE: 'Ativa', MAINTENANCE: 'Manutenção', DISABLED: 'Desativada' }

export function Sidebar() {
  const pathname = usePathname()
  const [storeOpen, setStoreOpen] = useState(false)
  const { data: me } = useApi<MeDto>('/auth/me')
  const { data: storeList } = useApi<StoreDto[]>(me && me.role !== 'DISTRIBUTOR' ? '/stores' : null)
  const stores = (storeList ?? []).map((s) => ({
    id: s.id,
    name: s.name,
    icon: 'storefront',
    domain: s.url.replace(/^https?:\/\//, ''),
    url: s.url,
    status: statusLabel[s.status],
  }))
  const [activeId, setActiveId] = useState<string>()
  const activeStore = stores.find((s) => s.id === activeId) ?? stores[0]
  const setActiveStore = (s: { id: string }) => setActiveId(s.id)
  const sub = me?.subscription
  const { data: orderInfo } = useApi<{ counts: Record<string, number> }>(me ? '/orders?pageSize=1' : null)
  const toShip = orderInfo?.counts.PAID
  const primary = primaryNav.map((n) => (n.href === '/pedidos' && toShip ? { ...n, badge: toShip } : n))
  const nav = me?.role === 'DISTRIBUTOR' ? channelsNav.filter((n) => ['/fornecedores', '/dropshipping', '/envios'].includes(n.href)) : channelsNav

  return (
    <aside className="w-[252px] shrink-0 bg-light-surface-container-lowest border-r border-light-outline-variant flex flex-col justify-between min-h-screen">
      <div>
        <div className="px-4 pt-5 pb-3 flex flex-col gap-3">
          <Link href="/" className="flex items-center gap-2.5 px-2 group">
            <div className="w-8 h-8 rounded-lg bg-light-primary flex items-center justify-center text-light-on-primary transition-all duration-[120ms] group-hover:scale-105">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">deployed_code</span>
            </div>
            <span className="font-headline text-title-lg text-light-on-surface tracking-tight">IntegraCert</span>
          </Link>

          {activeStore ? (
          <div className="relative">
            <button
              type="button"
              onClick={() => setStoreOpen((o) => !o)}
              className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low transition-all duration-[120ms]"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="w-6 h-6 rounded-lg bg-brand-emerald text-light-on-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">{activeStore.icon}</span>
                </span>
                <span className="font-label text-label-md text-light-on-surface truncate">{activeStore.name.replace(' Store', '').replace(' Outlet', ' Outlet')}</span>
              </span>
              <span
                className={cn('material-symbols-outlined text-[18px] text-light-on-surface-variant shrink-0 transition-transform duration-[200ms]', storeOpen && 'rotate-180')}
                aria-hidden="true"
              >
                expand_more
              </span>
            </button>

            {storeOpen && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-[0_4px_16px_rgba(0,0,0,0.08)] z-50 overflow-hidden animate-scale-in">
                {stores.map((store) => (
                  <button
                    key={store.id}
                    type="button"
                    onClick={() => { setActiveStore(store); setStoreOpen(false) }}
                    className={cn(
                      'w-full flex items-center gap-2.5 px-3 py-2.5 text-left hover:bg-light-surface-container-low transition-colors duration-[120ms]',
                      activeStore.id === store.id && 'bg-mint-tint',
                    )}
                  >
                    <span className="w-6 h-6 rounded-lg bg-brand-emerald text-light-on-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[14px]">{store.icon}</span>
                    </span>
                    <div className="flex-1 min-w-0 text-left">
                      <span className="font-label text-label-md text-light-on-surface block truncate">{store.name}</span>
                      <span className="font-body text-body-sm text-light-on-surface-variant truncate block">{store.domain}</span>
                    </div>
                    {activeStore.id === store.id && (
                      <span className="material-symbols-outlined text-[16px] text-light-primary shrink-0" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                    )}
                  </button>
                ))}
                <div className="border-t border-light-outline-variant">
                  <Link
                    href="/lojas"
                    onClick={() => setStoreOpen(false)}
                    className="flex items-center gap-2 px-3 py-2.5 text-light-primary font-label text-label-sm hover:bg-mint-tint transition-colors duration-[120ms]"
                  >
                    <span className="material-symbols-outlined text-[16px]">add</span>
                    <span>Criar nova loja</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
          ) : me && me.role !== 'DISTRIBUTOR' ? (
            <Link href="/lojas" className="flex items-center gap-2 px-2.5 py-2 rounded-lg border border-dashed border-light-outline-variant text-light-primary font-label text-label-md hover:bg-mint-tint">
              <span className="material-symbols-outlined text-[18px]">add</span> Criar minha loja
            </Link>
          ) : null}
        </div>

        <nav aria-label="Navegação principal" className="px-3 py-2 flex flex-col gap-0.5">
          {primary.map((item) => <NavLink key={item.href} item={item} pathname={pathname} />)}
          <NavDivider />
          {nav.map((item) => <NavLink key={item.href} item={item} pathname={pathname} />)}
          <NavDivider />
          {analyticsNav.map((item) => <NavLink key={item.href} item={item} pathname={pathname} />)}
        </nav>
      </div>

      <div className="p-3 flex flex-col gap-2.5 border-t border-light-outline-variant">
        {activeStore && (
        <div className="rounded-xl bg-mint-tint p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-on-mint-tint font-semibold">{activeStore.name}</span>
            <span className={cn(
              'inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-label text-label-sm',
              activeStore.status === 'Ativa' ? 'bg-success-container text-on-success-container' : 'bg-warning-container text-on-warning-container'
            )}>
              {activeStore.status}
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant">{activeStore.domain}</p>
          <a
            href={activeStore.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 w-full py-1.5 px-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-on-mint-tint font-label text-label-sm hover:bg-light-surface-container-low active:scale-95 transition-all duration-[120ms]"
          >
            <span>Visualizar loja</span>
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">open_in_new</span>
          </a>
        </div>
        )}
        <div className="px-2 py-1 flex items-center justify-between">
          <div>
            <span className="font-label text-label-sm text-light-on-surface block">{sub?.plan.name ?? 'Sem plano'}</span>
            <span className="font-body text-body-sm text-light-on-surface-variant block">{sub ? (sub.status === 'ACTIVE' || sub.status === 'TRIALING' ? 'Ativo' : 'Pendente') : 'Escolha um plano'}</span>
          </div>
          <Link href="/configuracoes" className="font-label text-label-sm text-light-primary hover:underline transition-all duration-[120ms]">
            Gerenciar
          </Link>
        </div>
      </div>
    </aside>
  )
}
