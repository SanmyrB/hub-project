// ---------------------------------------------------------------------
// Até 30/12/2026, os dados do Trabalho ficavam só no navegador (IndexedDB).
// Aqui fica o que falta para levar para a conta o que ainda estiver lá
// (guardado.js, trazerDoNavegador) e apagar depois.
// ---------------------------------------------------------------------
const NOME = "quintal-trabalho";
const LOJAS = {
  importacoes: ["usuario", "dia"],
  fixadas: "usuario", // { usuario, ids }
  cadastros: ["usuario", "nome"], // { usuario, nome, lista }
};

function abrirBanco() {
  return new Promise((ok, falhou) => {
    const pedido = indexedDB.open(NOME, 3);
    pedido.onupgradeneeded = () => {
      for (const [loja, keyPath] of Object.entries(LOJAS))
        if (!pedido.result.objectStoreNames.contains(loja))
          pedido.result.createObjectStore(loja, { keyPath });
    };
    pedido.onsuccess = () => ok(pedido.result);
    pedido.onerror = () => falhou(pedido.error);
  });
}

// Roda acao(lojas) numa transação e espera terminar
async function comLojas(modo, acao) {
  const banco = await abrirBanco();
  try {
    return await new Promise((ok, falhou) => {
      const transacao = banco.transaction(Object.keys(LOJAS), modo);
      const pedidos = acao(
        ...Object.keys(LOJAS).map((loja) => transacao.objectStore(loja)),
      );
      transacao.oncomplete = () => ok(pedidos?.map((p) => p.result));
      transacao.onerror = () => falhou(transacao.error);
      transacao.onabort = () => falhou(transacao.error);
    });
  } finally {
    banco.close();
  }
}

const daConta = (usuario) => IDBKeyRange.bound([usuario], [usuario, []]);

// { importacoes, listas: { nome: lista } }, ou null se não há nada desta conta
export async function lerDoNavegador(usuario) {
  const [importacoes, fixadas, cadastros] = await comLojas(
    "readonly",
    (dias, fixas, outros) => [
      dias.getAll(daConta(usuario)),
      fixas.get(usuario),
      outros.getAll(daConta(usuario)),
    ],
  );
  const listas = Object.fromEntries(
    [["fixadas", fixadas?.ids ?? []], ...cadastros.map((c) => [c.nome, c.lista])].filter(
      ([, lista]) => lista.length,
    ),
  );
  if (!importacoes.length && !Object.keys(listas).length) return null;
  return {
    importacoes: importacoes.map(({ dia, quando, arquivo, atividades }) => ({
      dia,
      quando,
      arquivo,
      atividades,
    })),
    listas,
  };
}

export const apagarDoNavegador = (usuario) =>
  comLojas("readwrite", (dias, fixas, outros) => {
    dias.delete(daConta(usuario));
    fixas.delete(usuario);
    outros.delete(daConta(usuario));
  });
