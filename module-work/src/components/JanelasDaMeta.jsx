import { useState } from "react";
import { X } from "lucide-react";
import {
  Button,
  Campo,
  Enchimento,
  Janela,
  Seletor,
  dataBR,
  diaMes,
} from "../comum";
import { esforcoDaMeta } from "../utils/atraso";
import { pctDaMeta } from "../utils/pgp";
import { Data, Texto } from "./Entradas";
import Formulario from "./Formulario";

const TITULO = "mb-1 mt-5 font-sans font-semibold text-ardosia";
const VAZIO = "border-t border-borda/40 py-2 text-muda";

const Dado = ({ rotulo, children }) => (
  <div className="min-w-0">
    <dt className="text-sm text-muda">{rotulo}</dt>
    <dd className="break-words font-semibold tabular-nums text-ardosia">
      {children}
    </dd>
  </div>
);

const Prova = ({ children: texto }) =>
  /^https?:\/\//i.test(texto) ? (
    <a
      href={texto}
      target="_blank"
      rel="noopener noreferrer"
      className="break-all text-sm text-ardosia underline underline-offset-2"
    >
      {texto}
    </a>
  ) : (
    <span className="block break-words text-sm text-muda">{texto}</span>
  );

// Só na meta atrasada: o tamanho do esforço que falta
function Esforco({ meta, situacao, ciclo, hoje }) {
  const { precisa, avanco } = esforcoDaMeta(meta, ciclo, hoje);
  return (
    <>
      <h3 className={TITULO}>
        {precisa
          ? `Para concluir até ${diaMes(meta.prazo)}`
          : `O prazo era ${diaMes(meta.prazo)}`}
      </h3>
      <dl>
        {[
          ["Esperado hoje", `${situacao.esperado}%`],
          precisa && ["Você precisa avançar", precisa],
          avanco && ["Avanço até aqui", avanco],
        ]
          .filter(Boolean)
          .map(([rotulo, valor]) => (
            <div
              key={rotulo}
              className="flex justify-between gap-4 border-t border-borda/40 py-2"
            >
              <dt>{rotulo}</dt>
              <dd className="text-right font-semibold tabular-nums text-ardosia">
                {valor}
              </dd>
            </div>
          ))}
      </dl>
    </>
  );
}

export function JanelaMeta({
  meta,
  situacao,
  ciclo,
  hoje,
  projeto,
  onEditar,
  onAndamento,
  onTirarEvidencia,
  onFechar,
}) {
  const [atualizando, setAtualizando] = useState(false);
  const [pct, setPct] = useState(String(pctDaMeta(meta)));
  const numero = Number(pct);

  return (
    <Janela aberto titulo={meta.nome} onFechar={onFechar}>
      <dl className="flex flex-wrap gap-x-8 gap-y-3">
        <Dado rotulo="Prazo">{meta.prazo ? dataBR(meta.prazo) : "Sem prazo"}</Dado>
        <Dado rotulo="Andamento">{pctDaMeta(meta)}%</Dado>
        {projeto && <Dado rotulo="Projeto">{projeto}</Dado>}
      </dl>
      {situacao.tipo === "atrasada" && (
        <Esforco meta={meta} situacao={situacao} ciclo={ciclo} hoje={hoje} />
      )}
      <h3 className={TITULO}>Evolução</h3>
      {meta.andamentos.length ? (
        <ul className="max-h-48 overflow-y-auto">
          {meta.andamentos.map((a) => (
            <li
              key={a.dia}
              className="flex items-center gap-4 border-t border-borda/40 py-2 text-sm tabular-nums"
            >
              <span className="w-12 shrink-0 text-muda">{diaMes(a.dia)}</span>
              <span className="block h-1.5 flex-1 overflow-hidden rounded-full bg-borda/30">
                <Enchimento pct={a.pct} cor="bg-ardosia" />
              </span>
              <span className="w-10 text-right">{a.pct}%</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className={VAZIO}>Nenhum andamento informado.</p>
      )}
      <h3 className={TITULO}>Evidências</h3>
      {meta.evidencias.length ? (
        <ul className="max-h-60 overflow-y-auto">
          {meta.evidencias.map((e) => (
            <li
              key={e.id}
              className="flex items-start gap-4 border-t border-borda/40 py-2"
            >
              <span className="w-12 shrink-0 text-sm leading-6 tabular-nums text-muda">
                {diaMes(e.dia)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block break-words">{e.texto}</span>
                {e.prova && <Prova>{e.prova}</Prova>}
              </span>
              <button
                type="button"
                aria-label={`Tirar a evidência: ${e.texto}`}
                onClick={() => onTirarEvidencia(e)}
                className="-my-2.5 rounded p-3.5 text-muda lg:m-0 lg:p-1 transition hover:text-ardosia focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-celeste"
              >
                <X size={16} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className={VAZIO}>Nenhuma evidência registrada.</p>
      )}
      <div className="mt-5">
        {atualizando ? (
          <Formulario
            validar={() =>
              pct.trim() && Number.isInteger(numero) && numero >= 0 && numero <= 100
                ? ""
                : "Informe um número de 0 a 100."
            }
            onSalvar={async () => {
              await onAndamento(numero);
              setAtualizando(false);
            }}
            onFechar={() => setAtualizando(false)}
          >
            <Texto
              rotulo="Andamento hoje, de 0 a 100%"
              valor={pct}
              onMudar={setPct}
              inputMode="numeric"
              maxLength={3}
              autoFocus
            />
          </Formulario>
        ) : (
          <div className="flex justify-end gap-3">
            <Button
              variante="fantasma"
              className="!w-auto border border-borda"
              onClick={onEditar}
            >
              Editar
            </Button>
            <Button className="!w-auto" onClick={() => setAtualizando(true)}>
              Atualizar andamento
            </Button>
          </div>
        )}
      </div>
    </Janela>
  );
}

// meta: null para uma nova. projetos: [{ id, nome }]
export function JanelaEditarMeta({
  meta,
  projetos,
  onSalvar,
  onExcluir,
  onFechar,
}) {
  const [nome, setNome] = useState(meta?.nome ?? "");
  const [comeca, setComeca] = useState(meta?.comeca ?? "");
  const [prazo, setPrazo] = useState(meta?.prazo ?? "");
  const [projeto, setProjeto] = useState(meta?.projeto ?? "");
  return (
    <Janela
      aberto
      titulo={meta ? "Editar meta" : "Nova meta"}
      onFechar={onFechar}
    >
      <Formulario
        validar={() =>
          !nome.trim()
            ? "Informe a meta."
            : comeca && prazo && prazo <= comeca
              ? "O prazo precisa ser depois do começo."
              : ""
        }
        onSalvar={() =>
          onSalvar({
            ...(meta ?? {
              id: crypto.randomUUID(),
              andamentos: [],
              evidencias: [],
            }),
            nome: nome.trim(),
            comeca: comeca || null,
            prazo: prazo || null,
            projeto,
          })
        }
        onFechar={onFechar}
        excluir={
          meta && {
            rotulo: "Excluir",
            pergunta: "Excluir a meta, com a evolução e as evidências?",
            acao: onExcluir,
          }
        }
      >
        <Texto rotulo="Meta" valor={nome} onMudar={setNome} />
        <Data
          rotulo="Começa em (opcional)"
          dica="Em branco, conta desde o começo do ciclo"
          valor={comeca}
          onMudar={setComeca}
        />
        <Data rotulo="Prazo" valor={prazo} onMudar={setPrazo} />
        <label>
          <Campo label="Projeto (opcional)">
            <Seletor value={projeto} onChange={(e) => setProjeto(e.target.value)}>
              <option value="">Sem projeto ligado</option>
              {projetos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome}
                </option>
              ))}
            </Seletor>
          </Campo>
        </label>
      </Formulario>
    </Janela>
  );
}

// concluidas: as atividades concluídas no Artia. onSalvar recebe
// (id da meta, evidência)
export function JanelaEvidencia({ metas, concluidas, hoje, onSalvar, onFechar }) {
  const [meta, setMeta] = useState(metas.length === 1 ? metas[0].id : "");
  const [atividade, setAtividade] = useState("");
  const [texto, setTexto] = useState("");
  const [dia, setDia] = useState(hoje);
  const [prova, setProva] = useState("");

  // Escolher a atividade já preenche o que aconteceu e a data
  function escolher(id) {
    setAtividade(id);
    const a = concluidas.find((c) => c.id === id);
    if (!a) return;
    setTexto(a.titulo);
    if (a.fim) setDia(a.fim < hoje ? a.fim : hoje);
  }
  return (
    <Janela aberto titulo="Registrar evidência" onFechar={onFechar}>
      <Formulario
        validar={() =>
          !meta
            ? "Escolha a meta."
            : !texto.trim()
              ? "Informe o que aconteceu."
              : !dia
                ? "Informe a data."
                : ""
        }
        onSalvar={() =>
          onSalvar(meta, {
            id: crypto.randomUUID(),
            dia,
            texto: texto.trim(),
            atividade: atividade || null,
            prova: prova.trim(),
          })
        }
        onFechar={onFechar}
      >
        <label>
          <Campo label="Meta">
            <Seletor value={meta} onChange={(e) => setMeta(e.target.value)}>
              <option value="" disabled>
                Escolha a meta
              </option>
              {metas.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nome}
                </option>
              ))}
            </Seletor>
          </Campo>
        </label>
        {concluidas.length > 0 && (
          <label>
            <Campo
              label="Atividade concluída (opcional)"
              dica="Lista só as concluídas no Artia"
            >
              <Seletor
                value={atividade}
                onChange={(e) => escolher(e.target.value)}
              >
                <option value="">Nenhuma</option>
                {concluidas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.titulo}
                    {a.fim && `, ${diaMes(a.fim)}`}
                  </option>
                ))}
              </Seletor>
            </Campo>
          </label>
        )}
        <Texto rotulo="O que aconteceu" valor={texto} onMudar={setTexto} />
        <Data rotulo="Data" valor={dia} onMudar={setDia} />
        <Texto
          rotulo="Onde está a prova (opcional)"
          valor={prova}
          onMudar={setProva}
          placeholder="Pasta, e-mail ou link"
          maxLength={500}
        />
      </Formulario>
    </Janela>
  );
}

// ciclo: { inicio, fim } ou undefined
export function JanelaCiclo({ ciclo, onSalvar, onFechar }) {
  const [inicio, setInicio] = useState(ciclo?.inicio ?? "");
  const [fim, setFim] = useState(ciclo?.fim ?? "");
  return (
    <Janela aberto titulo="Ciclo do PGP" onFechar={onFechar}>
      <Formulario
        validar={() =>
          !inicio || !fim
            ? "Informe as duas datas."
            : fim <= inicio
              ? "O fim precisa ser depois do começo."
              : ""
        }
        onSalvar={() => onSalvar({ inicio, fim })}
        onFechar={onFechar}
      >
        <Data rotulo="Começa em" valor={inicio} onMudar={setInicio} />
        <Data rotulo="Termina em" valor={fim} onMudar={setFim} />
      </Formulario>
    </Janela>
  );
}
