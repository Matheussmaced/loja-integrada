import type { NextRequest } from 'next/server'
import { BadRequest } from './errors'

export function storeHost(req: NextRequest) {
  const host = req.headers.get('x-store-host') ?? req.nextUrl.searchParams.get('host')
  if (!host) throw BadRequest('Host da loja não informado')
  return host
}
