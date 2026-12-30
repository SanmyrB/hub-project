// ---------------------------------------------------------------------
// A cópia de segurança do Trabalho: um arquivo JSON com todas as
// importações e as atividades fixadas. É a única forma de levar os dados para outro navegador.
// ---------------------------------------------------------------------
const TIPO = "quintal-trabalho";
const VERSAO = 1;

export class ErroDaCopia extends Error {}

export const montarCopia = ({ importacoes, fixadas }) =>
  JSON.stringify({ tipo: TIPO, versao: VERSAO, importacoes, fixadas });

const DIA = /^\d{4}-\d{2}-\d{2}$/;
const texto = (v) => typeof v === "string";
const numero = (v) => Number.isFinite(v);
const dataOuNada = (v) => v === null || (texto(v) && DIA.test(v));

const atividadeBoa = (a) =>
  !!a &&
  texto(a.id) &&
  texto(a.titulo) &&
  texto(a.projeto) &&
  dataOuNada(a.inicio) &&
  dataOuNada(a.fim) &&
  numero(a.pct) &&
  numero(a.real) &&
  (a.estimado === null || numero(a.estimado));

const importacaoBoa = (i) =>
  !!i &&
  texto(i.dia) &&
  DIA.test(i.dia) &&
  texto(i.quando) &&
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(i.quando) &&
  i.quando.startsWith(i.dia) &&
  texto(i.arquivo) &&
  Array.isArray(i.atividades) &&
  i.atividades.every(atividadeBoa);

export function lerCopia(conteudo) {
  let copia;
  try {
    copia = JSON.parse(conteudo);
  } catch {
    copia = null;
  }
  if (copia?.tipo !== TIPO)
    throw new ErroDaCopia("Este arquivo não é uma cópia do Trabalho.");
  if (copia.versao > VERSAO)
    throw new ErroDaCopia(
      "Esta cópia é de uma versão mais nova. Recarregue a página e tente de novo.",
    );
  const { importacoes, fixadas = [] } = copia;
  if (
    !Array.isArray(importacoes) ||
    !importacoes.length ||
    !importacoes.every(importacaoBoa) ||
    !Array.isArray(fixadas) ||
    !fixadas.every(texto)
  )
    throw new ErroDaCopia("A cópia está incompleta e não pode ser usada.");
  return { importacoes, fixadas };
}
