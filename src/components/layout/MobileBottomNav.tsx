'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const mobileNav = [
  { href: '/', label: 'Início', icon: 'home' },
  { href: '/pedidos', label: 'Pedidos', icon: 'shopping_bag' },
  { href: '/produtos', label: 'Produtos', icon: 'inventory_2' },
  { href: '/clientes', label: 'Clientes', icon: 'group' },
  { href: '/configuracoes', label: 'Mais', icon: 'more_horiz' },
]

export function MobileBottomNav() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Navegação inferior"
      className="sticky bottom-0 z-30 h-16 bg-light-surface-container-lowest border-t border-light-outline-variant px-2 grid grid-cols-5 items-center md:hidden"
    >
      {mobileNav.map((item) => {
        const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex flex-col items-center justify-center gap-0.5',
              isActive ? 'text-light-primary' : 'text-light-on-surface-variant',
            )}
          >
            <span
              className="material-symbols-outlined text-[20px]"
              style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
              aria-hidden="true"
            >
              {item.icon}
            </span>
            <span className="font-label text-label-sm">{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
