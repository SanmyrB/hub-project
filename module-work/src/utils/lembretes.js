// Os post-its do topo de Atividades: { id, texto, dia } (dia em que anotou),
// do mais novo para o mais antigo
export const LIMITE_DO_LEMBRETE = 200; // letras
export const MAXIMO_DE_LEMBRETES = 5;

export class QuadroCheio extends Error {}

const conferirLugar = (lembretes) => {
  if (lembretes.length >= MAXIMO_DE_LEMBRETES)
    throw new QuadroCheio(
      `Já são ${MAXIMO_DE_LEMBRETES} lembretes. Marque um como feito antes.`,
    );
};

// Texto novo ou mudado. Vazio não muda nada
export function escrever(lembretes, { id, texto, dia }) {
  const limpo = texto.trim().slice(0, LIMITE_DO_LEMBRETE);
  if (!limpo) return lembretes;
  if (lembretes.some((l) => l.id === id))
    return lembretes.map((l) => (l.id === id ? { ...l, texto: limpo } : l));
  conferirLugar(lembretes);
  return [{ id, texto: limpo, dia }, ...lembretes];
}

export const retirar = (lembretes, id) => lembretes.filter((l) => l.id !== id);

// Desfazer: volta para onde estava
export function devolver(lembretes, lembrete, posicao) {
  if (lembretes.some((l) => l.id === lembrete.id)) return lembretes;
  conferirLugar(lembretes);
  const nova = [...lembretes];
  nova.splice(posicao, 0, lembrete);
  return nova;
}

// Os da cópia que ainda não estão na conta, até encher o quadro
export const juntarLembretes = (daqui, daCopia) =>
  [...daqui, ...daCopia.filter((n) => !daqui.some((l) => l.id === n.id))].slice(
    0,
    MAXIMO_DE_LEMBRETES,
  );
