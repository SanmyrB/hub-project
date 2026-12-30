import { useState } from "react";
import { Check, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { avisar, diaMes, hojeISO } from "../comum";
import { mudarCadastro } from "../services/guardado";
import {
  LIMITE_DO_LEMBRETE,
  MAXIMO_DE_LEMBRETES,
  QuadroCheio,
  devolver,
  escrever,
  retirar,
} from "../utils/lembretes";

const FOCO =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ardosia";
const SETA = `rounded-full p-3 text-ardosia transition hover:bg-celeste/25 ${FOCO}`;

// O papel, com a ponta de cima dobrada
const PAPEL =
  "bg-cartao bg-[linear-gradient(rgb(var(--cor-celeste)/0.32),rgb(var(--cor-celeste)/0.32))] [clip-path:polygon(0_0,calc(100%-1.25rem)_0,100%_1.25rem,100%_100%,0_100%)]";
const Papel = ({ children, className = "" }) => (
  <li
    className={`${PAPEL} relative flex min-h-44 flex-col after:pointer-events-none after:absolute after:right-0 after:top-0 after:size-5 after:bg-ardosia/25 after:[clip-path:polygon(0_0,100%_100%,0_100%)] md:min-h-36 ${className}`}
  >
    {children}
  </li>
);

function Escrever({ inicial = "", onGuardar, onCancelar }) {
  const [texto, setTexto] = useState(inicial);
  const [guardando, setGuardando] = useState(false);

  async function guardar(e) {
    e.preventDefault();
    if (!texto.trim() || guardando) return;
    setGuardando(true);
    if (!(await onGuardar(texto))) setGuardando(false);
  }

  return (
    <Papel>
      <form onSubmit={guardar} className="flex flex-1 flex-col">
        <textarea
          autoFocus
          aria-label="Lembrete"
          placeholder="O que você quer lembrar?"
          value={texto}
          maxLength={LIMITE_DO_LEMBRETE}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") onCancelar();
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) guardar(e);
          }}
          className="min-h-24 w-full flex-1 resize-none bg-transparent py-3 pl-4 pr-7 text-base text-grafite placeholder:text-muda focus:outline-none"
        />
        <div className="flex items-center gap-1 px-2 pb-2">
          <button
            type="submit"
            disabled={!texto.trim() || guardando}
            className="min-h-11 rounded-lg bg-ardosia px-4 text-sm font-semibold text-cartao transition hover:bg-ardosia-forte focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-celeste/60 disabled:opacity-60 md:min-h-9"
          >
            Guardar
          </button>
          <button
            type="button"
            onClick={onCancelar}
            className={`min-h-11 rounded-lg px-3 text-sm font-medium text-grafite md:min-h-9 ${FOCO}`}
          >
            Cancelar
          </button>
        </div>
      </form>
    </Papel>
  );
}

// Os post-its, no máximo cinco. Tocar no texto muda; "Feito" tira, com
// desfazer. No computador ficam lado a lado; no celular, um por vez, como os
// cartões da Carteira. Sem nenhum, fica só o botão de anotar.
export default function Lembretes({ lembretes, usuario, recarregar }) {
  const [aberto, setAberto] = useState(null); // "novo" | id do que está mudando
  const [escolhido, setEscolhido] = useState(0); // o da frente, no celular
  const total = lembretes.length;
  const naFrente = Math.min(escolhido, total - 1);
  const mover = (d) => setEscolhido((naFrente + d + total) % total);

  async function mudar(como) {
    try {
      await mudarCadastro(usuario, "lembretes", como);
      await recarregar();
      return true;
    } catch (err) {
      console.error(err);
      avisar(
        err instanceof QuadroCheio
          ? err.message
          : "Não foi possível guardar o lembrete. Tente de novo.",
      );
      return false;
    }
  }

  async function guardar(id, texto) {
    const deu = await mudar((ls) =>
      escrever(ls, { id, texto, dia: hojeISO() }),
    );
    if (deu) {
      if (aberto === "novo") setEscolhido(0);
      setAberto(null);
    }
    return deu;
  }

  async function feito(lembrete) {
    const posicao = lembretes.indexOf(lembrete);
    if (await mudar((ls) => retirar(ls, lembrete.id)))
      avisar("Lembrete retirado", {
        acao: {
          rotulo: "Desfazer",
          executar: () => mudar((ls) => devolver(ls, lembrete, posicao)),
        },
      });
  }

  if (!lembretes.length && aberto !== "novo")
    return (
      <button
        type="button"
        onClick={() => setAberto("novo")}
        className="mt-3 flex min-h-11 items-center gap-2 rounded-lg font-semibold text-ardosia underline underline-offset-4 hover:decoration-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-celeste/60"
      >
        <Plus size={17} aria-hidden />
        Anotar um lembrete
      </button>
    );

  const cabeMais = total < MAXIMO_DE_LEMBRETES;
  const atras = !aberto && total > 1;

  return (
    <section aria-label="Lembretes" className="mt-5">
      <ul
        className={`relative md:grid md:grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] md:gap-4 md:p-0 ${atras ? "pr-4 pt-3" : ""}`}
      >
        {/* No celular, a ponta do próximo aparece atrás */}
        {atras && (
          <li
            aria-hidden
            className={`${PAPEL} absolute bottom-3 left-4 right-0 top-0 opacity-60 md:hidden`}
          />
        )}
        {aberto === "novo" ? (
          <Escrever
            onGuardar={(texto) => guardar(crypto.randomUUID(), texto)}
            onCancelar={() => setAberto(null)}
          />
        ) : (
          cabeMais && (
            <li className="hidden md:flex">
              <button
                type="button"
                onClick={() => setAberto("novo")}
                className={`flex min-h-36 w-full flex-col items-center justify-center gap-1.5 border border-dashed border-ardosia/60 px-3 text-center text-sm font-medium text-ardosia transition hover:border-ardosia hover:bg-celeste/15 ${FOCO}`}
              >
                <Plus size={20} aria-hidden />
                Anotar lembrete
              </button>
            </li>
          )
        )}
        {lembretes.map((l, i) =>
          aberto === l.id ? (
            <Escrever
              key={l.id}
              inicial={l.texto}
              onGuardar={(texto) => guardar(l.id, texto)}
              onCancelar={() => setAberto(null)}
            />
          ) : (
            <Papel
              key={l.id}
              className={aberto || i !== naFrente ? "max-md:hidden" : ""}
            >
              <button
                type="button"
                title="Mudar o texto"
                onClick={() => {
                  setEscolhido(i);
                  setAberto(l.id);
                }}
                className={`flex flex-1 items-start whitespace-pre-line py-3 pl-4 pr-7 text-left leading-snug text-grafite md:text-[0.9375rem] ${FOCO}`}
              >
                <span className="min-w-0 break-words">{l.texto}</span>
              </button>
              <div className="flex items-center justify-between pl-4 pr-1">
                <span className="text-xs tabular-nums text-muda">
                  {diaMes(l.dia)}
                </span>
                <button
                  type="button"
                  aria-label={`Feito: ${l.texto}`}
                  onClick={() => feito(l)}
                  className={`flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-ardosia underline-offset-4 hover:underline ${FOCO}`}
                >
                  <Check size={16} aria-hidden />
                  Feito
                </button>
              </div>
            </Papel>
          ),
        )}
      </ul>

      {!aberto && (
        <div className="mt-1 flex min-h-11 items-center justify-between gap-2 md:hidden">
          {total > 1 ? (
            <div className="-ml-3 flex items-center">
              <button
                type="button"
                onClick={() => mover(-1)}
                aria-label="Lembrete anterior"
                className={SETA}
              >
                <ChevronLeft size={18} aria-hidden />
              </button>
              {lembretes.map((l, i) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setEscolhido(i)}
                  aria-label={`Ver o lembrete ${i + 1} de ${total}`}
                  aria-current={i === naFrente}
                  className={`px-1 py-4 ${FOCO}`}
                >
                  <span
                    className={`block h-2 rounded-full transition-colors ${i === naFrente ? "w-5 bg-ardosia" : "w-2 bg-borda"}`}
                  />
                </button>
              ))}
              <button
                type="button"
                onClick={() => mover(1)}
                aria-label="Próximo lembrete"
                className={SETA}
              >
                <ChevronRight size={18} aria-hidden />
              </button>
            </div>
          ) : (
            <span />
          )}
          {cabeMais ? (
            <button
              type="button"
              onClick={() => setAberto("novo")}
              className={`flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ardosia underline underline-offset-4 ${FOCO}`}
            >
              <Plus size={16} aria-hidden />
              Anotar
            </button>
          ) : (
            <span className="text-sm text-muda">
              {total} de {MAXIMO_DE_LEMBRETES}
            </span>
          )}
        </div>
      )}
    </section>
  );
}
