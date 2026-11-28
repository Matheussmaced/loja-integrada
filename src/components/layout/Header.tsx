import Link from 'next/link'

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-foreground/10 bg-background/80 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          IntegraCert
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium text-foreground/70">
          <Link href="/" className="transition-colors hover:text-foreground">
            Home
          </Link>
        </nav>
      </div>
    </header>
  )
}
