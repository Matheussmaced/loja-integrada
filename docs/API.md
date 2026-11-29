# IntegraCert API

## Rodando local
```bash
cp .env.example .env        # ajuste DATABASE_URL, JWT_SECRET, ENCRYPTION_KEY
npm run db:migrate          # cria as tabelas no MySQL
npm run db:seed             # planos padrão + admin (SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD)
npm run dev
```
Swagger: `http://localhost:3000/api/docs` · Spec: `/api/openapi.json`

## Arquitetura
```
src/app/api/v1/**/route.ts   → controllers finos (só chamam services)
src/server/http/route.ts     → wrapper: JWT, RBAC por role, validação zod, erros padronizados
src/server/modules/<mod>/    → *.schema.ts (zod, também gera o Swagger) + *.service.ts (regras)
src/server/integrations/     → Stripe + adapters de marketplace (interface MarketplaceAdapter)
src/proxy.ts                 → multi-tenant: <sub>.ROOT_DOMAIN ou domínio próprio → x-store-host
```
Erros: `{ error: { code, message, details } }` — 401, 402 (limite/tipo de plano), 403, 404, 409, 422.
Valores monetários sempre em **centavos**.

## Perfis e planos
| Role | Plano | Pode |
|---|---|---|
| ADMIN | — | tudo, `/admin/*`, CRUD de planos |
| SELLER | SELLER | lojas, produtos, marketplaces |
| SELLER | SELLER_DROP | + catálogo e importação de dropshipping |
| DISTRIBUTOR | DISTRIBUTOR | produtos com `dropshipEnabled`, `/dropship/orders` |

Limites (`maxProducts`, `maxStores`, `maxMarketplaceAccounts`, `allowCustomDomain`) vêm do plano ativo.

## Fluxos
- **Assinatura**: `POST /subscriptions/checkout` → Stripe Checkout → webhook `checkout.session.completed` ativa a assinatura.
- **Loja**: `POST /stores` com `subdomain` (vira `sub.ROOT_DOMAIN`) e opcional `customDomain` (aponte o DNS para o servidor).
- **Marketplace**: `GET /marketplaces/{slug}/connect` → redireciona p/ OAuth → callback salva tokens criptografados (AES-256-GCM) com refresh automático.
- **Publicar**: `POST /products/{id}/publish` `{ accountIds, channelData: { MERCADO_LIVRE: { category_id } } }`. Alterar estoque/preço sincroniza os canais.
- **Dropshipping**: distribuidor marca `dropshipEnabled` + `dropshipPriceCents`; lojista SELLER_DROP usa `/dropship/catalog` e `/dropship/import`. Estoque é do distribuidor e propagado.
- **Venda na loja**: `POST /storefront/checkout` → Stripe Checkout → webhook marca PAID, baixa estoque e sincroniza canais; itens drop registram `supplierId/supplierCents`.

### Stripe
- `npm run stripe:sync` (ou Admin · Planos → Sincronizar): cria produto + preço mensal de cada plano (lookup_key `plan_<slug>`, idempotente) e o Portal do Cliente. Alterar preço/nome do plano gera novo preço automaticamente.
- Troca de plano de quem já assina: atualiza a assinatura existente com proporcional (não cria outra).
- Webhook local: `npm run stripe:listen` (Stripe CLI) → `STRIPE_WEBHOOK_SECRET`. Eventos tratados: checkout (pago, Pix/boleto confirmado, falha, expirado), `charge.refunded`, `customer.subscription.*`, `invoice.payment_failed`, `account.updated`. Idempotente (tabela `StripeEvent`).
- Recebimentos (Connect Express, cobranças e transferências separadas): ao confirmar a venda, transfere ao distribuidor o custo de repasse, retém `PLATFORM_FEE_PERCENT` e transfere o restante ao lojista. Sem conta conectada, o valor fica no saldo da plataforma. Requer ativar o Connect no painel do Stripe.
- Reembolso (`POST /orders/:id/refund` ou botão no pedido): estorna as transferências, devolve ao cliente e repõe o estoque. Pedido pago não pode ser "cancelado" sem reembolso.

## Marketplaces
Credenciais de app em `.env`. URL de callback a cadastrar em cada portal:
`{APP_URL}/api/v1/marketplaces/{mercado-livre|shopee|amazon|magalu}/callback`.
Novo canal: implemente `MarketplaceAdapter` e registre em `integrations/marketplaces/index.ts`.
Obs.: Shopee exige upload prévio de imagens (`channelData.SHOPEE.image_id_list`); endpoints Magalu variam por escopo contratado.

## Front-end (painel)
- Login em `/login` (cookie httpOnly `ic_token`, SameSite=Lax). O `proxy.ts` redireciona quem não está logado.
- Páginas em `src/app/(painel)/` consomem a API via `useApi()` (`src/lib/api.ts`: cache compartilhado + `revalidate()` após mutações).
- Componentes base em `src/components/ui/kit.tsx` (Button, Field, Modal, Pager, TableState, toast).
- Sem backend ainda: Marketing e Aplicativos (marcados como "Em breve").

## Loja virtual (editor + vitrine)
- Tema em `Store.theme` (schema em `src/lib/store-theme.ts`): estilo global, seções ordenadas, elementos livres (x/w em %, y em px), formas de pagamento e CSS. Validado na API.
- Editor (`components/store-editor/StoreEditor.tsx`): arrastar/redimensionar elementos, editar texto na página (duplo clique), fontes Google, cores, espaçamentos, sombra, seções reordenáveis, 4 templates, desfazer/refazer, prévia celular. Desenha a página em 1200px (mesma largura da loja) com zoom.
- Vitrine (`app/loja/[host]/…`): home, produto, carrinho (localStorage por loja, CEP via ViaCEP) e confirmação. O `proxy.ts` reescreve `sub.ROOT_DOMAIN/*` e domínios próprios para essas rotas. Pré-visualização: `/loja/<host>`.
- Checkout: Stripe Checkout com `allowed_payment_method_types` conforme a loja (Pix, cartão com parcelamento, boleto 3 dias). Preço promocional é respeitado.
- Em dev, `http://<subdominio>.localhost:3000` funciona no Chrome/Edge.

## Tutorial das páginas
Botão **?** no topo → `PageTour` destaca, na ordem da tela, título, campos e botões com explicação.
Textos em `src/components/tour/tours.ts` (chave = texto visível). Elementos sem texto: `data-tour="chave"`.
