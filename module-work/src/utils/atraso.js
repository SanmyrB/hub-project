// ---------------------------------------------------------------------
// Qual meta está atrasada? Compara o andamento com o esperado para hoje, como
// se a meta andasse por igual de quando começa (ou do começo do ciclo) até o
// prazo.
// ---------------------------------------------------------------------
import { diaMes, diasEntre } from "../../../module-finance/src/utils/datas";
import { plural } from "../../../module-finance/src/utils/texto";
import { metaConcluida, pctDaMeta } from "./pgp";

const FOLGA = 10; // pontos abaixo do esperado sem contar como atraso

const comecoDaMeta = (meta, ciclo) => meta.comeca ?? ciclo?.inicio ?? null;

// { tipo, titulo, apoio, esperado, abaixo }. tipo: "concluida" | "atrasada" |
// "emDia" | "naoComecou" | "semConta". esperado: de 0 a 100, ou null.
// abaixo: pontos que faltam para o esperado (só na atrasada).
export function situacaoDaMeta(meta, ciclo, hoje) {
  const pct = pctDaMeta(meta);
  const { prazo } = meta;
  const comeco = comecoDaMeta(meta, ciclo);
  const sem = (tipo, titulo, apoio = null) => ({
    tipo,
    titulo,
    apoio,
    esperado: null,
    abaixo: 0,
  });
  if (metaConcluida(meta)) return sem("concluida", "Concluída");
  if (!prazo) return sem("semConta", "Sem prazo", "Informe o prazo para comparar");
  if (prazo < hoje)
    return {
      tipo: "atrasada",
      titulo: "Atrasada",
      apoio: `O prazo era ${diaMes(prazo)}`,
      esperado: 100,
      abaixo: 100 - pct,
    };
  if (!comeco)
    return sem("semConta", "Sem comparação", "Defina o ciclo ou quando começa");
  if (hoje < comeco)
    return pct
      ? { ...sem("emDia", "Em dia"), esperado: 0 }
      : sem("naoComecou", "Ainda não começou", `Começa em ${diaMes(comeco)}`);
  const total = diasEntre(comeco, prazo);
  const esperado =
    total > 0 ? Math.round((diasEntre(comeco, hoje) / total) * 100) : 100;
  const abaixo = esperado - pct;
  return abaixo > FOLGA
    ? {
        tipo: "atrasada",
        titulo: "Atrasada",
        apoio: `${abaixo} pontos abaixo do esperado`,
        esperado,
        abaixo,
      }
    : { tipo: "emDia", titulo: "Em dia", apoio: null, esperado, abaixo: 0 };
}

const porSemana = (pontos) =>
  pontos > 0 && pontos < 0.5
    ? "Menos de 1 ponto por semana"
    : `${plural(Math.round(pontos), "ponto", "pontos")} por semana`;

// O esforço que falta em uma meta atrasada, em textos. precisa: null se o
// prazo passou. avanco: null sem o começo, ou na primeira semana.
export function esforcoDaMeta(meta, ciclo, hoje) {
  const pct = pctDaMeta(meta);
  const falta = 100 - pct;
  const dias = diasEntre(hoje, meta.prazo);
  const comeco = comecoDaMeta(meta, ciclo);
  const semanas = comeco ? diasEntre(comeco, hoje) / 7 : 0;
  return {
    precisa:
      dias < 0
        ? null
        : dias < 7
          ? `${plural(falta, "ponto", "pontos")} até o prazo`
          : porSemana(falta / (dias / 7)),
    avanco: semanas >= 1 ? porSemana(pct / semanas) : null,
  };
}

// A frase da faixa, ou null sem nenhuma atrasada. itens: [{ meta, situacao }]
export function fraseDoAtraso(itens) {
  const atrasadas = itens
    .filter((i) => i.situacao.tipo === "atrasada")
    .sort((a, b) => b.situacao.abaixo - a.situacao.abaixo);
  if (!atrasadas.length) return null;
  const [{ meta, situacao }] = atrasadas;
  const varias = atrasadas.length > 1;
  return {
    titulo: varias
      ? `${atrasadas.length} metas estão atrasadas`
      : "1 meta está atrasada",
    apoio: `${varias ? "A mais distante: " : ""}${meta.nome} deveria estar em ${situacao.esperado}% e está em ${pctDaMeta(meta)}%.`,
  };
}
