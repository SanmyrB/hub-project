// ---------------------------------------------------------------------
// Onde o Trabalho guarda os dados: no banco, na conta da pessoa
// (supabase/trabalho/). As tabelas são fechadas: cada função do banco
// confere o acesso e só mexe no que é de quem está logado.
//
// Uma importação por dia, para o histórico ficar disponível: importar de
// novo no mesmo dia troca a daquele dia. À parte, as listas: as atividades
// fixadas no topo da Prioridade e o que a pessoa cadastra (projetos, sprints,
// PGP, lembretes).
//
// As importações já lidas ficam na memória da página: não mudam, a não ser
// que quando mude. Assim, gravar uma lista não baixa o histórico de novo.
// ---------------------------------------------------------------------
import { somarDias } from "../../../module-finance/src/utils/datas";
import { juntarLembretes } from "../utils/lembretes";
import { juntarPorNome } from "../utils/pgp";
import {
  DIAS_DO_RITMO,
  calcularRitmos,
  ritmoTotal,
  semanasQueFaltam,
} from "../utils/prioridade";
import { juntarProjetos } from "../utils/projetos";
import { juntarSprints } from "../utils/sprints";
import { apagarDoNavegador, lerDoNavegador } from "./antigo";
import { banco } from "./banco";

// O que a pessoa cadastra. Vai inteiro na cópia de segurança.
export const CADASTROS_DA_PESSOA = [
  "projetos",
  "sprints",
  "metas",
  "competencias",
  "ciclo",
  "lembretes",
];

// Como cada lista de fora (cópia ou navegador) entra na que já está na conta
const JUNTAR = {
  fixadas: (daqui, novas) => [...new Set([...daqui, ...novas])],
  projetos: juntarProjetos,
  sprints: juntarSprints,
  metas: juntarPorNome,
  competencias: juntarPorNome,
  ciclo: (daqui, novo) => (daqui.length ? daqui : novo),
  lembretes: juntarLembretes,
};

const POR_VEZ = 10; // importações por pedido
const TENTATIVAS = 5;

async function chamar(funcao, argumentos) {
  const { data, error } = await banco.rpc(funcao, argumentos);
  if (error) throw error;
  return data;
}

// A conta aberta: { usuario, dias: [{ dia, quando }], listas, lidas: Map }
let conta = null;

async function abrir(usuario) {
  const { dias, listas } = await chamar("abrir");
  conta = {
    usuario,
    dias,
    listas,
    lidas: conta?.usuario === usuario ? conta.lidas : new Map(),
  };
  return conta;
}

// As importações desses dias ({ dia, quando }), em ordem
async function lerDias({ lidas }, dias) {
  const faltam = dias
    .filter((d) => lidas.get(d.dia)?.quando !== d.quando)
    .map((d) => d.dia);
  for (let i = 0; i < faltam.length; i += POR_VEZ)
    for (const lida of await chamar("ver_importacoes", {
      p_dias: faltam.slice(i, i + POR_VEZ),
    }))
      lidas.set(lida.dia, lida);
  return dias.map((d) => lidas.get(d.dia)).filter(Boolean);
}

const listaDe = ({ listas }, nome) => listas[nome]?.lista ?? [];

const cadastrosDe = (aberta) =>
  Object.fromEntries(
    CADASTROS_DA_PESSOA.map((nome) => [nome, listaDe(aberta, nome)]),
  );

// A última antes do dia (ou a última de todas), ou null
export async function buscarUltima(usuario, antesDe) {
  const aberta = await abrir(usuario);
  const ultimo = aberta.dias.filter((d) => !antesDe || d.dia < antesDe).at(-1);
  return ultimo ? (await lerDias(aberta, [ultimo]))[0] : null;
}

// { atual, anterior, fixadas, ritmo, ritmos, semanas } e os CADASTROS_DA_PESSOA:
// a última, a de antes dela, os IDs fixados e o ritmo em horas por dia útil
// (ritmos: o de cada projeto). Sem ritmo (null), semanas diz quantas faltam
// para ter; 0 é que nenhuma hora foi lançada. Sem importação, atual é null e
// só os cadastros vêm.
export async function buscarAtividades(usuario) {
  const aberta = await abrir(usuario);
  const { dias } = aberta;
  const cadastros = cadastrosDe(aberta);
  const ultimo = dias.at(-1);
  if (!ultimo) return { atual: null, ...cadastros };

  const limite = somarDias(ultimo.dia, 1 - DIAS_DO_RITMO);
  const base = dias.findLastIndex((d) => d.dia < limite);
  const lidas = await lerDias(aberta, dias.slice(base < 0 ? -2 : base));
  const comum = {
    atual: lidas.at(-1),
    anterior: lidas.at(-2) ?? null,
    fixadas: listaDe(aberta, "fixadas"),
    ...cadastros,
  };
  if (base < 0)
    return {
      ...comum,
      ritmo: null,
      ritmos: null,
      semanas: semanasQueFaltam(dias[0].dia, ultimo.dia),
    };
  const ritmos = calcularRitmos(lidas);
  return { ...comum, ritmo: ritmoTotal(ritmos) || null, ritmos, semanas: 0 };
}

export const buscarDias = async (usuario) =>
  (await abrir(usuario)).dias.map((d) => d.dia);

// Tudo da conta, no formato da cópia de segurança
export async function buscarTudo(usuario) {
  const aberta = await abrir(usuario);
  return {
    importacoes: await lerDias(aberta, aberta.dias),
    fixadas: listaDe(aberta, "fixadas"),
    ...cadastrosDe(aberta),
  };
}

// mudar(lista) devolve a lista nova. Se outra aba ou outro computador gravou
// antes, o banco recusa: lê de novo e refaz a mudança por cima.
export async function mudarCadastro(usuario, nome, mudar) {
  let aberta = conta?.usuario === usuario ? conta : await abrir(usuario);
  for (let i = 0; i < TENTATIVAS; i++) {
    const lista = mudar(listaDe(aberta, nome));
    const versao = await chamar("gravar_lista", {
      p_nome: nome,
      p_lista: lista,
      p_versao: aberta.listas[nome]?.versao ?? 0,
    });
    if (versao) {
      aberta.listas[nome] = { lista, versao };
      return;
    }
    aberta = await abrir(usuario);
  }
  throw new Error(`Trabalho: a lista ${nome} mudou várias vezes seguidas`);
}

export const fixar = (usuario, id, sim) =>
  mudarCadastro(usuario, "fixadas", (ids) => {
    const outras = ids.filter((i) => i !== id);
    return sim ? [...outras, id] : outras;
  });

// Se já houver uma do mesmo dia, fica a mais nova
export async function guardar(importacoes) {
  for (let i = 0; i < importacoes.length; i += POR_VEZ)
    await chamar("guardar_importacoes", {
      p_importacoes: importacoes.slice(i, i + POR_VEZ),
    });
}

// Junta o que veio de fora ao que já está na conta
export async function juntar(usuario, importacoes, listas) {
  await guardar(importacoes);
  for (const [nome, junta] of Object.entries(JUNTAR))
    if (listas[nome]?.length)
      await mudarCadastro(usuario, nome, (daqui) => junta(daqui, listas[nome]));
}

export async function apagarTudo(usuario) {
  await chamar("apagar_tudo");
  if (conta?.usuario === usuario) conta = null;
}

// Leva para a conta o que ainda estiver só neste navegador e, com tudo
// gravado, apaga daqui. Devolve se levou alguma coisa.
let trazendo = null;
export function trazerDoNavegador(usuario) {
  trazendo ??= trazer(usuario).finally(() => {
    trazendo = null;
  });
  return trazendo;
}

async function trazer(usuario) {
  let antigos;
  try {
    antigos = await lerDoNavegador(usuario);
  } catch (err) {
    console.error(err); // janela anônima, por exemplo: não há o que levar
    return false;
  }
  if (!antigos) return false;
  await juntar(usuario, antigos.importacoes, antigos.listas);
  const naConta = new Set(await buscarDias(usuario));
  if (!antigos.importacoes.every((i) => naConta.has(i.dia)))
    throw new Error("Trabalho: nem todas as importações chegaram à conta");
  await apagarDoNavegador(usuario);
  return true;
}
