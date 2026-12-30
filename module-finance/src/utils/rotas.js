// Endereço de cada tela. As rotas (App.jsx), os menus e os links usam estes
// nomes, e não o texto do endereço.
export const ROTAS = {
  entrada: "/",
  redefinirSenha: "/reset-password",
  novaSenha: "/new-password",
  termos: "/termos",
  privacidade: "/privacidade",
  convite: "/convite/:codigo",
  primeiroAcesso: "/primeiro-acesso",
  // Hub: pedir um módulo (conta nova) e responder os pedidos (administrador)
  acesso: "/acesso",
  pedidos: "/pedidos",
  modulos: "/modulos",
  condominio: "/condominio",
  condominioMes: "/condominio/mes",
  condominioUnidades: "/condominio/unidades",
  condominioPainel: "/condominio/painel",
  condominioConfiguracoes: "/condominio/configuracoes",
  trabalho: "/trabalho",
  trabalhoAtividades: "/trabalho/atividades",
  trabalhoProjetos: "/trabalho/projetos",
  trabalhoSprints: "/trabalho/sprints",
  trabalhoPgp: "/trabalho/pgp",
  trabalhoConfiguracoes: "/trabalho/configuracoes",
  // Dos moradores: sem login, só com o código do link
  painelDosMoradores: "/painel/:codigo",
  home: "/home",
  inicio: "/home/inicio",
  transacoes: "/home/transações",
  orcamento: "/home/orçamento",
  carteira: "/home/carteira",
  investimentos: "/home/investimentos",
  configuracoes: "/home/configuracoes",
  // Nome antigo do Início (favoritos)
  dashboard: "/home/dashboard",
};

export const rotaDoConvite = (codigo) =>
  `/convite/${encodeURIComponent(codigo)}`;
