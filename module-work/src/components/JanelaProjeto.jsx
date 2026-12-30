import { useState } from "react";
import { Check, X } from "lucide-react";
import {
  Button,
  Campo,
  DataPorExtenso,
  FaixaDeErro,
  Janela,
  Seletor,
  dataBR,
  diaMes,
} from "../comum";
import { concluida, horas } from "../utils/atividades";
import { contaDaEntrega } from "../utils/previsao";
import { horasDoProjeto, terminaDepois } from "../utils/projetos";

const LEVE = "!w-auto border border-borda";

const Dado = ({ rotulo, children }) => (
  <div>
    <dt className="text-sm text-muda">{rotulo}</dt>
    <dd className="font-semibold tabular-nums text-ardosia">{children}</dd>
  </div>
);

const Forte = ({ children }) => (
  <strong className="font-semibold text-ardosia">{children}</strong>
);

// Só para o projeto que não chega a tempo: o tamanho do problema e as saídas
function ParaEntregar({ projeto: p, hoje }) {
  const { falta, termina } = p.previsao;
  const { precisa, ritmo, tirar } = contaDaEntrega(p, p.previsao, hoje);
  return (
    <section className="mt-5">
      <h3 className="mb-1 font-sans font-semibold text-ardosia">
        {p.entrega < hoje
          ? `A entrega era em ${diaMes(p.entrega)}`
          : `Para entregar em ${diaMes(p.entrega)}`}
      </h3>
      <dl>
        {[
          ["Horas que faltam", horas(falta)],
          precisa != null && ["Você precisa fazer", `${horas(precisa)} por semana`],
          ["Seu ritmo neste projeto", `${horas(ritmo)} por semana`],
        ]
          .filter(Boolean)
          .map(([rotulo, valor]) => (
            <div
              key={rotulo}
              className="flex justify-between gap-4 border-t border-borda/40 py-2"
            >
              <dt>{rotulo}</dt>
              <dd className="font-semibold tabular-nums text-ardosia">{valor}</dd>
            </div>
          ))}
      </dl>
      <p className="border-t border-borda/40 pt-3">
        {tirar != null && (
          <>
            Tire cerca de <Forte>{horas(tirar)}</Forte> do que será entregue ou
            combine{" "}
          </>
        )}
        {tirar == null && "Combine "}
        {termina ? (
          <>
            a entrega para <Forte>{diaMes(termina)}</Forte>.
          </>
        ) : (
          "outra data de entrega."
        )}
      </p>
    </section>
  );
}

export function JanelaProjeto({ projeto: p, hoje, onEditar, onEntregue, onFechar }) {
  return (
    <Janela
      aberto
      titulo={p.nome}
      subtitulo={p.oQue && <p className="mt-0.5 text-sm text-muda">{p.oQue}</p>}
      onFechar={onFechar}
    >
      <dl className="flex flex-wrap gap-x-8 gap-y-3">
        <Dado rotulo="Entrega">{p.entrega ? dataBR(p.entrega) : "Sem data"}</Dado>
        {p.entregueEm && (
          <Dado rotulo="Entregue em">{dataBR(p.entregueEm)}</Dado>
        )}
        <Dado rotulo="Concluídas">
          {p.concluidas} de {p.atividades.length}
        </Dado>
        <Dado rotulo="Horas">{horasDoProjeto(p)}</Dado>
      </dl>
      {!p.entregueEm && p.previsao.atrasa && (
        <ParaEntregar projeto={p} hoje={hoje} />
      )}
      <h3 className="mb-1 mt-5 font-sans font-semibold text-ardosia">
        Atividades
      </h3>
      {p.atividades.length ? (
        <ul className="max-h-[40vh] overflow-y-auto">
          {p.atividades.map((a) => {
            const depois = terminaDepois(a, p);
            return (
              <li
                key={a.id}
                className="flex items-center justify-between gap-3 border-t border-borda/40 py-2"
              >
                <span
                  className={`flex min-w-0 items-center gap-1.5 ${
                    concluida(a) ? "text-muda" : ""
                  }`}
                >
                  {concluida(a) && (
                    <Check size={15} aria-label="Concluída" className="shrink-0" />
                  )}
                  <span className="min-w-0 break-words">{a.titulo}</span>
                </span>
                <span
                  className={`shrink-0 text-sm tabular-nums ${
                    depois ? "text-alerta" : "text-muda"
                  }`}
                >
                  {a.fim ? diaMes(a.fim) : "Sem data"}
                  {depois && ", depois da entrega"}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="border-t border-borda/40 py-2 text-muda">
          Nenhuma na última importação. Se o nome mudou no Artia, junte o novo em
          Editar.
        </p>
      )}
      <div className="mt-5 flex justify-end gap-3">
        <Button variante="fantasma" className={LEVE} onClick={onEntregue}>
          {p.entregueEm ? "Voltar para em andamento" : "Marcar como entregue"}
        </Button>
        <Button className="!w-auto" onClick={onEditar}>
          Editar
        </Button>
      </div>
    </Janela>
  );
}

// paraJuntar: os nomes do Artia ainda sem cadastro; outros: os outros
// projetos. onSalvar pode falhar: a mensagem fica na janela.
export function JanelaEditarProjeto({
  projeto,
  paraJuntar,
  outros,
  onSalvar,
  onFechar,
}) {
  const [nome, setNome] = useState(projeto.nome);
  const [entrega, setEntrega] = useState(projeto.entrega ?? "");
  const [oQue, setOQue] = useState(projeto.oQue);
  const [nomes, setNomes] = useState(projeto.nomes);
  const [juntando, setJuntando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const livres = [
    ...paraJuntar,
    ...projeto.nomes.slice(1), // os que acabou de tirar
  ].filter((n) => !nomes.includes(n));

  async function salvar(e) {
    e.preventDefault();
    const limpo = nome.trim();
    if (!limpo) return setErro("Informe o nome do projeto.");
    // Juntar um projeto e ficar com o nome dele pode
    if (outros.some((p) => p.nome === limpo && !nomes.includes(p.id)))
      return setErro("Já existe outro projeto com esse nome.");
    setSalvando(true);
    setErro("");
    try {
      await onSalvar({
        ...projeto,
        nome: limpo,
        entrega: entrega || null,
        oQue: oQue.trim(),
        nomes,
      });
    } catch (err) {
      console.error(err);
      setErro("Não foi possível salvar. Tente de novo.");
      setSalvando(false);
    }
  }

  return (
    <Janela aberto titulo="Editar projeto" onFechar={onFechar}>
      <form onSubmit={salvar} className="grid gap-4">
        <label>
          <Campo label="Nome">
            <input
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              maxLength={120}
              className="campo"
            />
          </Campo>
        </label>
        <label>
          <Campo label="Data de entrega">
            <input
              type="date"
              value={entrega}
              onChange={(e) => setEntrega(e.target.value)}
              max="2099-12-31"
              className="campo"
            />
            <DataPorExtenso valor={entrega} />
          </Campo>
        </label>
        <label>
          <Campo label="O que será entregue">
            <input
              value={oQue}
              onChange={(e) => setOQue(e.target.value)}
              maxLength={200}
              className="campo"
            />
          </Campo>
        </label>
        <Campo label="Nomes no Artia">
          <ul className="flex flex-wrap gap-2">
            {nomes.map((n, i) => (
              <li
                key={n}
                className="flex min-w-0 items-center gap-2 rounded-md bg-latte px-3 py-1.5 text-[0.9375rem]"
              >
                <span className="min-w-0 break-words">{n}</span>
                {i > 0 && (
                  <button
                    type="button"
                    aria-label={`Separar ${n}`}
                    onClick={() => setNomes(nomes.filter((x) => x !== n))}
                    className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-celeste"
                  >
                    <X size={15} />
                  </button>
                )}
              </li>
            ))}
          </ul>
          {juntando ? (
            <Seletor
              aria-label="Nome para juntar"
              autoFocus
              className="mt-1"
              value=""
              onChange={(e) => {
                setNomes([...nomes, e.target.value]);
                setJuntando(false);
              }}
            >
              <option value="" disabled>
                Escolha o nome
              </option>
              {livres.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </Seletor>
          ) : (
            livres.length > 0 && (
              <button
                type="button"
                onClick={() => setJuntando(true)}
                className="mt-1 min-h-11 self-start rounded lg:min-h-0 font-semibold text-ardosia underline underline-offset-[3px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-celeste"
              >
                Juntar outro nome
              </button>
            )
          )}
        </Campo>
        <FaixaDeErro>{erro}</FaixaDeErro>
        <div className="mt-1 flex justify-end gap-3">
          <Button
            type="button"
            variante="fantasma"
            className={LEVE}
            onClick={onFechar}
          >
            Cancelar
          </Button>
          <Button type="submit" className="!w-auto" carregando={salvando}>
            Salvar
          </Button>
        </div>
      </form>
    </Janela>
  );
}
