// ---------------------------------------------------------------------
// O que o banco não mostra (plano de ação 5.9), para o topo do Início:
// quanto fica na conta depois da fatura, para onde vai a fatura e o que
// já está comprometido nos próximos meses. Sem acesso ao banco.
//
// faturas: proximasFaturas (utils/cartao.js), as não pagas, em ordem de
// vencimento, cada uma com os itens (data, descrição, categoria, parcela).
// ---------------------------------------------------------------------

const centavos = (v) => Math.round(Number(v) * 100);
const soma = (xs, campo = "valor") =>
  xs.reduce((s, x) => s + centavos(x[campo]), 0) / 100;

// As faturas que a conta tem de pagar agora: as atrasadas e as que vencem
// no próximo mês de vencimento, de todos os cartões juntos, como a
// Carteira soma. As dos meses seguintes ficam para "nos próximos meses".
// Antes, cada cartão entrava com as fechadas e a primeira aberta: com dois
// cartões de fechamentos diferentes, a de janeiro de um e a de fevereiro
// do outro viravam uma "fatura de 10/02" que a Carteira não mostrava
// (dados dele, 28/12/2026).
export function faturasQueVem(faturas) {
  const meses = faturas
    .filter((f) => f.status !== "atrasada")
    .map((f) => f.vencimento.slice(0, 7));
  const proximo = meses.length ? meses.reduce((a, b) => (b < a ? b : a)) : null;
  return faturas.filter(
    (f) => f.status === "atrasada" || f.vencimento.slice(0, 7) === proximo,
  );
}

// contaHoje: saldo das contas do grupo "Conta" (conta corrente e dinheiro),
// de onde a fatura é paga; a reserva e os investimentos ficam de fora.
// previsao: previsaoDaSobra (utils/previsao.js) do mês atual, ou null.
// Devolve { contaHoje, faturas, fatura, vencimento, fixos, fixosQueFaltam,
//           entradas, faltaEntrar, fica }
export function depoisDaFatura({ contaHoje, faturas, previsao }) {
  const vem = faturasQueVem(faturas);
  const fatura = soma(vem);
  const fixos = previsao?.fixos ?? 0;
  const faltaEntrar = previsao?.faltaEntrar ?? [];
  const entradas = soma(faltaEntrar);
  const fica =
    (centavos(contaHoje) - centavos(fatura) - centavos(fixos) + centavos(entradas)) /
    100;
  return {
    contaHoje,
    faturas: vem,
    fatura,
    // A última data de vencimento das faturas que vêm (no próximo mês)
    vencimento: vem.length ? vem[vem.length - 1].vencimento : null,
    fixos,
    fixosQueFaltam: previsao?.fixosQueFaltam ?? [],
    entradas,
    faltaEntrar,
    fica,
  };
}

// Para onde vai a fatura: as compras das faturas que vêm, somadas por
// categoria (todos os cartões juntos), da maior para a menor. Depois das
// `max` maiores, o resto vira "Outras".
// Devolve [{ categoria, valor, compras, pct }]
export function faturaPorCategoria(faturas, max = 5) {
  const porNome = new Map();
  let total = 0;
  for (const f of faturas)
    for (const i of f.itens) {
      const nome = i.categoria ?? "Sem categoria";
      const c = porNome.get(nome) ?? { categoria: nome, centavos: 0, compras: 0 };
      c.centavos += centavos(i.valor);
      c.compras += 1;
      total += centavos(i.valor);
      porNome.set(nome, c);
    }
  const lista = [...porNome.values()].sort(
    (a, b) => b.centavos - a.centavos || a.categoria.localeCompare(b.categoria, "pt-BR"),
  );
  const maiores = lista.slice(0, max);
  const resto = lista.slice(max);
  if (resto.length)
    maiores.push({
      categoria: "Outras",
      centavos: resto.reduce((s, c) => s + c.centavos, 0),
      compras: resto.reduce((s, c) => s + c.compras, 0),
    });
  return maiores.map((c) => ({
    categoria: c.categoria,
    valor: c.centavos / 100,
    compras: c.compras,
    pct: total ? c.centavos / total : 0,
  }));
}

// O que já está comprometido nas faturas seguintes (parcelas e compras já
// lançadas para depois), juntando os cartões pelo mês do vencimento.
// Devolve [{ mes: "AAAA-MM", valor, itens: [{ descricao, parcela,
//           totalParcelas, valor }] }]
export function comprometidoPorMes(faturas) {
  const vem = new Set(faturasQueVem(faturas).map((f) => f.chave));
  const meses = new Map();
  for (const f of faturas) {
    if (vem.has(f.chave)) continue;
    const m = meses.get(f.mesReferencia) ?? { mes: f.mesReferencia, centavos: 0, itens: [] };
    m.centavos += centavos(f.valor);
    for (const i of f.itens)
      m.itens.push({
        descricao: i.descricao,
        parcela: i.parcela,
        totalParcelas: i.totalParcelas,
        valor: i.valor,
      });
    meses.set(f.mesReferencia, m);
  }
  return [...meses.values()]
    .sort((a, b) => a.mes.localeCompare(b.mes))
    .map(({ centavos: c, ...m }) => ({ ...m, valor: c / 100 }));
}
