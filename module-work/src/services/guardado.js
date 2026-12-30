// ---------------------------------------------------------------------
// Onde o Trabalho guarda os dados: só neste navegador (IndexedDB). São
// dados da empresa e nunca vão para o banco do Quintal.
//
// Uma importação por dia e por conta, para o histórico ficar disponível:
// importar de novo no mesmo dia troca a daquele dia. À parte, as atividades
// que a pessoa fixou no topo da Prioridade.
// ---------------------------------------------------------------------
import { somarDias } from "../../../module-finance/src/utils/datas";
import {
  DIAS_DO_RITMO,
  calcularRitmo,
  semanasQueFaltam,
} from "../utils/prioridade";

const NOME = "quintal-trabalho";
const LOJA = "importacoes";
const FIXADAS = "fixadas"; // { usuario, ids }

function abrirBanco() {
  return new Promise((ok, falhou) => {
    const pedido = indexedDB.open(NOME, 2);
    pedido.onupgradeneeded = () => {
      const lojas = pedido.result.objectStoreNames;
      if (!lojas.contains(LOJA))
        pedido.result.createObjectStore(LOJA, { keyPath: ["usuario", "dia"] });
      if (!lojas.contains(FIXADAS))
        pedido.result.createObjectStore(FIXADAS, { keyPath: "usuario" });
    };
    pedido.onsuccess = () => ok(pedido.result);
    pedido.onerror = () => falhou(pedido.error);
  });
}

// Roda acao(loja, fixadas) numa transação e devolve o resultado do pedido que ela
// devolver, só depois de tudo gravado
async function comLoja(modo, acao) {
  const banco = await abrirBanco();
  try {
    return await new Promise((ok, falhou) => {
      const transacao = banco.transaction([LOJA, FIXADAS], modo);
      const pedido = acao(
        transacao.objectStore(LOJA),
        transacao.objectStore(FIXADAS),
      );
      transacao.oncomplete = () => ok(pedido?.result);
      transacao.onerror = () => falhou(transacao.error);
      transacao.onabort = () => falhou(transacao.error);
    });
  } finally {
    banco.close();
  }
}

// Todos os dias da conta; ate: só os anteriores a esse dia
const daConta = (usuario, ate) =>
  IDBKeyRange.bound([usuario], [usuario, ate ?? []], false, true);

const semConta = ({ dia, quando, arquivo, atividades }) => ({
  dia,
  quando,
  arquivo,
  atividades,
});

// A última antes do dia (ou a última de todas), ou null
export async function buscarUltima(usuario, antesDe) {
  let achada = null;
  await comLoja("readonly", (loja) => {
    const pedido = loja.openCursor(daConta(usuario, antesDe), "prev");
    pedido.onsuccess = () => {
      if (pedido.result) achada = semConta(pedido.result.value);
    };
  });
  return achada;
}

// { atual, anterior, fixadas, ritmo, semanas }: a última, a de antes dela, os
// IDs fixados e o ritmo em horas por dia útil. Sem ritmo (null), semanas diz
// quantas faltam para ter; 0 é que nenhuma hora foi lançada.
export async function buscarAtividades(usuario) {
  const atual = await buscarUltima(usuario);
  if (!atual) return { atual };
  const [anterior, fixadas, base] = await Promise.all([
    buscarUltima(usuario, atual.dia),
    buscarFixadas(usuario),
    buscarUltima(usuario, somarDias(atual.dia, 1 - DIAS_DO_RITMO)),
  ]);
  const comum = { atual, anterior, fixadas };
  if (!base) {
    const [primeiro] = await buscarDias(usuario);
    return { ...comum, ritmo: null, semanas: semanasQueFaltam(primeiro, atual.dia) };
  }
  const ritmo = calcularRitmo(
    await comLoja("readonly", (loja) =>
      loja.getAll(IDBKeyRange.bound([usuario, base.dia], [usuario, atual.dia])),
    ),
  );
  return { ...comum, ritmo: ritmo || null, semanas: 0 };
}

export const buscarFixadas = (usuario) =>
  comLoja("readonly", (_, fixadas) => fixadas.get(usuario)).then(
    (r) => r?.ids ?? [],
  );

// mudar(ids) devolve a lista nova
const mudarFixadas = (usuario, mudar) =>
  comLoja("readwrite", (_, fixadas) => {
    const pedido = fixadas.get(usuario);
    pedido.onsuccess = () =>
      fixadas.put({ usuario, ids: mudar(pedido.result?.ids ?? []) });
  });

export const fixar = (usuario, id, sim) =>
  mudarFixadas(usuario, (ids) => {
    const outras = ids.filter((i) => i !== id);
    return sim ? [...outras, id] : outras;
  });

// Da cópia: junta às que já estão aqui
export const juntarFixadas = (usuario, novas) =>
  mudarFixadas(usuario, (ids) => [...new Set([...ids, ...novas])]);

export const buscarDias = (usuario) =>
  comLoja("readonly", (loja) => loja.getAllKeys(daConta(usuario))).then(
    (chaves) => chaves.map(([, dia]) => dia),
  );

export const buscarTudo = (usuario) =>
  comLoja("readonly", (loja) => loja.getAll(daConta(usuario))).then((lista) =>
    lista.map(semConta),
  );

// Se já houver uma do mesmo dia, fica a mais nova
export async function guardar(usuario, importacoes) {
  await comLoja("readwrite", (loja) => {
    for (const nova of importacoes) {
      const pedido = loja.get([usuario, nova.dia]);
      pedido.onsuccess = () => {
        if (!pedido.result || pedido.result.quando <= nova.quando)
          loja.put({ ...semConta(nova), usuario });
      };
    }
  });
  // Pede ao navegador para não apagar sozinho quando faltar espaço
  navigator.storage?.persist?.().catch(() => {});
}

export const apagarTudo = (usuario) =>
  comLoja("readwrite", (loja, fixadas) => {
    loja.delete(daConta(usuario));
    fixadas.delete(usuario);
  });
