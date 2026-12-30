import { beforeEach, describe, expect, it, vi } from "vitest";
import { criarBancoFalso } from "./bancoFalso";

const local = vi.hoisted(() => ({ dados: null, apagou: 0 }));
const conexao = vi.hoisted(() => ({ banco: null }));
vi.mock("../banco", () => conexao);
vi.mock("../antigo", () => ({
  lerDoNavegador: async () => local.dados,
  apagarDoNavegador: async () => {
    local.dados = null;
    local.apagou++;
  },
}));

const atividade = (id, real = 0) => ({
  id, titulo: "t", projeto: "Ipê", inicio: null, fim: null, pct: 0, estimado: 10, real,
});
const importacao = (dia, hora = "10:00", id = "1", real = 0) => ({
  dia, quando: `${dia}T${hora}`, arquivo: "x.csv", atividades: [atividade(id, real)],
});

let g;
beforeEach(async () => {
  conexao.banco = criarBancoFalso();
  local.dados = null;
  local.apagou = 0;
  vi.resetModules();
  g = await import("../guardado");
});

describe("Importações na conta", () => {
  it("sem nada, só os cadastros", async () => {
    expect(await g.buscarAtividades("a")).toEqual({
      atual: null, projetos: [], sprints: [], metas: [], competencias: [], ciclo: [], lembretes: [],
    });
  });

  it("última, anterior e quantas semanas faltam para o ritmo", async () => {
    await g.guardar([importacao("2027-01-06"), importacao("2026-12-30")]);
    const d = await g.buscarAtividades("a");
    expect([d.atual.dia, d.anterior.dia, d.ritmo, d.semanas]).toEqual(["2027-01-06", "2026-12-30", null, 3]);
  });

  it("com quatro semanas, calcula o ritmo", async () => {
    await g.guardar([
      importacao("2026-12-01"),
      importacao("2026-12-07", "10:00", "1", 10),
      importacao("2027-01-06", "10:00", "1", 32),
    ]);
    const d = await g.buscarAtividades("a");
    expect(d.semanas).toBe(0);
    expect(d.ritmo).toBeCloseTo(1); // 22 h em 22 dias úteis, a partir de 07/12
  });

  it("no mesmo dia fica a mais nova, e a tela não usa a que estava na memória", async () => {
    await g.guardar([importacao("2027-01-06", "10:00", "velha")]);
    await g.buscarAtividades("a");
    await g.guardar([importacao("2027-01-06", "09:00", "atrasada")]);
    expect((await g.buscarUltima("a")).atividades[0].id).toBe("velha");
    await g.guardar([importacao("2027-01-06", "11:00", "nova")]);
    expect((await g.buscarUltima("a")).atividades[0].id).toBe("nova");
  });

  it("gravar uma lista não baixa as importações de novo", async () => {
    await g.guardar([importacao("2027-01-06")]);
    await g.buscarAtividades("a");
    await g.fixar("a", "1", true);
    expect((await g.buscarAtividades("a")).fixadas).toEqual(["1"]);
    expect(conexao.banco.chamadas.filter((c) => c === "ver_importacoes")).toHaveLength(1);
  });
});

describe("Listas em dois computadores", () => {
  it("quem grava depois não apaga o que o outro gravou", async () => {
    await g.mudarCadastro("a", "metas", (l) => [...l, "daqui"]);
    const { lista, versao } = (await conexao.banco.rpc("abrir")).data.listas.metas;
    await conexao.banco.rpc("gravar_lista", {
      p_nome: "metas", p_lista: [...lista, "do outro"], p_versao: versao,
    });
    await g.mudarCadastro("a", "metas", (l) => [...l, "daqui de novo"]);
    expect((await g.buscarAtividades("a")).metas).toEqual(["daqui", "do outro", "daqui de novo"]);
  });

  it("falha do banco chega à tela", async () => {
    conexao.banco.falhar = "gravar_lista";
    await expect(g.fixar("a", "1", true)).rejects.toThrow("sem internet");
  });
});

describe("Do navegador para a conta", () => {
  const meta = (id, nome) => ({ id, nome });
  const antigos = () => ({
    importacoes: Array.from({ length: 25 }, (_, i) => importacao(`2026-12-${String(i + 1).padStart(2, "0")}`)),
    listas: { fixadas: ["7"], metas: [meta("m1", "Daqui"), meta("m2", "Repetida")] },
  });

  it("leva tudo, sem trocar o que já está na conta, e apaga do navegador", async () => {
    await g.mudarCadastro("a", "metas", () => [meta("m9", "Repetida")]);
    local.dados = antigos();
    expect(await g.trazerDoNavegador("a")).toBe(true);
    const tudo = await g.buscarTudo("a");
    expect(tudo.importacoes).toHaveLength(25);
    expect(tudo.fixadas).toEqual(["7"]);
    expect(tudo.metas.map((m) => m.id)).toEqual(["m9", "m1"]);
    expect(local.apagou).toBe(1);
    expect(await g.trazerDoNavegador("a")).toBe(false);
  });

  it.each(["guardar_importacoes", "gravar_lista", "abrir"])(
    "se %s falhar, nada sai do navegador",
    async (funcao) => {
      local.dados = antigos();
      conexao.banco.falhar = funcao;
      await expect(g.trazerDoNavegador("a")).rejects.toThrow();
      expect(local.apagou).toBe(0);
      conexao.banco.falhar = null;
      expect(await g.trazerDoNavegador("a")).toBe(true);
      expect((await g.buscarTudo("a")).importacoes).toHaveLength(25);
    },
  );
});
