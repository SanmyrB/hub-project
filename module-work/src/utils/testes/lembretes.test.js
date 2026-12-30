import { describe, expect, it } from "vitest";
import { lerCopia, montarCopia } from "../copia";
import { QuadroCheio, devolver, escrever, juntarLembretes, retirar } from "../lembretes";

const L = (id, texto = id) => ({ id, texto, dia: "2027-01-06" });

describe("Lembretes", () => {
  it("o novo entra na frente, sem espaços nas pontas", () => {
    expect(escrever([L("a")], { id: "b", texto: "  Ligar \n", dia: "2027-01-07" })).toEqual([
      { id: "b", texto: "Ligar", dia: "2027-01-07" },
      L("a"),
    ]);
  });

  it("mudar mantém o lugar e o dia; vazio não muda nada", () => {
    const dois = [L("a"), L("b")];
    expect(escrever(dois, { id: "b", texto: "novo", dia: "2027-02-01" })).toEqual([L("a"), L("b", "novo")]);
    expect(escrever(dois, { id: "b", texto: "  ", dia: "2027-02-01" })).toBe(dois);
  });

  it("desfazer devolve para o mesmo lugar, uma vez só", () => {
    const tres = [L("a"), L("b"), L("c")];
    const sem = retirar(tres, "b");
    expect(sem.map((l) => l.id)).toEqual(["a", "c"]);
    expect(devolver(sem, L("b"), 1)).toEqual(tres);
    expect(devolver(tres, L("b"), 1)).toBe(tres);
  });

  it("no máximo cinco: com o quadro cheio, só dá para mudar", () => {
    const cinco = ["a", "b", "c", "d", "e"].map((id) => L(id));
    expect(() => escrever(cinco, { id: "f", texto: "x", dia: "2027-01-07" })).toThrow(QuadroCheio);
    expect(() => devolver(cinco, L("f"), 0)).toThrow(QuadroCheio);
    expect(escrever(cinco, { id: "e", texto: "x", dia: "2027-01-07" })[4].texto).toBe("x");
    expect(juntarLembretes(cinco.slice(1), [L("f"), L("g")]).map((l) => l.id)).toEqual(["b", "c", "d", "e", "f"]);
  });

  it("a cópia leva os lembretes, aceita as antigas e recusa os quebrados", () => {
    const copia = (extra) => lerCopia(montarCopia({ importacoes: [], ...extra }));
    expect(copia({ lembretes: [L("a")] }).lembretes).toEqual([L("a")]);
    expect(copia({}).lembretes).toEqual([]);
    expect(() => copia({ lembretes: [{ id: "a" }] })).toThrow("incompleta");
    expect(juntarLembretes([L("a")], [L("a", "outro"), L("b")])).toEqual([L("a"), L("b")]);
  });
});
