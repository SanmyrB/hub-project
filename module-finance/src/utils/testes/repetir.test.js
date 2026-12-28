import { describe, expect, it } from "vitest";
import { MAX_MESES_DE_REPETICAO, datasDaRepeticao } from "../repetir";

describe("datasDaRepeticao", () => {
  it("o mesmo dia em cada mês, virando o ano", () => {
    expect(datasDaRepeticao("2026-11-28", 3)).toEqual([
      "2026-11-28",
      "2026-12-28",
      "2027-01-28",
    ]);
  });

  it("dia 31: no mês mais curto, o último dia; e volta ao 31 depois", () => {
    expect(datasDaRepeticao("2027-01-31", 4)).toEqual([
      "2027-01-31",
      "2027-02-28",
      "2027-03-31",
      "2027-04-30",
    ]);
  });

  it("fevereiro de ano bissexto tem 29", () => {
    expect(datasDaRepeticao("2028-01-30", 2)).toEqual(["2028-01-30", "2028-02-29"]);
  });

  it("até 24 meses", () => {
    expect(MAX_MESES_DE_REPETICAO).toBe(24);
    expect(datasDaRepeticao("2026-12-05", 24).at(-1)).toBe("2028-11-05");
  });
});
