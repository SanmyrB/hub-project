// ---------------------------------------------------------------------
// Vai dar tempo até a entrega? As horas que faltam nas atividades abertas do
// projeto, divididas pelo ritmo da pessoa nele nas últimas quatro semanas.
// ---------------------------------------------------------------------
import {
  dataBR,
  diaMes,
  diasEntre,
  somarDias,
} from "../../../module-finance/src/utils/datas";
import { plural } from "../../../module-finance/src/utils/texto";
import { concluida, diaDaSemana } from "./atividades";
import { diasUteis, horasQueFaltam } from "./prioridade";

const UM_ANO = 260; // dias úteis

// O n-ésimo dia útil a partir de hoje, contando hoje
function diaUtil(hoje, n) {
  let dia = hoje;
  for (let faltam = n; ; dia = somarDias(dia, 1)) {
    if (diaDaSemana(dia) < 5) faltam--;
    if (faltam <= 0) return dia;
  }
}

const semData = (frase, apoio) => ({ frase, apoio, atrasa: false });

// ritmos: horas por dia útil de cada nome do Artia, ou null sem histórico
// (semanas diz quantas faltam). Devolve { falta, semEstimativa, frase, apoio,
// atrasa } e, quando dá para prever, { termina, ritmo }.
export function prever(projeto, { ritmos, semanas }, hoje) {
  const abertas = projeto.atividades.filter((a) => !concluida(a));
  const restantes = abertas.map(horasQueFaltam);
  const falta = restantes.reduce((soma, h) => soma + (h ?? 0), 0);
  const semEstimativa = restantes.filter((h) => h == null).length;
  const comum = { falta, semEstimativa };
  if (!projeto.atividades.length)
    return { ...comum, ...semData("Sem atividades", "Nenhuma na última importação") };
  if (!abertas.length)
    return { ...comum, ...semData("Tudo concluído", "Já dá para marcar como entregue") };
  if (!falta)
    return {
      ...comum,
      ...semData("Sem estimativas", "Estime as atividades abertas no Artia"),
    };
  if (!ritmos)
    return {
      ...comum,
      ...semData(
        "Sem histórico suficiente",
        `Importe por mais ${plural(semanas, "semana", "semanas")}`,
      ),
    };
  const ritmo = projeto.nomes.reduce((soma, n) => soma + (ritmos[n] ?? 0), 0);
  if (!ritmo)
    return {
      ...comum,
      ...semData("Sem horas nas últimas semanas", "Lance as horas no Artia para prever"),
    };

  // A folga evita um dia a mais por causa das somas com vírgula
  const dias = Math.ceil(falta / ritmo - 1e-6);
  const { entrega } = projeto;
  const termina = dias > UM_ANO ? null : diaUtil(hoje, dias);
  const atrasa = !!entrega && (!termina || termina > entrega);
  const longe =
    termina && Math.abs(termina.slice(0, 4) - hoje.slice(0, 4)) > 1;
  return {
    ...comum,
    ritmo,
    termina,
    atrasa,
    frase: termina
      ? `No seu ritmo, termina em ${longe ? dataBR(termina) : diaMes(termina)}`
      : "No seu ritmo, leva mais de um ano",
    apoio: semEstimativa
      ? `${semEstimativa} sem estimativa: pode levar mais`
      : comparar(termina, entrega),
  };
}

function comparar(termina, entrega) {
  if (!entrega) return "Use para definir a entrega";
  if (!termina) return "Bem depois da entrega";
  const n = diasEntre(entrega, termina);
  if (n === 0) return "No dia da entrega";
  return `${plural(Math.abs(n), "dia", "dias")} ${n > 0 ? "depois" : "antes"} da entrega`;
}

const umaCasa = (n) => Math.round(n * 10) / 10;

// Os números da janela de um projeto que atrasa. precisa: horas por semana
// (null: a entrega já passou); tirar: horas que não cabem até a entrega
export function contaDaEntrega({ entrega }, { falta, ritmo }, hoje) {
  const dias = diasUteis(hoje, entrega);
  return {
    precisa: dias ? umaCasa((falta / dias) * 5) : null,
    ritmo: umaCasa(ritmo * 5),
    tirar: dias ? Math.ceil(falta - ritmo * dias) : null,
  };
}
