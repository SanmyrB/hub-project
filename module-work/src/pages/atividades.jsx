import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { CalendarDays, ListOrdered, ListTodo, Search, Upload } from "lucide-react";
import { Button, Seletor, avisar, hojeISO } from "../comum";
import Calendario, { TrocarMes } from "../components/Calendario";
import JanelaImportar from "../components/JanelaImportar";
import JanelaMudancas from "../components/JanelaMudancas";
import Lista from "../components/Lista";
import Prioridade, { FaixaDaPrioridade } from "../components/Prioridade";
import Resumo from "../components/Resumo";
import Topo from "../components/Topo";
import { fixar } from "../services/guardado";
import { priorizar } from "../utils/prioridade";
import {
  SEM_PROJETO,
  SITUACOES,
  acharParadas,
  comparar,
  contar,
  filtrar,
  projetosDe,
  quandoPorExtenso,
} from "../utils/atividades";

const VISOES = [
  ["prioridade", "Prioridade", ListOrdered],
  ["calendario", "Calendário", CalendarDays],
  ["lista", "Lista", ListTodo],
];

const Alternar = ({ visao, onVisao }) => (
  <div className="inline-flex rounded-lg border border-borda bg-superficie p-1">
    {VISOES.map(([id, rotulo, Icone]) => (
      <button
        key={id}
        type="button"
        aria-pressed={visao === id}
        onClick={() => onVisao(id)}
        className={`flex h-9 items-center gap-2 rounded-md px-3.5 text-[0.9375rem] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-celeste ${
          visao === id
            ? "bg-ardosia font-semibold text-nevoa"
            : "text-muda hover:text-ardosia"
        }`}
      >
        <Icone size={16} aria-hidden />
        {rotulo}
      </button>
    ))}
  </div>
);

export default function Atividades() {
  const { usuario, dados, recarregar } = useOutletContext();
  const { atual, anterior } = dados;
  const hoje = hojeISO();
  const [visao, setVisao] = useState("prioridade");
  const [mes, setMes] = useState(() => hoje.slice(0, 7));
  const [projeto, setProjeto] = useState("");
  // Sem escolha: a lista abre nas abertas e o calendário mostra todas
  const [escolhida, setEscolhida] = useState(null);
  const [busca, setBusca] = useState("");
  const [janela, setJanela] = useState(null); // "importar" | "mudancas"

  const contexto = useMemo(
    () => ({ hoje, paradas: atual ? acharParadas(atual, anterior) : new Set() }),
    [hoje, atual, anterior],
  );
  const mudancas = useMemo(
    () => atual && anterior && comparar(anterior, atual),
    [atual, anterior],
  );
  const projetos = useMemo(
    () => projetosDe(atual?.atividades ?? []),
    [atual],
  );

  const prioridade = useMemo(
    () => atual && priorizar(dados, hoje),
    [atual, dados, hoje],
  );

  const naFila = visao === "prioridade";
  const naLista = visao === "lista";
  const situacao = escolhida ?? (naLista ? "abertas" : "todas");
  // O projeto pode sumir da lista em uma importação nova
  const projetoValido = projetos.includes(projeto) ? projeto : "";
  const mostradas = useMemo(
    () =>
      filtrar(
        atual?.atividades ?? [],
        { projeto: projetoValido, situacao, busca: naLista ? busca : "" },
        contexto,
      ),
    [atual, projetoValido, situacao, busca, naLista, contexto],
  );

  async function aoFixar(id, sim) {
    try {
      await fixar(usuario, id, sim);
      await recarregar();
    } catch (err) {
      console.error(err);
      avisar("Não foi possível guardar. Tente de novo.");
    }
  }

  const importar = (
    <Button
      className="!w-auto"
      icon={<Upload size={18} aria-hidden />}
      onClick={() => setJanela("importar")}
    >
      Importar CSV do Artia
    </Button>
  );

  return (
    <>
      <Topo
        titulo="Atividades"
        apoio={atual && `Dados do Artia de ${quandoPorExtenso(atual.quando, hoje)}`}
      >
        {atual && importar}
      </Topo>

      {!atual ? (
        <section className="mt-6 flex flex-col items-start gap-4 rounded-xl border border-borda/60 bg-cartao p-7">
          <div>
            <h2 className="text-xl font-medium">Nenhuma atividade ainda</h2>
            <p className="mt-1 text-muda">
              Exporte as suas atividades do Artia em CSV e importe aqui. Os
              dados ficam só neste navegador.
            </p>
          </div>
          {importar}
        </section>
      ) : (
        <>
          {naFila ? (
            <FaixaDaPrioridade prioridade={prioridade} semanas={dados.semanas} />
          ) : (
            <Resumo
              numeros={contar(atual.atividades, contexto)}
              mudancas={mudancas}
              onSituacao={(id) => {
                setVisao("lista");
                setEscolhida(id);
                setProjeto("");
                setBusca("");
              }}
              onMudancas={() => setJanela("mudancas")}
            />
          )}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Alternar visao={visao} onVisao={setVisao} />
            <Seletor
              aria-label="Projeto"
              className="w-48"
              value={projetoValido}
              onChange={(e) => setProjeto(e.target.value)}
            >
              <option value="">Todos os projetos</option>
              {projetos.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </Seletor>
            {!naFila && (
            <Seletor
              aria-label="Situação"
              className="w-48"
              value={situacao}
              onChange={(e) => setEscolhida(e.target.value)}
            >
              {SITUACOES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nome}
                </option>
              ))}
            </Seletor>
            )}
            {naLista ? (
              <div className="relative min-w-56 flex-1">
                <Search
                  size={17}
                  aria-hidden
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muda"
                />
                <input
                  type="search"
                  aria-label="Buscar por título ou ID"
                  placeholder="Buscar por título ou ID"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  className="campo !pl-10"
                />
              </div>
            ) : naFila ? null : (
              <div className="ml-auto">
                <TrocarMes mes={mes} onMes={setMes} />
              </div>
            )}
          </div>
          {naFila ? (
            <Prioridade
              prioridade={prioridade}
              serve={(a) =>
                !projetoValido || (a.projeto || SEM_PROJETO) === projetoValido
              }
              hoje={hoje}
              onFixar={aoFixar}
            />
          ) : naLista ? (
            <Lista atividades={mostradas} hoje={hoje} paradas={contexto.paradas} />
          ) : (
            <Calendario atividades={mostradas} mes={mes} hoje={hoje} />
          )}
        </>
      )}

      {janela === "importar" && (
        <JanelaImportar
          usuario={usuario}
          ultima={atual}
          onImportou={recarregar}
          onFechar={() => setJanela(null)}
        />
      )}
      {janela === "mudancas" && (
        <JanelaMudancas mudancas={mudancas} onFechar={() => setJanela(null)} />
      )}
    </>
  );
}
