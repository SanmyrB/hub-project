// ---------------------------------------------------------------------
// PGP: metas com andamento e evidências, e notas das competências (0 a 4).
// Tudo é informado pela pessoa; do Artia só vêm o nome do projeto ligado e a
// lista de atividades concluídas.
//
// Meta: { id, nome, comeca (ou null: o ciclo), prazo, projeto, andamentos: [{ dia, pct }],
//   evidencias: [{ id, dia, texto, atividade, prova }] }
// Competência: { id, nome, notas: [{ dia, nota, comentario }] }
// Ciclo: { inicio, fim }, guardado como uma lista de um item.
// ---------------------------------------------------------------------
import { diaMes, diasEntre } from "../../../module-finance/src/utils/datas";
import { plural } from "../../../module-finance/src/utils/texto";

export const NOTAS = [0, 1, 2, 3, 4];

const maisNovo = (a, b) => b.dia.localeCompare(a.dia);

export const pctDaMeta = (meta) => meta.andamentos[0]?.pct ?? 0;
export const metaConcluida = (meta) => pctDaMeta(meta) >= 100;

// Pelo prazo; sem prazo por último
export const porPrazo = (metas) =>
  [...metas].sort(
    (a, b) =>
      (a.prazo ?? "9999").localeCompare(b.prazo ?? "9999") ||
      a.nome.localeCompare(b.nome, "pt-BR"),
  );

// Troca o item de mesmo id, ou põe no fim
export const comItem = (lista, item) =>
  lista.some((i) => i.id === item.id)
    ? lista.map((i) => (i.id === item.id ? item : i))
    : [...lista, item];

export const semItem = (lista, id) => lista.filter((i) => i.id !== id);

const mudar = (lista, id, como) =>
  lista.map((i) => (i.id === id ? como(i) : i));

// Um andamento por dia: atualizar de novo no mesmo dia corrige
export const comAndamento = (metas, id, dia, pct) =>
  mudar(metas, id, (m) => ({
    ...m,
    andamentos: [
      { dia, pct },
      ...m.andamentos.filter((a) => a.dia !== dia),
    ].sort(maisNovo),
  }));

export const comEvidencia = (metas, id, evidencia) =>
  mudar(metas, id, (m) => ({
    ...m,
    evidencias: [...m.evidencias, evidencia].sort(maisNovo),
  }));

export const semEvidencia = (metas, id, evidencia) =>
  mudar(metas, id, (m) => ({
    ...m,
    evidencias: semItem(m.evidencias, evidencia),
  }));

// notas: { [id da competência]: nota }. As que não estão ali não mudam. Uma
// por dia: registrar de novo na mesma data corrige.
export const comNotas = (competencias, dia, notas, comentario = "") =>
  competencias.map((c) =>
    notas[c.id] == null
      ? c
      : {
          ...c,
          notas: [
            { dia, nota: notas[c.id], comentario },
            ...c.notas.filter((n) => n.dia !== dia),
          ].sort(maisNovo),
        },
  );

export const semNota = (competencias, id, dia) =>
  mudar(competencias, id, (c) => ({
    ...c,
    notas: c.notas.filter((n) => n.dia !== dia),
  }));

// { texto, sentido }: sentido é 1, 0 ou -1, ou null sem comparação
export function mudancaDaNota({ notas: [atual, anterior] }) {
  if (!atual) return { texto: "Sem nota", sentido: null };
  if (!anterior) return { texto: "Primeira nota", sentido: null };
  const n = atual.nota - anterior.nota;
  if (!n) return { texto: "Igual", sentido: 0 };
  return {
    texto: `${n > 0 ? "Subiu" : "Caiu"} ${plural(Math.abs(n), "ponto", "pontos")}`,
    sentido: Math.sign(n),
  };
}

// A legenda das bolinhas: com a data quando é a mesma em todas
export function legendaDasNotas(competencias) {
  const de = (i, semData) => {
    const dias = new Set(
      competencias.map((c) => c.notas[i]?.dia).filter(Boolean),
    );
    if (!dias.size) return null;
    return dias.size === 1 ? `Nota de ${diaMes([...dias][0])}` : semData;
  };
  return { atual: de(0, "Última nota"), anterior: de(1, "Nota anterior") };
}

export function pctDoCiclo({ inicio, fim }, hoje) {
  const pct = (diasEntre(inicio, hoje) / diasEntre(inicio, fim)) * 100;
  return Math.round(Math.min(Math.max(pct, 0), 100));
}

// O das metas ainda não concluídas, de hoje em diante; ou null
export const proximoPrazo = (metas, hoje) =>
  porPrazo(metas).find((m) => !metaConcluida(m) && m.prazo >= hoje)?.prazo ??
  null;

// Da cópia: entra só o que não está aqui (nem com o mesmo nome)
export const juntarPorNome = (daqui, daCopia) => [
  ...daqui,
  ...daCopia.filter(
    (n) => !daqui.some((a) => a.id === n.id || a.nome === n.nome),
  ),
];
