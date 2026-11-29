import { z } from 'zod'
import { loginSchema, registerSchema, updateMeSchema } from './modules/auth/auth.schema'
import { periodQuery } from './modules/reports/reports.service'
import { adjustSchema, movementQuery } from './modules/stock/stock.service'
import { checkoutSchema as planCheckout, planSchema, planUpdateSchema } from './modules/plans/plans.schema'
import { storeSchema, storeUpdateSchema } from './modules/stores/stores.schema'
import { productQuery, productSchema, productUpdateSchema, publishSchema } from './modules/products/products.schema'
import { catalogQuery, importSchema } from './modules/dropship/dropship.service'
import { checkoutSchema, orderQuery, orderStatusSchema } from './modules/orders/orders.service'
import { userQuery, userUpdateSchema } from './modules/admin/admin.service'
import { pageQuery } from './lib/pagination'

type Op = {
  tag: string
  summary: string
  auth?: false | string
  body?: z.ZodType
  query?: z.ZodObject
}

const ops: Record<string, Partial<Record<'get' | 'post' | 'patch' | 'delete', Op>>> = {
  '/auth/register': { post: { tag: 'Auth', summary: 'Cria conta (SELLER ou DISTRIBUTOR)', auth: false, body: registerSchema } },
  '/auth/login': { post: { tag: 'Auth', summary: 'Login, retorna JWT', auth: false, body: loginSchema } },
  '/auth/me': {
    get: { tag: 'Auth', summary: 'Usuário logado + assinatura' },
    patch: { tag: 'Auth', summary: 'Atualiza nome/senha', body: updateMeSchema },
  },
  '/auth/logout': { post: { tag: 'Auth', summary: 'Encerra a sessão (cookie)', auth: false } },
  '/dashboard': { get: { tag: 'Relatórios', summary: 'Indicadores do período', query: periodQuery } },
  '/customers': { get: { tag: 'Relatórios', summary: 'Clientes (agregados dos pedidos)', query: pageQuery } },
  '/stock': { get: { tag: 'Estoque', summary: 'Saldo, reservas e resumo', query: pageQuery } },
  '/stock/movements': { get: { tag: 'Estoque', summary: 'Histórico de movimentações', query: movementQuery } },
  '/stock/adjust': { post: { tag: 'Estoque', summary: 'Entrada, saída ou balanço', body: adjustSchema } },
  '/dropship/suppliers': { get: { tag: 'Dropshipping', summary: 'Distribuidores ativos' } },

  '/plans': {
    get: { tag: 'Planos', summary: 'Lista planos ativos', auth: false },
    post: { tag: 'Planos', summary: 'Cria plano', auth: 'ADMIN', body: planSchema },
  },
  '/plans/{id}': {
    patch: { tag: 'Planos', summary: 'Atualiza plano', auth: 'ADMIN', body: planUpdateSchema },
    delete: { tag: 'Planos', summary: 'Desativa plano', auth: 'ADMIN' },
  },
  '/subscriptions/checkout': { post: { tag: 'Assinatura', summary: 'Stripe Checkout do plano', body: planCheckout } },
  '/subscriptions/portal': { post: { tag: 'Assinatura', summary: 'Portal de cobrança Stripe' } },
  '/plans/sync': { post: { tag: 'Planos', summary: 'Cria/atualiza produtos e preços no Stripe + portal', auth: 'ADMIN' } },
  '/payments/connect': {
    get: { tag: 'Recebimentos', summary: 'Situação da conta Stripe Connect' },
    post: { tag: 'Recebimentos', summary: 'Link de cadastro de recebimentos (Express)', auth: 'SELLER' },
  },
  '/payments/connect/dashboard': { post: { tag: 'Recebimentos', summary: 'Link do painel Express (saldo e repasses)', auth: 'SELLER' } },
  '/orders/{id}/refund': { post: { tag: 'Pedidos', summary: 'Reembolso total (estorna repasses e repõe estoque)', auth: 'SELLER' } },

  '/stores': {
    get: { tag: 'Lojas', summary: 'Lista lojas' },
    post: { tag: 'Lojas', summary: 'Cria loja (subdomínio ou domínio próprio)', auth: 'SELLER', body: storeSchema },
  },
  '/stores/{id}': {
    get: { tag: 'Lojas', summary: 'Detalhe' },
    patch: { tag: 'Lojas', summary: 'Atualiza', body: storeUpdateSchema },
    delete: { tag: 'Lojas', summary: 'Remove' },
  },

  '/products': {
    get: { tag: 'Produtos', summary: 'Lista produtos', query: productQuery },
    post: { tag: 'Produtos', summary: 'Cria produto', body: productSchema },
  },
  '/products/{id}': {
    get: { tag: 'Produtos', summary: 'Detalhe + anúncios' },
    patch: { tag: 'Produtos', summary: 'Atualiza (sincroniza estoque nos canais)', body: productUpdateSchema },
    delete: { tag: 'Produtos', summary: 'Remove' },
  },
  '/products/{id}/publish': {
    post: { tag: 'Produtos', summary: 'Publica nos marketplaces conectados', auth: 'SELLER', body: publishSchema },
  },

  '/dropship/catalog': { get: { tag: 'Dropshipping', summary: 'Catálogo dos distribuidores (plano SELLER_DROP)', query: catalogQuery } },
  '/dropship/import': { post: { tag: 'Dropshipping', summary: 'Importa produto do distribuidor', auth: 'SELLER', body: importSchema } },
  '/dropship/orders': { get: { tag: 'Dropshipping', summary: 'Pedidos a atender (distribuidor)', auth: 'DISTRIBUTOR', query: pageQuery } },

  '/marketplaces': { get: { tag: 'Marketplaces', summary: 'Integrações disponíveis', auth: false } },
  '/marketplaces/accounts': { get: { tag: 'Marketplaces', summary: 'Contas conectadas' } },
  '/marketplaces/accounts/{id}': { delete: { tag: 'Marketplaces', summary: 'Desconecta conta' } },
  '/marketplaces/accounts/{id}/sync': { post: { tag: 'Marketplaces', summary: 'Reenvia estoque de todos os anúncios', auth: 'SELLER' } },
  '/marketplaces/listings': {
    get: { tag: 'Marketplaces', summary: 'Anúncios publicados', query: z.object({ provider: z.string().optional() }) },
  },
  '/marketplaces/{slug}/connect': {
    get: { tag: 'Marketplaces', summary: 'URL OAuth (slug: mercado-livre, shopee, amazon, magalu)', auth: 'SELLER' },
  },
  '/marketplaces/{slug}/callback': { get: { tag: 'Marketplaces', summary: 'Retorno OAuth (uso do marketplace)', auth: false } },

  '/orders': { get: { tag: 'Pedidos', summary: 'Lista pedidos', query: orderQuery } },
  '/orders/{id}': {
    get: { tag: 'Pedidos', summary: 'Detalhe' },
    patch: { tag: 'Pedidos', summary: 'Atualiza status', body: orderStatusSchema },
  },

  '/storefront': {
    get: { tag: 'Vitrine', summary: 'Loja + produtos pelo host', auth: false, query: z.object({ host: z.string().optional() }) },
  },
  '/storefront/checkout': {
    post: {
      tag: 'Vitrine',
      summary: 'Cria pedido e Stripe Checkout',
      auth: false,
      body: checkoutSchema,
      query: z.object({ host: z.string().optional() }),
    },
  },
  '/webhooks/stripe': { post: { tag: 'Webhooks', summary: 'Eventos Stripe (assinado)', auth: false } },

  '/admin/users': { get: { tag: 'Admin', summary: 'Usuários', auth: 'ADMIN', query: userQuery } },
  '/admin/users/{id}': { patch: { tag: 'Admin', summary: 'Ativa/bloqueia ou altera papel', auth: 'ADMIN', body: userUpdateSchema } },
  '/admin/stats': { get: { tag: 'Admin', summary: 'Métricas da plataforma', auth: 'ADMIN' } },
}

const json = (s: z.ZodType) => z.toJSONSchema(s, { io: 'input', unrepresentable: 'any' })

export function buildOpenApi() {
  const paths: Record<string, Record<string, unknown>> = {}
  for (const [path, methods] of Object.entries(ops)) {
    paths[path] = {}
    for (const [method, op] of Object.entries(methods)) {
      const pathParams = [...path.matchAll(/\{(\w+)\}/g)].map(([, name]) => ({
        name,
        in: 'path',
        required: true,
        schema: { type: 'string' },
      }))
      const queryParams = op.query
        ? Object.entries(op.query.shape).map(([name, s]) => ({ name, in: 'query', schema: json(s as z.ZodType) }))
        : []
      paths[path][method] = {
        tags: [op.tag],
        summary: op.summary + (typeof op.auth === 'string' ? ` · role: ${op.auth}` : ''),
        security: op.auth === false ? [] : [{ bearer: [] }],
        parameters: [...pathParams, ...queryParams],
        ...(op.body && { requestBody: { required: true, content: { 'application/json': { schema: json(op.body) } } } }),
        responses: {
          200: { description: 'OK' },
          401: { description: 'Não autenticado' },
          402: { description: 'Limite/tipo de plano' },
          422: { description: 'Validação', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      }
    }
  }
  return {
    openapi: '3.1.0',
    info: { title: 'IntegraCert API', version: '1.0.0', description: 'Valores monetários em centavos (BRL).' },
    servers: [{ url: '/api/v1' }],
    components: {
      securitySchemes: { bearer: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            error: { type: 'object', properties: { code: { type: 'string' }, message: { type: 'string' }, details: {} } },
          },
        },
      },
    },
    paths,
  }
}
