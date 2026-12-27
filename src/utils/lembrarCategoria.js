// ---------------------------------------------------------------------
// Lembrar a categoria pela descrição (plano de ação 5.5, sem acesso ao banco)
// A lembrança vem dos próprios lançamentos: a categoria da última vez que a
// mesma descrição apareceu, no mesmo sentido (entrada ou saída). Não há
// tabela nova: trocar a categoria de um lançamento muda a lembrança.
// A descrição é comparada sem o que muda de uma linha do banco para outra
// (datas, horas e números, veja utils/extratoComum.js), sem acento e sem
// maiúscula: "COMPRA CARTAO 12/12 PADARIA X" e "Compra cartão Padaria X"
// são a mesma descrição.
// ---------------------------------------------------------------------
import { rotuloDaDescricao } from "./extratoComum";
import { normalizar } from "./texto";

// Quantos meses para trás a lembrança olha
export const MESES_DA_LEMBRANCA = 12;

// O 1º dia do mês, MESES_DA_LEMBRANCA meses antes ("2026-12-27" ->
// "2025-12-01"). O mesmo dia no mês inteiro: a leitura fica no cache.
export function desdeDaLembranca(hoje) {
  const [a, m] = hoje.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1 - MESES_DA_LEMBRANCA, 1))
    .toISOString()
    .slice(0, 10);
}

export const chaveDaDescricao = (texto) => normalizar(rotuloDaDescricao(texto));

// lancamentos: { descricao, tipo, categoria_id, data } (services/searchData.js,
// buscarLembrancas). Devolve Map "tipo|chave" -> { categoriaId, data }, com
// a categoria do lançamento mais recente de cada descrição.
export function montarLembranca(lancamentos) {
  const mapa = new Map();
  for (const l of lancamentos ?? []) {
    if (l.categoria_id == null) continue;
    if (l.tipo !== "entrada" && l.tipo !== "saida") continue;
    const chave = chaveDaDescricao(l.descricao);
    if (chave.length < 2) continue;
    const k = `${l.tipo}|${chave}`;
    const atual = mapa.get(k);
    if (!atual || l.data > atual.data)
      mapa.set(k, { categoriaId: l.categoria_id, data: l.data });
  }
  return mapa;
}

// A categoria lembrada para uma descrição, se ela ainda está ativa e é do
// mesmo tipo: { categoriaId (o id da lista categorias), data } ou null.
// categorias: as ativas ({ id, tipo }).
export function categoriaLembrada(lembranca, descricao, tipo, categorias) {
  const achada = lembranca?.get(`${tipo}|${chaveDaDescricao(descricao)}`);
  if (!achada) return null;
  const categoria = categorias.find(
    (c) => String(c.id) === String(achada.categoriaId) && c.tipo === tipo,
  );
  return categoria ? { categoriaId: categoria.id, data: achada.data } : null;
}

// Nova transação: a categoria segue a descrição enquanto a pessoa não
// escolhe uma. Achou a descrição, usa a categoria da última vez (categoria_id
// em texto, como no select); deixou de achar, volta para "Selecione".
// form: { descricao, tipo, categoria_id, lembrada } (lembrada: o que veio
// da lembrança, { categoriaId, data }, ou null se a pessoa escolheu).
export function aplicarLembranca(form, lembranca, categorias) {
  if (form.categoria_id && !form.lembrada) return form;
  const achada = categoriaLembrada(lembranca, form.descricao, form.tipo, categorias);
  if (achada)
    return { ...form, categoria_id: String(achada.categoriaId), lembrada: achada };
  return form.lembrada ? { ...form, categoria_id: "", lembrada: null } : form;
}
