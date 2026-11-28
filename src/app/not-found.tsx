import Link from 'next/link'
import { Button } from '@/components/ui/Button'

export default function NotFound() {
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-24 text-center">
      <span className="text-8xl font-bold tracking-tighter text-foreground/10">404</span>
      <h1 className="text-2xl font-semibold">Página não encontrada</h1>
      <p className="max-w-sm text-foreground/60">
        A página que você está procurando não existe ou foi movida.
      </p>
      <Link href="/">
        <Button variant="primary" size="md">Voltar ao início</Button>
      </Link>
    </section>
  )
}
