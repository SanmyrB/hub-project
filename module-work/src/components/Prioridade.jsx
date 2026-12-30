import { useState } from "react";
import { Pin } from "lucide-react";
import { plural } from "../comum";
import { SEM_PROJETO, horas, vencida } from "../utils/atividades";
import { motivo } from "../utils/prioridade";

const POR_VEZ = 30;
const FOCO =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-celeste";
const CARTAO = "overflow-x-auto rounded-xl border border-borda/60 bg-cartao";

const Numero = ({ rotulo, children }) => (
  <div>
    <p className="text-sm opacity-80">{rotulo}</p>
    <p className="text-xl font-semibold tabular-nums">{children}</p>
  </div>
);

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
    <section className="mt-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 rounded-xl bg-ardosia px-7 py-5 text-nevoa">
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
        <div className="flex flex-wrap gap-x-10 gap-y-3">
          <Numero rotulo="Para fazer">{horas(total)}</Numero>
          <Numero rotulo="Seu ritmo até sexta">{horas(capacidade)}</Numero>
          {naoCabem > 0 && <Numero rotulo="Não cabe">{horas(deFora)}</Numero>}
        </div>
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
  <span className={`break-words ${nome ? "" : "text-muda"}`}>
    {nome || SEM_PROJETO}
  </span>
);

const Linha = ({ atividade: a, hoje, onFixar }) => (
  <li className="grid grid-cols-[32px_minmax(0,1fr)_minmax(0,150px)_130px_144px_36px] items-center gap-4 border-t border-borda/40 px-5 py-2.5">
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
    <Projeto nome={a.projeto} />
    <Prazo atividade={a} hoje={hoje} />
    <span
      className={`text-right tabular-nums ${a.falta == null ? "text-alerta" : ""}`}
    >
      {quantoFalta(a)}
    </span>
    <button
      type="button"
      aria-pressed={a.fixada}
      aria-label={`Fixar no topo: ${a.titulo}`}
      title={a.fixada ? "Tirar do topo" : "Fixar no topo"}
      onClick={() => onFixar(a.id, !a.fixada)}
      className={`flex size-9 items-center justify-center rounded-full transition hover:bg-superficie hover:text-ardosia ${FOCO} ${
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
          <div className="min-w-[44rem]">
            {grupos.map(({ nome, itens }) => (
              <section key={nome} className="group">
                <h2 className="border-t border-borda/40 bg-superficie px-5 py-2 font-sans text-sm font-semibold text-ardosia group-first:border-t-0">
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
            <div className="min-w-[44rem]">
              <Cortada itens={paradas}>
                {(a) => (
                  <li
                    key={a.id}
                    className="grid grid-cols-[minmax(0,1fr)_minmax(0,150px)_130px_196px] items-center gap-4 border-t border-borda/40 px-5 py-3 first:border-t-0"
                  >
                    <span className="break-words font-semibold text-ardosia">
                      {a.titulo}
                    </span>
                    <Projeto nome={a.projeto} />
                    <Prazo atividade={a} hoje={hoje} />
                    <span className="text-right tabular-nums">
                      {quantoFalta(a)}
                    </span>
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
