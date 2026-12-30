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
  calcularRitmos,
  motivo,
  priorizar,
  ritmoTotal,
  semanasQueFaltam,
  sextaDe,
} from "../prioridade";
import {
  comNomes,
  comProjeto,
  horasDoProjeto,
  juntarProjetos,
  montarProjetos,
  nomesParaJuntar,
  quandoEntrega,
} from "../projetos";
import { contaDaEntrega, prever } from "../previsao";
import { esforcoDaMeta, fraseDoAtraso, situacaoDaMeta } from "../atraso";
import {
  comAndamento,
  comEvidencia,
  comItem,
  comNotas,
  juntarPorNome,
  legendaDasNotas,
  mudancaDaNota,
  pctDaMeta,
  pctDoCiclo,
  porPrazo,
  proximoPrazo,
  semEvidencia,
  semNota,
} from "../pgp";
import {
  baseDaMedia,
  compararPlano,
  costumaEntregar,
  entramDepois,
} from "../entrega";
import {
  anteriores,
  destino,
  fechar,
  inicioDaSprint,
  juntarSprints,
  montarSprint,
  paraEscolher,
  paraFechar,
  periodo,
  planejar,
} from "../sprints";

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
const cad = (id, resto) => ({ id, nome: id, entrega: null, oQue: "", nomes: [id], entregueEm: null, ...resto });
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
    const copia = {
      importacoes: [antes, depois],
      fixadas: ["3"],
      projetos: [cad("Ipê", { entrega: "2027-01-20" })],
      sprints: planejar([], "2026-12-28", [a("1", {})], HOJE),
      metas: [{ id: "m", nome: "Meta", prazo: null, projeto: "", andamentos: [{ dia: HOJE, pct: 10 }], evidencias: [{ id: "e", dia: HOJE, texto: "x", atividade: null, prova: "" }] }],
      competencias: [{ id: "c", nome: "C", notas: [{ dia: HOJE, nota: 4, comentario: "" }] }],
      ciclo: [{ inicio: "2026-09-16", fim: "2027-06-01" }],
      lembretes: [{ id: "l", texto: "x", dia: HOJE }],
    };
    for (const ruim of [
      { competencias: [{ id: "c", nome: "C", notas: [{ dia: HOJE, nota: 5, comentario: "" }] }] },
      { metas: [{ id: "m" }] },
      { ciclo: [{ inicio: HOJE, fim: HOJE }] },
    ])
      expect(() => lerCopia(montarCopia({ ...copia, ...ruim }))).toThrow("incompleta");
    expect(() => lerCopia(montarCopia({ ...copia, sprints: [{ ...copia.sprints[0], id: "2026-12-29" }] }))).toThrow("incompleta");
    expect(() => lerCopia(montarCopia({ ...copia, projetos: [cad("Ipê", { nomes: [] })] }))).toThrow("incompleta");
    expect(lerCopia(montarCopia(copia))).toEqual(copia);
    expect(lerCopia(montarCopia({ importacoes: [antes] })).fixadas).toEqual([]);
    expect(() => lerCopia(montarCopia({ ...copia, fixadas: [3] }))).toThrow("incompleta");
    expect(() => lerCopia("oi")).toThrow("não é uma cópia");
    expect(() => lerCopia('{"tipo":"outro"}')).toThrow("não é uma cópia");
    // só com o PGP, sem CSV importado, a cópia vale
    expect(lerCopia(montarCopia({ importacoes: [] })).importacoes).toEqual([]);
    expect(() => lerCopia(montarCopia({}))).toThrow("incompleta");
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
    const ritmos = calcularRitmos([
      i("2026-12-07", a("1", { real: 10 }), a("2", { real: 5 })),
      // a 1 andou 8 h e a 3 é nova; a 4 é antiga e só entrou no filtro
      i("2026-12-14", a("1", { real: 18 }), a("3", { real: 2, inicio: "2026-12-09" }), a("4", { real: 50, inicio: "2026-10-01" })),
      // a 1 saiu da lista, mas o que ela somou continua valendo
      i("2027-01-04", a("3", { real: 12, projeto: "Aurora" }), a("4", { real: 45 })),
    ]);
    expect(ritmoTotal(ritmos)).toBeCloseTo(1); // 20 h em 20 dias úteis
    expect(ritmos.Aurora).toBeCloseTo(0.5);
    expect(calcularRitmos([i("2026-12-07"), i("2027-01-04")])).toEqual({});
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

describe("projetos", () => {
  const lista = [
    a("1", { fim: "2027-01-05", estimado: 4, real: 1 }),
    a("2", { fim: "2027-01-22", estimado: 2 }),
    a("3", { fim: "2027-01-25", pct: 100, real: 1.5 }),
    a("4", { projeto: "Aurora 2027" }),
    a("5", { projeto: "Cedro", real: 3, estimado: null }),
    a("6", { projeto: "" }),
  ];
  const cadastro = [
    cad("Aurora", { nome: "Projeto Aurora", nomes: ["Aurora", "Aurora 2027"], entrega: "2027-01-26" }),
    cad("Ipê", { entrega: "2027-01-20" }),
  ];

  it("junta o cadastro com o Artia, pela entrega", () => {
    const p = montarProjetos(cadastro, lista, HOJE);
    expect(p.map((x) => [x.nome, x.atividades.length])).toEqual([["Ipê", 3], ["Projeto Aurora", 1], ["Cedro", 1]]);
    // concluída depois da entrega não preocupa
    expect(p[0]).toMatchObject({ concluidas: 1, vencidas: 1, depois: 1, real: 2.5, estimado: 6 });
    expect(p.map(horasDoProjeto)).toEqual(["2,5 h de 6 h", "0 h", "3 h"]);
    expect(p[2]).toMatchObject({ id: "Cedro", entrega: null, nomes: ["Cedro"] });
  });

  it("só oferece para juntar nomes sem cadastro", () => {
    expect(nomesParaJuntar(cadastro, lista, cadastro[1])).toEqual(["Cedro"]);
    expect(nomesParaJuntar([], lista, cad("Ipê"))).toEqual(["Aurora 2027", "Cedro"]);
  });

  it("salvar troca o mesmo projeto e guarda só o cadastro", () => {
    const [p] = montarProjetos(cadastro, lista, HOJE);
    const novo = comProjeto(cadastro, { ...p, entregueEm: HOJE });
    expect(novo).toHaveLength(2);
    expect(novo[1]).toEqual(cad("Ipê", { entrega: "2027-01-20", entregueEm: HOJE }));
  });

  it("a cópia não passa por cima do que já está aqui", () => {
    const r = juntarProjetos(cadastro, [cad("Aurora 2027"), cad("Cedro")]);
    expect(r.map((p) => p.id)).toEqual(["Aurora", "Ipê", "Cedro"]);
  });

  it("as outras telas usam o nome dado aqui", () => {
    const i = comNomes(imp(HOJE, lista), cadastro);
    expect(i.atividades.map((x) => x.projeto)).toEqual(["Ipê", "Ipê", "Ipê", "Projeto Aurora", "Cedro", ""]);
    expect(comNomes(null, cadastro)).toBe(null);
  });

  it("diz quando é a entrega", () => {
    expect(["2027-01-20", "2027-01-07", HOJE, "2027-01-05", "2027-01-01"].map((d) => quandoEntrega(d, HOJE))).toEqual([
      "Em 14 dias", "Amanhã", "Hoje", "Há 1 dia", "Há 5 dias",
    ]);
  });
});

describe("vai dar tempo até a entrega?", () => {
  // Os mesmos números da prévia 85
  const proj = (entrega, ...atividades) => ({ ...cad("Ipê", { entrega }), atividades });
  const comHoras = (estimado) => a("1", { estimado });
  const com = (ritmo) => ({ ritmos: { "Ipê": ritmo }, semanas: 0 });

  it("prevê o fim pelo ritmo e compara com a entrega", () => {
    const ipe = proj("2027-01-20", comHoras(27.75));
    const p = prever(ipe, com(1.8), HOJE);
    expect(p).toMatchObject({
      falta: 27.75,
      termina: "2027-01-27",
      atrasa: true,
      frase: "No seu ritmo, termina em 27/01",
      apoio: "7 dias depois da entrega",
    });
    expect(contaDaEntrega(ipe, p, HOJE)).toEqual({ precisa: 12.6, ritmo: 9, tirar: 8 });
    expect(prever(proj("2027-01-26", comHoras(29)), com(2.2), HOJE)).toMatchObject({
      termina: "2027-01-25", atrasa: false, apoio: "1 dia antes da entrega",
    });
    expect(prever(proj(null, comHoras(13)), com(1), HOJE)).toMatchObject({
      termina: "2027-01-22", atrasa: false, apoio: "Use para definir a entrega",
    });
  });

  it("termina hoje, no dia da entrega, e no fim de semana começa na segunda", () => {
    expect(prever(proj(HOJE, comHoras(2)), com(2), HOJE)).toMatchObject({ termina: HOJE, atrasa: false, apoio: "No dia da entrega" });
    expect(prever(proj(null, comHoras(2)), com(2), "2027-01-09").termina).toBe("2027-01-11");
  });

  it("entrega que já passou não pede horas por semana", () => {
    const velho = proj("2027-01-04", comHoras(4));
    const p = prever(velho, com(2), HOJE);
    expect(p.atrasa).toBe(true);
    expect(contaDaEntrega(velho, p, HOJE)).toEqual({ precisa: null, ritmo: 10, tirar: null });
  });

  it("soma o ritmo dos nomes juntados", () => {
    const p = { ...proj(null, comHoras(4)), nomes: ["Ipê", "Ipê 2027"] };
    expect(prever(p, { ritmos: { "Ipê": 1, "Ipê 2027": 1, Cedro: 9 }, semanas: 0 }, HOJE).termina).toBe("2027-01-07");
  });

  it("sem dados, diz o motivo em vez de inventar", () => {
    const frase = (p, r) => prever(p, r, HOJE).frase;
    const um = proj("2027-01-20", comHoras(4));
    expect(frase(um, { ritmos: null, semanas: 3 })).toBe("Sem histórico suficiente");
    expect(frase(um, com(0))).toBe("Sem horas nas últimas semanas");
    expect(frase(proj(null, a("1", { estimado: 0 })), com(1))).toBe("Sem estimativas");
    expect(frase(proj(null, a("1", { pct: 100 })), com(1))).toBe("Tudo concluído");
    expect(frase(proj(null), com(1))).toBe("Sem atividades");
    expect(prever(proj("2027-01-20", comHoras(4), a("2", {})), com(4), HOJE).apoio).toBe("1 sem estimativa: pode levar mais");
    expect(prever(proj("2027-01-20", comHoras(400)), com(0.5), HOJE)).toMatchObject({ termina: null, atrasa: true });
  });
});

describe("sprints", () => {
  const S = "2026-12-28";
  const P = "2027-01-11";
  const lista = [
    a("1", { fim: "2026-12-18" }),
    a("2", { fim: "2027-01-08", pct: 100 }),
    a("3", { fim: "2027-01-08", estimado: 6 }),
    a("4", { fim: "2027-01-20" }),
    a("5", { fim: null }),
  ];
  const ids = (l) => l.map((x) => x.id);
  const escolher = (...quais) => lista.filter((x) => quais.includes(x.id));

  it("acha a sprint de qualquer dia", () => {
    expect([S, "2027-01-08", "2027-01-10", P, "2026-12-27"].map(inicioDaSprint)).toEqual([S, S, S, P, "2026-12-14"]);
    expect(periodo(P)).toBe("11/01 a 22/01");
  });

  it("no primeiro plano, marca as vencidas e as que terminam até o fim", () => {
    const { opcoes, marcadas } = paraEscolher([], S, lista);
    // a concluída dentro da sprint conta; a de outra época, não
    expect(ids(opcoes)).toEqual(["1", "2", "3", "4", "5"]);
    expect([...marcadas]).toEqual(["1", "2", "3"]);
    expect(ids(paraEscolher([], P, lista).opcoes)).not.toContain("2");
    expect([...paraEscolher(planejar([], S, escolher("5"), HOJE), S, lista).marcadas]).toEqual(["5"]);
  });

  it("só o que entra em um plano já feito é Entrou depois", () => {
    const um = planejar([], S, escolher("1", "2"), HOJE);
    expect(um[0].itens.some((i) => i.depois)).toBe(false);
    const dois = planejar(um, S, escolher("1", "2", "3"), HOJE);
    expect(dois[0].itens.map((i) => i.depois)).toEqual([false, false, true]);
    const noDia = planejar(planejar([], S, escolher("1"), S), S, escolher("1", "3"), S);
    expect(noDia[0].itens.map((i) => i.depois)).toEqual([false, false]);
  });

  it("conta o andamento e avisa a que sumiu do Artia", () => {
    const plano = planejar([], S, [...escolher("1", "2", "3"), a("9", { titulo: "Sumiu" })], HOJE);
    const s = montarSprint(plano, S, lista, HOJE);
    expect([ids(s.abertas), ids(s.concluidas), s.vencidas, s.diasRestantes, s.acabou]).toEqual([["1", "3", "9"], ["2"], 1, 3, false]);
    expect(s.abertas[2]).toMatchObject({ titulo: "Sumiu", sumiu: true });
    expect(ids(paraEscolher(plano, S, lista).opcoes)).toContain("9");
  });

  it("fechar guarda a foto e leva só o que a pessoa escolheu", () => {
    const plano = planejar([], S, escolher("1", "2", "3"), S);
    expect(paraFechar(plano, "2027-01-08")).toBeUndefined();
    expect(paraFechar(plano, "2027-01-09").id).toBe(S);
    const r = fechar(plano, S, { atividades: lista, levadas: ["1"], aprendi: "x" }, P);
    expect(paraFechar(r, P)).toBeUndefined();
    expect(r[1]).toMatchObject({ id: P, planejada: false, itens: [{ id: "1", daAnterior: true, depois: false }] });
    // a tirada não volta marcada, e a foto não muda com o Artia
    expect([...paraEscolher(r, P, lista).marcadas]).toEqual(["1", "4"]);
    const depois = lista.map((x) => ({ ...x, pct: 100 }));
    expect(montarSprint(r, S, depois, "2027-01-20").concluidas).toHaveLength(1);
  });

  it("fechar atrasado leva para a de hoje, nunca para uma fechada", () => {
    expect(destino([], S, "2027-02-10")).toBe("2027-02-08");
    expect(destino([], S, "2027-01-09")).toBe(P);
    expect(destino([{ id: P, fechada: {} }], S, "2027-01-23")).toBe("2027-01-25");
  });

  it("levar para uma já planejada não repete", () => {
    const plano = planejar(planejar([], S, escolher("1"), S), P, escolher("1", "4"), S);
    const r = fechar(plano, S, { atividades: lista, levadas: ["1"], aprendi: "" }, P);
    expect(ids(r[1].itens)).toEqual(["4", "1"]);
    expect(ids(anteriores(r, P))).toEqual([S]);
  });

  it("a cópia não troca a sprint que já está aqui", () => {
    const aqui = planejar([], P, escolher("4"), S);
    const r = juntarSprints(aqui, [...planejar([], P, [], S), ...planejar([], S, escolher("1"), S)]);
    expect(r.map((s) => [s.id, s.itens.length])).toEqual([[S, 1], [P, 1]]);
  });
});

describe("quanto eu entrego por sprint?", () => {
  // feitas de total, com h horas estimadas nas feitas e n que entraram depois
  const fechada = (id, feitas, total, h, n) => ({
    id,
    planejada: true,
    itens: Array.from({ length: total }, (_, i) => ({ id: String(i), titulo: "", depois: i < n })),
    fechada: {
      em: id,
      levadas: [],
      aprendi: "",
      atividades: Array.from({ length: total }, (_, i) =>
        a(String(i), { pct: i < feitas ? 100 : 50, estimado: i < feitas ? h / feitas : 99 }),
      ),
    },
  });
  // Os números da prévia 86
  const tres = [
    fechada("2026-11-30", 8, 10, 35, 2),
    fechada("2026-12-14", 5, 6, 24, 1),
    fechada("2026-12-28", 8, 10, 34, 3),
  ];

  it("faz a média das três últimas fechadas", () => {
    const antiga = fechada("2026-11-16", 1, 9, 1, 0);
    const aberta = { ...fechada("2027-01-11", 9, 9, 90, 0), fechada: null };
    const c = costumaEntregar([antiga, ...tres, aberta]);
    expect(c).toEqual({ sprints: 3, atividades: 7, horas: 31, pct: 81, depois: 2 });
    expect([baseDaMedia(c), entramDepois(c)]).toEqual(["Média das 3 últimas sprints fechadas", "2 atividades"]);
    expect(costumaEntregar([aberta])).toBe(null);
    expect(baseDaMedia({ sprints: 1 })).toBe("Média de 1 sprint fechada: ainda pode mudar");
    expect([0, 1 / 3, 1].map((depois) => entramDepois({ depois }))).toEqual(["Nenhuma", "Menos de 1 atividade", "1 atividade"]);
  });

  it("diz quanto passa, e conta as sem estimativa", () => {
    const c = costumaEntregar(tres);
    expect(compararPlano([a("1", { estimado: 53 }), a("2", {})], c)).toEqual({
      escolhido: "53 h", costuma: "31 h", aMais: "22 h", semEstimativa: 1,
    });
    expect(compararPlano([a("1", { estimado: 31 })], c).aMais).toBe(null);
  });

  it("sem horas, compara o número de atividades", () => {
    const nove = Array.from({ length: 9 }, (_, i) => a(String(i), {}));
    expect(compararPlano(nove, costumaEntregar(tres))).toEqual({
      escolhido: "9 atividades", costuma: "7 atividades", aMais: "2 atividades", semEstimativa: 0,
    });
    expect(compararPlano(nove, { atividades: 9, horas: 0 }).aMais).toBe(null);
    expect(compararPlano(nove, null)).toMatchObject({ escolhido: "9 atividades", costuma: null, aMais: null });
  });
});

describe("PGP", () => {
  const meta = (id, resto) => ({ id, nome: id, prazo: null, projeto: "", andamentos: [], evidencias: [], ...resto });
  const comp = (id, ...notas) => ({ id, nome: id, notas: notas.map(([dia, nota]) => ({ dia, nota, comentario: "" })) });

  it("guarda um andamento por dia, o mais novo primeiro", () => {
    let l = comAndamento([meta("a"), meta("b")], "a", "2026-12-11", 30);
    l = comAndamento(comAndamento(l, "a", HOJE, 50), "a", HOJE, 60);
    expect(l[0].andamentos).toEqual([{ dia: HOJE, pct: 60 }, { dia: "2026-12-11", pct: 30 }]);
    expect(l.map(pctDaMeta)).toEqual([60, 0]);
  });

  it("põe e tira evidência", () => {
    const e = (id, dia) => ({ id, dia, texto: id, atividade: null, prova: "" });
    const l = comEvidencia(comEvidencia([meta("a")], "a", e("1", "2026-12-11")), "a", e("2", HOJE));
    expect(l[0].evidencias.map((x) => x.id)).toEqual(["2", "1"]);
    expect(semEvidencia(l, "a", "2")[0].evidencias).toHaveLength(1);
  });

  it("nota em branco mantém a última; a mesma data corrige", () => {
    const l = comNotas([comp("x", ["2026-10-16", 2]), comp("y", ["2026-10-16", 1])], "2026-12-11", { x: 0, y: null });
    expect(l.map((c) => c.notas.map((n) => n.nota))).toEqual([[0, 2], [1]]);
    expect(comNotas(l, "2026-12-11", { x: 3 })[0].notas).toHaveLength(2);
    expect(semNota(l, "x", "2026-12-11")[0].notas).toHaveLength(1);
    expect(l.map((c) => mudancaDaNota(c).texto)).toEqual(["Caiu 2 pontos", "Primeira nota"]);
    expect(mudancaDaNota(comp("z")).texto).toBe("Sem nota");
    expect(mudancaDaNota(comp("z", [HOJE, 3], ["2026-10-16", 2]))).toEqual({ texto: "Subiu 1 ponto", sentido: 1 });
  });

  it("a legenda só tem data quando é a mesma em todas", () => {
    const x = comp("x", ["2026-12-11", 3], ["2026-10-16", 2]);
    expect(legendaDasNotas([x, x])).toEqual({ atual: "Nota de 11/12", anterior: "Nota de 16/10" });
    expect(legendaDasNotas([x, comp("y", [HOJE, 1])])).toEqual({ atual: "Última nota", anterior: "Nota de 16/10" });
    expect(legendaDasNotas([])).toEqual({ atual: null, anterior: null });
  });

  it("conta o ciclo e o próximo prazo", () => {
    const c = { inicio: "2026-09-16", fim: "2027-06-01" };
    expect([HOJE, "2026-09-01", "2027-07-01"].map((d) => pctDoCiclo(c, d))).toEqual([43, 0, 100]);
    const l = [meta("s"), meta("v", { prazo: "2027-01-02" }), meta("f", { prazo: "2027-01-10", andamentos: [{ dia: HOJE, pct: 100 }] }), meta("p", { prazo: "2027-01-30" })];
    expect(proximoPrazo(l, HOJE)).toBe("2027-01-30");
    expect(proximoPrazo([meta("s")], HOJE)).toBe(null);
    expect(porPrazo(l).map((m) => m.id)).toEqual(["v", "f", "p", "s"]);
  });

  it("salvar troca a mesma e a cópia não repete", () => {
    expect(comItem([meta("a"), meta("b")], meta("a", { nome: "A" })).map((m) => m.nome)).toEqual(["A", "b"]);
    expect(juntarPorNome([meta("a")], [meta("z", { nome: "a" }), meta("c")]).map((m) => m.id)).toEqual(["a", "c"]);
  });
});

describe("qual meta está atrasada?", () => {
  // Os números da prévia 87
  const ciclo = { inicio: "2026-09-16", fim: "2027-06-01" };
  const meta = (nome, prazo, pct, resto) => ({
    id: nome, nome, prazo, projeto: "", evidencias: [], andamentos: pct ? [{ dia: HOJE, pct }] : [], ...resto,
  });
  const ver = (m, c = ciclo) => situacaoDaMeta(m, c, HOJE);

  it("compara com o esperado para hoje", () => {
    expect(ver(meta("ipê", "2027-01-30", 85))).toMatchObject({ tipo: "emDia", esperado: 82 });
    expect(ver(meta("treinar", "2027-02-26", 45))).toMatchObject({ tipo: "atrasada", esperado: 69, abaixo: 24, apoio: "24 pontos abaixo do esperado" });
    expect(ver(meta("relatórios", "2027-03-31", 50))).toMatchObject({ tipo: "emDia", esperado: 57 });
    // a folga é de 10 pontos: 47 está em dia, 46 não
    expect([47, 46].map((p) => ver(meta("x", "2027-03-31", p)).tipo)).toEqual(["emDia", "atrasada"]);
  });

  it("a que começa depois não atrasa, e a vencida atrasa", () => {
    const curso = meta("curso", "2027-05-14", 0, { comeca: "2027-02-01" });
    expect(ver(curso)).toMatchObject({ tipo: "naoComecou", esperado: null, apoio: "Começa em 01/02" });
    expect(ver({ ...curso, comeca: undefined }).tipo).toBe("atrasada");
    expect(ver(meta("v", "2027-01-05", 95), null)).toMatchObject({ tipo: "atrasada", esperado: 100, abaixo: 5, apoio: "O prazo era 05/01" });
    expect(ver(meta("f", "2027-01-05", 100)).tipo).toBe("concluida");
  });

  it("sem prazo ou sem começo, não compara", () => {
    expect(ver(meta("x", null, 10)).titulo).toBe("Sem prazo");
    expect(ver(meta("x", "2027-02-26", 10), undefined)).toMatchObject({ esperado: 69 });
    expect(ver(meta("x", "2027-02-26", 10), null)).toMatchObject({ tipo: "semConta", esperado: null });
  });

  it("calcula o esforço que falta", () => {
    expect(esforcoDaMeta(meta("t", "2027-02-26", 45), ciclo, HOJE)).toEqual({ precisa: "8 pontos por semana", avanco: "3 pontos por semana" });
    expect(esforcoDaMeta(meta("t", "2027-01-08", 45), null, HOJE)).toEqual({ precisa: "55 pontos até o prazo", avanco: null });
    expect(esforcoDaMeta(meta("t", "2027-01-05", 1), ciclo, HOJE)).toEqual({ precisa: null, avanco: "Menos de 1 ponto por semana" });
  });

  it("a faixa fala da mais distante", () => {
    const itens = [meta("A", "2027-02-26", 45), meta("B", "2027-02-26", 10), meta("C", "2027-01-30", 85)].map((m) => ({ meta: m, situacao: ver(m) }));
    expect(fraseDoAtraso(itens)).toEqual({ titulo: "2 metas estão atrasadas", apoio: "A mais distante: B deveria estar em 69% e está em 10%." });
    expect(fraseDoAtraso(itens.slice(0, 1)).titulo).toBe("1 meta está atrasada");
    expect(fraseDoAtraso(itens.slice(2))).toBe(null);
  });
});
