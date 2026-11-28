export function Footer() {
  return (
    <footer className="mt-auto border-t border-foreground/10 py-8">
      <div className="mx-auto max-w-7xl px-6 text-center text-sm text-foreground/50">
        © {new Date().getFullYear()} IntegraCert. All rights reserved.
      </div>
    </footer>
  )
}
