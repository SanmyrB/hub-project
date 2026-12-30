import { describe, expect, it } from "vitest";
import {
  comPaineis,
  destinoDeQuemEntrou,
  diaDe,
  jaPediu,
  liberados,
  nomeDaSituacao,
  porPedir,
  separarPedidos,
  temModulo,
  textoDoModulo,
} from "../modulos";

const m = (id, situacao = null) => ({ id, nome: id, situacao });

describe("módulos do hub", () => {
  it("só conta como liberado o que o administrador liberou", () => {
    expect(temModulo([m("financas", "liberado")], "financas")).toBe(true);
    expect(temModulo([m("financas", "pedido")], "financas")).toBe(false);
    expect(temModulo([m("financas", "recusado")], "financas")).toBe(false);
    expect(temModulo([m("financas")], "financas")).toBe(false);
    expect(temModulo([m("condominio", "liberado")], "financas")).toBe(false);
    expect(temModulo(null, "financas")).toBe(false);
  });

  it("conta nova ainda não pediu nada", () => {
    expect(jaPediu([m("financas"), m("condominio")])).toBe(false);
    expect(jaPediu([m("financas", "pedido"), m("condominio")])).toBe(true);
  });

  it("módulo novo, sem texto no app, não quebra a tela", () => {
    expect(textoDoModulo("outro")).toBe("");
    expect(nomeDaSituacao(null)).toBe("");
  });

  it("leva quem entrou para o lugar certo", () => {
    const [f, c] = ["financas", "condominio"];
    expect(destinoDeQuemEntrou([m(f, "liberado")])).toBe("/home");
    expect(destinoDeQuemEntrou([m(f, "liberado"), m(c)])).toBe("/home");
    expect(destinoDeQuemEntrou([m(f), m(c, "liberado")])).toBe("/condominio");
    expect(destinoDeQuemEntrou([m(f, "liberado"), m(c, "liberado")])).toBe("/modulos");
    expect(destinoDeQuemEntrou([m("trabalho", "liberado")])).toBe("/trabalho");
    expect(destinoDeQuemEntrou([m(f, "pedido"), m(c)])).toBe("/acesso");
    expect(destinoDeQuemEntrou([m(f), m(c)], true)).toBe("/pedidos");
  });

  it("quem guardou um painel como morador", () => {
    const P = [{ codigo: "abc", nome: "Prédio" }];
    const so = comPaineis([m("financas"), m("condominio")], P);
    expect(liberados(so)).toMatchObject([{ nome: "Prédio", papel: "Morador", rota: "/painel/abc" }]);
    expect(destinoDeQuemEntrou(so)).toBe("/modulos");
    expect(destinoDeQuemEntrou(so, true)).toBe("/pedidos");
    expect(destinoDeQuemEntrou(comPaineis([m("financas", "liberado")], P))).toBe("/modulos");
    // guardar o painel não dá o módulo do síndico
    expect(temModulo(so, "condominio")).toBe(false);
  });

  it("módulo liberado sem tela no app não aparece para abrir", () => {
    expect(liberados([m("outro", "liberado")])).toEqual([]);
    expect(liberados(undefined)).toEqual([]);
  });

  it("só oferece pedir o que ainda não foi pedido", () => {
    expect(porPedir([m("a", "recusado"), m("b", "liberado"), m("c")]).map((x) => x.id)).toEqual(["c"]);
  });

  it("mostra o dia no horário de Brasília", () => {
    expect(diaDe("2026-12-29T01:30:00Z")).toBe("28/12/2026");
  });

  it("separa os pedidos em aberto dos respondidos", () => {
    const { abertos, respondidos } = separarPedidos([
      m("a", "pedido"),
      m("b", "recusado"),
      m("c", "liberado"),
    ]);
    expect(abertos.map((p) => p.id)).toEqual(["a"]);
    expect(respondidos.map((p) => p.id)).toEqual(["b", "c"]);
  });
});
