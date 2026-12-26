// Data por extenso embaixo dos campos de data (prévia 31): só aparece quando
// o celular não está em português, onde o campo mostra o formato do aparelho
// (num celular em inglês, 12/05/2026 é 5 de dezembro).
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import DataPorExtenso from "../DataPorExtenso";
import Marca from "../Marca";

const texto = (html) => html.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, "");
const noIdioma = (language) => vi.stubGlobal("navigator", { language });

afterEach(() => vi.unstubAllGlobals());

describe("Data por extenso", () => {
  it("celular em português: não mostra nada", () => {
    for (const idioma of ["pt-BR", "pt-PT", "pt"]) {
      noIdioma(idioma);
      expect(renderToString(<DataPorExtenso valor="2026-12-26" />)).toBe("");
    }
  });

  it("celular em inglês, espanhol ou japonês: a data em português, com o dia da semana", () => {
    for (const idioma of ["en-US", "es-ES", "ja-JP"]) {
      noIdioma(idioma);
      expect(texto(renderToString(<DataPorExtenso valor="2026-12-26" />))).toBe(
        "Sábado, 26 de dezembro de 2026",
      );
    }
    // Dia e mês que o formato americano trocaria
    noIdioma("en-US");
    expect(texto(renderToString(<DataPorExtenso valor="2026-05-12" />))).toBe(
      "Terça-feira, 12 de maio de 2026",
    );
  });

  it("campo vazio ou incompleto: não mostra nada", () => {
    noIdioma("en-US");
    for (const valor of ["", undefined, null, "2026-12", "26/12/2026"]) {
      expect(renderToString(<DataPorExtenso valor={valor} />)).toBe("");
    }
  });

  it("é um span, para poder ficar dentro de <label>", () => {
    noIdioma("en-US");
    expect(renderToString(<DataPorExtenso valor="2026-12-26" />)).toMatch(/^<span /);
  });
});

describe("Tradução automática do navegador", () => {
  it("o nome A Par não é traduzido", () => {
    expect(renderToString(<Marca />)).toContain('translate="no"');
  });
});
