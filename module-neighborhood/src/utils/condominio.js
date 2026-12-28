import {
  brl,
  diaEmBrasilia,
  diaMes,
  nomeDoMes,
  paraNumero,
  somarMeses,
} from "../comum";

// Regras das telas do condomínio. As contas de dinheiro ficam no banco.

// O banco usa o dia de Brasília
export const hoje = (agora = new Date()) => diaEmBrasilia(agora);
export const mesAtual = (agora = new Date()) => hoje(agora).slice(0, 7);

// Quantos meses à frente dá para abrir (o limite do banco)
export const MESES_A_FRENTE = 12;

// ("2026-11", "2027-01") -> ["2026-11", "2026-12", "2027-01"]
export function mesesDe(de, ate) {
  const lista = [];
  for (let m = de; m <= ate; m = somarMeses(m, 1)) lista.push(m);
  return lista;
}

// "101, 102; 103" ou uma por linha (colado do Excel) -> as unidades, sem
// vazios, e as que se repetem (maiúsculas não contam, como no banco)
export function lerUnidades(texto) {
  const unidades = texto
    .split(/[,;\t\r\n]+/)
    .map((u) => u.trim())
    .filter(Boolean);
  const vistas = new Set();
  const repetidas = new Set();
  for (const u of unidades) {
    const chave = u.toLowerCase();
    if (vistas.has(chave)) repetidas.add(u);
    vistas.add(chave);
  }
  return { unidades, repetidas: [...repetidas] };
}

// Confirmação de apagar: maiúsculas e espaços nas pontas não contam, como no
// banco
export const mesmoNome = (a, b) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

// O valor digitado, se for maior que zero; senão, null
export function lerValor(texto) {
  const n = paraNumero(texto);
  return n >= 0.01 ? n : null;
}

// O que a imobiliária retém: vazio é nada; null se não for menor que o valor
export function lerRetido(texto, valor) {
  const n = paraNumero(texto) ?? 0;
  return n >= 0 && n < valor ? n : null;
}

// As saídas com a taxa da imobiliária junto, da maior para a menor. Ela não é
// um registro: sai sozinha de cada pagamento marcado. Sem quantidade, que
// diria aos moradores quantos pagaram.
export const TAXA = "Taxa da imobiliária";
export const comTaxa = (saidas, taxa) =>
  Number(taxa?.valor)
    ? [
        ...saidas,
        {
          categoria: TAXA,
          descricao: taxa.cada ? `${brl(taxa.cada)} por pagamento` : "",
          valor: Number(taxa.valor),
        },
      ].sort((a, b) => b.valor - a.valor)
    : saidas;

// O mês que acabou de fechar, do dia 1 ao 10, se o síndico ainda não avisou
const DIAS_DO_LEMBRETE = 10;
export function mesParaAvisar({ dia, comeca, avisado }) {
  const anterior = somarMeses(dia.slice(0, 7), -1);
  return Number(dia.slice(8)) <= DIAS_DO_LEMBRETE &&
    anterior >= comeca.slice(0, 7) &&
    anterior !== avisado
    ? anterior
    : null;
}

// As saídas somadas por categoria, da maior para a menor
export function gastosPorCategoria(saidas) {
  const soma = new Map();
  for (const { categoria, valor } of saidas)
    soma.set(categoria, (soma.get(categoria) ?? 0) + Number(valor));
  return [...soma]
    .map(([categoria, valor]) => ({ categoria, valor }))
    .sort((a, b) => b.valor - a.valor);
}

// A frase do alto do painel dos moradores
export function fraseDoPainel({ mes, saiu, atual }) {
  const nome = nomeDoMes(mes);
  if (!Number(saiu))
    return `Nenhum gasto em ${nome}${atual ? " até agora" : ""}`;
  return `Em ${nome}, o condomínio ${atual ? "já gastou" : "gastou"} ${brl(saiu)}`;
}

// Mensagem para o síndico enviar aos moradores. Sem nada sobre atrasos.
// ate: o dia de hoje, quando o mês ainda não terminou
export function mensagemDoMes({ mes, entrou, saiu, caixa, saidas, link, ate }) {
  const [maior] = gastosPorCategoria(saidas);
  return [
    `Contas de ${nomeDoMes(mes)} do condomínio${ate ? `, até ${diaMes(ate)}` : ""}:`,
    "",
    `Entrou: ${brl(entrou)}`,
    `Saiu: ${brl(saiu)}`,
    `Em caixa: ${brl(caixa)}`,
    "",
    ...(maior
      ? [`O maior gasto foi com ${maior.categoria}: ${brl(maior.valor)}.`]
      : []),
    `Veja tudo aqui: ${link}`,
  ].join("\n");
}

export const linkDoPainel = (codigo, origem = window.location.origin) =>
  `${origem}/painel/${codigo}`;

export const linkDoWhatsApp = (texto) =>
  `https://wa.me/?text=${encodeURIComponent(texto)}`;
