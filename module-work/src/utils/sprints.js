// ---------------------------------------------------------------------
// Sprints: duas semanas, da segunda da primeira à sexta da segunda. As datas
// se criam sozinhas a partir de uma segunda conhecida.
//
// Cadastro: { id, planejada, itens, fechada }. id é a segunda em que começa;
// itens: [{ id, titulo, daAnterior, depois }] (depois: entrou com a sprint já
// começada); fechada: null ou { em, atividades, levadas, aprendi }, com a foto
// das atividades no dia do fechamento e os IDs levados para a seguinte.
// ---------------------------------------------------------------------
import {
  diaMes,
  diasEntre,
  somarDias,
} from "../../../module-finance/src/utils/datas";
import { concluida, porTermino, vencida } from "./atividades";
import { diasUteis } from "./prioridade";

const UMA_SEGUNDA = "2026-12-28";
const DURACAO = 14;

// A sprint de um dia. O fim de semana depois da sexta ainda é dela.
export const inicioDaSprint = (dia) =>
  somarDias(
    UMA_SEGUNDA,
    Math.floor(diasEntre(UMA_SEGUNDA, dia) / DURACAO) * DURACAO,
  );
export const fimDaSprint = (inicio) => somarDias(inicio, 11);
export const vizinha = (inicio, n) => somarDias(inicio, n * DURACAO);
export const periodo = (inicio) =>
  `${diaMes(inicio)} a ${diaMes(fimDaSprint(inicio))}`;

const acabou = (inicio, hoje) => hoje > fimDaSprint(inicio);
const achar = (sprints, inicio) => sprints.find((s) => s.id === inicio);
const trocar = (sprints, nova) =>
  [...sprints.filter((s) => s.id !== nova.id), nova].sort((a, b) =>
    a.id.localeCompare(b.id),
  );

// A atividade escolhida que não veio na última importação
const semDados = ({ id, titulo }) => ({
  id,
  titulo,
  projeto: "",
  inicio: null,
  fim: null,
  pct: 0,
  estimado: null,
  real: 0,
  sumiu: true,
});

// A sprint com as atividades (as da foto, se já fechou) e as contas
export function montarSprint(sprints, inicio, atividades, hoje) {
  const { itens, fechada, planejada } = achar(sprints, inicio) ?? {
    itens: [],
    fechada: null,
    planejada: false,
  };
  const mapa = new Map(
    (fechada?.atividades ?? atividades).map((a) => [a.id, a]),
  );
  const suas = itens
    .map((i) => ({
      ...(mapa.get(i.id) ?? semDados(i)),
      daAnterior: i.daAnterior,
      depois: i.depois,
    }))
    .sort(porTermino);
  const fim = fimDaSprint(inicio);
  // Na fechada, o que venceu é o que tinha vencido naquele dia
  const dia = fechada?.em ?? hoje;
  return {
    id: inicio,
    fim,
    planejada,
    fechada,
    acabou: acabou(inicio, hoje),
    atividades: suas,
    abertas: suas.filter((a) => !concluida(a)),
    concluidas: suas.filter(concluida),
    vencidas: suas.filter((a) => vencida(a, dia)).length,
    diasRestantes: diasUteis(hoje > inicio ? hoje : inicio, fim),
  };
}

// As que já acabaram e tinham atividades, da mais nova para a mais antiga
export const anteriores = (sprints, hoje) =>
  sprints
    .filter((s) => s.itens.length && acabou(s.id, hoje))
    .sort((a, b) => b.id.localeCompare(a.id));

// A mais antiga que acabou e ainda não foi fechada, ou undefined
export const paraFechar = (sprints, hoje) =>
  anteriores(sprints, hoje).findLast((s) => !s.fechada);

// O que aparece para escolher ({ ...atividade }) e os IDs que já vêm marcados.
// No primeiro plano, as vencidas e as que terminam até o fim da sprint, menos
// as que a pessoa tirou ao fechar a anterior. As já concluídas com término na
// sprint também entram: dá para planejar com ela em andamento.
export function paraEscolher(sprints, inicio, atividades) {
  const atual = achar(sprints, inicio);
  const itens = atual?.itens ?? [];
  const dela = new Set(itens.map((i) => i.id));
  const fim = fimDaSprint(inicio);
  const feitaNela = (a) =>
    !atual?.planejada && concluida(a) && a.fim >= inicio && a.fim <= fim;
  const conhecidas = new Set(atividades.map((a) => a.id));
  const opcoes = [
    ...atividades.filter((a) => !concluida(a) || dela.has(a.id) || feitaNela(a)),
    ...itens.filter((i) => !conhecidas.has(i.id)).map(semDados),
  ].sort(porTermino);
  if (atual?.planejada) return { opcoes, marcadas: dela };

  const antes = achar(sprints, vizinha(inicio, -1))?.fechada;
  const tiradas = new Set(
    (antes?.atividades ?? [])
      .filter((a) => !concluida(a) && !antes.levadas.includes(a.id))
      .map((a) => a.id),
  );
  return {
    opcoes,
    marcadas: new Set(
      opcoes
        .filter(
          (a) => dela.has(a.id) || (a.fim && a.fim <= fim && !tiradas.has(a.id)),
        )
        .map((a) => a.id),
    ),
  };
}

// O cadastro com o plano salvo. Só conta como "entrou depois" o que entra em
// um plano que já existia, a partir do segundo dia.
export function planejar(sprints, inicio, escolhidas, hoje) {
  const atual = achar(sprints, inicio);
  const tinha = new Map((atual?.itens ?? []).map((i) => [i.id, i]));
  const depois = !!atual?.planejada && hoje > inicio;
  return trocar(sprints, {
    id: inicio,
    planejada: true,
    fechada: atual?.fechada ?? null,
    itens: escolhidas.map(
      ({ id, titulo }) =>
        tinha.get(id) ?? { id, titulo, daAnterior: false, depois },
    ),
  });
}

// Para onde vão as levadas: a sprint seguinte ou, se já passou, a de hoje
export function destino(sprints, inicio, hoje) {
  const seguinte = vizinha(inicio, 1);
  const deHoje = inicioDaSprint(hoje);
  let alvo = deHoje > seguinte ? deHoje : seguinte;
  while (achar(sprints, alvo)?.fechada) alvo = vizinha(alvo, 1);
  return alvo;
}

// O cadastro com a sprint fechada. levadas: IDs das abertas que seguem.
export function fechar(sprints, inicio, { atividades, levadas, aprendi }, hoje) {
  const sprint = achar(sprints, inicio);
  const dela = new Set(sprint.itens.map((i) => i.id));
  const fechadas = trocar(sprints, {
    ...sprint,
    fechada: {
      em: hoje,
      atividades: atividades.filter((a) => dela.has(a.id)),
      levadas,
      aprendi,
    },
  });
  if (!levadas.length) return fechadas;
  const id = destino(sprints, inicio, hoje);
  const proxima = achar(sprints, id) ?? {
    id,
    planejada: false,
    itens: [],
    fechada: null,
  };
  const vao = new Set(levadas);
  return trocar(fechadas, {
    ...proxima,
    itens: [
      ...proxima.itens.filter((i) => !vao.has(i.id)),
      ...sprint.itens
        .filter((i) => vao.has(i.id))
        .map(({ id: item, titulo }) => ({
          id: item,
          titulo,
          daAnterior: true,
          depois: false,
        })),
    ],
  });
}

// Da cópia: entra só a sprint que não está aqui
export const juntarSprints = (daqui, daCopia) =>
  daCopia.filter((s) => !achar(daqui, s.id)).reduce(trocar, daqui);
