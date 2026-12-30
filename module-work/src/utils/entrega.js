// ---------------------------------------------------------------------
// Quanto a pessoa entrega por sprint: a média das últimas fechadas, em horas
// estimadas das atividades que concluiu. O plano também é medido pela
// estimativa, então compara a mesma coisa.
// ---------------------------------------------------------------------
import { plural } from "../../../module-finance/src/utils/texto";
import { concluida, horas } from "./atividades";
import { soma } from "./projetos";

const QUANTAS = 3;

// null enquanto nenhuma sprint foi fechada. Médias por sprint, menos pct (do
// que planejou, quanto concluiu) e sprints (quantas entraram na média).
export function costumaEntregar(sprints) {
  const ultimas = sprints
    .filter((s) => s.fechada && s.itens.length)
    .sort((a, b) => b.id.localeCompare(a.id))
    .slice(0, QUANTAS);
  if (!ultimas.length) return null;
  const feitas = ultimas.flatMap((s) => s.fechada.atividades.filter(concluida));
  const itens = ultimas.flatMap((s) => s.itens);
  const n = ultimas.length;
  return {
    sprints: n,
    atividades: Math.round(feitas.length / n),
    horas: Math.round(soma(feitas, "estimado") / n),
    pct: Math.round((feitas.length / itens.length) * 100),
    depois: itens.filter((i) => i.depois).length / n,
  };
}

export const baseDaMedia = ({ sprints }) =>
  sprints < QUANTAS
    ? `Média de ${plural(sprints, "sprint fechada", "sprints fechadas")}: ainda pode mudar`
    : `Média das ${QUANTAS} últimas sprints fechadas`;

export const entramDepois = ({ depois }) =>
  !depois
    ? "Nenhuma"
    : depois < 0.5
      ? "Menos de 1 atividade"
      : plural(Math.round(depois), "atividade", "atividades");

// O plano contra o costume. Sem horas para comparar (nada estimado aqui ou nas
// anteriores), compara o número de atividades. Devolve { escolhido, costuma,
// aMais, semEstimativa }: textos, com aMais null quando cabe e costuma null
// sem histórico.
export function compararPlano(atividades, costume) {
  const total = soma(atividades, "estimado");
  const semEstimativa = atividades.filter((a) => !a.estimado).length;
  const emHoras = total > 0 && (!costume || costume.horas > 0);
  const escrever = emHoras
    ? horas
    : (n) => plural(n, "atividade", "atividades");
  const plano = emHoras ? total : atividades.length;
  const base = costume && (emHoras ? costume.horas : costume.atividades);
  const sobra = costume ? Math.round(plano - base) : 0;
  return {
    escolhido: escrever(plano),
    costuma: costume && escrever(base),
    aMais: sobra > 0 ? escrever(sobra) : null,
    // Contando atividades, a estimativa não faz falta
    semEstimativa: emHoras ? semEstimativa : 0,
  };
}

export const avisoSemEstimativa = (n) =>
  n > 0 ? `${n} sem estimativa: a sprint pode ser maior.` : "";
