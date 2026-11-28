import Link from 'next/link'

export default function CadastroProdutoPage() {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/produtos" aria-label="Voltar para Produtos" className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-[120ms]">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
          </Link>
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">Cadastro de produto</h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">Configure informações, precificação, estoque e canais de publicação.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" className="px-4 py-2 rounded-lg bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-[120ms]">Salvar rascunho</button>
          <button type="button" className="px-4 py-2 rounded-lg bg-light-surface-container-lowest text-light-primary border border-light-primary font-label text-label-lg hover:bg-mint-tint transition-colors duration-[120ms]">Salvar produto</button>
          <button type="button" className="px-4 py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-[120ms]">Publicar nos canais</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 flex flex-col gap-6">
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col gap-4">
            <h2 className="font-title text-title-md text-light-on-surface">Informações básicas</h2>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Nome do produto</span>
              <input type="text" defaultValue="Tênis Urbano Minimalista Couro Branco" className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary" />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Descrição</span>
              <textarea rows={4} defaultValue="Tênis casual confeccionado em couro legítimo macio com detalhes em camurça verde-sálvia, palmilha anatômica de alto conforto e solado em borracha natural antiderrapante." className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary" />
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Categoria</span>
                <select className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none">
                  <option>Calçados</option>
                  <option>Acessórios</option>
                  <option>Eletrônicos</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Marca</span>
                <input type="text" defaultValue="Elegance Originals" className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary" />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">SKU</span>
                <input type="text" defaultValue="TEN-URB-041" className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-sm focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary" />
              </label>
            </div>
          </section>

          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col gap-4">
            <h2 className="font-title text-title-md text-light-on-surface">Precificação</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Preço de venda</span>
                <input type="text" defaultValue="289,90" className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md tabular-nums focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary" />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Preço de custo</span>
                <input type="text" defaultValue="120,00" className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md tabular-nums focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary" />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Preço promocional</span>
                <input type="text" placeholder="Opcional" className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md tabular-nums placeholder:text-light-outline focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary" />
              </label>
            </div>
          </section>

          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col gap-4">
            <h2 className="font-title text-title-md text-light-on-surface">Estoque</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Quantidade disponível</span>
                <input type="number" defaultValue={64} className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md tabular-nums focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary" />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Estoque mínimo</span>
                <input type="number" defaultValue={10} className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md tabular-nums focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary" />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Localização</span>
                <input type="text" defaultValue="CD São Paulo · A12" className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary" />
              </label>
            </div>
          </section>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-6">
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col gap-4">
            <h2 className="font-title text-title-md text-light-on-surface">Status de publicação</h2>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Status</span>
              <select className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none">
                <option>Ativo</option>
                <option>Rascunho</option>
                <option>Arquivado</option>
              </select>
            </label>
          </section>

          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col gap-4">
            <h2 className="font-title text-title-md text-light-on-surface">Canais de publicação</h2>
            <div className="flex flex-col gap-2">
              {['Loja virtual (Elegance)', 'Mercado Livre', 'Shopee', 'Amazon'].map((channel) => (
                <label key={channel} className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" defaultChecked={channel !== 'Amazon'} className="w-4 h-4 rounded-lg border-light-outline-variant text-light-primary focus:ring-light-primary" />
                  <span className="font-body text-body-md text-light-on-surface">{channel}</span>
                </label>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  )
}
