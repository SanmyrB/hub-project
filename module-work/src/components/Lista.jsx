import { useMemo, useState } from "react";
import { Enchimento, dataBR, diaMes } from "../comum";
import { SEM_PROJETO, agrupar, horasDe, vencida } from "../utils/atividades";

const COLUNAS =
  "px-4 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,190px)_90px_150px_140px] lg:gap-4 lg:px-5";
const POR_VEZ = 50;

// O ano só aparece quando não é o atual ou o seguinte
const termino = (fim, hoje) =>
  Math.abs(fim.slice(0, 4) - hoje.slice(0, 4)) > 1 ? dataBR(fim) : diaMes(fim);

const Linha = ({ atividade: a, hoje, parada }) => (
  <li className={`${COLUNAS} border-t border-borda/40 py-3 lg:items-center lg:py-2.5`}>
    <div className="flex min-w-0 items-start justify-between gap-3 lg:items-center lg:justify-start">
      <div className="min-w-0">
        <p className="break-words font-semibold text-ardosia">{a.titulo}</p>
        <p className="text-sm tabular-nums text-muda">{a.id}</p>
      </div>
      {parada && (
        <span
          title="Venceu e não teve avanço, horas nem prazo novo desde a importação anterior"
          className="shrink-0 rounded-md bg-erro-fundo px-2 py-0.5 text-sm text-erro"
        >
          Parada
        </span>
      )}
    </div>
    <span className={`block break-words text-[0.9375rem] lg:text-base ${a.projeto ? "" : "text-muda"}`}>
      {a.projeto || SEM_PROJETO}
    </span>
    <div className="mt-1 flex items-center justify-between gap-4 lg:contents">
      <span
        className={`w-20 tabular-nums lg:w-auto ${
          !a.fim ? "text-muda" : vencida(a, hoje) ? "font-semibold text-saida" : ""
        }`}
      >
        {a.fim ? termino(a.fim, hoje) : "Sem data"}
      </span>
      <span className="flex items-center gap-2.5">
        <span className="h-1.5 w-20 overflow-hidden rounded-full bg-borda/30">
          <Enchimento pct={a.pct} cor="bg-ardosia" />
        </span>
        <span className="text-sm tabular-nums">{Math.round(a.pct)}%</span>
      </span>
      <span className="w-24 text-right text-sm tabular-nums lg:w-auto">{horasDe(a)}</span>
    </div>
  </li>
);

function Grupo({ nome, itens, hoje, paradas }) {
  const [todas, setTodas] = useState(false);
  const mostra = todas ? itens : itens.slice(0, POR_VEZ);
  return (
    <section>
      <h2 className="border-t border-borda/40 bg-superficie px-4 py-2 lg:px-5 font-sans text-sm font-semibold text-ardosia">
        {nome}
      </h2>
      <ul>
        {mostra.map((a) => (
          <Linha key={a.id} atividade={a} hoje={hoje} parada={paradas.has(a.id)} />
        ))}
      </ul>
      {mostra.length < itens.length && (
        <button
          type="button"
          onClick={() => setTodas(true)}
          className="w-full border-t border-borda/40 px-5 py-3 text-left font-semibold text-ardosia underline underline-offset-[3px] transition hover:bg-superficie focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-celeste"
        >
          Mostrar todas ({itens.length})
        </button>
      )}
    </section>
  );
}

export default function Lista({ atividades, hoje, paradas }) {
  const grupos = useMemo(() => agrupar(atividades, hoje), [atividades, hoje]);
  if (!grupos.length)
    return (
      <p className="mt-5 rounded-xl border border-borda/60 bg-cartao px-5 py-8 text-center text-muda">
        Nenhuma atividade com esses filtros.
      </p>
    );
  return (
    <div className="mt-5 overflow-x-auto rounded-xl border border-borda/60 bg-cartao">
      <div className="lg:min-w-[52rem]">
        <div aria-hidden="true" className={`${COLUNAS} hidden py-2.5 text-sm text-muda`}>
          <span>Atividade</span>
          <span>Projeto</span>
          <span>Término</span>
          <span>Concluído</span>
          <span className="text-right">Horas</span>
        </div>
        {grupos.map((g) => (
          <Grupo key={g.nome} {...g} hoje={hoje} paradas={paradas} />
        ))}
      </div>
    </div>
  );
}
