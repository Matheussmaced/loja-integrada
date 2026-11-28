import { PageHeader } from '@/components/ui/PageHeader'

const products = [
  {
    name: 'Luminária de Mesa LED Carvalho',
    supplier: 'Ateliê Sul Casa · Blumenau, SC',
    supplyPrice: 'R$ 89,00',
    suggestedPrice: 'R$ 179,90',
    margin: 'Margem: R$ 90,90 (50,5%)',
    stock: '120 un.',
  },
  {
    name: 'Headphone Bluetooth ANC Pro',
    supplier: 'Norte Tech Distribuidora · São Paulo, SP',
    supplyPrice: 'R$ 195,00',
    suggestedPrice: 'R$ 379,00',
    margin: 'Margem: R$ 184,00 (48,5%)',
    stock: '84 un.',
  },
  {
    name: 'Tênis Urbano Minimalista Couro',
    supplier: 'Vértice Brasil Calçados · Franca, SP',
    supplyPrice: 'R$ 120,00',
    suggestedPrice: 'R$ 289,90',
    margin: 'Margem: R$ 169,90 (58,6%)',
    stock: '56 un.',
  },
]

export default function DropshippingPage() {
  return (
    <>
      <PageHeader
        title="Dropshipping Nacional"
        description="Importe produtos prontos para revenda sem estoque próprio e defina sua margem."
        actions={
          <div className="inline-flex rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-0.5">
            <button type="button" className="px-3 py-1.5 rounded-sm bg-mint-tint text-on-mint-tint font-label text-label-sm">Fornecedores externos nacionais</button>
            <button type="button" className="px-3 py-1.5 rounded-sm text-light-on-surface-variant font-label text-label-sm hover:text-light-on-surface">Produtos de outros lojistas</button>
          </div>
        }
      />

      <div className="rounded-lg bg-mint-tint border border-light-outline-variant px-4 py-3 flex items-center gap-3">
        <span className="material-symbols-outlined text-[20px] text-on-mint-tint" aria-hidden="true">tune</span>
        <p className="font-body text-body-md text-on-mint-tint">
          <strong>Autonomia comercial total:</strong> ao importar um item, você define seu próprio preço final de venda, títulos, fotos e descrição na sua loja e marketplaces.
        </p>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
        {products.map((product) => (
          <article key={product.name} className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col justify-between">
            <div>
              <div className="h-44 bg-light-surface-container-low" />
              <div className="p-4 flex flex-col gap-2">
                <span className="font-label text-label-sm text-light-on-surface-variant">{product.supplier}</span>
                <h2 className="font-title text-title-md text-light-on-surface">{product.name}</h2>
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-light-outline-variant">
                  <div>
                    <span className="font-body text-body-sm text-light-on-surface-variant block">Fornecimento</span>
                    <span className="font-title text-title-md text-light-on-surface tabular-nums">{product.supplyPrice}</span>
                  </div>
                  <div>
                    <span className="font-body text-body-sm text-light-on-surface-variant block">Sugestão revenda</span>
                    <span className="font-title text-title-md text-light-on-surface tabular-nums">{product.suggestedPrice}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums">{product.margin}</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">{product.stock}</span>
                </div>
              </div>
            </div>
            <div className="p-4 pt-0">
              <button type="button" className="w-full py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-[120ms]">
                Adicionar à minha loja
              </button>
            </div>
          </article>
        ))}
      </section>
    </>
  )
}
