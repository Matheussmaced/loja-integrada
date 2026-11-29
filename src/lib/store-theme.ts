import { z } from 'zod'

/**
 * Tema da loja: estilo global + seções em ordem + formas de pagamento.
 * Seções "canvas" têm elementos posicionados livremente (x/w em %, y em px).
 * Mesmo modelo usado pelo editor, pela API (validação) e pela vitrine.
 */

export const FONTS = ['Inter', 'Poppins', 'Montserrat', 'Playfair Display', 'Lora', 'Roboto', 'Open Sans', 'Raleway', 'Oswald', 'DM Serif Display', 'Nunito', 'Bebas Neue'] as const

const color = z.string().regex(/^#[0-9a-f]{6}$/i)
const id = z.string().min(1).max(40)

export const elementStyleSchema = z.object({
  fontFamily: z.string().max(40).optional(),
  fontSize: z.number().min(8).max(160).default(18),
  fontWeight: z.number().min(100).max(900).default(400),
  italic: z.boolean().default(false),
  color: color.optional(),
  bg: color.nullish(),
  radius: z.number().min(0).max(999).default(8),
  align: z.enum(['left', 'center', 'right']).default('left'),
  padX: z.number().min(0).max(120).default(0),
  padY: z.number().min(0).max(120).default(0),
  shadow: z.boolean().default(false),
})

export const elementSchema = z.object({
  id,
  kind: z.enum(['text', 'button', 'image']),
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(4000),
  w: z.number().min(2).max(100),
  h: z.number().min(10).max(2000).optional(),
  text: z.string().max(2000).default(''),
  href: z.string().max(500).default(''),
  src: z.string().max(1000).default(''),
  style: elementStyleSchema,
})

export const sectionSchema = z.object({
  id,
  kind: z.enum(['header', 'canvas', 'products', 'footer']),
  name: z.string().max(60).default(''),
  /** canvas/cabeçalho/rodapé; a vitrine ignora (altura automática) */
  height: z.number().min(0).max(2000).default(420),
  bg: color.default('#ffffff'),
  bgImage: z.string().max(1000).default(''),
  overlay: z.number().min(0).max(0.9).default(0),
  color: color.default('#111111'),
  /** products */
  title: z.string().max(120).default(''),
  columns: z.number().min(2).max(5).default(4),
  limit: z.number().min(1).max(48).default(8),
  elements: z.array(elementSchema).max(40).default([]),
})

export const themeSchema = z.object({
  version: z.literal(2).default(2),
  template: z.string().max(40).default('minimal-verde'),
  global: z.object({
    fontHeading: z.string().max(40).default('Poppins'),
    fontBody: z.string().max(40).default('Inter'),
    primary: color.default('#0a6847'),
    background: color.default('#ffffff'),
    text: color.default('#111111'),
    radius: z.number().min(0).max(40).default(10),
  }),
  sections: z.array(sectionSchema).max(30),
  payments: z.object({
    card: z.boolean().default(true),
    pix: z.boolean().default(true),
    boleto: z.boolean().default(false),
    maxInstallments: z.number().int().min(1).max(12).default(6),
  }),
  css: z.string().max(20_000).default(''),
})

export type ElementStyle = z.infer<typeof elementStyleSchema>
export type StoreElement = z.infer<typeof elementSchema>
export type StoreSection = z.infer<typeof sectionSchema>
export type StoreTheme = z.infer<typeof themeSchema>

export const uid = () => Math.random().toString(36).slice(2, 10)

const st = (s: Partial<ElementStyle>): ElementStyle => elementStyleSchema.parse(s)
const el = (e: Omit<Partial<StoreElement>, 'style'> & Pick<StoreElement, 'kind' | 'x' | 'y' | 'w'> & { style?: Partial<ElementStyle> }): StoreElement =>
  elementSchema.parse({ id: uid(), ...e, style: st(e.style ?? {}) })
const sec = (s: Partial<StoreSection> & Pick<StoreSection, 'kind'>): StoreSection => sectionSchema.parse({ id: uid(), ...s })

export function newElement(kind: StoreElement['kind'], y: number, primary: string): StoreElement {
  if (kind === 'button') return el({ kind, x: 40, y, w: 20, text: 'Comprar agora', href: '#produtos', style: { bg: primary, color: '#ffffff', fontWeight: 600, fontSize: 16, padX: 24, padY: 12, align: 'center', radius: 999 } })
  if (kind === 'image') return el({ kind, x: 35, y, w: 30, h: 200, src: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800', style: { radius: 12 } })
  return el({ kind, x: 10, y, w: 80, text: 'Novo texto — clique duas vezes para editar', style: { fontSize: 20 } })
}

export function newSection(kind: StoreSection['kind'], primary: string): StoreSection {
  if (kind === 'products') return sec({ kind, name: 'Vitrine de produtos', title: 'Produtos', height: 0 })
  if (kind === 'canvas')
    return sec({ kind, name: 'Seção livre', height: 320, elements: [newElement('text', 40, primary), newElement('button', 140, primary)] })
  if (kind === 'header') return sec({ kind, name: 'Cabeçalho', height: 72 })
  return sec({ kind, name: 'Rodapé', height: 120, bg: '#111111', color: '#ffffff' })
}

type Palette = { primary: string; background: string; text: string; heroBg: string; heroText: string; fontHeading: string; fontBody: string; radius: number }

function build(template: string, p: Palette, storeName: string): StoreTheme {
  const H = (s: Partial<ElementStyle>) => ({ fontFamily: p.fontHeading, ...s })
  return themeSchema.parse({
    template,
    global: { fontHeading: p.fontHeading, fontBody: p.fontBody, primary: p.primary, background: p.background, text: p.text, radius: p.radius },
    sections: [
      sec({ kind: 'header', name: 'Cabeçalho', height: 72, bg: p.background, color: p.text }),
      sec({
        kind: 'canvas',
        name: 'Destaque',
        height: 460,
        bg: p.heroBg,
        color: p.heroText,
        bgImage: template === 'editorial' ? 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1600' : '',
        overlay: template === 'editorial' ? 0.45 : 0,
        elements: [
          el({ kind: 'text', x: 8, y: 90, w: 60, text: 'NOVA COLEÇÃO', style: { fontSize: 14, fontWeight: 700, color: p.heroText } }),
          el({ kind: 'text', x: 8, y: 130, w: 60, text: `Bem-vindo à ${storeName}`, style: H({ fontSize: 52, fontWeight: 700, color: p.heroText }) }),
          el({ kind: 'text', x: 8, y: 260, w: 50, text: 'Produtos selecionados com entrega para todo o Brasil.', style: { fontSize: 18, color: p.heroText } }),
          el({ kind: 'button', x: 8, y: 330, w: 18, text: 'Ver produtos', href: '#produtos', style: { bg: p.primary, color: '#ffffff', fontSize: 16, fontWeight: 600, padX: 24, padY: 14, align: 'center', radius: p.radius } }),
        ],
      }),
      sec({ kind: 'products', name: 'Vitrine', title: 'Mais vendidos', columns: template === 'vitrine-agil' ? 5 : 4, limit: template === 'vitrine-agil' ? 15 : 8, bg: p.background, color: p.text, height: 0 }),
      sec({
        kind: 'canvas',
        name: 'Banner',
        height: 260,
        bg: p.primary,
        color: '#ffffff',
        elements: [
          el({ kind: 'text', x: 10, y: 70, w: 80, text: 'Frete grátis acima de R$ 199', style: H({ fontSize: 36, fontWeight: 700, color: '#ffffff', align: 'center' }) }),
          el({ kind: 'text', x: 20, y: 140, w: 60, text: 'Pague no Pix, cartão em até 6x ou boleto.', style: { fontSize: 18, color: '#ffffff', align: 'center' } }),
        ],
      }),
      sec({ kind: 'footer', name: 'Rodapé', height: 120, bg: template === 'bold-dark' ? '#000000' : '#111111', color: '#ffffff' }),
    ],
    payments: { card: true, pix: true, boleto: false, maxInstallments: 6 },
  })
}

export const TEMPLATES: { id: string; name: string; desc: string; palette: Palette }[] = [
  { id: 'minimal-verde', name: 'Minimal Verde', desc: 'Limpo, tipografia ampla, fundo branco com acentos esmeralda.', palette: { primary: '#0a6847', background: '#ffffff', text: '#111111', heroBg: '#eef6f1', heroText: '#0b2b1f', fontHeading: 'Poppins', fontBody: 'Inter', radius: 10 } },
  { id: 'bold-dark', name: 'Bold Dark', desc: 'Fundo escuro, contraste alto, estilo premium moderno.', palette: { primary: '#f5c400', background: '#0e0e0e', text: '#f2f2f2', heroBg: '#000000', heroText: '#ffffff', fontHeading: 'Bebas Neue', fontBody: 'Montserrat', radius: 0 } },
  { id: 'editorial', name: 'Editorial', desc: 'Layout de revista, foto grande, narrativa de marca.', palette: { primary: '#8a4b2a', background: '#faf7f2', text: '#2a2420', heroBg: '#2a2420', heroText: '#ffffff', fontHeading: 'Playfair Display', fontBody: 'Lora', radius: 2 } },
  { id: 'vitrine-agil', name: 'Vitrine Ágil', desc: 'Grid denso de produtos, ideal para outlets e promoções.', palette: { primary: '#e4002b', background: '#ffffff', text: '#1a1a1a', heroBg: '#ffe9ec', heroText: '#1a1a1a', fontHeading: 'Oswald', fontBody: 'Roboto', radius: 6 } },
]

export const applyTemplate = (id: string, storeName: string) => {
  const t = TEMPLATES.find((x) => x.id === id) ?? TEMPLATES[0]
  return build(t.id, t.palette, storeName)
}

/** Converte qualquer valor salvo (inclusive o formato antigo) em tema válido. */
export function normalizeTheme(raw: unknown, storeName: string): StoreTheme {
  const r = themeSchema.safeParse(raw)
  if (r.success) return r.data
  const old = raw as { template?: string; css?: string } | null
  return { ...applyTemplate(old?.template ?? 'minimal-verde', storeName), css: old?.css ?? '' }
}

export const fontsHref = (t: StoreTheme) => {
  const used = new Set<string>([t.global.fontHeading, t.global.fontBody])
  t.sections.forEach((s) => s.elements.forEach((e) => e.style.fontFamily && used.add(e.style.fontFamily)))
  const families = [...used].filter((f) => (FONTS as readonly string[]).includes(f))
  return `https://fonts.googleapis.com/css2?${families.map((f) => `family=${f.replace(/ /g, '+')}:ital,wght@0,400;0,600;0,700;1,400`).join('&')}&display=swap`
}
