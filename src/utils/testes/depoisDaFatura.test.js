import { describe, expect, it } from "vitest";
import {
  comprometidoPorMes,
  depoisDaFatura,
  faturaPorCategoria,
  faturasQueVem,
} from "../depoisDaFatura";

// Como proximasFaturas (utils/cartao.js) devolve: em ordem de vencimento
const fatura = (cartaoId, vencimento, status, itens) => ({
  chave: `${cartaoId}-${vencimento}`,
  cartaoId,
  cartao: cartaoId === 1 ? "Cartão Roxo" : "Cartão Verde",
  mesReferencia: vencimento.slice(0, 7),
  vencimento,
  status,
  valor: itens.reduce((s, i) => s + i.valor, 0),
  compras: itens.length,
  itens,
});
const item = (descricao, categoria, valor, parcela = null, totalParcelas = null) => ({
  descricao,
  categoria,
  valor,
  parcela,
  totalParcelas,
});

const faturas = [
  fatura(1, "2026-12-10", "fechada", [item("Mercado", "Mercado", 300.1)]),
  fatura(2, "2026-12-15", "aberta", [item("Jantar", "Restaurantes", 120)]),
  fatura(1, "2027-01-10", "aberta", [
    item("Mercado", "Mercado", 200.2),
    item("Geladeira", "Casa", 389.9, 4, 10),
  ]),
  fatura(1, "2027-02-10", "aberta", [item("Geladeira", "Casa", 389.9, 5, 10)]),
  fatura(2, "2027-02-15", "aberta", [item("Celular", "Casa", 449.83, 2, 6)]),
];

describe("faturasQueVem", () => {
  it("de cada cartão: as fechadas e atrasadas e a primeira aberta", () => {
    expect(faturasQueVem(faturas).map((f) => f.chave)).toEqual([
      "1-2026-12-10",
      "2-2026-12-15",
      "1-2027-01-10",
    ]);
  });
});

describe("depoisDaFatura", () => {
  const previsao = {
    fixos: 166.2,
    fixosQueFaltam: [{ nome: "Luz e água", valor: 166.2 }],
    faltaEntrar: [{ nome: "Salário", valor: 1000 }],
  };

  it("conta hoje − faturas que vêm − fixos que faltam + o que vai entrar, no centavo", () => {
    const c = depoisDaFatura({ contaHoje: 2900.98, faturas, previsao });
    expect(c.fatura).toBe(1010.2);
    expect(c.fixos).toBe(166.2);
    expect(c.entradas).toBe(1000);
    expect(c.fica).toBe(2724.58);
    expect(c.vencimento).toBe("2027-01-10");
    expect(c.faturas).toHaveLength(3);
  });

  it("fatura maior que a conta: fica negativo", () => {
    const c = depoisDaFatura({ contaHoje: 500, faturas, previsao: null });
    expect(c.fica).toBe(-510.2);
    expect(c.fixosQueFaltam).toEqual([]);
    expect(c.faltaEntrar).toEqual([]);
  });

  it("sem fatura a pagar: nenhuma fatura e vencimento vazio", () => {
    const c = depoisDaFatura({ contaHoje: 100, faturas: [], previsao });
    expect(c.faturas).toEqual([]);
    expect(c.vencimento).toBe(null);
  });
});

describe("faturaPorCategoria", () => {
  it("soma por categoria, da maior para a menor, com a parte de cada uma", () => {
    const r = faturaPorCategoria(faturasQueVem(faturas));
    expect(r.map((c) => [c.categoria, c.valor, c.compras])).toEqual([
      ["Mercado", 500.3, 2],
      ["Casa", 389.9, 1],
      ["Restaurantes", 120, 1],
    ]);
    expect(r.reduce((s, c) => s + c.pct, 0)).toBeCloseTo(1);
  });

  it("depois das maiores, o resto vira Outras; sem categoria tem nome", () => {
    const f = [
      fatura(1, "2027-01-10", "aberta", [
        item("a", "A", 50),
        item("b", "B", 40),
        item("c", null, 10),
      ]),
    ];
    expect(faturaPorCategoria(f, 1).map((c) => [c.categoria, c.valor])).toEqual([
      ["A", 50],
      ["Outras", 50],
    ]);
    expect(faturaPorCategoria(f).at(-1).categoria).toBe("Sem categoria");
  });
});

describe("comprometidoPorMes", () => {
  it("as faturas seguintes, juntando os cartões pelo mês do vencimento", () => {
    expect(comprometidoPorMes(faturas)).toEqual([
      {
        mes: "2027-02",
        valor: 839.73,
        itens: [
          { descricao: "Geladeira", parcela: 5, totalParcelas: 10, valor: 389.9 },
          { descricao: "Celular", parcela: 2, totalParcelas: 6, valor: 449.83 },
        ],
      },
    ]);
  });

  it("sem faturas seguintes: lista vazia", () => {
    expect(comprometidoPorMes(faturas.slice(0, 3))).toEqual([]);
  });
});
