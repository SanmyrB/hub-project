import { beforeEach, describe, expect, it, vi } from "vitest";
import { banco, zerarBanco } from "./supabaseFalso";

vi.mock("../connectionLogin", async () =>
  (await import("./supabaseFalso")).conexaoFalsa,
);
vi.mock("../espacoAtivo", async () =>
  (await import("./supabaseFalso")).espacoAtivoFalso,
);

const { limparCache } = await import("../cache");
const { criarCompraParcelada, criarLancamentosRepetidos } = await import(
  "../searchData"
);

// O que foi gravado em cada tabela, na ordem
const gravado = (tabela) =>
  banco.consultas.filter((q) => q.tabela === tabela && q.metodo === "insert");

beforeEach(() => {
  zerarBanco();
  limparCache();
});

describe("compra antiga (parcela atual)", () => {
  const base = {
    data: "2026-09-15",
    descricao: "Geladeira nova",
    tipo: "saida",
    forma_pagamento: "credito",
    categoria_id: 1,
    carteira_id: null,
    cartao_id: 2,
  };

  it("só da parcela da próxima fatura em diante; a compra guarda o total", async () => {
    await criarCompraParcelada({
      ...base,
      valorTotal: 3899,
      parcelas: 10,
      primeira: 4,
      diaFechamento: 3,
    });
    const [compra] = gravado("compras_parceladas");
    expect(compra.dados).toMatchObject({ valor_total: 3899, total_parcelas: 10 });
    const [parcelas] = gravado("lancamentos");
    expect(parcelas.dados.map((l) => [l.parcela, l.data, l.valor])).toEqual([
      [4, "2026-12-15", 389.9],
      [5, "2027-01-15", 389.9],
      [6, "2027-02-15", 389.9],
      [7, "2027-03-15", 389.9],
      [8, "2027-04-15", 389.9],
      [9, "2027-05-15", 389.9],
      [10, "2027-06-15", 389.9],
    ]);
  });

  it("sem primeira: todas as parcelas, como antes", async () => {
    await criarCompraParcelada({ ...base, valorTotal: 100, parcelas: 3 });
    const [parcelas] = gravado("lancamentos");
    expect(parcelas.dados.map((l) => [l.parcela, l.valor])).toEqual([
      [1, 33.34],
      [2, 33.33],
      [3, 33.33],
    ]);
  });
});

describe("repetir todo mês", () => {
  it("um lançamento comum por data, todos de uma vez, no espaço em uso", async () => {
    const n = await criarLancamentosRepetidos(
      { tipo: "saida", valor: 55.9, descricao: "Streaming", data: "ignorada" },
      ["2026-12-28", "2027-01-28", "2027-02-28"],
    );
    expect(n).toBe(3);
    const escritas = gravado("lancamentos");
    expect(escritas).toHaveLength(1);
    expect(escritas[0].dados).toEqual([
      { tipo: "saida", valor: 55.9, descricao: "Streaming", data: "2026-12-28", espaco_id: banco.espaco },
      { tipo: "saida", valor: 55.9, descricao: "Streaming", data: "2027-01-28", espaco_id: banco.espaco },
      { tipo: "saida", valor: 55.9, descricao: "Streaming", data: "2027-02-28", espaco_id: banco.espaco },
    ]);
  });
});
