// ---------------------------------------------------------------------
// O hub e os seus módulos. O nome de cada módulo vem do banco (tabela
// modulos, supabase/hub-acessos.sql): para trocar, basta mudar lá. Aqui
// fica só o texto de apoio, pelo id.
// ---------------------------------------------------------------------

export const NOME_DO_HUB = "Hub";

const TEXTOS = {
  financas: "Para organizar as suas finanças e as da Família.",
  condominio: "Para o síndico cuidar das contas do condomínio.",
};
export const textoDoModulo = (id) => TEXTOS[id] ?? "";

export const temModulo = (modulos, id) =>
  !!modulos?.some((m) => m.id === id && m.situacao === "liberado");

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
