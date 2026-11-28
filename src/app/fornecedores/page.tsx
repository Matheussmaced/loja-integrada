import { PageHeader } from '@/components/ui/PageHeader'

const suppliers = [
  { initials: 'VB', name: 'Vértice Brasil Calçados', category: 'Calçados & Moda', location: 'Franca, SP', rating: '★ 4,9', skus: '340 SKUs', shipping: '1 a 2 dias', bgColor: 'bg-mint-tint text-on-mint-tint' },
  { initials: 'NT', name: 'Norte Tech', category: 'Eletrônicos', location: 'São Paulo, SP', rating: '★ 4,8', skus: '512 SKUs', shipping: 'Mesmo dia', bgColor: 'bg-info-container text-on-info-container' },
  { initials: 'AS', name: 'Ateliê Sul Casa', category: 'Casa & Escritório', location: 'Blumenau, SC', rating: '★ 4,7', skus: '218 SKUs', shipping: '2 a 3 dias', bgColor: 'bg-warning-container text-on-warning-container' },
]

export default function FornecedoresPage() {
  return (
    <>
      <PageHeader
        title="Central de fornecedores"
        description="Encontre fornecedores nacionais verificados para expandir seu catálogo."
        actions={
          <button type="button" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-[120ms]">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
            <span>Cadastrar fornecedor</span>
          </button>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <select aria-label="Categoria" className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface">
          <option>Categoria: Todas</option>
          <option>Calçados & Moda</option>
          <option>Eletrônicos</option>
          <option>Casa & Decoração</option>
        </select>
        <select aria-label="Localização" className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface">
          <option>Localização: Todo o Brasil</option>
          <option>São Paulo (SP)</option>
          <option>Santa Catarina (SC)</option>
          <option>Minas Gerais (MG)</option>
        </select>
        <select aria-label="Avaliação" className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface">
          <option>Avaliação: 4.5+ estrelas</option>
          <option>Todas as avaliações</option>
        </select>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
        {suppliers.map((supplier) => (
          <article key={supplier.name} className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className={`w-11 h-11 rounded-lg flex items-center justify-center font-headline text-title-md ${supplier.bgColor}`}>{supplier.initials}</div>
                <div>
                  <h2 className="font-title text-title-md text-light-on-surface">{supplier.name}</h2>
                  <span className="font-body text-body-sm text-light-on-surface-variant">{supplier.category} · {supplier.location}</span>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums">{supplier.rating}</span>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-light-outline-variant">
              <div>
                <span className="font-body text-body-sm text-light-on-surface-variant block">Produtos</span>
                <span className="font-title text-title-md text-light-on-surface tabular-nums">{supplier.skus}</span>
              </div>
              <div>
                <span className="font-body text-body-sm text-light-on-surface-variant block">Envio estimado</span>
                <span className="font-title text-title-md text-light-on-surface tabular-nums">{supplier.shipping}</span>
              </div>
            </div>
            <button type="button" className="w-full py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-center text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low transition-colors duration-[120ms]">
              Ver catálogo
            </button>
          </article>
        ))}
      </section>
    </>
  )
}
