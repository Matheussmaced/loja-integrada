'use client'

import { useSyncExternalStore } from 'react'

export type CartItem = { productId: string; quantity: number }

const subs = new Set<() => void>()
const cache = new Map<string, CartItem[]>()
/** snapshot do servidor: carrinho ainda não lido do navegador */
const PENDING: CartItem[] = []
const key = (host: string) => `ic_cart_${host}`

function read(host: string): CartItem[] {
  if (!cache.has(host)) {
    try {
      cache.set(host, JSON.parse(localStorage.getItem(key(host)) ?? '[]'))
    } catch {
      cache.set(host, [])
    }
  }
  return cache.get(host)!
}

function write(host: string, items: CartItem[]) {
  cache.set(host, items)
  try {
    localStorage.setItem(key(host), JSON.stringify(items))
  } catch {
    /* modo privado: carrinho só na memória */
  }
  subs.forEach((s) => s())
}

/** Carrinho por loja, persistido no navegador. */
export function useCart(host: string) {
  const items = useSyncExternalStore(
    (cb) => (subs.add(cb), () => subs.delete(cb)),
    () => read(host),
    () => PENDING,
  )
  return {
    items,
    ready: items !== PENDING,
    count: items.reduce((s, i) => s + i.quantity, 0),
    add: (productId: string, quantity = 1) => {
      const cur = read(host)
      const found = cur.find((i) => i.productId === productId)
      write(host, found ? cur.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(99, i.quantity + quantity) } : i)) : [...cur, { productId, quantity }])
    },
    set: (productId: string, quantity: number) =>
      write(host, quantity <= 0 ? read(host).filter((i) => i.productId !== productId) : read(host).map((i) => (i.productId === productId ? { ...i, quantity } : i))),
    clear: () => write(host, []),
  }
}
