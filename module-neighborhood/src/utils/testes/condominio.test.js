import { describe, expect, it, vi } from "vitest";
import {
  comTaxa,
  fraseDoPainel,
  gastosPorCategoria,
  hoje,
  lerRetido,
  lerUnidades,
  lerValor,
  linkDoPainel,
  linkDoWhatsApp,
  mensagemDoMes,
  mesParaAvisar,
  mesesDe,
  mesmoNome,
} from "../condominio";

// No GitHub não há .env.local: sem isto, o cliente do Supabase não abre
vi.mock("../../../../module-finance/src/services/connectionLogin", () => ({
  supabase: { auth: { onAuthStateChange: () => {} } },
}));

// brl usa espaço que não quebra entre o R$ e o número
const limpo = (t) => t.replace(/\u00a0/g, " ");

describe("condomínio", () => {
  it("o dia é o de Brasília", () => {
    expect(hoje(new Date("2027-01-01T01:30:00Z"))).toBe("2026-12-31");
  });

  it("meses de um até o outro, na virada do ano", () => {
    expect(mesesDe("2026-11", "2027-01")).toEqual(["2026-11", "2026-12", "2027-01"]);
    expect(mesesDe("2026-12", "2026-11")).toEqual([]);
  });

  it("lê unidades por vírgula, ponto e vírgula ou coladas do Excel", () => {
    expect(lerUnidades("101, 102;103\r\n104\n\n 201 ,").unidades).toEqual([
      "101", "102", "103", "104", "201",
    ]);
    expect(lerUnidades("1a, 1A, 2").repetidas).toEqual(["1A"]);
    expect(lerUnidades("  ").unidades).toEqual([]);
  });

  it("valor precisa ser maior que zero", () => {
    expect(lerValor("109,50")).toBe(109.5);
    for (const v of ["", "0", "0,001", "-5", "abc"]) expect(lerValor(v)).toBeNull();
  });

  it("soma os gastos da mesma categoria", () => {
    expect(
      gastosPorCategoria([
        { categoria: "Água", valor: 200 },
        { categoria: "Limpeza", valor: 120 },
        { categoria: "Limpeza", valor: 120 },
      ])[0],
    ).toEqual({ categoria: "Limpeza", valor: 240 });
  });

  it("frase do painel no mês atual, no passado e sem gastos", () => {
    expect(limpo(fraseDoPainel({ mes: "2026-11", saiu: 1131 }))).toBe(
      "Em novembro, o condomínio gastou R$ 1.131,00",
    );
    expect(fraseDoPainel({ mes: "2026-12", saiu: 10, atual: true })).toContain("já gastou");
    expect(fraseDoPainel({ mes: "2026-12", saiu: 0, atual: true })).toBe(
      "Nenhum gasto em dezembro até agora",
    );
  });

  it("a mensagem traz os totais e o link, e nada sobre atrasos", () => {
    const dados = {
      mes: "2026-12",
      entrou: 1322.4,
      saiu: 480,
      caixa: 2531.4,
      saidas: [{ categoria: "Limpeza", valor: 480 }],
      link: "https://site/painel/abc",
    };
    const texto = limpo(mensagemDoMes({ ...dados, falta: 328.5 }));
    expect(texto).toContain("Contas de dezembro do condomínio:");
    expect(texto).toContain("O maior gasto foi com Limpeza: R$ 480,00.");
    expect(texto).toContain("https://site/painel/abc");
    expect(texto).not.toMatch(/328|falta|atras/i);
    expect(mensagemDoMes({ ...dados, ate: "2026-12-28" })).toContain(", até 28/12:");
    expect(mensagemDoMes({ ...dados, saidas: [] })).not.toContain("maior gasto");
  });

  it("apagar pede o nome do condomínio", () => {
    expect(mesmoNome(" prédio azul ", "Prédio Azul")).toBe(true);
    expect(mesmoNome("Prédio", "Prédio Azul")).toBe(false);
    expect(mesmoNome("", "Prédio Azul")).toBe(false);
  });

  it("retido pela imobiliária: vazio é zero e nunca chega ao valor", () => {
    expect(lerRetido("", 109.5)).toBe(0);
    expect(lerRetido("9,50", 109.5)).toBe(9.5);
    for (const v of ["109,50", "200", "-1", "abc"]) expect(lerRetido(v, 109.5)).toBeNull();
  });

  it("a taxa entra nos gastos sem dizer quantos pagaram", () => {
    const agua = { categoria: "Água", valor: 100 };
    const lista = comTaxa([agua], { valor: 114 });
    expect(lista.map((s) => s.valor)).toEqual([114, 100]);
    expect(lista[0].descricao).toBe("");
    expect(comTaxa([agua], { valor: 0 })).toEqual([agua]);
    expect(comTaxa([agua], undefined)).toEqual([agua]);
  });

  it("lembrete do mês fechado: do dia 1 ao 10, uma vez por mês", () => {
    const dados = { dia: "2027-01-03", comeca: "2026-12-01", avisado: null };
    expect(mesParaAvisar(dados)).toBe("2026-12");
    expect(mesParaAvisar({ ...dados, dia: "2027-01-11" })).toBeNull();
    expect(mesParaAvisar({ ...dados, avisado: "2026-12" })).toBeNull();
    expect(mesParaAvisar({ ...dados, dia: "2027-02-01", avisado: "2026-12" })).toBe("2027-01");
    expect(mesParaAvisar({ ...dados, comeca: "2027-01-01" })).toBeNull();
  });

  it("links", () => {
    expect(linkDoPainel("abc", "https://site")).toBe("https://site/painel/abc");
    expect(linkDoWhatsApp("a b&c\nd")).toBe("https://wa.me/?text=a%20b%26c%0Ad");
  });
});
