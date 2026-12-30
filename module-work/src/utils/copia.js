// ---------------------------------------------------------------------
// A cópia de segurança do Trabalho: um arquivo JSON com todas as
// importações, as atividades fixadas, e o que a pessoa cadastrou (projetos,
// sprints, PGP e lembretes). Os dados ficam fora do backup semanal: a cópia é o backup deles.
// ---------------------------------------------------------------------
import { NOTAS } from "./pgp";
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

const dia = (v) => texto(v) && DIA.test(v);
const lista = (v, bom) => Array.isArray(v) && v.every((i) => !!i && bom(i));

const metaBoa = (m) =>
  texto(m.id) &&
  texto(m.nome) &&
  dataOuNada(m.comeca ?? null) &&
  dataOuNada(m.prazo) &&
  texto(m.projeto) &&
  lista(m.andamentos, (a) => dia(a.dia) && numero(a.pct)) &&
  lista(
    m.evidencias,
    (e) => texto(e.id) && dia(e.dia) && texto(e.texto) && texto(e.prova),
  );

const competenciaBoa = (c) =>
  texto(c.id) &&
  texto(c.nome) &&
  lista(
    c.notas,
    (n) => dia(n.dia) && NOTAS.includes(n.nota) && texto(n.comentario),
  );

const lembreteBom = (l) => texto(l.id) && texto(l.texto) && dia(l.dia);

const cicloBom = (c) => dia(c.inicio) && dia(c.fim) && c.inicio < c.fim;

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
  const {
    importacoes,
    fixadas = [],
    projetos = [],
    sprints = [],
    metas = [],
    competencias = [],
    ciclo = [],
    lembretes = [],
  } = copia;
  if (
    !lista(importacoes, importacaoBoa) ||
    !lista(fixadas, texto) ||
    !lista(projetos, projetoBom) ||
    !lista(sprints, sprintBoa) ||
    !lista(metas, metaBoa) ||
    !lista(competencias, competenciaBoa) ||
    !lista(ciclo, cicloBom) ||
    !lista(lembretes, lembreteBom)
  )
    throw new ErroDaCopia("A cópia está incompleta e não pode ser usada.");
  return {
    importacoes,
    fixadas,
    projetos,
    sprints,
    metas,
    competencias,
    ciclo,
    lembretes,
  };
}
