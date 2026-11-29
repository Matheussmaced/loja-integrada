'use client'

import { useCallback, useSyncExternalStore } from 'react'

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
    public details?: Record<string, string[]>,
  ) {
    super(message)
  }
}

/** Datas chegam como string no JSON. */
export type Json<T> = {
  [K in keyof T]: T[K] extends Date ? string : T[K] extends Date | null ? string | null : T[K]
}
export type Paged<T> = { items: T[]; meta: { page: number; pageSize: number; total: number; pages: number } }

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await fetch(`/api/v1${path}`, {
    method,
    credentials: 'same-origin',
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  if (res.status === 401 && !path.startsWith('/auth/')) {
    window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}`
  }
  const text = await res.text()
  const data = text ? JSON.parse(text) : undefined
  if (!res.ok) throw new ApiError(res.status, data?.error?.message ?? 'Erro inesperado', data?.error?.code, data?.error?.details)
  return data as T
}

export const api = {
  get: <T>(p: string) => request<T>(p),
  post: <T>(p: string, b: unknown = {}) => request<T>(p, 'POST', b),
  patch: <T>(p: string, b: unknown) => request<T>(p, 'PATCH', b),
  del: <T>(p: string) => request<T>(p, 'DELETE'),
}

/* ---------- cache compartilhado (mini-SWR) ---------- */

type Snap = { data?: unknown; error?: ApiError; loading: boolean }
type Entry = { snap: Snap; promise?: Promise<void>; listeners: Set<() => void> }
const cache = new Map<string, Entry>()

function entry(key: string) {
  let e = cache.get(key)
  if (!e) cache.set(key, (e = { snap: { loading: true }, listeners: new Set() }))
  return e
}

function load(key: string) {
  const e = entry(key)
  if (e.promise) return e.promise
  const set = (s: Partial<Snap>) => {
    e.snap = { ...e.snap, ...s }
    e.listeners.forEach((l) => l())
  }
  if (!e.snap.loading) set({ loading: true })
  e.promise = request(key)
    .then((data) => set({ data, error: undefined, loading: false }))
    .catch((error: ApiError) => set({ error, loading: false }))
    .finally(() => (e.promise = undefined))
  return e.promise
}

/** Recarrega todas as consultas cujo caminho começa com o prefixo (após uma mutação). */
export function revalidate(...prefixes: string[]) {
  for (const key of cache.keys()) if (prefixes.some((p) => key.startsWith(p))) void load(key)
}

const EMPTY: Snap = { loading: false }
const LOADING: Snap = { loading: true }

/** GET com cache, deduplicação e revalidação ao montar. `null` = não buscar. */
export function useApi<T>(path: string | null) {
  const subscribe = useCallback(
    (cb: () => void) => {
      if (!path) return () => {}
      const e = entry(path)
      e.listeners.add(cb)
      void load(path)
      return () => e.listeners.delete(cb)
    },
    [path],
  )
  const snap = useSyncExternalStore(
    subscribe,
    () => (path ? entry(path).snap : EMPTY),
    () => (path ? LOADING : EMPTY),
  )
  return {
    data: snap.data as T | undefined,
    error: snap.error,
    loading: snap.loading && snap.data === undefined,
    reload: () => path && load(path),
  }
}

export const qs = (o: Record<string, string | number | undefined | null | false>) => {
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== null && v !== '' && v !== false) p.set(k, String(v))
  const s = p.toString()
  return s ? `?${s}` : ''
}
