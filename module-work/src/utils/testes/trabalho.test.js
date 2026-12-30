import { describe, expect, it } from "vitest";
import { lerAtividades, lerCelulas, quandoExportou } from "../artia";
import {
  acharParadas,
  agrupar,
  comparar,
  contar,
  diasDoCalendario,
  diferencaDoPrazo,
  filtrar,
  fraseDasMudancas,
  horasDe,
  porDia,
  projetosDe,
  quandoPorExtenso,
} from "../atividades";
import { lerCopia, montarCopia } from "../copia";
import {
  calcularRitmo,
  motivo,
  priorizar,
  semanasQueFaltam,
  sextaDe,
} from "../prioridade";

const TITULOS =
  '"Título";"Descrição";"Início Estimado";"Término Estimado";"Responsável";"% Completo Estimado Calculado";"Projeto";"Esforço Estimado";"Esforço Real";"ID da Atividade"';
const csv = (...linhas) => [TITULOS, ...linhas].join("\r\n");
const HOJE = "2027-01-06"; // quarta

const a = (id, resto) => ({
  id,
  titulo: `Tarefa ${id}`,
  projeto: "Ipê",
  inicio: null,
  fim: null,
  pct: 0,
  estimado: 0,
  real: 0,
  ...resto,
});
const imp = (dia, atividades) => ({
  dia,
  quando: `${dia}T12:00`,
  arquivo: "x.csv",
  atividades,
});

describe("ler o CSV do Artia", () => {
  it("lê números, datas e textos com quebra de linha, ; e aspas", () => {
    const [t, vazia] = lerAtividades(
      csv(
        '"Montar  o ""modelo""; parte 1";"linha 1\r\nlinha 2; fim";"04/01/2027";"08/01/2027";"Alguém";"80,0";"Ipê";"1.234,50";"2,25";"1001"',
        '"Sem nada";"";"";"";"";"";"";"";"";"1002"',
      ),
    );
    expect(t).toEqual({
      id: "1001",
      titulo: 'Montar o "modelo"; parte 1',
      projeto: "Ipê",
      inicio: "2027-01-04",
      fim: "2027-01-08",
      pct: 80,
      estimado: 1234.5,
      real: 2.25,
    });
    expect(vazia).toMatchObject({ fim: null, pct: 0, projeto: "" });
    // descrição e responsável não ficam guardados
    expect(JSON.stringify(t)).not.toMatch(/linha 1|Alguém/);
  });

  it("explica o que está errado no arquivo", () => {
    const linha = '"T";"";"";"";"";"";"";"";"";"7"';
    expect(() => lerAtividades(csv(linha).replace(';"ID da Atividade"', ""))).toThrow(
      "Falta a coluna ID da Atividade",
    );
    expect(() => lerAtividades("Data;Valor\n1;2")).toThrow("não é o CSV");
    expect(() => lerAtividades("")).toThrow("não é o CSV");
    expect(() => lerAtividades(csv())).toThrow("nenhuma atividade");
    expect(() => lerAtividades(csv(linha, linha))).toThrow("7 aparece duas vezes");
    expect(() => lerAtividades(csv(linha.replace("7", "")))).toThrow("sem ID");
    expect(() =>
      lerAtividades(csv('"T";"";"";"";"";"abc";"";"";"";"7"')),
    ).toThrow("% Completo");
    expect(() => lerCelulas('"aberta')).toThrow("incompleto");
  });

  it("sem a coluna de horas estimadas, não inventa zero", () => {
    const [t] = lerAtividades(
      '"Título";"Término Estimado";"% Completo Estimado Calculado";"Projeto";"Esforço Real";"ID da Atividade"\n"T";"31/02/2027";"";"";"1,5";"7"',
    );
    expect(t).toMatchObject({ estimado: null, fim: null });
    expect(horasDe(t)).toBe("1,5 h");
  });

  it("tira do nome quando foi exportado, ou da data do arquivo", () => {
    expect(quandoExportou("atividade_000000_06-01-2027_08-12-30 (1).csv", 0)).toBe(
      "2027-01-06T08:12",
    );
    const d = new Date(2027, 0, 5, 9, 3);
    expect(quandoExportou("renomeado.csv", +d)).toBe("2027-01-05T09:03");
    expect(quandoExportou("a_99-99-2027_08-12-30.csv", +d)).toBe("2027-01-05T09:03");
    expect(quandoPorExtenso("2027-01-06T08:12", HOJE)).toBe("hoje, às 8h12");
    expect(quandoPorExtenso("2026-12-30T12:00", HOJE)).toBe("30/12, às 12h");
  });
});

describe("situações", () => {
  const lista = [
    a("1", { fim: "2027-01-05" }),
    a("2", { fim: HOJE }),
    a("3", { fim: "2027-02-05" }),
    a("4", { fim: "2027-02-06", projeto: "" }),
    a("5", {}),
    a("6", { fim: "2027-01-04", pct: 100 }),
    a("7", { pct: 100, projeto: "" }),
  ];
  const contexto = { hoje: HOJE, paradas: new Set(["1"]) };

  it("conta cada uma: vence hoje ainda não é vencida", () => {
    expect(contar(lista, contexto)).toEqual({
      todas: 7,
      abertas: 5,
      vencidas: 1,
      proximas: 2,
      paradas: 1,
      semData: 1,
      semProjeto: 1,
      concluidas: 2,
    });
  });

  it("filtra por projeto, situação e busca sem acento", () => {
    const ids = (f) =>
      filtrar(lista, { projeto: "", situacao: "todas", ...f }, contexto).map((x) => x.id);
    expect(projetosDe(lista)).toEqual(["Ipê", "Sem projeto"]);
    expect(ids({ projeto: "Sem projeto" })).toEqual(["4", "7"]);
    expect(ids({ projeto: "Sem projeto", situacao: "abertas" })).toEqual(["4"]);
    expect(ids({ busca: " TAREFA 3 " })).toEqual(["3"]);
  });

  it("agrupa a lista, com a semana até domingo", () => {
    const grupos = agrupar([...lista, a("8", { fim: "2027-01-10" })], HOJE);
    expect(grupos.map((g) => [g.nome, g.itens.map((x) => x.id)])).toEqual([
      ["Vencidas", ["1"]],
      ["Esta semana", ["2", "8"]],
      ["Depois", ["3", "4"]],
      ["Sem data", ["5"]],
      ["Concluídas", ["7", "6"]],
    ]);
    expect(agrupar([a("8", { fim: "2027-01-10" })], "2027-01-10")[0].nome).toBe("Esta semana");
  });

  it("monta as semanas do mês, de segunda a domingo", () => {
    const jan = diasDoCalendario("2027-01");
    expect([jan[0], jan.at(-1), jan.length]).toEqual(["2026-12-28", "2027-01-31", 35]);
    // fevereiro de 2027 começa na segunda e tem 28 dias
    expect(diasDoCalendario("2027-02")).toHaveLength(28);
    expect(diasDoCalendario("2026-12").at(-1)).toBe("2027-01-03");
    expect([...porDia(lista).keys()]).not.toContain(null);
  });
});

describe("o que mudou", () => {
  const antes = imp("2026-12-30", [
    a("1", { fim: "2026-12-20" }),
    a("2", { fim: "2027-01-05", pct: 20 }),
    a("3", { fim: "2027-01-08" }),
    a("4", { pct: 100 }),
    a("5", {}),
    a("9", { fim: "2027-01-01" }),
  ]);
  const depois = imp(HOJE, [
    a("1", { fim: "2026-12-20" }),
    a("2", { fim: "2027-01-05", pct: 100 }),
    a("3", { fim: "2027-01-07" }),
    a("4", { pct: 50 }),
    a("5", { projeto: "Aurora" }),
    a("6", { fim: "2027-01-02" }),
  ]);
  const m = comparar(antes, depois);
  const ids = (l) => l.map((x) => x.id);

  it("compara pelo ID", () => {
    expect(ids(m.concluidas)).toEqual(["2"]);
    expect(ids(m.novas)).toEqual(["6"]);
    expect(m.prazo).toMatchObject([{ id: "3", antes: "2027-01-08" }]);
    expect(ids(m.reabertas)).toEqual(["4"]);
    expect(m.projeto).toMatchObject([{ id: "5", antes: "Ipê" }]);
    expect(ids(m.sairam)).toEqual(["9"]);
    expect(fraseDasMudancas(m)).toBe(
      "1 concluída, 1 nova, 1 com prazo alterado, 1 reaberta, 1 mudou de projeto e 1 saiu da lista",
    );
    expect(fraseDasMudancas(comparar(antes, antes))).toBe("nada mudou");
  });

  it("parada: vencida e igual à importação anterior (a nova não conta)", () => {
    expect([...acharParadas(depois, antes)]).toEqual(["1"]);
    expect(acharParadas(depois, null).size).toBe(0);
  });

  it("diz quanto o prazo andou", () => {
    expect(diferencaDoPrazo("2027-01-05", "2027-01-07")).toBe("2 dias depois");
    expect(diferencaDoPrazo("2027-01-05", "2027-01-04")).toBe("1 dia antes");
    expect(diferencaDoPrazo(null, "2027-01-04")).toBe("ganhou data");
    expect(diferencaDoPrazo("2027-01-04", null)).toBe("perdeu a data");
  });

  it("a cópia volta igual, e arquivo errado é recusado", () => {
    const copia = { importacoes: [antes, depois], fixadas: ["3"] };
    expect(lerCopia(montarCopia(copia))).toEqual(copia);
    expect(lerCopia(montarCopia({ importacoes: [antes] })).fixadas).toEqual([]);
    expect(() => lerCopia(montarCopia({ ...copia, fixadas: [3] }))).toThrow("incompleta");
    expect(() => lerCopia("oi")).toThrow("não é uma cópia");
    expect(() => lerCopia('{"tipo":"outro"}')).toThrow("não é uma cópia");
    expect(() => lerCopia(montarCopia({ importacoes: [] }))).toThrow("incompleta");
    expect(() =>
      lerCopia(montarCopia({ importacoes: [imp(HOJE, [a("1", { pct: "10" })])] })),
    ).toThrow("incompleta");
    expect(() =>
      lerCopia('{"tipo":"quintal-trabalho","versao":2,"importacoes":[]}'),
    ).toThrow("mais nova");
  });
});

describe("o que fazer primeiro", () => {
  // Os mesmos números da prévia 83: quarta, 13 h até sexta
  const atual = imp(HOJE, [
    a("testar", { fim: "2027-01-08", estimado: 6 }),
    a("relatorio", { fim: "2027-01-08", estimado: 2 }),
    a("apresentar", { fim: "2027-01-07", estimado: 5, real: 1.5 }),
    a("revisar", { fim: HOJE, estimado: 4, real: 2.25 }),
    a("conferir", { fim: "2027-01-05", estimado: 6, real: 3 }),
    a("ata", { fim: "2027-01-04", estimado: 1 }),
    a("parada", { fim: "2026-12-18", estimado: 2 }),
    a("depois", { fim: "2027-01-12", estimado: 3 }),
    a("feita", { fim: "2027-01-04", pct: 100 }),
  ]);
  // a ata também não andou, mas venceu há pouco: continua na fila
  const anterior = imp("2026-12-30", [
    a("parada", { fim: "2026-12-18", estimado: 2 }),
    a("ata", { fim: "2027-01-04", estimado: 1 }),
  ]);
  const base = { atual, anterior, fixadas: [], ritmo: 13 / 3 };
  const ids = (l) => l.map((x) => x.id);

  it("ordena pelo prazo, a mais curta antes, e corta onde o ritmo acaba", () => {
    const p = priorizar(base, HOJE);
    expect(ids(p.fila)).toEqual(["ata", "conferir", "revisar", "apresentar", "relatorio", "testar"]);
    expect(ids(p.fila.filter((x) => !x.cabe))).toEqual(["testar"]);
    expect(p).toMatchObject({ total: 17.25, deFora: 6, semEstimativa: 0 });
    expect(p.capacidade).toBeCloseTo(13);
    expect(ids(p.paradas)).toEqual(["parada"]);
  });

  it("a fixada vai para o topo, mesmo parada ou da outra semana", () => {
    const p = priorizar({ ...base, fixadas: ["depois", "parada", "feita"] }, HOJE);
    expect(ids(p.fila).slice(0, 3)).toEqual(["parada", "depois", "ata"]);
    expect(p.paradas).toEqual([]);
    expect(p.fila.map((x) => x.posicao)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it("sem ritmo não diz o que cabe; sem estimativa fica fora da conta", () => {
    const p = priorizar(
      {
        ...base,
        ritmo: null,
        atual: imp(HOJE, [
          a("x", { fim: HOJE, estimado: null }),
          a("y", { fim: HOJE, estimado: 2, real: 3 }),
          a("z", { fim: HOJE, estimado: 2 }),
        ]),
      },
      HOJE,
    );
    expect(ids(p.fila)).toEqual(["z", "x", "y"]);
    expect(p).toMatchObject({ total: 2, capacidade: null, semEstimativa: 2 });
    expect(p.fila.every((x) => x.cabe === null)).toBe(true);
  });

  it("o ritmo soma o que aumentou em cada importação, por dia útil", () => {
    const i = (dia, ...l) => imp(dia, l);
    const ritmo = calcularRitmo([
      i("2026-12-07", a("1", { real: 10 }), a("2", { real: 5 })),
      // a 1 andou 8 h e a 3 é nova; a 4 é antiga e só entrou no filtro
      i("2026-12-14", a("1", { real: 18 }), a("3", { real: 2, inicio: "2026-12-09" }), a("4", { real: 50, inicio: "2026-10-01" })),
      // a 1 saiu da lista, mas o que ela somou continua valendo
      i("2027-01-04", a("3", { real: 12 }), a("4", { real: 45 })),
    ]);
    expect(ritmo).toBe(1); // 20 h em 20 dias úteis
    expect(calcularRitmo([i("2026-12-07"), i("2027-01-04")])).toBe(0);
    expect(semanasQueFaltam("2027-01-04", "2027-01-04")).toBe(4);
    expect(semanasQueFaltam("2026-12-30", HOJE)).toBe(3);
  });

  it("no fim de semana, já olha para a próxima sexta", () => {
    expect(sextaDe(HOJE)).toBe("2027-01-08");
    expect(sextaDe("2027-01-08")).toBe("2027-01-08");
    expect(sextaDe("2027-01-09")).toBe("2027-01-15");
    expect(sextaDe("2027-01-10")).toBe("2027-01-15");
    // na sexta resta um dia; no sábado, a semana inteira
    expect(priorizar(base, "2027-01-08").capacidade).toBeCloseTo(13 / 3);
    expect(priorizar(base, "2027-01-09").capacidade).toBeCloseTo(65 / 3);
  });

  it("explica o motivo", () => {
    const m = (fim) => motivo({ fim }, HOJE);
    expect(["2027-01-04", "2027-01-05", HOJE, "2027-01-07", "2027-01-08", "2027-01-13", null].map(m)).toEqual([
      "Venceu há 2 dias", "Venceu ontem", "Vence hoje", "Vence amanhã", "Vence sexta", "Vence em 13/01", "Sem data",
    ]);
  });
});
