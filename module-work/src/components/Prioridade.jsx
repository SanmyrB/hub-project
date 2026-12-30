import { useState } from "react";
import { Pin } from "lucide-react";
import { plural } from "../comum";
import { SEM_PROJETO, horas, vencida } from "../utils/atividades";
import { motivo } from "../utils/prioridade";
import { Numero, Numeros } from "./Numeros";

const POR_VEZ = 30;
const FOCO =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-celeste";
const CARTAO = "overflow-x-auto rounded-xl border border-borda/60 bg-cartao";

const foraDaConta = (n) =>
  n > 0 &&
  `${plural(n, "atividade ficou", "atividades ficaram")} fora da conta: sem estimativa ou com mais horas que o estimado.`;

// A faixa do alto, no lugar do resumo. semanas: quantas faltam para ter o
// ritmo (0: já tem histórico, mas nenhuma hora foi lançada)
export function FaixaDaPrioridade({ prioridade, semanas }) {
  const { fila, total, capacidade, deFora, semEstimativa } = prioridade;
  const naoCabem = fila.filter((a) => a.cabe === false).length;
  const semConta = foraDaConta(semEstimativa);
  const comRitmo = capacidade != null;
  const titulo = !fila.length
    ? "Nada vence até sexta"
    : !comRitmo
      ? `${horas(total)} para fazer até sexta`
      : naoCabem
        ? "Não cabe tudo até sexta"
        : "Cabe tudo até sexta";
  return (
    <section className="mt-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 rounded-xl bg-ardosia px-5 py-5 text-nevoa md:px-7">
      <div className="min-w-0 max-w-xl">
        <h2 className="font-titulo text-[1.75rem] font-light leading-tight text-nevoa">
          {titulo}
        </h2>
        {naoCabem > 0 && (
          <p className="mt-1 text-[0.9375rem]">
            {naoCabem === 1
              ? "A última da fila precisa de outro prazo."
              : `As ${naoCabem} últimas da fila precisam de outro prazo.`}
          </p>
        )}
        {semConta && <p className="mt-1 text-[0.9375rem]">{semConta}</p>}
      </div>
      {comRitmo ? (
        <Numeros>
          <Numero rotulo="Para fazer">{horas(total)}</Numero>
          <Numero rotulo="Seu ritmo até sexta">{horas(capacidade)}</Numero>
          {naoCabem > 0 && <Numero rotulo="Não cabe">{horas(deFora)}</Numero>}
        </Numeros>
      ) : (
        <p className="max-w-[380px] text-[0.9375rem]">
          {semanas
            ? `Importe por mais ${plural(semanas, "semana", "semanas")} para saber quanto cabe no seu ritmo.`
            : "Você não lançou horas no Artia nas últimas semanas. Sem elas, não dá para saber quanto cabe."}
        </p>
      )}
    </section>
  );
}

const quantoFalta = (a) =>
  a.falta != null
    ? `${a.falta === 1 ? "Falta" : "Faltam"} ${horas(a.falta)}`
    : a.estimado
      ? "Passou do estimado"
      : "Sem estimativa";

const Prazo = ({ atividade: a, hoje }) => (
  <span className={vencida(a, hoje) ? "font-semibold text-saida" : ""}>
    {motivo(a, hoje)}
  </span>
);
const Projeto = ({ nome }) => (
  <span
    className={`w-full break-words lg:w-auto ${nome ? "" : "text-muda"}`}
  >
    {nome || SEM_PROJETO}
  </span>
);

// No celular, o projeto, o prazo e as horas vão para baixo do título; no
// computador, cada um é uma coluna
const DETALHES =
  "col-start-2 flex flex-wrap gap-x-4 text-[0.9375rem] lg:contents lg:text-base";

const Linha = ({ atividade: a, hoje, onFixar }) => (
  <li className="grid grid-cols-[32px_minmax(0,1fr)_44px] items-center gap-x-4 border-t border-borda/40 py-3 pl-4 pr-2 lg:grid-cols-[32px_minmax(0,1fr)_minmax(0,150px)_130px_144px_36px] lg:px-5 lg:py-2.5">
    <span
      className={`flex size-8 items-center justify-center rounded-full font-semibold tabular-nums ${
        a.posicao <= 3
          ? "bg-ardosia text-nevoa"
          : "border border-borda text-ardosia"
      }`}
    >
      {a.posicao}
    </span>
    <span className="break-words font-semibold text-ardosia">{a.titulo}</span>
    <div className={DETALHES}>
      <Projeto nome={a.projeto} />
      <Prazo atividade={a} hoje={hoje} />
      <span
        className={`tabular-nums lg:text-right ${a.falta == null ? "text-alerta" : ""}`}
      >
        {quantoFalta(a)}
      </span>
    </div>
    <button
      type="button"
      aria-pressed={a.fixada}
      aria-label={`Fixar no topo: ${a.titulo}`}
      title={a.fixada ? "Tirar do topo" : "Fixar no topo"}
      onClick={() => onFixar(a.id, !a.fixada)}
      className={`col-start-3 row-start-1 -my-2 flex size-11 items-center justify-center rounded-full transition hover:bg-superficie hover:text-ardosia lg:col-auto lg:row-auto lg:my-0 lg:size-9 ${FOCO} ${
        a.fixada ? "text-ardosia" : "text-muda"
      }`}
    >
      <Pin size={17} fill={a.fixada ? "currentColor" : "none"} aria-hidden />
    </button>
  </li>
);

// Mostra as primeiras e um botão para o resto
function Cortada({ itens, children }) {
  const [todas, setTodas] = useState(false);
  const mostra = todas ? itens : itens.slice(0, POR_VEZ);
  return (
    <>
      <ul>{mostra.map(children)}</ul>
      {mostra.length < itens.length && (
        <button
          type="button"
          onClick={() => setTodas(true)}
          className={`w-full border-t border-borda/40 px-5 py-3 text-left font-semibold text-ardosia underline underline-offset-[3px] transition hover:bg-superficie ${FOCO} focus-visible:ring-inset`}
        >
          Mostrar todas ({itens.length})
        </button>
      )}
    </>
  );
}

// serve(atividade): o filtro de projeto. A posição e o corte continuam os da
// fila inteira, porque as horas da semana são uma só.
export default function Prioridade({ prioridade, serve, hoje, onFixar }) {
  const fila = prioridade.fila.filter(serve);
  const paradas = prioridade.paradas.filter(serve);
  const grupos = [
    ["Até sexta", null],
    ["Cabe até sexta", true],
    ["Não cabe até sexta", false],
  ]
    .map(([nome, cabe]) => ({ nome, itens: fila.filter((a) => a.cabe === cabe) }))
    .filter((g) => g.itens.length);

  return (
    <>
      <div className={`mt-5 ${CARTAO}`}>
        {grupos.length ? (
          <div className="lg:min-w-[44rem]">
            {grupos.map(({ nome, itens }) => (
              <section key={nome} className="group">
                <h2 className="border-t border-borda/40 bg-superficie px-4 py-2 lg:px-5 font-sans text-sm font-semibold text-ardosia group-first:border-t-0">
                  {nome}
                </h2>
                <Cortada itens={itens}>
                  {(a) => (
                    <Linha key={a.id} atividade={a} hoje={hoje} onFixar={onFixar} />
                  )}
                </Cortada>
              </section>
            ))}
          </div>
        ) : (
          <p className="px-5 py-8 text-center text-muda">
            Nenhuma atividade para fazer até sexta.
          </p>
        )}
      </div>
      {paradas.length > 0 && (
        <section className="mt-6">
          <h2 className="font-titulo text-lg text-ardosia">
            Paradas: decida antes de continuar
          </h2>
          <div className={`mt-2 ${CARTAO}`}>
            <div className="lg:min-w-[44rem]">
              <Cortada itens={paradas}>
                {(a) => (
                  <li
                    key={a.id}
                    className="border-t border-borda/40 px-4 py-3 first:border-t-0 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,150px)_130px_196px] lg:items-center lg:gap-4 lg:px-5"
                  >
                    <span className="break-words font-semibold text-ardosia">
                      {a.titulo}
                    </span>
                    <div className={DETALHES}>
                      <Projeto nome={a.projeto} />
                      <Prazo atividade={a} hoje={hoje} />
                      <span className="tabular-nums lg:text-right">
                        {quantoFalta(a)}
                      </span>
                    </div>
                  </li>
                )}
              </Cortada>
            </div>
          </div>
          <p className="mt-2 text-sm text-muda">
            No Artia, dê um novo prazo, conclua ou cancele. Com prazo novo, elas
            voltam para a fila.
          </p>
        </section>
      )}
    </>
  );
}
