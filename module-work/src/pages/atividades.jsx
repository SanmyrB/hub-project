import { useMemo, useState } from "react";
import { useLocation, useOutletContext } from "react-router-dom";
import { CalendarDays, ListOrdered, ListTodo, Search, Upload } from "lucide-react";
import { Button, Seletor, avisar, hojeISO } from "../comum";
import Alternar from "../components/Alternar";
import Calendario, { TrocarMes } from "../components/Calendario";
import JanelaImportar from "../components/JanelaImportar";
import JanelaMudancas from "../components/JanelaMudancas";
import Lembretes from "../components/Lembretes";
import Lista from "../components/Lista";
import Prioridade, { FaixaDaPrioridade } from "../components/Prioridade";
import Resumo from "../components/Resumo";
import SemAtividades from "../components/SemAtividades";
import Topo from "../components/Topo";
import { fixar } from "../services/guardado";
import { priorizar } from "../utils/prioridade";
import { comNomes } from "../utils/projetos";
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

export default function Atividades() {
  const { usuario, dados: doArtia, recarregar } = useOutletContext();
  const dados = useMemo(
    () => ({
      ...doArtia,
      atual: comNomes(doArtia.atual, doArtia.projetos),
      anterior: comNomes(doArtia.anterior, doArtia.projetos),
    }),
    [doArtia],
  );
  const { atual, anterior } = dados;
  const hoje = hojeISO();
  // Quem vem de Projetos já chega com a situação escolhida
  const pedida = useLocation().state?.situacao ?? null;
  const [visao, setVisao] = useState(pedida ? "lista" : "prioridade");
  const [mes, setMes] = useState(() => hoje.slice(0, 7));
  const [projeto, setProjeto] = useState("");
  // Sem escolha: a lista abre nas abertas e o calendário mostra todas
  const [escolhida, setEscolhida] = useState(pedida);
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
      className="md:!w-auto"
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
      <Lembretes
        lembretes={dados.lembretes}
        usuario={usuario}
        recarregar={recarregar}
      />

      {!atual ? (
        <SemAtividades>{importar}</SemAtividades>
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
          <div className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-3 md:gap-x-3">
            <div className="w-full md:w-auto">
              <Alternar opcoes={VISOES} atual={visao} onMudar={setVisao} />
            </div>
            <Seletor
              aria-label="Projeto"
              className="min-w-[10.25rem] flex-1 max-md:[&_select]:!pl-3 max-md:[&_select]:!pr-7 max-md:[&_svg]:right-2 md:w-48 md:flex-none"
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
              className="min-w-[11.25rem] flex-1 max-md:[&_select]:!pl-3 max-md:[&_select]:!pr-7 max-md:[&_svg]:right-2 md:w-48 md:flex-none"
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
              <div className="relative min-w-full flex-1 md:min-w-56">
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
              <div className="w-full md:ml-auto md:w-auto">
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
