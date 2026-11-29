import { NextResponse, type NextRequest } from 'next/server'

const PUBLIC = ['/login', '/api/', '/loja/']

/**
 * 1) Multi-tenant por host: <sub>.ROOT_DOMAIN ou domínio próprio → loja (x-store-host).
 * 2) Painel: sem cookie de sessão → /login. (A validação real do token é feita pela API.)
 */
export function proxy(req: NextRequest) {
  const root = (process.env.ROOT_DOMAIN ?? 'localhost:3000').toLowerCase()
  const host = (req.headers.get('host') ?? '').toLowerCase()
  const { pathname } = req.nextUrl
  const headers = new Headers(req.headers)
  headers.delete('x-store-host') // nunca confiar no valor vindo do cliente

  const isPlatform =
    host === root || host === `www.${root}` || /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) // dev em qualquer porta
  if (!isPlatform) {
    headers.set('x-store-host', host)
    if (pathname.startsWith('/api/')) return NextResponse.next({ request: { headers } })
    // páginas da loja: /produto/x → /loja/<host>/produto/x
    const url = new URL(`/loja/${encodeURIComponent(host)}${pathname === '/' ? '' : pathname}`, req.url)
    url.search = req.nextUrl.search
    return NextResponse.rewrite(url, { request: { headers } })
  }

  const logged = req.cookies.has('ic_token')
  if (!logged && !PUBLIC.some((p) => pathname.startsWith(p))) {
    const url = new URL('/login', req.url)
    if (pathname !== '/') url.searchParams.set('next', pathname)
    return NextResponse.redirect(url)
  }
  if (logged && pathname === '/login') return NextResponse.redirect(new URL('/', req.url))
  return NextResponse.next({ request: { headers } })
}

export const config = {
  matcher: ['/((?!_next/|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)'],
}
