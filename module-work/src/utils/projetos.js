// ---------------------------------------------------------------------
// Projetos. O Artia só traz o nome do projeto em cada atividade; a entrega, o
// que será entregue e os nomes juntados são cadastrados aqui.
//
// Cadastro: { id, nome, entrega, oQue, nomes, entregueEm }. nomes são os do
// Artia, e o primeiro é também o id. Projeto do Artia sem cadastro aparece
// com o próprio nome e sem entrega.
// ---------------------------------------------------------------------
import { diasEntre } from "../../../module-finance/src/utils/datas";
import { plural } from "../../../module-finance/src/utils/texto";
import { concluida, horas, porTermino, vencida } from "./atividades";

const novo = (nome) => ({
  id: nome,
  nome,
  entrega: null,
  oQue: "",
  nomes: [nome],
  entregueEm: null,
});

const nomesDoArtia = (atividades) => [
  ...new Set(atividades.map((a) => a.projeto).filter(Boolean)),
];

export const soma = (atividades, campo) =>
  atividades.reduce((total, a) => total + (a[campo] ?? 0), 0);

// Os cadastrados e os que só existem no Artia, com as atividades e as contas
// de cada um, pela entrega (sem entrega por último)
export function montarProjetos(cadastro, atividades, hoje) {
  const usados = new Set(cadastro.flatMap((p) => p.nomes));
  const soltos = nomesDoArtia(atividades).filter((n) => !usados.has(n));
  return [...cadastro, ...soltos.map(novo)]
    .map((p) => {
      const suas = atividades
        .filter((a) => p.nomes.includes(a.projeto))
        .sort(porTermino);
      return {
        ...p,
        atividades: suas,
        concluidas: suas.filter(concluida).length,
        vencidas: suas.filter((a) => vencida(a, hoje)).length,
        depois: suas.filter((a) => terminaDepois(a, p)).length,
        real: soma(suas, "real"),
        estimado: soma(suas, "estimado"),
      };
    })
    .sort(
      (a, b) =>
        (a.entrega ?? "9999").localeCompare(b.entrega ?? "9999") ||
        a.nome.localeCompare(b.nome, "pt-BR"),
    );
}

export const terminaDepois = (a, projeto) =>
  !concluida(a) && !!projeto.entrega && !!a.fim && a.fim > projeto.entrega;

export const horasDoProjeto = (p) =>
  p.estimado ? `${horas(p.real)} de ${horas(p.estimado)}` : horas(p.real);

// "Em 14 dias" | "Amanhã" | "Hoje" | "Há 2 dias"
export function quandoEntrega(entrega, hoje) {
  const n = diasEntre(hoje, entrega);
  if (n < 0) return `Há ${plural(-n, "dia", "dias")}`;
  return n === 0 ? "Hoje" : n === 1 ? "Amanhã" : `Em ${n} dias`;
}

// Os nomes que dá para juntar a um projeto: os que não têm cadastro próprio
export function nomesParaJuntar(cadastro, atividades, projeto) {
  const usados = new Set([
    ...cadastro.flatMap((p) => p.nomes),
    ...projeto.nomes,
  ]);
  return nomesDoArtia(atividades)
    .filter((n) => !usados.has(n))
    .sort((a, b) => a.localeCompare(b, "pt-BR"));
}

// O cadastro com o projeto salvo
export const comProjeto = (cadastro, { id, nome, entrega, oQue, nomes, entregueEm }) => [
  ...cadastro.filter((p) => p.id !== id),
  { id, nome, entrega, oQue, nomes, entregueEm },
];

// Da cópia: entra só o que não bate com nada que já está aqui
export function juntarProjetos(daqui, daCopia) {
  const nomes = new Set(daqui.flatMap((p) => [p.nome, ...p.nomes]));
  return [
    ...daqui,
    ...daCopia.filter((p) => ![p.nome, ...p.nomes].some((n) => nomes.has(n))),
  ];
}

// A importação com os nomes que a pessoa deu aos projetos, para as outras
// telas falarem do mesmo projeto do mesmo jeito
export function comNomes(importacao, cadastro) {
  if (!importacao || !cadastro.length) return importacao;
  const nomes = new Map(cadastro.flatMap((p) => p.nomes.map((n) => [n, p.nome])));
  return {
    ...importacao,
    atividades: importacao.atividades.map((a) =>
      nomes.has(a.projeto) ? { ...a, projeto: nomes.get(a.projeto) } : a,
    ),
  };
}
