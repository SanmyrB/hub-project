// Lançamento que se repete todo mês (assinatura, aluguel, salário): um
// lançamento comum por mês, gravados de uma vez. Sem acesso ao banco.
import { diasNoMes, somarMes } from "./datas";

export const MAX_MESES_DE_REPETICAO = 24;

const p2 = (n) => String(n).padStart(2, "0");

// O mesmo dia em cada mês, a partir da data; no mês mais curto, o último
// dia dele (31/01 -> 28/02 -> 31/03)
export function datasDaRepeticao(data, meses) {
  const [ano, mes, dia] = data.split("-").map(Number);
  return Array.from({ length: meses }, (_, i) => {
    const m = somarMes(ano, mes, i);
    return `${m.ano}-${p2(m.mes)}-${p2(Math.min(dia, diasNoMes(m.ano, m.mes)))}`;
  });
}
