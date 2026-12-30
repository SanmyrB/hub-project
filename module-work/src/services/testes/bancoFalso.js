// As funções do banco (supabase/trabalho/01-dados.sql) na memória, com as
// mesmas regras: versão na lista e a importação mais nova de cada dia.
export function criarBancoFalso() {
  const dias = new Map();
  const listas = {};
  const chamadas = [];
  const copia = (v) => structuredClone(v);
  const emOrdem = () => [...dias.values()].sort((a, b) => (a.dia < b.dia ? -1 : 1));
  const funcoes = {
    abrir: () => ({
      dias: emOrdem().map(({ dia, quando }) => ({ dia, quando })),
      listas,
    }),
    ver_importacoes: ({ p_dias }) => emOrdem().filter((i) => p_dias.includes(i.dia)),
    guardar_importacoes({ p_importacoes }) {
      for (const n of p_importacoes)
        if (!dias.has(n.dia) || dias.get(n.dia).quando <= n.quando) dias.set(n.dia, copia(n));
      return null;
    },
    gravar_lista({ p_nome, p_lista, p_versao }) {
      const versao = listas[p_nome]?.versao ?? 0;
      if (versao !== p_versao) return null;
      listas[p_nome] = { lista: copia(p_lista), versao: versao + 1 };
      return versao + 1;
    },
    apagar_tudo() {
      dias.clear();
      for (const nome of Object.keys(listas)) delete listas[nome];
      return null;
    },
  };
  return {
    chamadas,
    falhar: null, // nome da função que deve dar erro
    async rpc(nome, argumentos = {}) {
      chamadas.push(nome);
      if (this.falhar === nome) return { data: null, error: new Error("sem internet") };
      return { data: copia(funcoes[nome](argumentos)), error: null };
    },
  };
}
