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
  "grid grid-cols-[minmax(0,1fr)_116px_260px_140px_116px_18px] gap-5 px-6";
const ENTREGUES =
  "grid grid-cols-[minmax(0,1fr)_140px_minmax(0,230px)_140px_24px] gap-6 px-6";
const FOCO =
  "rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-celeste";
const LINK = `font-semibold text-ardosia underline underline-offset-[3px] ${FOCO}`;

const Numero = ({ rotulo, children }) => (
  <div>
    <p className="text-sm opacity-80">{rotulo}</p>
    <p className="text-xl font-semibold tabular-nums">{children}</p>
  </div>
);

function Faixa({ emAndamento, hoje }) {
  const proxima = emAndamento.find((p) => p.entrega);
  const atrasam = emAndamento.filter((p) => p.previsao.atrasa);
  const [pior] = atrasam;
  return (
    <section className="mt-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 rounded-xl bg-ardosia px-7 py-5 text-nevoa">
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
      <div className="flex flex-wrap gap-x-10 gap-y-3">
        <Numero rotulo="Em andamento">{emAndamento.length}</Numero>
        <Numero rotulo="Sem entrega definida">
          {emAndamento.filter((p) => !p.entrega).length}
        </Numero>
        <Numero rotulo="Atividades vencidas">
          {emAndamento.reduce((n, p) => n + p.vencidas, 0)}
        </Numero>
      </div>
    </section>
  );
}

function VaiDarTempo({ previsao: v, comEntrega }) {
  const Icone = v.atrasa ? CircleAlert : v.termina && comEntrega ? Check : null;
  return (
    <div>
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

// A linha inteira abre o projeto; "Definir entrega" vai direto para a edição
const Linha = ({ projeto: p, hoje, onAbrir, onEditar }) => (
  <li
    className={`${p.entregueEm ? ENTREGUES : EM_ANDAMENTO} relative items-center border-t border-borda/40 py-5 transition hover:bg-superficie`}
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
      <div>
        <p className="font-semibold tabular-nums text-ardosia">
          {dataBR(p.entregueEm)}
        </p>
        {p.entrega && (
          <p className="text-sm text-muda">Prevista {diaMes(p.entrega)}</p>
        )}
      </div>
    ) : p.entrega ? (
      <div>
        <p className="font-semibold tabular-nums text-ardosia">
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
        className={`relative z-[1] justify-self-start ${LINK}`}
      >
        Definir entrega
      </button>
    )}
    {!p.entregueEm && (
      <VaiDarTempo previsao={p.previsao} comEntrega={!!p.entrega} />
    )}
    <div>
      <p className="mb-1.5 text-sm tabular-nums">
        {p.concluidas} de {p.atividades.length}
      </p>
      <div className="h-1.5 overflow-hidden rounded-full bg-borda/30">
        <Enchimento
          pct={(p.concluidas / (p.atividades.length || 1)) * 100}
          cor="bg-ardosia"
        />
      </div>
    </div>
    <p className="text-right text-sm tabular-nums">
      {p.entregueEm ? horasDoProjeto(p) : horas(p.previsao.falta)}
    </p>
    <ChevronRight size={18} className="text-muda" aria-hidden />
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
          <div className="min-w-[58rem]">
            {aba === "andamento" ? (
              <div
                aria-hidden="true"
                className={`${EM_ANDAMENTO} py-2.5 text-sm text-muda`}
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
                className={`${ENTREGUES} py-2.5 text-sm text-muda`}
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
