import Link from 'next/link'

export function Topbar() {
  return (
    <header className="sticky top-0 z-30 h-16 bg-light-surface-container-lowest border-b border-light-outline-variant px-6 flex items-center justify-between gap-4">
      <div className="flex-1 max-w-md">
        <label className="relative flex items-center">
          <span className="sr-only">Pesquisar</span>
          <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3 pointer-events-none" aria-hidden="true">search</span>
          <input
            type="search"
            placeholder="Pesquisar pedidos, produtos, clientes..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-light-on-surface placeholder:text-light-outline font-body text-body-md focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          />
        </label>
      </div>
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          aria-label="Notificações"
          className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-[120ms]"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">notifications</span>
          <span className="w-2 h-2 rounded-full bg-brand-emerald absolute top-2 right-2" />
        </button>
        <button
          type="button"
          aria-label="Ajuda"
          className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-[120ms]"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">help</span>
        </button>
        <div className="h-6 w-px bg-light-outline-variant mx-1" />
        <button
          type="button"
          className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-lg hover:bg-light-surface-container-low transition-colors duration-[120ms]"
        >
          <span className="w-8 h-8 rounded-full bg-light-surface-container flex items-center justify-center font-label text-label-sm text-light-on-surface-variant border border-light-outline-variant">
            OR
          </span>
          <span className="font-label text-label-md text-light-on-surface whitespace-nowrap">Olivia Rhye</span>
          <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant" aria-hidden="true">expand_more</span>
        </button>
      </div>
    </header>
  )
}
