import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Button,
  Enchimento,
  avisar,
  dataBR,
  diaMes,
  hojeISO,
  plural,
} from "../comum";
import JanelaEscolher from "../components/JanelaEscolher";
import JanelaFecharSprint from "../components/JanelaFecharSprint";
import { Numero, Numeros } from "../components/Numeros";
import SemAtividades from "../components/SemAtividades";
import Topo from "../components/Topo";
import { mudarCadastro } from "../services/guardado";
import { SEM_PROJETO, concluida, horas, horasDe, vencida } from "../utils/atividades";
import {
  avisoSemEstimativa,
  baseDaMedia,
  compararPlano,
  costumaEntregar,
  entramDepois,
} from "../utils/entrega";
import { comNomes, horasDoProjeto, soma } from "../utils/projetos";
import {
  anteriores,
  fechar,
  inicioDaSprint,
  montarSprint,
  paraEscolher,
  paraFechar,
  periodo,
  planejar,
  vizinha,
} from "../utils/sprints";

const FOCO =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-celeste";
const COLUNAS =
  "px-4 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,140px)_64px_124px] lg:items-center lg:gap-4 lg:px-5";

// "Agora não" vale até recarregar a página: a janela não insiste a cada visita
const adiadas = new Set();

const pctDe = (s) =>
  (s.concluidas.length / (s.atividades.length || 1)) * 100;

const Faixa = ({ sprint: s }) => (
  <section className="mt-6 rounded-xl bg-ardosia px-5 py-5 text-nevoa md:px-7">
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <p className="font-titulo text-[1.75rem] font-light leading-tight">
        {s.concluidas.length} de {s.atividades.length} concluídas
      </p>
      <Numeros>
        {!s.acabou && !s.fechada && (
          <Numero rotulo="Dias úteis restantes">{s.diasRestantes}</Numero>
        )}
        <Numero rotulo="Vencidas">{s.vencidas}</Numero>
        <Numero rotulo="Horas">
          {horasDoProjeto({
            real: soma(s.atividades, "real"),
            estimado: soma(s.atividades, "estimado"),
          })}
        </Numero>
      </Numeros>
    </div>
    <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-nevoa/25">
      <Enchimento pct={pctDe(s)} cor="bg-nevoa" />
    </div>
  </section>
);

// Antes de a sprint começar: o plano cabe no que a pessoa costuma entregar?
function FaixaDoPlano({ sprint: s, costume }) {
  const { escolhido, costuma, aMais, semEstimativa } = compararPlano(
    s.atividades,
    costume,
  );
  const apoio = [
    !costume && "A comparação aparece depois de fechar a primeira sprint.",
    aMais &&
      `${aMais.startsWith("1 ") ? "É" : "São"} ${aMais} a mais. Deixe parte para a próxima sprint.`,
    avisoSemEstimativa(semEstimativa),
  ].filter(Boolean);
  return (
    <section className="mt-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 rounded-xl bg-ardosia px-5 py-5 text-nevoa md:px-7">
      <div className="min-w-0">
        <p className="font-titulo text-[1.75rem] font-light leading-tight">
          {!costume
            ? plural(
                s.atividades.length,
                "atividade escolhida",
                "atividades escolhidas",
              )
            : aMais
              ? "Tem mais do que você costuma entregar"
              : "Cabe no que você costuma entregar"}
        </p>
        {apoio.length > 0 && (
          <p className="mt-1 text-[0.9375rem]">{apoio.join(" ")}</p>
        )}
      </div>
      <Numeros>
        <Numero rotulo="Escolhido">{escolhido}</Numero>
        {costuma && <Numero rotulo="Você costuma entregar">{costuma}</Numero>}
      </Numeros>
    </section>
  );
}

const QuantoEntrega = ({ costume }) => (
  <section>
    <h2 className="font-titulo text-lg text-ardosia">Quanto você entrega</h2>
    <dl className="mt-2 rounded-xl border border-borda/60 bg-cartao">
      {[
        [
          "Por sprint",
          plural(costume.atividades, "atividade", "atividades") +
            (costume.horas ? `, ${horas(costume.horas)}` : ""),
        ],
        ["Do que planejou", `${costume.pct}%`],
        ["Entram depois", entramDepois(costume)],
      ].map(([rotulo, valor]) => (
        <div
          key={rotulo}
          className="flex items-baseline justify-between gap-3 border-t border-borda/40 px-4 py-2.5 first:border-t-0"
        >
          <dt className="text-muda">{rotulo}</dt>
          <dd className="text-right font-semibold tabular-nums text-ardosia">
            {valor}
          </dd>
        </div>
      ))}
    </dl>
    <p className="mt-2 text-sm text-muda">{baseDaMedia(costume)}</p>
  </section>
);

const Etiqueta = ({ children }) => (
  <span className="whitespace-nowrap rounded-md bg-latte px-2 py-0.5 text-sm text-grafite">
    {children}
  </span>
);

const Linha = ({ atividade: a, hoje }) => (
  <li className={`${COLUNAS} border-t border-borda/40 py-3 lg:py-2.5`}>
    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
      {concluida(a) && (
        <Check size={16} aria-hidden className="shrink-0 text-muda" />
      )}
      <span
        className={`min-w-0 break-words ${
          concluida(a) ? "text-muda" : "font-semibold text-ardosia"
        }`}
      >
        {a.titulo}
      </span>
      {a.daAnterior && <Etiqueta>Veio da anterior</Etiqueta>}
      {a.depois && <Etiqueta>Entrou depois</Etiqueta>}
    </div>
    {a.sumiu ? (
      <span className="col-span-3 text-sm text-muda">
        Fora da última importação
      </span>
    ) : (
      <div className="flex flex-wrap items-baseline gap-x-4 text-[0.9375rem] lg:contents lg:text-base">
        <span className={`w-full min-w-0 break-words lg:w-auto ${a.projeto ? "" : "text-muda"}`}>
          {a.projeto || SEM_PROJETO}
        </span>
        <span
          className={`tabular-nums ${
            vencida(a, hoje) ? "font-semibold text-saida" : ""
          }`}
        >
          {a.fim ? (
            <>
              <span className="lg:hidden">Até </span>
              {diaMes(a.fim)}
            </>
          ) : (
            "—"
          )}
        </span>
        <span className="text-sm tabular-nums lg:text-right">{horasDe(a)}</span>
      </div>
    )}
  </li>
);

const Grupo = ({ nome, atividades, hoje }) =>
  atividades.length > 0 && (
    <section className="border-t border-borda/50 first:border-t-0">
      <h2 className="bg-superficie px-4 py-2 lg:px-5 font-sans text-sm font-semibold text-ardosia">
        {nome}
      </h2>
      <ul>
        {atividades.map((a) => (
          <Linha key={a.id} atividade={a} hoje={hoje} />
        ))}
      </ul>
    </section>
  );

const Seta = ({ rotulo, icone: Icone, ...resto }) => (
  <button
    type="button"
    aria-label={rotulo}
    className={`flex size-11 items-center justify-center rounded-full border border-borda text-ardosia transition hover:bg-superficie disabled:pointer-events-none disabled:opacity-40 md:size-10 ${FOCO}`}
    {...resto}
  >
    <Icone size={18} aria-hidden />
  </button>
);

export default function Sprints() {
  const { usuario, dados, recarregar } = useOutletContext();
  const { projetos, sprints } = dados;
  const hoje = hojeISO();
  const deHoje = inicioDaSprint(hoje);
  const [vista, setVista] = useState(deHoje);
  // "escolher" | o início da sprint que está sendo fechada | null
  const [janela, setJanela] = useState(() => {
    const id = dados.atual && paraFechar(sprints, hoje)?.id;
    return id && !adiadas.has(id) ? id : null;
  });

  const atual = useMemo(
    () => comNomes(dados.atual, projetos),
    [dados.atual, projetos],
  );
  const montar = (id) => {
    const s = montarSprint(sprints, id, atual.atividades, hoje);
    return s.fechada ? { ...s, ...nomear(s) } : s;
  };
  // A foto guarda o nome do Artia: a sprint antiga acompanha o nome de hoje
  const nomear = (s) => ({
    abertas: comNomes({ atividades: s.abertas }, projetos).atividades,
    concluidas: comNomes({ atividades: s.concluidas }, projetos).atividades,
  });

  if (!atual)
    return (
      <>
        <Topo titulo="Sprints" />
        <SemAtividades />
      </>
    );

  const sprint = montar(vista);
  const costume = costumaEntregar(sprints);
  const passadas = anteriores(sprints, hoje).filter((s) => s.id !== vista);
  const primeira = sprints[0]?.id < deHoje ? sprints[0].id : deHoje;
  const gravar = async (mudar) => {
    await mudarCadastro(usuario, "sprints", mudar);
    await recarregar();
  };

  async function salvarPlano(escolhidas) {
    await gravar((lista) => planejar(lista, vista, escolhidas, hoje));
    avisar("Sprint salva");
    setJanela(null);
  }
  async function fecharSprint(id, respostas) {
    const antes = sprints;
    await gravar((lista) =>
      fechar(lista, id, { ...respostas, atividades: dados.atual.atividades }, hoje),
    );
    setJanela(null);
    avisar("Sprint fechada", {
      acao: { rotulo: "Desfazer", executar: () => gravar(() => antes) },
    });
  }

  const escolher = (
    <Button className="flex-1 md:!w-auto md:flex-none" onClick={() => setJanela("escolher")}>
      Escolher atividades
    </Button>
  );
  const podeFechar = sprint.acabou && sprint.atividades.length > 0;
  const acao = sprint.fechada ? null : podeFechar ? (
    <Button className="flex-1 md:!w-auto md:flex-none" onClick={() => setJanela(vista)}>
      Fechar a sprint
    </Button>
  ) : (
    !sprint.acabou && sprint.atividades.length > 0 && escolher
  );

  return (
    <>
      <Topo
        titulo={`Sprint de ${periodo(vista)}`}
        apoio={
          sprint.fechada
            ? `Fechada em ${dataBR(sprint.fechada.em)}`
            : "Segunda a sexta da semana seguinte"
        }
      >
        <div className="flex gap-2">
          <Seta
            rotulo="Sprint anterior"
            icone={ChevronLeft}
            disabled={vista <= primeira}
            onClick={() => setVista(vizinha(vista, -1))}
          />
          <Seta
            rotulo="Próxima sprint"
            icone={ChevronRight}
            disabled={vista > deHoje}
            onClick={() => setVista(vizinha(vista, 1))}
          />
        </div>
        {acao}
      </Topo>
      {sprint.atividades.length > 0 &&
        (hoje < vista ? (
          <FaixaDoPlano sprint={sprint} costume={costume} />
        ) : (
          <Faixa sprint={sprint} />
        ))}
      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        {sprint.atividades.length ? (
          <div className="min-w-0">
            {sprint.fechada?.aprendi && (
              <p className="mb-4 break-words">
                <span className="text-muda">O que aprendi: </span>
                {sprint.fechada.aprendi}
              </p>
            )}
            <div className="overflow-x-auto rounded-xl border border-borda/60 bg-cartao">
              <div className="lg:min-w-[38rem]">
                <Grupo
                  nome={sprint.fechada ? "Ficaram abertas" : "Falta fazer"}
                  atividades={sprint.abertas}
                  hoje={sprint.fechada?.em ?? hoje}
                />
                <Grupo
                  nome="Concluídas"
                  atividades={sprint.concluidas}
                  hoje={hoje}
                />
              </div>
            </div>
          </div>
        ) : (
          <section className="flex flex-col items-start gap-4 rounded-xl border border-borda/60 bg-cartao p-7">
            <div>
              <h2 className="text-xl font-medium">
                {sprint.acabou
                  ? "Nenhuma atividade nesta sprint"
                  : "Nenhuma atividade escolhida"}
              </h2>
              {!sprint.acabou && (
                <p className="mt-1 text-muda">
                  Escolha o que você pretende concluir até {diaMes(sprint.fim)}.
                </p>
              )}
            </div>
            {!sprint.acabou && escolher}
          </section>
        )}
        <div className="grid min-w-0 gap-6">
        {costume && <QuantoEntrega costume={costume} />}
        {passadas.length > 0 && (
          <section>
            <h2 className="font-titulo text-lg text-ardosia">
              Sprints anteriores
            </h2>
            <ul className="mt-2 overflow-hidden rounded-xl border border-borda/60 bg-cartao">
              {passadas.map(({ id }) => {
                const s = montar(id);
                return (
                  <li key={id} className="border-t border-borda/40 first:border-t-0">
                    <button
                      type="button"
                      onClick={() => setVista(id)}
                      className={`block w-full rounded-xl px-4 py-3 text-left transition hover:bg-superficie focus-visible:ring-inset ${FOCO}`}
                    >
                      <span className="mb-1.5 flex justify-between gap-3 tabular-nums">
                        <span className="font-semibold text-ardosia">
                          {periodo(id)}
                        </span>
                        <span className="text-sm text-muda">
                          {s.concluidas.length} de {s.atividades.length}
                          {soma(s.concluidas, "estimado") > 0 &&
                            `, ${horas(soma(s.concluidas, "estimado"))}`}
                        </span>
                      </span>
                      <span className="block h-1.5 overflow-hidden rounded-full bg-borda/30">
                        <Enchimento pct={pctDe(s)} cor="bg-ardosia" />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
        </div>
      </div>

      {janela === "escolher" && (
        <JanelaEscolher
          inicio={vista}
          {...paraEscolher(sprints, vista, atual.atividades)}
          costume={costume}
          novo={!sprint.planejada}
          hoje={hoje}
          onSalvar={salvarPlano}
          onFechar={() => setJanela(null)}
        />
      )}
      {janela && janela !== "escolher" && (
        <JanelaFecharSprint
          sprint={montar(janela)}
          dadosDe={dados.atual.dia}
          onFecharSprint={(respostas) => fecharSprint(janela, respostas)}
          onFechar={() => {
            adiadas.add(janela);
            setJanela(null);
          }}
        />
      )}
    </>
  );
}
