import { useMemo, useState } from "react";
import { Check, ChevronLeft, ChevronRight, CircleAlert } from "lucide-react";
import { Janela, dataBR, maiuscula, mesPorExtenso, somarMeses } from "../comum";
import {
  SEM_PROJETO,
  concluida,
  diasDoCalendario,
  horasDe,
  porDia,
  vencida,
} from "../utils/atividades";

const COLUNAS =
  "grid grid-cols-7 md:grid-cols-[repeat(5,minmax(0,1fr))_44px_44px]";
const FOCO =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-celeste";

export function TrocarMes({ mes, onMes }) {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-live="polite"
        className="flex-1 font-titulo text-xl text-ardosia md:flex-none"
      >
        {maiuscula(mesPorExtenso(mes))}
      </span>
      {[
        [ChevronLeft, "Mês anterior", -1],
        [ChevronRight, "Próximo mês", 1],
      ].map(([Icone, rotulo, n]) => (
        <button
          key={rotulo}
          type="button"
          aria-label={rotulo}
          onClick={() => onMes(somarMeses(mes, n))}
          className={`flex size-11 items-center justify-center rounded-full border border-borda text-ardosia transition hover:bg-cartao md:size-9 ${FOCO}`}
        >
          <Icone size={18} />
        </button>
      ))}
    </div>
  );
}

function Tarefa({ atividade: a, hoje }) {
  const atrasada = vencida(a, hoje);
  const feita = concluida(a);
  const Icone = atrasada ? CircleAlert : feita ? Check : null;
  return (
    <li
      title={`${a.titulo} (${a.projeto || SEM_PROJETO})`}
      className={`flex items-start gap-1 rounded-md border px-1.5 py-1 text-[0.8125rem] leading-[1.2] ${
        atrasada
          ? "border-saida bg-cartao font-semibold text-saida"
          : feita
            ? "border-transparent text-muda"
            : "border-borda/60 bg-superficie"
      }`}
    >
      {Icone && <Icone size={13} className="mt-px shrink-0" aria-hidden />}
      <span className="sr-only">
        {atrasada ? "Vencida: " : feita ? "Concluída: " : ""}
      </span>
      <span className="line-clamp-2 min-w-0 break-words">{a.titulo}</span>
    </li>
  );
}

function Dia({ dia, mes, hoje, fimDeSemana, atividades, onAbrir }) {
  // Cabem três; com mais, duas e o resto na janela do dia
  const quantas = fimDeSemana ? 0 : atividades.length > 3 ? 2 : 3;
  const resto = atividades.length - quantas;
  return (
    <div
      className={`relative flex min-h-14 flex-col items-center gap-1 border-b border-r border-borda/35 p-1.5 md:min-h-28 md:items-stretch ${
        fimDeSemana ? "bg-latte/35" : ""
      }`}
    >
      <time
        dateTime={dia}
        aria-current={dia === hoje ? "date" : undefined}
        className={`flex size-6 items-center justify-center rounded-full text-sm tabular-nums ${
          dia === hoje
            ? "bg-ardosia font-semibold text-nevoa"
            : dia.startsWith(mes)
              ? ""
              : "text-muda"
        }`}
      >
        {Number(dia.slice(8))}
      </time>
      {/* No celular não cabe o título: o dia mostra quantas são, e tocar abre */}
      {atividades.length > 0 && (
        <button
          type="button"
          onClick={() => onAbrir(dia)}
          aria-label={`Ver as atividades de ${dataBR(dia)}: ${atividades.length}`}
          className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-semibold tabular-nums after:absolute after:inset-0 md:hidden ${FOCO} ${
            atividades.some((a) => vencida(a, hoje))
              ? "bg-saida text-cartao"
              : atividades.every(concluida)
                ? "border border-borda text-muda"
                : "bg-latte text-ardosia"
          }`}
        >
          {atividades.length}
        </button>
      )}
      {quantas > 0 && atividades.length > 0 && (
        <ul className="hidden flex-col gap-1 md:flex">
          {atividades.slice(0, quantas).map((a) => (
            <Tarefa key={a.id} atividade={a} hoje={hoje} />
          ))}
        </ul>
      )}
      {resto > 0 && (
        <button
          type="button"
          onClick={() => onAbrir(dia)}
          aria-label={`Ver as atividades de ${dataBR(dia)}`}
          className={`hidden self-start rounded px-1.5 py-0.5 md:block text-[0.8125rem] font-semibold text-ardosia underline underline-offset-2 ${FOCO}`}
        >
          {fimDeSemana ? resto : `mais ${resto}`}
        </button>
      )}
    </div>
  );
}

const JanelaDoDia = ({ dia, atividades, hoje, onFechar }) => (
  <Janela aberto titulo={dataBR(dia)} onFechar={onFechar}>
    <ul>
      {atividades.map((a) => (
        <li key={a.id} className="border-t border-borda/40 py-3 first:border-t-0">
          <p
            className={`font-semibold ${vencida(a, hoje) ? "text-saida" : "text-ardosia"}`}
          >
            {a.titulo}
          </p>
          <p className="text-sm text-muda">
            {a.projeto || SEM_PROJETO} · {Math.round(a.pct)}% · {horasDe(a)}
          </p>
        </li>
      ))}
    </ul>
  </Janela>
);

export default function Calendario({ atividades, mes, hoje }) {
  const [aberto, setAberto] = useState(null);
  const dias = useMemo(() => diasDoCalendario(mes), [mes]);
  const mapa = useMemo(() => porDia(atividades), [atividades]);
  const semData = atividades.filter((a) => !a.fim && !concluida(a));

  return (
    <div className="mt-4 grid gap-5 xl:grid-cols-[minmax(0,1fr)_210px]">
      <div className="self-start overflow-hidden rounded-xl border border-borda/60 bg-cartao">
        <div
          aria-hidden="true"
          className={`${COLUNAS} border-b border-borda/50 text-sm text-muda`}
        >
          {["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((d) => (
            <span key={d} className="py-2 text-center md:px-2 md:text-left">
              {d}
            </span>
          ))}
        </div>
        {/* A borda de baixo e a da direita ficam fora da moldura */}
        <div className={`${COLUNAS} -mb-px -mr-px`}>
          {dias.map((dia, i) => (
            <Dia
              key={dia}
              dia={dia}
              mes={mes}
              hoje={hoje}
              fimDeSemana={i % 7 > 4}
              atividades={mapa.get(dia) ?? []}
              onAbrir={setAberto}
            />
          ))}
        </div>
      </div>
      {semData.length > 0 && (
        <section>
          <h2 className="font-titulo text-lg text-ardosia">Sem data</h2>
          <ul className="mt-2 max-h-[32rem] overflow-y-auto rounded-xl border border-borda/60 bg-cartao">
            {semData.map((a) => (
              <li
                key={a.id}
                className="border-t border-borda/40 px-4 py-3 first:border-t-0"
              >
                <p className="break-words font-semibold leading-snug text-ardosia">
                  {a.titulo}
                </p>
                <p className="text-sm text-muda">{a.projeto || SEM_PROJETO}</p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muda">
            {`Defina o término no Artia para ${
              semData.length === 1 ? "ela entrar" : "elas entrarem"
            } no calendário.`}
          </p>
        </section>
      )}
      {aberto && (
        <JanelaDoDia
          dia={aberto}
          atividades={mapa.get(aberto) ?? []}
          hoje={hoje}
          onFechar={() => setAberto(null)}
        />
      )}
    </div>
  );
}
