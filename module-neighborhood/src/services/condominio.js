import { mensagemDoErro } from "../comum";
import { banco } from "./banco";

// ---------------------------------------------------------------------
// As funções do banco (supabase/condominio/). As tabelas são
// fechadas: cada função confere se a pessoa é o síndico. Meses vão como o
// dia 1 ("2026-12-01"); nas telas, são "2026-12".
// ---------------------------------------------------------------------

async function chamar(funcao, argumentos) {
  const { data, error } = await banco.rpc(funcao, argumentos);
  if (error) throw error;
  return data;
}

const dia1 = (mes) => `${mes}-01`;

export const erroDoCondominio = (err, acao) =>
  mensagemDoErro(err, acao, {
    42501: "O seu acesso a este módulo ainda não foi liberado.",
  });

// { nome, comeca_em, caixa_inicial, codigo_painel, link_vence_em } ou null (falta cadastrar)
export const buscarCondominio = () => chamar("meu_condominio");

export const criarCondominio = ({ nome, mes, caixa, valor, retido, unidades, isentas }) =>
  chamar("criar_condominio", {
    p_nome: nome,
    p_comeca_em: dia1(mes),
    p_caixa_inicial: caixa,
    p_valor: valor,
    p_unidades: unidades,
    p_isentas: isentas,
    p_retido: retido,
  });

export const editarCondominio = ({ nome, caixa }) =>
  chamar("editar_condominio", { p_nome: nome, p_caixa_inicial: caixa });

export const trocarLink = () => chamar("trocar_link");

// Mais 30 dias, no mesmo link
export const renovarLink = () => chamar("renovar_link");

export const verMes = (mes) => chamar("ver_mes", { p_mes: dia1(mes) });

// retido: o que a imobiliária fica de cada pagamento (0: nada)
export const mudarValor = ({ valor, retido, desde }) =>
  chamar("mudar_valor", {
    p_valor: valor,
    p_desde: dia1(desde),
    p_retido: retido,
  });

// Sem id: unidade nova. Isenta vale de desde em diante.
export const salvarUnidade = ({ id, numero, vazia, isenta, desde }) =>
  chamar("salvar_unidade", {
    p_id: id ?? null,
    p_numero: numero,
    p_vazia: vazia,
    p_isenta: isenta,
    p_desde: dia1(desde),
  });

export const excluirUnidade = (id) => chamar("excluir_unidade", { p_id: id });

export const marcarPaga = (unidade, mes, pagoEm) =>
  chamar("marcar_paga", {
    p_unidade: unidade,
    p_mes: dia1(mes),
    p_pago_em: pagoEm,
  });

export const desfazerPagamento = (unidade, mes) =>
  chamar("desfazer_pagamento", { p_unidade: unidade, p_mes: dia1(mes) });

export const salvarMovimento = ({ id, tipo, categoria, descricao, valor, data }) =>
  chamar("salvar_movimento", {
    p_id: id ?? null,
    p_tipo: tipo,
    p_categoria: categoria,
    p_descricao: descricao,
    p_valor: valor,
    p_data: data,
  });

export const excluirMovimento = (id) =>
  chamar("excluir_movimento", { p_id: id });

// ---------- Contas do mês ----------

// valor null: muda todo mês
export const salvarConta = ({ id, nome, categoria, valor }) =>
  chamar("salvar_conta", {
    p_id: id ?? null,
    p_nome: nome,
    p_categoria: categoria,
    p_valor: valor,
  });

export const excluirConta = (id) => chamar("excluir_conta", { p_id: id });

export const registrarConta = (id, valor, data) =>
  chamar("registrar_conta", { p_id: id, p_valor: valor, p_data: data });

// { vencido: true }: passou dos 30 dias.
// Sem login: só com o código do link. null: o link não vale mais.
export const verPainel = (codigo, mes) =>
  chamar("painel", { p_codigo: codigo, p_mes: mes ? dia1(mes) : null });

// ---------- Morador com conta no hub ----------

// "guardado", "livre" (pode guardar) ou null (é o síndico, ou o link não vale)
export const situacaoDoPainel = (codigo) =>
  chamar("situacao_do_painel", { p_codigo: codigo });

export const guardarPainel = (codigo) =>
  chamar("guardar_painel", { p_codigo: codigo });

export const tirarPainel = (codigo) =>
  chamar("tirar_painel", { p_codigo: codigo });

// ---------- Sair do módulo ----------

// apagar: exige o nome do condomínio. Senão, os dados ficam guardados.
export const sairDoModulo = ({ apagar, nome }) =>
  chamar("sair", { p_apagar: apagar, p_nome: apagar ? nome : null });
