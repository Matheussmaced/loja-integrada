import 'server-only'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { AppError } from '@/server/http/errors'

/**
 * Resolve o host da loja e o prefixo dos links.
 * No subdomínio/domínio próprio o proxy reescreve para /loja/[host] → links sem prefixo.
 * Acessando /loja/[host] direto (pré-visualização no painel) → links com prefixo.
 */
export async function storeContext(params: Promise<{ host: string }>) {
  const host = decodeURIComponent((await params).host)
  const viaDomain = (await headers()).get('x-store-host') === host
  return { host, base: viaDomain ? '' : `/loja/${encodeURIComponent(host)}` }
}

/** Converte "loja não encontrada" em 404. */
export async function orNotFound<T>(p: Promise<T>): Promise<T> {
  try {
    return await p
  } catch (e) {
    if (e instanceof AppError && e.status === 404) notFound()
    throw e
  }
}
