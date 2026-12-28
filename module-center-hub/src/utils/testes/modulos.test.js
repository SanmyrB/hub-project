import { describe, expect, it } from "vitest";
import {
  diaDe,
  jaPediu,
  nomeDaSituacao,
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
