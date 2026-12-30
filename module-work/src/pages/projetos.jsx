import { useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { Check, ChevronRight, CircleAlert } from "lucide-react";
import {
  Enchimento,
  ROTAS,
  avisar,
  dataBR,
  diaMes,
  hojeISO,
  plural,
} from "../comum";
import Alternar from "../components/Alternar";
import {
  JanelaEditarProjeto,
  JanelaProjeto,
} from "../components/JanelaProjeto";
import { Numero, Numeros } from "../components/Numeros";
import SemAtividades from "../components/SemAtividades";
import Topo from "../components/Topo";
import { mudarCadastro } from "../services/guardado";
import { contar, horas, quandoPorExtenso } from "../utils/atividades";
import { prever } from "../utils/previsao";
import {
  comProjeto,
  horasDoProjeto,
  montarProjetos,
  nomesParaJuntar,
  quandoEntrega,
} from "../utils/projetos";

const EM_ANDAMENTO =
  "grid grid-cols-[minmax(0,1fr)_18px] gap-x-3 gap-y-3 px-4 lg:grid-cols-[minmax(0,1fr)_116px_260px_140px_116px_18px] lg:gap-5 lg:px-6";
const ENTREGUES =
  "grid grid-cols-[minmax(0,1fr)_18px] gap-x-3 gap-y-3 px-4 lg:grid-cols-[minmax(0,1fr)_140px_minmax(0,230px)_140px_24px] lg:gap-6 lg:px-6";
const FOCO =
  "rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-celeste";
const LINK = `font-semibold text-ardosia underline underline-offset-[3px] ${FOCO}`;

function Faixa({ emAndamento, hoje }) {
  const proxima = emAndamento.find((p) => p.entrega);
  const atrasam = emAndamento.filter((p) => p.previsao.atrasa);
  const [pior] = atrasam;
  return (
    <section className="mt-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 rounded-xl bg-ardosia px-5 py-5 text-nevoa md:px-7">
      <div className="min-w-0">
        {proxima && !pior && (
          <p className="text-sm opacity-80">Próxima entrega</p>
        )}
        <p className="break-words font-titulo text-[1.75rem] font-light leading-tight">
          {atrasam.length > 1
            ? `${atrasam.length} projetos não chegam a tempo`
            : pior
              ? `${pior.nome} não chega a tempo`
              : proxima
                ? `${proxima.nome}, ${quandoEntrega(proxima.entrega, hoje).toLowerCase()}`
                : "Nenhuma entrega definida"}
        </p>
        {pior && (
          <p className="mt-1 text-[0.9375rem]">
            {atrasam.length > 1 ? `Primeiro, ${pior.nome}: a` : "A"} entrega{" "}
            {pior.entrega < hoje
              ? `era em ${diaMes(pior.entrega)}`
              : `é ${quandoEntrega(pior.entrega, hoje).toLowerCase()}`}
            , e faltam {horas(pior.previsao.falta)}.
          </p>
        )}
      </div>
      <Numeros>
        <Numero rotulo="Em andamento">{emAndamento.length}</Numero>
        <Numero rotulo="Sem entrega definida">
          {emAndamento.filter((p) => !p.entrega).length}
        </Numero>
        <Numero rotulo="Atividades vencidas">
          {emAndamento.reduce((n, p) => n + p.vencidas, 0)}
        </Numero>
      </Numeros>
    </section>
  );
}

// No celular não há o cabeçalho da tabela: o rótulo vai junto do valor
const Rotulo = ({ children }) => (
  <span className="text-sm font-normal text-muda lg:hidden">{children} </span>
);

function VaiDarTempo({ previsao: v, comEntrega }) {
  const Icone = v.atrasa ? CircleAlert : v.termina && comEntrega ? Check : null;
  return (
    <div className="col-span-2 lg:col-span-1">
      <p
        className={`flex items-start gap-1.5 font-semibold ${
          v.atrasa ? "text-saida" : v.ritmo ? "text-ardosia" : "text-muda"
        }`}
      >
        {Icone && <Icone size={16} className="mt-1 shrink-0" aria-hidden />}
        {v.frase}
      </p>
      <p className="text-sm text-muda">{v.apoio}</p>
    </div>
  );
}

const LADO =
  "col-span-2 flex flex-wrap items-baseline justify-between gap-x-4 lg:col-span-1 lg:block";

// A linha inteira abre o projeto; "Definir entrega" vai direto para a edição
const Linha = ({ projeto: p, hoje, onAbrir, onEditar }) => (
  <li
    className={`${p.entregueEm ? ENTREGUES : EM_ANDAMENTO} relative border-t border-borda/40 py-4 first:border-t-0 lg:items-center lg:py-5 lg:first:border-t transition hover:bg-superficie`}
  >
    <div className="min-w-0">
      <button
        type="button"
        onClick={onAbrir}
        className="block max-w-full break-words text-left font-titulo text-lg text-ardosia after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-celeste"
      >
        {p.nome}
      </button>
      {!p.entregueEm && (p.vencidas > 0 || p.depois > 0) && (
        <p className="flex flex-wrap items-center gap-x-4 text-sm">
          {p.vencidas > 0 && (
            <span className="flex items-center gap-1 font-semibold text-saida">
              <CircleAlert size={14} aria-hidden />
              {plural(p.vencidas, "vencida", "vencidas")}
            </span>
          )}
          {p.depois > 0 && (
            <span className="text-alerta">
              {plural(p.depois, "termina", "terminam")} depois da entrega
            </span>
          )}
        </p>
      )}
    </div>
    {p.entregueEm ? (
      <div className={LADO}>
        <p className="font-semibold tabular-nums text-ardosia">
          <Rotulo>Entregue em</Rotulo>
          {dataBR(p.entregueEm)}
        </p>
        {p.entrega && (
          <p className="text-sm text-muda">Prevista {diaMes(p.entrega)}</p>
        )}
      </div>
    ) : p.entrega ? (
      <div className={LADO}>
        <p className="font-semibold tabular-nums text-ardosia">
          <Rotulo>Entrega</Rotulo>
          {diaMes(p.entrega)}
        </p>
        <p
          className={`text-sm ${p.entrega < hoje ? "font-semibold text-saida" : "text-muda"}`}
        >
          {quandoEntrega(p.entrega, hoje)}
        </p>
      </div>
    ) : (
      <button
        type="button"
        onClick={onEditar}
        className={`relative z-[1] -my-2.5 min-h-11 justify-self-start lg:my-0 lg:min-h-0 ${LINK}`}
      >
        Definir entrega
      </button>
    )}
    {!p.entregueEm && (
      <VaiDarTempo previsao={p.previsao} comEntrega={!!p.entrega} />
    )}
    <div className="col-span-2 lg:col-span-1">
      <p className="mb-1.5 text-sm tabular-nums">
        {p.concluidas} de {p.atividades.length}
        <span className="lg:hidden"> concluídas</span>
      </p>
      <div className="h-1.5 overflow-hidden rounded-full bg-borda/30">
        <Enchimento
          pct={(p.concluidas / (p.atividades.length || 1)) * 100}
          cor="bg-ardosia"
        />
      </div>
    </div>
    <p className="text-sm tabular-nums lg:text-right">
      <Rotulo>{p.entregueEm ? "Horas" : "Horas que faltam"}</Rotulo>
      {p.entregueEm ? horasDoProjeto(p) : horas(p.previsao.falta)}
    </p>
    <ChevronRight
      size={18}
      className="col-start-2 row-start-1 mt-1 text-muda lg:col-auto lg:row-auto lg:mt-0"
      aria-hidden
    />
  </li>
);

export default function Projetos() {
  const { usuario, dados, recarregar } = useOutletContext();
  const { atual, projetos: cadastro, ritmos, semanas } = dados;
  const hoje = hojeISO();
  const [aba, setAba] = useState("andamento");
  const [aberta, setAberta] = useState(null); // { id, editando }

  const projetos = useMemo(
    () =>
      atual
        ? montarProjetos(cadastro, atual.atividades, hoje).map((p) => ({
            ...p,
            previsao: prever(p, { ritmos, semanas }, hoje),
          }))
        : [],
    [cadastro, atual, ritmos, semanas, hoje],
  );
  if (!atual)
    return (
      <>
        <Topo titulo="Projetos" />
        <SemAtividades />
      </>
    );

  const emAndamento = projetos.filter((p) => !p.entregueEm);
  const entregues = projetos
    .filter((p) => p.entregueEm)
    .sort((a, b) => b.entregueEm.localeCompare(a.entregueEm));
  const mostrados = aba === "andamento" ? emAndamento : entregues;
  const semProjeto = contar(atual.atividades, { hoje, paradas: new Set() }).semProjeto;
  const projeto = aberta && projetos.find((p) => p.id === aberta.id);
  const fechar = () => setAberta(null);

  async function guardarProjeto(novo) {
    await mudarCadastro(usuario, "projetos", (lista) => comProjeto(lista, novo));
    await recarregar();
  }
  async function trocarEntregue(p) {
    try {
      await guardarProjeto({ ...p, entregueEm: p.entregueEm ? null : hoje });
      fechar();
      avisar(p.entregueEm ? "Projeto em andamento" : "Projeto entregue", {
        acao: { rotulo: "Desfazer", executar: () => guardarProjeto(p) },
      });
    } catch (err) {
      console.error(err);
      avisar("Não foi possível guardar. Tente de novo.");
    }
  }

  return (
    <>
      <Topo
        titulo="Projetos"
        apoio={`Dados do Artia de ${quandoPorExtenso(atual.quando, hoje)}`}
      />
      <Faixa emAndamento={emAndamento} hoje={hoje} />
      <div className="mt-6">
        <Alternar
          opcoes={[
            ["andamento", "Em andamento"],
            ["entregues", "Entregues"],
          ]}
          atual={aba}
          onMudar={setAba}
        />
      </div>
      <div className="mt-4 overflow-x-auto rounded-xl border border-borda/60 bg-cartao">
        {mostrados.length ? (
          <div className="lg:min-w-[58rem]">
            {aba === "andamento" ? (
              <div
                aria-hidden="true"
                className={`${EM_ANDAMENTO} !hidden py-2.5 text-sm text-muda lg:!grid`}
              >
                <span>Projeto</span>
                <span>Entrega</span>
                <span>Vai dar tempo?</span>
                <span>Concluídas</span>
                <span className="text-right">Horas que faltam</span>
              </div>
            ) : (
              <div
                aria-hidden="true"
                className={`${ENTREGUES} !hidden py-2.5 text-sm text-muda lg:!grid`}
              >
                <span>Projeto</span>
                <span>Entregue em</span>
                <span>Atividades concluídas</span>
                <span className="text-right">Horas</span>
              </div>
            )}
            <ul>
              {mostrados.map((p) => (
                <Linha
                  key={p.id}
                  projeto={p}
                  hoje={hoje}
                  onAbrir={() => setAberta({ id: p.id })}
                  onEditar={() => setAberta({ id: p.id, editando: true })}
                />
              ))}
            </ul>
          </div>
        ) : (
          <p className="px-5 py-8 text-center text-muda">
            {aba === "andamento"
              ? "Nenhum projeto em andamento."
              : "Nenhum projeto entregue ainda."}
          </p>
        )}
      </div>
      {semProjeto > 0 && (
        <p className="mt-4">
          {plural(
            semProjeto,
            "atividade aberta está sem projeto.",
            "atividades abertas estão sem projeto.",
          )}{" "}
          <Link
            to={ROTAS.trabalhoAtividades}
            state={{ situacao: "semProjeto" }}
            className={`ml-1 ${LINK}`}
          >
            Ver atividades
          </Link>
        </p>
      )}

      {projeto && !aberta.editando && (
        <JanelaProjeto
          projeto={projeto}
          hoje={hoje}
          onEditar={() => setAberta({ id: projeto.id, editando: true })}
          onEntregue={() => trocarEntregue(projeto)}
          onFechar={fechar}
        />
      )}
      {projeto && aberta.editando && (
        <JanelaEditarProjeto
          projeto={projeto}
          paraJuntar={nomesParaJuntar(cadastro, atual.atividades, projeto)}
          outros={projetos.filter((p) => p.id !== projeto.id)}
          onSalvar={async (novo) => {
            await guardarProjeto(novo);
            avisar("Projeto salvo");
            fechar();
          }}
          onFechar={fechar}
        />
      )}
    </>
  );
}
