import { describe, expect, it } from "vitest";
import { TIPOS, sinal, textoParcela, valorNaConta } from "../lancamentos";
import { saldosDasCarteiras } from "../carteira";

describe("sinal", () => {
  // Defeito corrigido na reorganização (dez/2026): resgate e provento
  // apareciam como saída na lista de Transações, nos totais do dia e no CSV
  it("resgate e provento são dinheiro entrando, como na Carteira", () => {
    expect(sinal({ tipo: "resgate" })).toBe(1);
    expect(sinal({ tipo: "provento" })).toBe(1);
    expect(sinal({ tipo: "aporte" })).toBe(-1);
  });

  it("todo tipo do banco tem nome na tela e um sinal", () => {
    for (const tipo of Object.keys(TIPOS)) expect([1, 0, -1]).toContain(sinal({ tipo }));
    expect(TIPOS.provento).toBe("Provento");
  });

  it("concorda com o saldo das carteiras (utils/carteira.js)", () => {
    const carteira = { id: 1, saldo_inicial: 0 };
    for (const tipo of ["entrada", "saida", "aporte", "resgate", "provento", "pagamento_fatura"]) {
      const l = { tipo, valor: 10, carteira_id: 1, data: "2026-12-01" };
      const { total } = saldosDasCarteiras([carteira], [l], "2026-12");
      expect(Math.sign(total), tipo).toBe(sinal(l));
    }
  });
});

describe("valorNaConta (imposto no resgate)", () => {
  it("no resgate, o bruto menos o imposto, no centavo", () => {
    expect(valorNaConta({ tipo: "resgate", valor: "1000.00", imposto: "30.10" })).toBe(969.9);
    expect(valorNaConta({ tipo: "resgate", valor: 0.3, imposto: 0.1 })).toBe(0.2);
  });

  it("sem imposto, ou fora do resgate, o próprio valor", () => {
    expect(valorNaConta({ tipo: "resgate", valor: "500", imposto: null })).toBe(500);
    expect(valorNaConta({ tipo: "resgate", valor: 500 })).toBe(500);
    expect(valorNaConta({ tipo: "saida", valor: 80, imposto: 5 })).toBe(80);
  });

  it("a conta recebe o líquido nos saldos das carteiras", () => {
    const carteira = { id: 1, saldo_inicial: 100 };
    const l = { tipo: "resgate", valor: 1000, imposto: 30, carteira_id: 1, data: "2026-12-01" };
    const { total, carteiras } = saldosDasCarteiras([carteira], [l], "2026-12");
    expect(total).toBe(1070);
    // Resgate não é entrada do mês, com ou sem imposto
    expect(carteiras[0].entradasMes).toBe(0);
  });
});

describe("textoParcela", () => {
  it("parcela/total, ou vazio fora de compra parcelada", () => {
    expect(textoParcela({ parcela: 2, compras_parceladas: { total_parcelas: 10 } })).toBe("2/10");
    expect(textoParcela({ parcela: 2 })).toBe("2/?");
    expect(textoParcela({})).toBe("");
  });
});
