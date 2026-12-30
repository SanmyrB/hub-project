import { useState } from "react";
import { X } from "lucide-react";
import { Button, Janela, dataBR } from "../comum";
import { Data, Texto } from "./Entradas";
import Formulario from "./Formulario";
import { EscolherNota, VerNota } from "./Notas";

export const JanelaCompetencia = ({
  competencia: c,
  onEditar,
  onRegistrar,
  onTirarNota,
  onFechar,
}) => (
  <Janela aberto titulo={c.nome} onFechar={onFechar}>
    <h3 className="mb-1 font-sans font-semibold text-ardosia">Notas</h3>
    {c.notas.length ? (
      <ul className="max-h-[50vh] overflow-y-auto">
        {c.notas.map((n) => (
          <li key={n.dia} className="border-t border-borda/40 py-3">
            <div className="flex items-center gap-3 max-[375px]:flex-wrap max-[375px]:justify-between">
              <span className="flex-1 text-sm max-[375px]:basis-full tabular-nums text-muda">
                {dataBR(n.dia)}
              </span>
              <VerNota atual={n.nota} />
              <button
                type="button"
                aria-label={`Tirar a nota de ${dataBR(n.dia)}`}
                onClick={() => onTirarNota(n)}
                className="-my-2 rounded p-3.5 text-muda lg:m-0 lg:p-1 transition hover:text-ardosia focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-celeste"
              >
                <X size={16} />
              </button>
            </div>
            {n.comentario && (
              <p className="mt-1 break-words">{n.comentario}</p>
            )}
          </li>
        ))}
      </ul>
    ) : (
      <p className="border-t border-borda/40 py-2 text-muda">
        Nenhuma nota registrada.
      </p>
    )}
    <div className="mt-4 flex justify-end gap-3">
      <Button
        variante="fantasma"
        className="!w-auto border border-borda"
        onClick={onEditar}
      >
        Editar
      </Button>
      <Button className="!w-auto" onClick={onRegistrar}>
        Registrar nota
      </Button>
    </div>
  </Janela>
);

// competencia: null para uma nova. outras: as que já existem
export function JanelaEditarCompetencia({
  competencia,
  outras,
  onSalvar,
  onExcluir,
  onFechar,
}) {
  const [nome, setNome] = useState(competencia?.nome ?? "");
  const limpo = nome.trim();
  return (
    <Janela
      aberto
      titulo={competencia ? "Editar competência" : "Nova competência"}
      onFechar={onFechar}
    >
      <Formulario
        validar={() =>
          !limpo
            ? "Informe o nome da competência."
            : outras.some((c) => c.nome === limpo && c.id !== competencia?.id)
              ? "Essa competência já existe."
              : ""
        }
        onSalvar={() =>
          onSalvar({
            ...(competencia ?? { id: crypto.randomUUID(), notas: [] }),
            nome: limpo,
          })
        }
        onFechar={onFechar}
        excluir={
          competencia && {
            rotulo: "Excluir",
            pergunta: "Excluir a competência, com todas as notas?",
            acao: onExcluir,
          }
        }
      >
        <Texto rotulo="Nome" valor={nome} onMudar={setNome} maxLength={120} />
      </Formulario>
    </Janela>
  );
}

// Uma competência só: dá para comentar. onSalvar recebe (dia, notas, comentário)
export function JanelaNotas({ competencias, hoje, onSalvar, onFechar }) {
  const [dia, setDia] = useState(hoje);
  const [notas, setNotas] = useState({});
  const [comentario, setComentario] = useState("");
  const so = competencias.length === 1;
  return (
    <Janela
      aberto
      titulo={so ? "Registrar nota" : "Registrar notas"}
      onFechar={onFechar}
    >
      <Formulario
        validar={() =>
          !dia
            ? "Informe a data da avaliação."
            : Object.values(notas).every((n) => n == null)
              ? "Escolha pelo menos uma nota."
              : ""
        }
        onSalvar={() => onSalvar(dia, notas, comentario.trim())}
        onFechar={onFechar}
      >
        <Data
          rotulo="Data da avaliação"
          valor={dia}
          onMudar={setDia}
          max={hoje}
        />
        <div>
          <ul className="max-h-[45vh] overflow-y-auto">
            {competencias.map((c) => (
              <li
                key={c.id}
                className="flex flex-col gap-1 border-t border-borda/40 py-2 md:flex-row md:items-center md:justify-between md:gap-3"
              >
                <span className="min-w-0 break-words font-semibold text-ardosia">
                  {c.nome}
                </span>
                <EscolherNota
                  rotulo={c.nome}
                  nota={notas[c.id]}
                  onMudar={(n) => setNotas((antes) => ({ ...antes, [c.id]: n }))}
                />
              </li>
            ))}
          </ul>
          {!so && (
            <p className="mt-2 text-sm text-muda">
              Sem nota desta vez, fica em branco
            </p>
          )}
        </div>
        {so && (
          <Texto
            rotulo="Comentário (opcional)"
            valor={comentario}
            onMudar={setComentario}
            maxLength={500}
          />
        )}
      </Formulario>
    </Janela>
  );
}
