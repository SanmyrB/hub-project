import { ROTAS } from "../../../module-finance/src/utils/rotas";

// ---------------------------------------------------------------------
// O hub e os seus módulos. O nome de cada módulo vem do banco (tabela
// modulos, supabase/hub-acessos.sql): para trocar, basta mudar lá. Aqui
// fica só o texto de apoio, pelo id.
// ---------------------------------------------------------------------

export const NOME_DO_HUB = "Quintal";

const TEXTOS = {
  financas: "Para organizar as suas finanças e as da Família.",
  condominio: "Para o síndico cuidar das contas do condomínio.",
  trabalho: "Para acompanhar as atividades do Artia, só no computador.",
};
export const textoDoModulo = (id) => TEXTOS[id] ?? "";

export const MORADOR = "Morador";

// Os condomínios guardados pelo link (services/paineis.js do módulo) entram na
// lista como módulos já liberados, só para ver. papel: o que os distingue.
export const comPaineis = (modulos, paineis) => [
  ...modulos,
  ...paineis.map(({ codigo, nome }) => ({
    id: `painel:${codigo}`,
    nome,
    situacao: "liberado",
    papel: MORADOR,
    rota: ROTAS.painelDosMoradores.replace(":codigo", codigo),
  })),
];
export const ehCondominio = (m) => !!m.papel || m.id === "condominio";
export const apoioDoModulo = (m) =>
  m.papel ? "Para ver as contas do condomínio." : textoDoModulo(m.id);

export const temModulo = (modulos, id) =>
  !!modulos?.some((m) => m.id === id && m.situacao === "liberado");

const ROTAS_DOS_MODULOS = {
  financas: ROTAS.home,
  condominio: ROTAS.condominio,
  trabalho: ROTAS.trabalho,
};
export const rotaDoModulo = (m) => m.rota ?? ROTAS_DOS_MODULOS[m.id];

// Os que a pessoa pode abrir (e que têm tela)
export const liberados = (modulos) =>
  (modulos ?? []).filter((m) => m.situacao === "liberado" && rotaDoModulo(m));
const proprios = (modulos) => liberados(modulos).filter((m) => !m.papel);
export const temProprio = (modulos) => proprios(modulos).length > 0;

// Escolhe onde entrar quem tem mais de um. Quem só guardou um painel também:
// é nessa tela que está o menu para pedir um módulo.
export const podeEscolher = (modulos) =>
  liberados(modulos).length > 1 ||
  (liberados(modulos).length > 0 && !temProprio(modulos));

// Os que ela ainda pode pedir
export const porPedir = (modulos) => (modulos ?? []).filter((m) => !m.situacao);

// Para onde vai quem entrou: o único módulo, a escolha entre eles, os pedidos
// (administrador sem módulo) ou o pedido de acesso
export function destinoDeQuemEntrou(modulos, admin) {
  if (admin && !temProprio(modulos)) return ROTAS.pedidos;
  if (podeEscolher(modulos)) return ROTAS.modulos;
  const [unico] = liberados(modulos);
  return unico ? rotaDoModulo(unico) : ROTAS.acesso;
}

export const saudacao = (hora) =>
  hora >= 5 && hora < 12
    ? "Bom dia"
    : hora >= 12 && hora < 18
      ? "Boa tarde"
      : "Boa noite";

// Sem nenhum pedido feito: a pessoa ainda precisa escolher
export const jaPediu = (modulos) => modulos.some((m) => m.situacao);

const SITUACOES = {
  pedido: "Aguardando liberação",
  liberado: "Liberado",
  recusado: "Não liberado",
};
export const nomeDaSituacao = (situacao) => SITUACOES[situacao] ?? "";

// "2026-12-28T17:32:00Z" -> "28/12/2026"
export const diaDe = (quando) =>
  new Date(quando).toLocaleDateString("pt-BR", {
    timeZone: "America/Sao_Paulo",
  });

// Pedidos sem resposta de um lado, respondidos do outro (na ordem do banco)
export const separarPedidos = (pedidos) => ({
  abertos: pedidos.filter((p) => p.situacao === "pedido"),
  respondidos: pedidos.filter((p) => p.situacao !== "pedido"),
});
