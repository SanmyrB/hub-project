// ---------------------------------------------------------------------
// Regras das atividades: situações, o que mudou entre duas importações, os
// grupos da lista e as semanas do calendário.
// ---------------------------------------------------------------------
import {
  diaMes,
  diasEntre,
  somarDias,
} from "../../../module-finance/src/utils/datas";
import {
  juntarNomes,
  plural,
  semAcento,
} from "../../../module-finance/src/utils/texto";

export const PROXIMOS_DIAS = 30;
export const SEM_PROJETO = "Sem projeto";

export const concluida = (a) => a.pct >= 100;
export const vencida = (a, hoje) => !concluida(a) && !!a.fim && a.fim < hoje;

// Venceu e não teve avanço, horas nem prazo novo desde a importação anterior.
// Devolve os IDs.
export function acharParadas(atual, anterior) {
  if (!anterior) return new Set();
  const antes = new Map(anterior.atividades.map((a) => [a.id, a]));
  return new Set(
    atual.atividades
      .filter((a) => {
        const b = antes.get(a.id);
        return (
          b &&
          vencida(a, atual.dia) &&
          a.pct === b.pct &&
          a.real === b.real &&
          a.fim === b.fim
        );
      })
      .map((a) => a.id),
  );
}

// As situações da caixa de seleção. serve(atividade, { hoje, paradas })
export const SITUACOES = [
  { id: "todas", nome: "Todas as situações", serve: () => true },
  { id: "abertas", nome: "Abertas", serve: (a) => !concluida(a) },
  { id: "vencidas", nome: "Vencidas", serve: (a, { hoje }) => vencida(a, hoje) },
  {
    id: "proximas",
    nome: `Próximos ${PROXIMOS_DIAS} dias`,
    serve: (a, { hoje }) =>
      !concluida(a) &&
      !!a.fim &&
      a.fim >= hoje &&
      a.fim <= somarDias(hoje, PROXIMOS_DIAS),
  },
  { id: "paradas", nome: "Paradas", serve: (a, { paradas }) => paradas.has(a.id) },
  { id: "semData", nome: "Sem data", serve: (a) => !concluida(a) && !a.fim },
  {
    id: "semProjeto",
    nome: SEM_PROJETO,
    serve: (a) => !concluida(a) && !a.projeto,
  },
  { id: "concluidas", nome: "Concluídas", serve: concluida },
];
const serveDe = (id) => SITUACOES.find((s) => s.id === id).serve;

export const contar = (atividades, contexto) =>
  Object.fromEntries(
    SITUACOES.map(({ id, serve }) => [
      id,
      atividades.filter((a) => serve(a, contexto)).length,
    ]),
  );

// projeto: "" são todos; SEM_PROJETO, as que não têm. busca: título ou ID
export function filtrar(atividades, { projeto, situacao, busca = "" }, contexto) {
  const serve = serveDe(situacao);
  const texto = semAcento(busca).trim();
  return atividades.filter(
    (a) =>
      (!projeto || (a.projeto || SEM_PROJETO) === projeto) &&
      serve(a, contexto) &&
      (!texto || semAcento(a.titulo).includes(texto) || a.id.includes(texto)),
  );
}

export const projetosDe = (atividades) =>
  [...new Set(atividades.map((a) => a.projeto || SEM_PROJETO))].sort((a, b) =>
    a === SEM_PROJETO ? 1 : b === SEM_PROJETO ? -1 : a.localeCompare(b, "pt-BR"),
  );

// Pelo término; as sem data por último
export const porTermino = (a, b) =>
  (a.fim ?? "9999").localeCompare(b.fim ?? "9999") ||
  a.projeto.localeCompare(b.projeto, "pt-BR") ||
  a.titulo.localeCompare(b.titulo, "pt-BR");

// 0 é segunda, 6 é domingo
export const diaDaSemana = (dia) => (new Date(`${dia}T00:00:00Z`).getUTCDay() + 6) % 7;

// Os grupos da lista, sem os vazios. A semana vai até domingo.
export function agrupar(atividades, hoje) {
  const domingo = somarDias(hoje, 6 - diaDaSemana(hoje));
  const grupos = [
    ["Vencidas", (a) => vencida(a, hoje)],
    ["Esta semana", (a) => a.fim && a.fim <= domingo],
    ["Depois", (a) => a.fim],
    ["Sem data", () => true],
  ].map(([nome, serve]) => ({ nome, serve, itens: [] }));
  const feitas = { nome: "Concluídas", itens: [] };
  for (const a of [...atividades].sort(porTermino)) {
    if (concluida(a)) feitas.itens.unshift(a); // a mais recente primeiro
    else grupos.find((g) => g.serve(a)).itens.push(a);
  }
  return [...grupos, feitas].filter((g) => g.itens.length);
}

// "2027-01" -> os dias das semanas do mês, de segunda a domingo
export function diasDoCalendario(mes) {
  const primeiro = `${mes}-01`;
  let dia = somarDias(primeiro, -diaDaSemana(primeiro));
  const dias = [];
  while (dia.slice(0, 7) <= mes)
    for (let i = 0; i < 7; i++) {
      dias.push(dia);
      dia = somarDias(dia, 1);
    }
  return dias;
}

// As de cada dia, abertas primeiro: Map de dia -> atividades
export function porDia(atividades) {
  const mapa = new Map();
  for (const a of [...atividades].sort((x, y) => x.pct - y.pct)) {
    if (!a.fim) continue;
    if (!mapa.has(a.fim)) mapa.set(a.fim, []);
    mapa.get(a.fim).push(a);
  }
  return mapa;
}

// O que mudou de uma importação para a outra, pelo ID. Em prazo e projeto,
// cada item leva o valor de antes: { ...atividade, antes }.
export function comparar(anterior, atual) {
  const antes = new Map(anterior.atividades.map((a) => [a.id, a]));
  const agora = new Set(atual.atividades.map((a) => a.id));
  const ordenadas = [...atual.atividades].sort(porTermino);
  const ambas = ordenadas.filter((a) => antes.has(a.id));
  const mudou = (campo) =>
    ambas
      .filter((a) => a[campo] !== antes.get(a.id)[campo])
      .map((a) => ({ ...a, antes: antes.get(a.id)[campo] }));
  return {
    desde: anterior.dia,
    prazo: mudou("fim"),
    concluidas: ambas.filter((a) => concluida(a) && !concluida(antes.get(a.id))),
    novas: ordenadas.filter((a) => !antes.has(a.id)),
    reabertas: ambas.filter((a) => !concluida(a) && concluida(antes.get(a.id))),
    projeto: mudou("projeto"),
    sairam: anterior.atividades.filter((a) => !agora.has(a.id)).sort(porTermino),
  };
}

// "2 concluídas, 5 novas e 3 com prazo alterado"
export function fraseDasMudancas(m) {
  const partes = [
    [m.concluidas, "concluída", "concluídas"],
    [m.novas, "nova", "novas"],
    [m.prazo, "com prazo alterado", "com prazo alterado"],
    [m.reabertas, "reaberta", "reabertas"],
    [m.projeto, "mudou de projeto", "mudaram de projeto"],
    [m.sairam, "saiu da lista", "saíram da lista"],
  ].filter(([lista]) => lista.length);
  return partes.length
    ? juntarNomes(partes.map(([l, um, varios]) => plural(l.length, um, varios)))
    : "nada mudou";
}

// ("2027-01-05", "2027-01-07") -> "2 dias depois"
export function diferencaDoPrazo(antes, agora) {
  if (!antes) return "ganhou data";
  if (!agora) return "perdeu a data";
  const n = diasEntre(antes, agora);
  return `${plural(Math.abs(n), "dia", "dias")} ${n > 0 ? "depois" : "antes"}`;
}

// 2.25 -> "2,25 h"
export const horas = (n) =>
  `${n.toLocaleString("pt-BR", { maximumFractionDigits: 2 })} h`;
export const horasDe = ({ real, estimado }) =>
  estimado == null ? horas(real) : `${horas(real)} de ${horas(estimado)}`;

// "2027-01-06T08:12" -> "hoje, às 8h12" | "30/12, às 12h"
export function quandoPorExtenso(quando, hoje) {
  const [dia, hora] = quando.split("T");
  const [h, m] = hora.split(":").map(Number);
  const minutos = m ? String(m).padStart(2, "0") : "";
  return `${dia === hoje ? "hoje" : diaMes(dia)}, às ${h}h${minutos}`;
}
