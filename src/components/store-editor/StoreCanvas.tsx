'use client'

import Image from 'next/image'

type StoreCanvasProps = {
  onSelectElement: (el: { id: string; label: string; type: 'section' | 'text' | 'button' | 'image' | 'grid' }) => void
  selectedId: string | null
}

const products = [
  { id: 'p1', name: 'Vestido Linho Off-White', price: 'R$ 329,00', oldPrice: 'R$ 420,00', tag: 'NOVO', img: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=300&h=360&fit=crop&auto=format' },
  { id: 'p2', name: 'Blazer Oversized Caramelo', price: 'R$ 479,00', oldPrice: null, tag: null, img: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=300&h=360&fit=crop&auto=format' },
  { id: 'p3', name: 'Calça Wide Leg Preta', price: 'R$ 289,00', oldPrice: 'R$ 349,00', tag: '-17%', img: 'https://images.unsplash.com/photo-1584370848010-d7fe6bc767ec?w=300&h=360&fit=crop&auto=format' },
  { id: 'p4', name: 'Camisa Cropped Branca', price: 'R$ 189,00', oldPrice: null, tag: null, img: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=300&h=360&fit=crop&auto=format' },
]

function Outline({ active, children, id, label, type, onClick }: {
  active: boolean
  children: React.ReactNode
  id: string
  label: string
  type: 'section' | 'text' | 'button' | 'image' | 'grid'
  onClick: (el: { id: string; label: string; type: typeof type }) => void
}) {
  return (
    <div
      onClick={(e) => { e.stopPropagation(); onClick({ id, label, type }) }}
      className={`relative group cursor-pointer transition-all duration-[120ms] ${active ? 'outline outline-2 outline-[#004E34] outline-offset-[-2px]' : 'hover:outline hover:outline-1 hover:outline-[#004E34]/40 hover:outline-offset-[-1px]'}`}
    >
      {(active) && (
        <div className="absolute -top-6 left-0 z-50 bg-[#004E34] text-white font-mono text-[10px] px-2 py-0.5 rounded-t-sm pointer-events-none">
          {label}
        </div>
      )}
      {children}
    </div>
  )
}

export function StoreCanvas({ onSelectElement, selectedId }: StoreCanvasProps) {
  return (
    <div className="bg-[#faf9f6] min-h-screen font-body text-light-on-surface">
      <Outline id="nav" label="Navegação" type="section" active={selectedId === 'nav'} onClick={onSelectElement}>
        <nav className="h-14 bg-white border-b border-[#e5e2dc] flex items-center justify-between px-8">
          <span className="font-headline text-title-lg tracking-tight text-light-on-surface">Elegance</span>
          <div className="hidden sm:flex items-center gap-6 font-label text-label-md text-light-on-surface-variant">
            <span>Novidades</span>
            <span>Roupas</span>
            <span>Acessórios</span>
            <span>Sale</span>
          </div>
          <div className="flex items-center gap-3 text-light-on-surface">
            <span className="material-symbols-outlined text-[22px]">search</span>
            <span className="material-symbols-outlined text-[22px]">person</span>
            <span className="material-symbols-outlined text-[22px]">shopping_bag</span>
          </div>
        </nav>
      </Outline>

      <Outline id="hero" label="Hero" type="section" active={selectedId === 'hero'} onClick={onSelectElement}>
        <div className="relative h-[400px] bg-[#1a1a1a] overflow-hidden flex items-center">
          <Image
            src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=400&fit=crop&auto=format"
            alt="Hero"
            fill
            className="object-cover opacity-70"
          />
          <div className="relative z-10 px-10 max-w-sm">
            <Outline id="hero-tag" label="Tag" type="text" active={selectedId === 'hero-tag'} onClick={onSelectElement}>
              <span className="inline-block font-label text-label-sm text-white/70 tracking-widest uppercase mb-3">Nova coleção</span>
            </Outline>
            <Outline id="hero-title" label="Título hero" type="text" active={selectedId === 'hero-title'} onClick={onSelectElement}>
              <h1 className="font-headline text-display-lg text-white mb-4">Verão 2025</h1>
            </Outline>
            <Outline id="hero-cta" label="Botão CTA" type="button" active={selectedId === 'hero-cta'} onClick={onSelectElement}>
              <button type="button" className="inline-flex items-center gap-2 bg-white text-[#1a1a1a] px-6 py-3 font-label text-label-lg rounded-full hover:bg-white/90 transition-colors duration-[120ms]">
                Explorar coleção
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            </Outline>
          </div>
        </div>
      </Outline>

      <Outline id="categories" label="Categorias" type="section" active={selectedId === 'categories'} onClick={onSelectElement}>
        <div className="py-8 px-8">
          <Outline id="cats-title" label="Título seção" type="text" active={selectedId === 'cats-title'} onClick={onSelectElement}>
            <h2 className="font-headline text-headline-md text-light-on-surface mb-5">Compre por categoria</h2>
          </Outline>
          <Outline id="cats-grid" label="Grid categorias" type="grid" active={selectedId === 'cats-grid'} onClick={onSelectElement}>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Vestidos', img: 'https://images.unsplash.com/photo-1612336307429-8a898d10e223?w=240&h=160&fit=crop' },
                { label: 'Blazers', img: 'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=240&h=160&fit=crop' },
                { label: 'Calças', img: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=240&h=160&fit=crop' },
              ].map((cat) => (
                <div key={cat.label} className="relative h-28 rounded-xl overflow-hidden cursor-pointer group">
                  <Image src={cat.img} alt={cat.label} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
                  <div className="absolute inset-0 bg-black/30 flex items-end p-3">
                    <span className="font-title text-title-md text-white">{cat.label}</span>
                  </div>
                </div>
              ))}
            </div>
          </Outline>
        </div>
      </Outline>

      <Outline id="products" label="Vitrine de produtos" type="section" active={selectedId === 'products'} onClick={onSelectElement}>
        <div className="py-8 px-8">
          <div className="flex items-center justify-between mb-5">
            <Outline id="prod-title" label="Título vitrine" type="text" active={selectedId === 'prod-title'} onClick={onSelectElement}>
              <h2 className="font-headline text-headline-md text-light-on-surface">Mais vendidos</h2>
            </Outline>
            <span className="font-label text-label-md text-light-primary cursor-pointer hover:underline">Ver tudo</span>
          </div>
          <Outline id="prod-grid" label="Grid produtos" type="grid" active={selectedId === 'prod-grid'} onClick={onSelectElement}>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {products.map((product) => (
                <div key={product.id} className="group cursor-pointer">
                  <div className="relative rounded-xl overflow-hidden bg-[#f0efeb] mb-3">
                    <Image src={product.img} alt={product.name} width={300} height={360} className="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-300" />
                    {product.tag && (
                      <span className="absolute top-2 left-2 bg-[#004E34] text-white font-label text-label-sm px-2 py-0.5 rounded-full">{product.tag}</span>
                    )}
                    <button type="button" className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-[120ms] w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm">
                      <span className="material-symbols-outlined text-[18px] text-light-on-surface">shopping_bag</span>
                    </button>
                  </div>
                  <h3 className="font-label text-label-md text-light-on-surface">{product.name}</h3>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="font-title text-title-md text-light-on-surface tabular-nums">{product.price}</span>
                    {product.oldPrice && <span className="font-body text-body-sm text-light-on-surface-variant line-through tabular-nums">{product.oldPrice}</span>}
                  </div>
                  <div className="flex gap-1.5 mt-2">
                    {['#1a1a1a', '#D4B896', '#E8E0D8', '#004E34'].map((c) => (
                      <span key={c} className="w-3.5 h-3.5 rounded-full border border-[#ddd] cursor-pointer hover:scale-110 transition-transform" style={{ background: c }} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Outline>
        </div>
      </Outline>

      <Outline id="promo" label="Banner promocional" type="section" active={selectedId === 'promo'} onClick={onSelectElement}>
        <div className="grid grid-cols-2 min-h-[280px] bg-[#f0efeb]">
          <Outline id="promo-img" label="Imagem promo" type="image" active={selectedId === 'promo-img'} onClick={onSelectElement}>
            <div className="relative h-full min-h-[280px]">
              <Image src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400&h=280&fit=crop" alt="Promo" fill className="object-cover" />
            </div>
          </Outline>
          <div className="flex flex-col justify-center px-10 py-8">
            <Outline id="promo-label" label="Label promo" type="text" active={selectedId === 'promo-label'} onClick={onSelectElement}>
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase tracking-widest mb-3 block">Oferta especial</span>
            </Outline>
            <Outline id="promo-title" label="Título promo" type="text" active={selectedId === 'promo-title'} onClick={onSelectElement}>
              <h2 className="font-headline text-headline-lg text-light-on-surface leading-tight mb-3">Até 40% off<br />em peças selecionadas</h2>
            </Outline>
            <Outline id="promo-desc" label="Descrição promo" type="text" active={selectedId === 'promo-desc'} onClick={onSelectElement}>
              <p className="font-body text-body-md text-light-on-surface-variant mb-6">Aproveite os melhores preços da temporada em roupas e acessórios selecionados.</p>
            </Outline>
            <Outline id="promo-btn" label="Botão promo" type="button" active={selectedId === 'promo-btn'} onClick={onSelectElement}>
              <button type="button" className="self-start inline-flex items-center gap-2 bg-[#004E34] text-white px-5 py-2.5 font-label text-label-md rounded-full hover:bg-[#0A6847] transition-colors duration-[120ms]">
                Ver ofertas
              </button>
            </Outline>
          </div>
        </div>
      </Outline>

      <Outline id="footer" label="Rodapé" type="section" active={selectedId === 'footer'} onClick={onSelectElement}>
        <footer className="bg-[#1a1a1a] text-white py-10 px-8">
          <div className="grid grid-cols-3 gap-8 mb-8">
            <div>
              <span className="font-headline text-title-lg tracking-tight block mb-3">Elegance</span>
              <p className="font-body text-body-sm text-white/60">Moda feminina contemporânea com propósito.</p>
            </div>
            {[
              { title: 'Ajuda', items: ['Central de atendimento', 'Trocas e devoluções', 'Rastrear pedido'] },
              { title: 'Empresa', items: ['Sobre nós', 'Sustentabilidade', 'Trabalhe conosco'] },
            ].map((col) => (
              <div key={col.title}>
                <span className="font-label text-label-md block mb-3">{col.title}</span>
                <ul className="flex flex-col gap-2">
                  {col.items.map((item) => <li key={item} className="font-body text-body-sm text-white/60 hover:text-white cursor-pointer transition-colors duration-[120ms]">{item}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-white/10 pt-5 flex items-center justify-between">
            <span className="font-body text-body-sm text-white/40">© 2025 Elegance. Todos os direitos reservados.</span>
          </div>
        </footer>
      </Outline>
    </div>
  )
}
