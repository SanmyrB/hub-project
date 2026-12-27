// Lembrar a categoria pela descrição (plano de ação 5.5): a categoria da
// última vez que a mesma descrição apareceu nos lançamentos.
import { describe, expect, it } from "vitest";
import {
  aplicarLembranca,
  categoriaLembrada,
  chaveDaDescricao,
  desdeDaLembranca,
  montarLembranca,
} from "../lembrarCategoria";

const CATEGORIAS = [
  { id: 1, nome: "Mercado", tipo: "saida" },
  { id: 2, nome: "Salário", tipo: "entrada" },
  { id: 3, nome: "Restaurantes", tipo: "saida" },
  { id: 5, nome: "Transporte", tipo: "saida" },
];
const lanc = (descricao, tipo, categoria_id, data) => ({ descricao, tipo, categoria_id, data });

describe("desde quando a lembrança olha", () => {
  it("o 1º dia do mês, 12 meses antes, o mesmo no mês inteiro", () => {
    expect(desdeDaLembranca("2026-12-27")).toBe("2025-12-01");
    expect(desdeDaLembranca("2026-12-01")).toBe("2025-12-01");
    expect(desdeDaLembranca("2027-01-15")).toBe("2026-01-01");
  });
});

describe("a mesma descrição", () => {
  it("sem datas, horas, números, acento e maiúscula", () => {
    expect(chaveDaDescricao("COMPRA CARTAO 12/12 PADARIA PÃO QUENTE")).toBe(
      chaveDaDescricao("Compra cartão 03/11 14:22 Padaria Pao Quente"),
    );
    expect(chaveDaDescricao("PIX ENVIADO 123.456.789-00 JOAO")).toBe("pix enviado joao");
    expect(chaveDaDescricao("Uber")).toBe(chaveDaDescricao("  uber "));
  });
});

describe("montarLembranca", () => {
  it("vale a categoria do lançamento mais recente de cada descrição", () => {
    const l = montarLembranca([
      lanc("PADARIA PAO QUENTE", "saida", 1, "2026-10-03"),
      lanc("PADARIA PAO QUENTE", "saida", 3, "2026-11-17"),
      lanc("PADARIA PAO QUENTE", "saida", 1, "2026-11-02"),
    ]);
    expect(l.get("saida|padaria pao quente")).toEqual({ categoriaId: 3, data: "2026-11-17" });
  });

  it("entrada e saída com a mesma descrição são lembranças separadas", () => {
    const l = montarLembranca([
      lanc("PIX JOAO", "entrada", 2, "2026-11-01"),
      lanc("PIX JOAO", "saida", 1, "2026-11-02"),
    ]);
    expect(l.get("entrada|pix joao").categoriaId).toBe(2);
    expect(l.get("saida|pix joao").categoriaId).toBe(1);
  });

  it("sem categoria, transferência, aporte e descrição vazia não entram", () => {
    const l = montarLembranca([
      lanc("Feira", "saida", null, "2026-11-01"),
      lanc("Para a reserva", "transferencia", 1, "2026-11-01"),
      lanc("Tesouro", "aporte", 1, "2026-11-01"),
      lanc("12/12", "saida", 1, "2026-11-01"),
      lanc(null, "saida", 1, "2026-11-01"),
    ]);
    expect(l.size).toBe(0);
    expect(montarLembranca(undefined).size).toBe(0);
  });
});

describe("categoriaLembrada", () => {
  const l = montarLembranca([
    lanc("Uber", "saida", 5, "2026-12-12"),
    lanc("Academia", "saida", 9, "2026-12-02"), // categoria desativada
    lanc("Empresa Exemplo", "entrada", "2", "2026-12-04"), // id em texto
  ]);

  it("a categoria da última vez, com o id da lista de categorias", () => {
    expect(categoriaLembrada(l, "UBER", "saida", CATEGORIAS)).toEqual({ categoriaId: 5, data: "2026-12-12" });
    expect(categoriaLembrada(l, "Empresa Exemplo", "entrada", CATEGORIAS)).toEqual({ categoriaId: 2, data: "2026-12-04" });
  });

  it("nada se a categoria não está mais ativa, se o tipo é outro ou se a descrição é nova", () => {
    expect(categoriaLembrada(l, "Academia", "saida", CATEGORIAS)).toBeNull();
    expect(categoriaLembrada(l, "Uber", "entrada", CATEGORIAS)).toBeNull();
    expect(categoriaLembrada(l, "Uber Eats", "saida", CATEGORIAS)).toBeNull();
    expect(categoriaLembrada(null, "Uber", "saida", CATEGORIAS)).toBeNull();
  });
});

describe("Nova transação: a categoria segue a descrição", () => {
  const l = montarLembranca([lanc("Uber", "saida", 5, "2026-12-12")]);
  const form = (campos) => ({ descricao: "", tipo: "saida", categoria_id: "", lembrada: null, ...campos });

  it("achou a descrição: a categoria da última vez, em texto, e de onde veio", () => {
    expect(aplicarLembranca(form({ descricao: "Uber" }), l, CATEGORIAS)).toMatchObject({
      categoria_id: "5",
      lembrada: { categoriaId: 5, data: "2026-12-12" },
    });
  });

  it("deixou de achar: volta para Selecione", () => {
    const lembrou = aplicarLembranca(form({ descricao: "Uber" }), l, CATEGORIAS);
    expect(aplicarLembranca({ ...lembrou, descricao: "Uber Eats" }, l, CATEGORIAS)).toMatchObject({
      categoria_id: "",
      lembrada: null,
    });
  });

  it("a categoria que a pessoa escolheu fica", () => {
    const escolhida = form({ descricao: "Uber", categoria_id: "3" });
    expect(aplicarLembranca(escolhida, l, CATEGORIAS)).toBe(escolhida);
  });

  it("descrição nova ou sem lembrança: não muda nada", () => {
    const nova = form({ descricao: "Cinema" });
    expect(aplicarLembranca(nova, l, CATEGORIAS)).toBe(nova);
    const semLembranca = form({ descricao: "Uber" });
    expect(aplicarLembranca(semLembranca, null, CATEGORIAS)).toBe(semLembranca);
  });
});
