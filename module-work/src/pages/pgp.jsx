import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { ChevronRight, Plus } from "lucide-react";
import {
  Button,
  Enchimento,
  avisar,
  dataBR,
  diaMes,
  hojeISO,
  plural,
} from "../comum";
import {
  JanelaCompetencia,
  JanelaEditarCompetencia,
  JanelaNotas,
} from "../components/JanelasDaCompetencia";
import {
  JanelaCiclo,
  JanelaEditarMeta,
  JanelaEvidencia,
  JanelaMeta,
} from "../components/JanelasDaMeta";
import { VerNota } from "../components/Notas";
import Topo from "../components/Topo";
import { mudarCadastro } from "../services/guardado";
import { concluida, porTermino } from "../utils/atividades";
import {
  comAndamento,
  comEvidencia,
  comItem,
  comNotas,
  legendaDasNotas,
  metaConcluida,
  mudancaDaNota,
  pctDaMeta,
  pctDoCiclo,
  porPrazo,
  proximoPrazo,
  semEvidencia,
  semItem,
  semNota,
} from "../utils/pgp";
import { montarProjetos } from "../utils/projetos";

const FOCO =
  "rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-celeste";
const LINK = `font-semibold text-ardosia underline underline-offset-[3px] ${FOCO}`;
const METAS =
  "grid grid-cols-[minmax(0,1fr)_90px_210px_110px_18px] items-center gap-6 px-6";
const COMPETENCIAS =
  "grid grid-cols-[minmax(0,1fr)_210px_110px_18px] items-center gap-6 px-6";
// O nome abre a linha inteira
const ABRIR =
  "block max-w-full break-words text-left font-semibold text-ardosia after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-celeste";
const LINHA =
  "relative border-t border-borda/40 py-3.5 transition first:border-t-0 hover:bg-superficie";
const QUADRO =
  "mt-3 overflow-x-auto rounded-xl border border-borda/60 bg-cartao";

const Numero = ({ rotulo, children }) => (
  <div>
    <p className="text-sm opacity-80">{rotulo}</p>
    <p className="text-xl font-semibold tabular-nums">{children}</p>
  </div>
);

function Faixa({ metas, ciclo, hoje }) {
  const sem = metas.filter((m) => !m.evidencias.length).length;
  const prazo = proximoPrazo(metas, hoje);
  return (
    <section className="mt-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 rounded-xl bg-ardosia px-7 py-5 text-nevoa">
      <p className="font-titulo text-[1.75rem] font-light leading-tight">
        {sem
          ? `${plural(sem, "meta", "metas")} sem evidência`
          : "Todas as metas têm evidência"}
      </p>
      <div className="flex flex-wrap gap-x-10 gap-y-3">
        <Numero rotulo="Metas concluídas">
          {metas.filter(metaConcluida).length} de {metas.length}
        </Numero>
        {prazo && <Numero rotulo="Próximo prazo">{diaMes(prazo)}</Numero>}
        {ciclo && (
          <Numero rotulo="Do ciclo já passou">{pctDoCiclo(ciclo, hoje)}%</Numero>
        )}
      </div>
    </section>
  );
}

const Adicionar = ({ onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex items-center gap-1.5 ${LINK}`}
  >
    <Plus size={16} aria-hidden />
    {children}
  </button>
);

const Vazio = ({ children }) => (
  <p className="mt-3 rounded-xl border border-borda/60 bg-cartao px-6 py-6 text-muda">
    {children}
  </p>
);

const LinhaDaMeta = ({ meta: m, projeto, hoje, onAbrir }) => (
  <li className={`${METAS} ${LINHA}`}>
    <div className="min-w-0">
      <button type="button" onClick={onAbrir} className={ABRIR}>
        {m.nome}
      </button>
      <p className="break-words text-sm text-muda">
        {projeto ?? "Sem projeto ligado"}
      </p>
    </div>
    <span
      className={`tabular-nums ${
        !m.prazo
          ? "text-muda"
          : m.prazo < hoje && !metaConcluida(m)
            ? "font-semibold text-saida"
            : ""
      }`}
    >
      {m.prazo ? diaMes(m.prazo) : "Sem prazo"}
    </span>
    <span className="flex items-center gap-3">
      <span className="block h-1.5 flex-1 overflow-hidden rounded-full bg-borda/30">
        <Enchimento pct={pctDaMeta(m)} cor="bg-ardosia" />
      </span>
      <span className="w-10 text-sm tabular-nums">{pctDaMeta(m)}%</span>
    </span>
    <span className={m.evidencias.length ? "" : "font-semibold text-alerta"}>
      {m.evidencias.length || "Nenhuma"}
    </span>
    <ChevronRight size={18} className="text-muda" aria-hidden />
  </li>
);

function LinhaDaCompetencia({ competencia: c, onAbrir }) {
  const { texto, sentido } = mudancaDaNota(c);
  return (
    <li className={`${COMPETENCIAS} ${LINHA}`}>
      <button type="button" onClick={onAbrir} className={ABRIR}>
        {c.nome}
      </button>
      <VerNota atual={c.notas[0]?.nota} anterior={c.notas[1]?.nota} />
      <span
        className={
          sentido === 1
            ? "font-semibold text-entrada"
            : sentido === -1
              ? "font-semibold text-saida"
              : "text-muda"
        }
      >
        {texto}
      </span>
      <ChevronRight size={18} className="text-muda" aria-hidden />
    </li>
  );
}

function Legenda({ competencias }) {
  const { atual, anterior } = legendaDasNotas(competencias);
  return (
    <div className="flex flex-wrap items-center gap-5 text-sm text-muda">
      {anterior && (
        <span className="flex items-center gap-2">
          <span className="size-3.5 rounded-full border border-ardosia" />
          {anterior}
        </span>
      )}
      {atual && (
        <span className="flex items-center gap-2">
          <span className="size-3.5 rounded-full bg-ardosia" />
          {atual}
        </span>
      )}
    </div>
  );
}

export default function Pgp() {
  const { usuario, dados, recarregar } = useOutletContext();
  const { atual, competencias } = dados;
  const [ciclo] = dados.ciclo;
  const metas = porPrazo(dados.metas);
  const hoje = hojeISO();
  // { tipo, id }: "meta" | "editarMeta" | "evidencia" | "ciclo" |
  // "competencia" | "editarCompetencia" | "notas" (id: só a competência)
  const [janela, setJanela] = useState(null);
  const fechar = () => setJanela(null);
  const abrir = (tipo, id) => setJanela({ tipo, id });

  const projetos = useMemo(
    () => montarProjetos(dados.projetos, atual?.atividades ?? [], hoje),
    [dados.projetos, atual, hoje],
  );
  // O projeto pode ter saído da última importação: fica o nome guardado
  const nomeDoProjeto = (id) =>
    id ? (projetos.find((p) => p.id === id)?.nome ?? id) : null;

  const gravar = async (nome, mudar) => {
    await mudarCadastro(usuario, nome, mudar);
    await recarregar();
  };
  const salvar = (nome, aviso, mudar, depois = fechar) =>
    gravar(nome, mudar).then(() => {
      avisar(aviso);
      depois();
    });
  // Tira na hora e deixa desfazer
  async function tirar(nome, aviso, mudar, voltar) {
    try {
      await gravar(nome, mudar);
      avisar(aviso, {
        acao: { rotulo: "Desfazer", executar: () => gravar(nome, voltar) },
      });
    } catch (err) {
      console.error(err);
      avisar("Não foi possível guardar. Tente de novo.");
    }
  }

  const meta = metas.find((m) => m.id === janela?.id);
  const competencia = competencias.find((c) => c.id === janela?.id);
  const opcoesDeProjeto = projetos.filter(
    (p) => !p.entregueEm || p.id === meta?.projeto,
  );
  if (meta?.projeto && !projetos.some((p) => p.id === meta.projeto))
    opcoesDeProjeto.push({ id: meta.projeto, nome: meta.projeto });

  return (
    <>
      <Topo
        titulo="PGP"
        apoio={
          <>
            {ciclo &&
              `Ciclo de ${dataBR(ciclo.inicio)} a ${dataBR(ciclo.fim)} `}
            <button
              type="button"
              onClick={() => abrir("ciclo")}
              className={LINK}
            >
              {ciclo ? "Editar" : "Definir o ciclo"}
            </button>
          </>
        }
      >
        <div className="flex flex-wrap gap-3">
          {competencias.length > 0 && (
            <Button
              variante="fantasma"
              className="!w-auto border border-borda"
              onClick={() => abrir("notas")}
            >
              Registrar notas
            </Button>
          )}
          {metas.length > 0 && (
            <Button className="!w-auto" onClick={() => abrir("evidencia")}>
              Registrar evidência
            </Button>
          )}
        </div>
      </Topo>
      {metas.length > 0 && <Faixa metas={metas} ciclo={ciclo} hoje={hoje} />}

      <section className="mt-7">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-medium">Metas</h2>
          <Adicionar onClick={() => abrir("editarMeta")}>Nova meta</Adicionar>
        </div>
        {metas.length ? (
          <div className={QUADRO}>
            <div className="min-w-[44rem]">
              <div
                aria-hidden="true"
                className={`${METAS} border-b border-borda/50 py-2.5 text-sm text-muda`}
              >
                <span>Meta</span>
                <span>Prazo</span>
                <span>Andamento</span>
                <span>Evidências</span>
              </div>
              <ul>
                {metas.map((m) => (
                  <LinhaDaMeta
                    key={m.id}
                    meta={m}
                    projeto={nomeDoProjeto(m.projeto)}
                    hoje={hoje}
                    onAbrir={() => abrir("meta", m.id)}
                  />
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <Vazio>
            Cadastre as metas do seu PGP. Elas ficam só neste navegador.
          </Vazio>
        )}
      </section>

      <section className="mt-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <h2 className="text-xl font-medium">Competências</h2>
            <Legenda competencias={competencias} />
          </div>
          <Adicionar onClick={() => abrir("editarCompetencia")}>
            Nova competência
          </Adicionar>
        </div>
        {competencias.length ? (
          <div className={QUADRO}>
            <ul className="min-w-[38rem]">
              {competencias.map((c) => (
                <LinhaDaCompetencia
                  key={c.id}
                  competencia={c}
                  onAbrir={() => abrir("competencia", c.id)}
                />
              ))}
            </ul>
          </div>
        ) : (
          <Vazio>Cadastre as competências avaliadas, com notas de 0 a 4.</Vazio>
        )}
      </section>

      {janela?.tipo === "ciclo" && (
        <JanelaCiclo
          ciclo={ciclo}
          onSalvar={(novo) => salvar("ciclo", "Ciclo salvo", () => [novo])}
          onFechar={fechar}
        />
      )}
      {janela?.tipo === "meta" && meta && (
        <JanelaMeta
          meta={meta}
          projeto={nomeDoProjeto(meta.projeto)}
          onEditar={() => abrir("editarMeta", meta.id)}
          onAndamento={(pct) =>
            salvar(
              "metas",
              "Andamento salvo",
              (l) => comAndamento(l, meta.id, hoje, pct),
              () => {},
            )
          }
          onTirarEvidencia={(e) =>
            tirar(
              "metas",
              "Evidência retirada",
              (l) => semEvidencia(l, meta.id, e.id),
              (l) => comEvidencia(l, meta.id, e),
            )
          }
          onFechar={fechar}
        />
      )}
      {janela?.tipo === "editarMeta" && (
        <JanelaEditarMeta
          meta={meta ?? null}
          projetos={opcoesDeProjeto}
          onSalvar={(nova) =>
            salvar("metas", "Meta salva", (l) => comItem(l, nova))
          }
          onExcluir={() =>
            salvar("metas", "Meta excluída", (l) => semItem(l, meta.id))
          }
          onFechar={fechar}
        />
      )}
      {janela?.tipo === "evidencia" && (
        <JanelaEvidencia
          metas={metas}
          concluidas={(atual?.atividades ?? [])
            .filter(concluida)
            .sort(porTermino)
            .reverse()}
          hoje={hoje}
          onSalvar={(id, e) =>
            salvar("metas", "Evidência registrada", (l) =>
              comEvidencia(l, id, e),
            )
          }
          onFechar={fechar}
        />
      )}
      {janela?.tipo === "competencia" && competencia && (
        <JanelaCompetencia
          competencia={competencia}
          onEditar={() => abrir("editarCompetencia", competencia.id)}
          onRegistrar={() => abrir("notas", competencia.id)}
          onTirarNota={(n) =>
            tirar(
              "competencias",
              "Nota retirada",
              (l) => semNota(l, competencia.id, n.dia),
              (l) => comNotas(l, n.dia, { [competencia.id]: n.nota }, n.comentario),
            )
          }
          onFechar={fechar}
        />
      )}
      {janela?.tipo === "editarCompetencia" && (
        <JanelaEditarCompetencia
          competencia={competencia ?? null}
          outras={competencias}
          onSalvar={(nova) =>
            salvar("competencias", "Competência salva", (l) => comItem(l, nova))
          }
          onExcluir={() =>
            salvar("competencias", "Competência excluída", (l) =>
              semItem(l, competencia.id),
            )
          }
          onFechar={fechar}
        />
      )}
      {janela?.tipo === "notas" && (
        <JanelaNotas
          competencias={competencia ? [competencia] : competencias}
          hoje={hoje}
          onSalvar={(dia, notas, comentario) =>
            salvar("competencias", "Notas salvas", (l) =>
              comNotas(l, dia, notas, comentario),
            )
          }
          onFechar={fechar}
        />
      )}
    </>
  );
}
