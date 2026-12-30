// ---------------------------------------------------------------------
// A cópia de segurança do Trabalho: um arquivo JSON com todas as
// importações, as atividades fixadas, os projetos e as sprints. É a única
// forma de levar os dados para outro navegador.
// ---------------------------------------------------------------------
import { inicioDaSprint } from "./sprints";

const TIPO = "quintal-trabalho";
const VERSAO = 1;

export class ErroDaCopia extends Error {}

export const montarCopia = (dados) =>
  JSON.stringify({ tipo: TIPO, versao: VERSAO, ...dados });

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

const projetoBom = (p) =>
  !!p &&
  texto(p.id) &&
  texto(p.nome) &&
  texto(p.oQue) &&
  dataOuNada(p.entrega) &&
  dataOuNada(p.entregueEm) &&
  Array.isArray(p.nomes) &&
  p.nomes[0] === p.id &&
  p.nomes.every(texto);

const sprintBoa = (s) =>
  !!s &&
  texto(s.id) &&
  DIA.test(s.id) &&
  inicioDaSprint(s.id) === s.id &&
  Array.isArray(s.itens) &&
  s.itens.every((i) => !!i && texto(i.id) && texto(i.titulo)) &&
  (s.fechada === null ||
    (!!s.fechada &&
      texto(s.fechada.em) &&
      DIA.test(s.fechada.em) &&
      texto(s.fechada.aprendi) &&
      Array.isArray(s.fechada.levadas) &&
      s.fechada.levadas.every(texto) &&
      Array.isArray(s.fechada.atividades) &&
      s.fechada.atividades.every(atividadeBoa)));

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
  const { importacoes, fixadas = [], projetos = [], sprints = [] } = copia;
  if (
    !Array.isArray(importacoes) ||
    !importacoes.length ||
    !importacoes.every(importacaoBoa) ||
    !Array.isArray(fixadas) ||
    !fixadas.every(texto) ||
    !Array.isArray(projetos) ||
    !projetos.every(projetoBom) ||
    !Array.isArray(sprints) ||
    !sprints.every(sprintBoa)
  )
    throw new ErroDaCopia("A cópia está incompleta e não pode ser usada.");
  return { importacoes, fixadas, projetos, sprints };
}
