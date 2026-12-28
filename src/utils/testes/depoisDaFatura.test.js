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
  it("as que vencem no próximo mês de vencimento, de todos os cartões", () => {
    expect(faturasQueVem(faturas).map((f) => f.chave)).toEqual([
      "1-2026-12-10",
      "2-2026-12-15",
    ]);
  });

  it("dois cartões com fechamentos diferentes: só as do próximo vencimento", () => {
    // Dados dele em 28/12/2026: o Nubank fechou em 17/12 e já tem a
    // aberta de fevereiro; o Santander ainda está na aberta de janeiro
    const f = [
      fatura(2, "2027-01-10", "fechada", [item("Curso", "Cursos", 269)]),
      fatura(1, "2027-01-10", "aberta", [item("Compras", "Compras", 934.76)]),
      fatura(2, "2027-02-10", "aberta", [item("Curso", "Cursos", 269)]),
      fatura(1, "2027-02-10", "aberta", [item("Geladeira", "Casa", 381.53)]),
    ];
    const c = depoisDaFatura({ contaHoje: 847.26, faturas: f, previsao: null });
    expect(c.fatura).toBe(1203.76);
    expect(c.vencimento).toBe("2027-01-10");
    expect(comprometidoPorMes(f).map((m) => [m.mes, m.valor])).toEqual([
      ["2027-02", 650.53],
    ]);
  });

  it("a atrasada entra junto com as do próximo mês", () => {
    const f = [
      fatura(1, "2026-11-10", "atrasada", [item("a", "A", 100)]),
      fatura(1, "2026-12-10", "fechada", [item("b", "B", 50)]),
      fatura(1, "2027-01-10", "aberta", [item("c", "C", 30)]),
    ];
    expect(faturasQueVem(f).map((x) => x.chave)).toEqual([
      "1-2026-11-10",
      "1-2026-12-10",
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
    expect(c.fatura).toBe(420.1);
    expect(c.fixos).toBe(166.2);
    expect(c.entradas).toBe(1000);
    expect(c.fica).toBe(3314.68);
    expect(c.vencimento).toBe("2026-12-15");
    expect(c.faturas).toHaveLength(2);
  });

  it("fatura maior que a conta: fica negativo", () => {
    const c = depoisDaFatura({ contaHoje: 400, faturas, previsao: null });
    expect(c.fica).toBe(-20.1);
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
      ["Mercado", 300.1, 1],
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
        mes: "2027-01",
        valor: 590.1,
        itens: [
          { descricao: "Mercado", parcela: null, totalParcelas: null, valor: 200.2 },
          { descricao: "Geladeira", parcela: 4, totalParcelas: 10, valor: 389.9 },
        ],
      },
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
    expect(comprometidoPorMes(faturas.slice(0, 2))).toEqual([]);
  });
});
