// ---------------------------------------------------------------------
// O que fazer primeiro, e até onde cabe na semana.
//
// Ritmo: quantas horas por dia útil a pessoa lançou no Artia, pela soma do
// que o Esforço Real aumentou de uma importação para a outra. Precisa de
// quatro semanas de histórico.
// Fila: as abertas que terminam até sexta (as vencidas também), pelo prazo e,
// no mesmo dia, a mais curta antes. As fixadas vêm no topo. As paradas
// que venceram há uma semana ou mais ficam fora, a não ser que estejam fixadas.
// ---------------------------------------------------------------------
import {
  diaMes,
  diasEntre,
  somarDias,
} from "../../../module-finance/src/utils/datas";
import { acharParadas, concluida, diaDaSemana, porTermino } from "./atividades";

export const DIAS_DO_RITMO = 28;
const DIAS_PARA_DECIDIR = 7;
const SEM_FIM = 1e9; // sem horas conhecidas: depois das outras do mesmo dia

// Dias úteis de um dia até o outro, contando os dois (feriado conta como útil)
export function diasUteis(de, ate) {
  let n = 0;
  for (let dia = de; dia <= ate; dia = somarDias(dia, 1))
    if (diaDaSemana(dia) < 5) n++;
  return n;
}

// Horas lançadas de uma importação para a outra em cada atividade. A que só
// aparece na segunda conta se começou depois da primeira: as outras podem ter
// entrado por uma troca de filtro, com horas antigas.
function horasLancadas(antes, depois) {
  const de = new Map(antes.atividades.map((a) => [a.id, a.real]));
  return depois.atividades.map((a) => {
    const nova = !de.has(a.id);
    const conta = !nova || (a.inicio && a.inicio >= antes.dia);
    return [a.projeto, conta ? Math.max(a.real - (de.get(a.id) ?? 0), 0) : 0];
  });
}

// importacoes: em ordem, de quatro semanas atrás até a última. Devolve as horas
// por dia útil de cada nome de projeto do Artia ("" é sem projeto)
export function calcularRitmos(importacoes) {
  const dias = diasUteis(
    somarDias(importacoes[0].dia, 1),
    importacoes.at(-1).dia,
  );
  const ritmos = {};
  if (!dias) return ritmos;
  importacoes.slice(1).forEach((depois, i) => {
    for (const [projeto, horas] of horasLancadas(importacoes[i], depois))
      if (horas) ritmos[projeto] = (ritmos[projeto] ?? 0) + horas / dias;
  });
  return ritmos;
}

export const ritmoTotal = (ritmos) =>
  Object.values(ritmos).reduce((soma, r) => soma + r, 0);

// Quantas semanas de histórico ainda faltam para ter o ritmo
export const semanasQueFaltam = (primeiroDia, ultimoDia) =>
  Math.max(
    Math.ceil((DIAS_DO_RITMO - diasEntre(primeiroDia, ultimoDia)) / 7),
    1,
  );

// A sexta desta semana; no fim de semana, a da próxima
export function sextaDe(hoje) {
  const d = diaDaSemana(hoje);
  return somarDias(hoje, d > 4 ? 11 - d : 4 - d);
}

// Horas que faltam, ou null se não dá para saber (sem estimativa ou já passou)
export const horasQueFaltam = (a) =>
  a.estimado && a.real < a.estimado ? a.estimado - a.real : null;

const DIAS = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"];

export function motivo(a, hoje) {
  if (!a.fim) return "Sem data";
  const n = diasEntre(hoje, a.fim);
  if (n < -1) return `Venceu há ${-n} dias`;
  if (n === -1) return "Venceu ontem";
  if (n === 0) return "Vence hoje";
  if (n === 1) return "Vence amanhã";
  return n < 7 ? `Vence ${DIAS[diaDaSemana(a.fim)]}` : `Vence em ${diaMes(a.fim)}`;
}

// ritmo: horas por dia útil, ou null enquanto não há histórico (ou horas
// lançadas) para saber. Devolve:
//   fila: [{ ...atividade, posicao, falta, fixada, cabe }] (cabe null: não dá
//     para saber), na ordem;
//   paradas: as que pedem uma decisão;
//   total, capacidade e deFora: horas; semEstimativa: quantas ficaram fora da conta
export function priorizar({ atual, anterior, fixadas, ritmo }, hoje) {
  const sexta = sextaDe(hoje);
  const topo = new Set(fixadas);
  const semAvanco = acharParadas(atual, anterior);
  const abertas = atual.atividades.filter((a) => !concluida(a));
  const parada = (a) =>
    semAvanco.has(a.id) &&
    !topo.has(a.id) &&
    diasEntre(a.fim, hoje) >= DIAS_PARA_DECIDIR;

  const ordenadas = abertas
    .filter((a) => topo.has(a.id) || (a.fim && a.fim <= sexta && !parada(a)))
    .map((a) => ({ ...a, falta: horasQueFaltam(a), fixada: topo.has(a.id) }))
    .sort(
      (a, b) =>
        b.fixada - a.fixada ||
        (a.fim ?? "9999").localeCompare(b.fim ?? "9999") ||
        (a.falta ?? SEM_FIM) - (b.falta ?? SEM_FIM) ||
        a.titulo.localeCompare(b.titulo, "pt-BR"),
    );

  const capacidade =
    ritmo == null ? null : ritmo * diasUteis(hoje, sexta);
  let total = 0;
  let deFora = 0;
  let cabe = capacidade == null ? null : true;
  const fila = ordenadas.map((a, i) => {
    total += a.falta ?? 0;
    // Folga de um minuto para as somas com vírgula
    if (cabe && total > capacidade + 1 / 60) cabe = false;
    if (cabe === false) deFora += a.falta ?? 0;
    return { ...a, posicao: i + 1, cabe };
  });
  return {
    fila,
    paradas: abertas
      .filter(parada)
      .map((a) => ({ ...a, falta: horasQueFaltam(a) }))
      .sort(porTermino),
    total,
    capacidade,
    deFora,
    semEstimativa: fila.filter((a) => a.falta == null).length,
  };
}
