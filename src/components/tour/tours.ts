/**
 * Conteúdo do tutorial por página.
 * O motor (PageTour) percorre a página em ordem visual e cria um passo para cada
 * título/campo/botão cujo texto exista aqui (chave = texto visível, sem acento/caixa).
 * Para destacar um elemento sem texto, use data-tour="chave" no JSX.
 */
export type TourDef = { title: string; intro: string; steps?: Record<string, string> }

export const common: Record<string, string> = {
  sku: 'Código único do produto no seu estoque. Use o mesmo SKU em todos os canais para manter a sincronização.',
  categoria: 'Categoria usada para organizar e para mapear a categoria exigida por cada marketplace.',
  status: 'Situação atual. Somente itens ativos aparecem na loja e podem ser publicados.',
  localizacao: 'Onde o item fica fisicamente no depósito (rua, prateleira, posição).',
  'filtrar por status': 'Mostra só os registros na situação escolhida.',
  'filtrar por canal': 'Mostra só o que veio de um canal: loja própria, Mercado Livre, Shopee, Amazon...',
  'ultimos 30 dias': 'Altera o período analisado.',
  marca: 'Marca do fabricante. Mercado Livre e Amazon exigem esse campo em várias categorias.',
}

export const tours: Record<string, TourDef> = {
  '/': {
    title: 'Início',
    intro: 'Resumo do seu negócio: vendas, pedidos e desempenho de todos os canais em um só lugar.',
  },
  '/pedidos': {
    title: 'Pedidos',
    intro: 'Todos os pedidos da loja virtual e dos marketplaces chegam aqui, já centralizados.',
    steps: {
      'exportar pedidos': 'Baixa os pedidos filtrados em planilha.',
    },
  },
  '/produtos': {
    title: 'Produtos',
    intro: 'Seu catálogo central. Cadastre uma vez e publique na loja e em todos os marketplaces.',
    steps: {
      'adicionar produto': 'Abre o cadastro de um novo produto.',
      'importar produtos': 'Cadastra vários produtos de uma vez por planilha CSV/XLSX.',
    },
  },
  '/produtos/novo': {
    title: 'Cadastro de produto',
    intro: 'Preencha os dados uma única vez; eles serão usados na loja e em cada marketplace.',
    steps: {
      'informacoes basicas': 'Dados que identificam o produto para o cliente.',
      'nome do produto': 'Título exibido na loja e nos anúncios (até 60 caracteres no Mercado Livre).',
      descricao: 'Texto detalhado: material, medidas, uso, garantia. Boa descrição aumenta a conversão.',
      precificacao: 'Defina custo e preço. A margem é calculada automaticamente.',
      'preco de custo': 'Quanto o produto custa para você. Não é exibido ao cliente.',
      'preco de venda': 'Preço cobrado do cliente. Pode ser ajustado por canal em Marketplaces > Regra de preço.',
      'preco promocional': 'Preço com desconto, opcional. Aparece riscando o preço de venda.',
      estoque: 'Controle de quantidade. Toda venda baixa o estoque em todos os canais.',
      'quantidade disponivel': 'Unidades prontas para venda agora.',
      'estoque minimo': 'Abaixo deste número você recebe um alerta de reposição.',
      'canais de publicacao': 'Marque em quais canais conectados o produto será anunciado.',
      'status de publicacao': 'Rascunho não é publicado; Ativo publica nos canais marcados.',
      'salvar rascunho': 'Guarda sem publicar em nenhum canal.',
      'salvar produto': 'Salva e mantém o produto disponível no catálogo.',
      'publicar nos canais': 'Salva e envia o anúncio para todos os canais marcados.',
    },
  },
  '/estoque': {
    title: 'Estoque',
    intro: 'Quantidades por produto, reservas de pedidos e movimentações.',
    steps: {
      'ajustar inventario': 'Corrige a quantidade (entrada, saída, perda ou balanço).',
      'tipo de ajuste': 'Entrada soma, saída subtrai, balanço define o valor exato.',
      quantidade: 'Número de unidades do ajuste.',
      motivo: 'Justificativa registrada no histórico de movimentações.',
      'historico de movimentacoes': 'Toda alteração de estoque, com data, origem e responsável.',
      'solicitar reposicao': 'Gera um pedido de reposição ao fornecedor.',
    },
  },
  '/clientes': { title: 'Clientes', intro: 'Base de clientes de todos os canais, com histórico de compras.' },
  '/lojas': {
    title: 'Lojas virtuais',
    intro: 'Seu e-commerce próprio. Sem domínio próprio, a loja fica em seunome.integracert.com.br.',
    steps: {
      'editar loja': 'Abre o editor visual: arraste textos, botões e imagens, troque fontes e cores, aplique templates e escolha as formas de pagamento. Nada vai ao ar até você clicar em Publicar.',
      'visualizar loja': 'Abre a loja como o cliente vê.',
      manutencao: 'Tira a loja do ar temporariamente, mostrando um aviso de manutenção.',
      'configurar dominio': 'Conecte um domínio seu (ex.: www.minhaloja.com.br). Requer plano com domínio próprio.',
      'novo dominio personalizado': 'Digite o domínio que você já registrou.',
      'verificar & salvar': 'Confere o registro DNS e ativa o domínio na loja.',
    },
  },
  '/marketplaces': {
    title: 'Marketplaces',
    intro: 'Conecte suas contas do Mercado Livre, Shopee, Amazon e Magalu. Depois é só publicar seus produtos.',
  },
  '/marketplaces/[id]': {
    title: 'Configuração do canal',
    intro: 'Regras de sincronização e preço para este marketplace.',
    steps: {
      'detalhes da conta': 'Conta conectada via login oficial do marketplace.',
      'regra de preco': 'Ajusta o preço automaticamente neste canal (ex.: +12% para cobrir a comissão).',
      'ajuste de preco (%)': 'Percentual aplicado sobre o preço de venda ao publicar.',
      sincronizacao: 'Estoque e preço são enviados automaticamente a cada alteração.',
      'historico de sincronizacao': 'Registro de cada envio e eventuais erros retornados pelo canal.',
      desconectar: 'Remove o acesso. Os anúncios existentes não são apagados no marketplace.',
    },
  },
  '/fornecedores': {
    title: 'Fornecedores',
    intro: 'Distribuidores parceiros que fornecem produtos para dropshipping.',
    steps: { avaliacao: 'Nota média dada pelos lojistas (prazo, qualidade, atendimento).' },
  },
  '/dropshipping': {
    title: 'Dropshipping',
    intro:
      'Catálogo dos distribuidores. Importe um produto, defina seu preço e venda sem ter estoque: o distribuidor envia ao cliente.',
  },
  '/envios': { title: 'Envios', intro: 'Etiquetas, rastreio e status de entrega de todos os pedidos.' },
  '/analises': { title: 'Análises', intro: 'Relatórios de vendas, margem e desempenho por canal.' },
  '/marketing': { title: 'Marketing', intro: 'Cupons, campanhas e ações para aumentar as vendas.' },
  '/aplicativos': { title: 'Aplicativos', intro: 'Integrações extras: ERP, emissor de notas, logística e mais.' },
  '/configuracoes': {
    title: 'Configurações',
    intro: 'Dados da conta, empresa, domínio, equipe, plano e segurança.',
    steps: {
      'dados da conta': 'Seu nome e e-mail de acesso.',
      'nome completo': 'Nome exibido no painel.',
      'lojas e dominios': 'Endereços das suas lojas: subdomínio gratuito ou domínio próprio.',
      'plano atual': 'Seu plano, limites e situação da assinatura.',
      assinar: 'Abre o pagamento seguro do Stripe para ativar o plano.',
      'faturas e cobranca': 'Portal do Stripe: faturas, cartão e cancelamento.',
      'integracoes externas': 'Contas de marketplace conectadas.',
      'alterar senha': 'Use ao menos 8 caracteres.',
      'encerrar sessao': 'Sai da conta neste navegador.',
      'novo plano': 'Cria um plano. Informe o Stripe Price ID para permitir a assinatura.',
    },
  },
}

/** Resolve rotas dinâmicas: /marketplaces/abc → /marketplaces/[id] */
export function findTour(pathname: string) {
  if (tours[pathname]) return tours[pathname]
  const key = Object.keys(tours).find((k) => {
    const re = new RegExp(`^${k.replace(/\[[^\]]+\]/g, '[^/]+')}$`)
    return re.test(pathname)
  })
  return key ? tours[key] : undefined
}

export const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
