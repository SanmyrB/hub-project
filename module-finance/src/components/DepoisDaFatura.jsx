import { useState } from "react";
import { Link } from "react-router-dom";
import { ROTAS } from "../utils/rotas";
import { diaMes, mesPorExtenso, nomeDoMes } from "../utils/datas";
import { plural } from "../utils/texto";

// No celular, "Já preso" abre com os primeiros meses e um botão para o resto
const NO_CELULAR = 3;

// O topo do Início para quem tem fatura a pagar (plano de ação 5.9): no
// lugar de Entrou e Saiu, que o banco já mostra, quanto fica na conta
// depois da fatura. A conta vem de utils/depoisDaFatura.js.

// No celular, uma linha por valor (rótulo à esquerda, valor à direita);
// no computador, em duas colunas, como Entrou e Saiu hoje
function Linha({ rotulo, valor, sinal, mostrar, children }) {
  return (
    <div className="flex min-w-0 items-baseline justify-between gap-4 lg:block">
      <div className="min-w-0">
        <dt className="text-sm text-nevoa/75">{rotulo}</dt>
        {children && (
          <p className="mt-0.5 text-sm text-nevoa/60 lg:order-last">{children}</p>
        )}
      </div>
      <dd className="shrink-0 whitespace-nowrap font-titulo text-lg font-medium tabular-nums lg:mt-1 lg:text-[1.375rem]">
        {sinal && valor > 0 ? `${sinal} ` : ""}
        {mostrar(valor)}
      </dd>
    </div>
  );
}

const nomes = (lista) => lista.map((x) => x.nome).join(", ");

export function TopoDepoisDaFatura({ conta, r, mes, mostrar }) {
  const negativa = conta.fica < 0;
  const cartoes = [...new Set(conta.faturas.map((f) => f.cartao))];
  const quando = diaMes(conta.vencimento);
  return (
    <section
      data-tour="resumo"
      aria-labelledby="titulo-sobra"
      className="grid rounded-2xl bg-ardosia p-6 text-nevoa sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-x-16 lg:p-10"
    >
      <div className="lg:col-start-1 lg:row-start-1">
        <p className="mb-3 text-sm text-nevoa/75">
          Depois da fatura de {quando}
        </p>
        <h2
          id="titulo-sobra"
          className="max-w-3xl text-balance text-[2rem] font-light leading-[1.08] tracking-tight text-nevoa lg:text-[3.5rem] lg:leading-[1.04]"
        >
          {negativa
            ? `Faltam ${mostrar(-conta.fica)} na conta.`
            : `Ficam ${mostrar(conta.fica)} na conta.`}
        </h2>
        <p className="mt-4 max-w-2xl text-base text-nevoa/80">
          {negativa
            ? `A fatura de ${quando} é maior do que o que a conta tem. Veja abaixo para onde ela vai e o que já está preso nos próximos meses.`
            : `É o que sobra na conta depois de pagar ${cartoes.length > 1 ? "as faturas" : "a fatura do " + cartoes[0]}${conta.fixos > 0 ? " e os fixos que faltam" : ""}. A reserva e os investimentos ficam de fora.`}
        </p>
        <p className="mt-4 text-sm text-nevoa/60">
          Em {mes}, entrou {mostrar(r.entradas)} e saiu {mostrar(r.saidas)}.
        </p>
      </div>

      <dl className="mt-8 grid grid-cols-1 gap-y-4 border-t border-nevoa/20 pt-6 lg:col-start-2 lg:grid-cols-2 lg:border-t-0 lg:pt-0 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:gap-x-12 lg:gap-y-6 lg:self-start lg:border-l lg:border-nevoa/20 lg:pl-12">
        <Linha rotulo="Na conta hoje" valor={conta.contaHoje} mostrar={mostrar} />
        <Linha
          rotulo={`Fatura de ${quando}`}
          valor={conta.fatura}
          sinal="−"
          mostrar={mostrar}
        >
          {cartoes.join(", ")}
        </Linha>
        <Linha
          rotulo="Fixos que faltam"
          valor={conta.fixos}
          sinal="−"
          mostrar={mostrar}
        >
          {conta.fixosQueFaltam.length ? nomes(conta.fixosQueFaltam) : "Já pagos"}
        </Linha>
        <Linha
          rotulo="Ainda vai entrar"
          valor={conta.entradas}
          sinal="+"
          mostrar={mostrar}
        >
          {conta.faltaEntrar.length ? nomes(conta.faltaEntrar) : `Nada em ${mes}`}
        </Linha>
      </dl>
    </section>
  );
}

// Para onde vai a fatura (por categoria) e o que já está preso nas
// faturas seguintes, lado a lado no computador
export function FaturaEProximosMeses({ conta, categorias, meses, mostrar }) {
  const [todos, setTodos] = useState(false);
  const compras = conta.faturas.reduce((s, f) => s + f.compras, 0);
  const total = meses.reduce((s, m) => s + m.valor, 0);
  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
      <section className="flex min-w-0 flex-col">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-medium">
            Para onde vai a fatura de {diaMes(conta.vencimento)}
          </h2>
          <span className="text-sm text-muda">
            {plural(compras, "compra", "compras")}
          </span>
        </div>
        <ul className="flex flex-col gap-3.5 rounded-xl border border-borda/60 bg-cartao p-5 text-sm">
          {categorias.map((c) => (
            <li key={c.categoria} className="flex flex-col gap-1.5">
              <div className="flex justify-between gap-3">
                <span className="truncate font-medium text-grafite">
                  {c.categoria}
                </span>
                <span className="shrink-0 tabular-nums">
                  <span className="font-semibold text-grafite">
                    {mostrar(c.valor)}
                  </span>
                  <span className="text-muda"> · {Math.round(c.pct * 100)}%</span>
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-ardosia/15">
                <div
                  className="h-1.5 rounded-full bg-ardosia/70"
                  style={{ width: `${Math.max(c.pct * 100, 2)}%` }}
                />
              </div>
            </li>
          ))}
          <li className="mt-1 border-t border-borda/50 pt-1 lg:pt-3">
            <Link
              to={ROTAS.carteira}
              className="inline-flex min-h-11 items-center lg:min-h-0 font-semibold text-grafite underline underline-offset-4"
            >
              Ver as compras na Carteira
            </Link>
          </li>
        </ul>
      </section>

      <section className="flex min-w-0 flex-col">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-medium">Já preso nos próximos meses</h2>
          {meses.length > 0 && (
            <span className="text-sm text-muda">
              {mostrar(total)} até {mesPorExtenso(meses[meses.length - 1].mes)}
            </span>
          )}
        </div>
        {meses.length === 0 ? (
          <p className="rounded-xl border border-dashed border-borda px-5 py-6 text-center text-sm text-muda">
            Nenhuma parcela nas próximas faturas.
          </p>
        ) : (
          <ul className="divide-y divide-borda/40 rounded-xl border border-borda/60 bg-cartao text-sm">
            {meses.map((m, i) => (
              // No celular: mês e valor numa linha, as compras embaixo
              <li
                key={m.mes}
                className={`grid grid-cols-[1fr_auto] gap-x-4 gap-y-0.5 px-5 py-3 sm:grid-cols-[6rem_1fr_auto] ${
                  i >= NO_CELULAR && !todos ? "max-lg:hidden" : ""
                }`}
              >
                <span className="font-medium capitalize text-grafite">
                  {nomeDoMes(m.mes)}
                </span>
                <span className="col-span-2 row-start-2 min-w-0 text-muda sm:col-span-1 sm:col-start-2 sm:row-start-1">
                  {m.itens
                    .map((i) =>
                      i.parcela
                        ? `${i.descricao} ${i.parcela}/${i.totalParcelas ?? "?"}`
                        : i.descricao,
                    )
                    .join(", ")}
                </span>
                <span className="col-start-2 row-start-1 text-right font-semibold tabular-nums text-grafite sm:col-start-3">
                  {mostrar(m.valor)}
                </span>
              </li>
            ))}
            {meses.length > NO_CELULAR && !todos && (
              <li className="px-5 lg:hidden">
                <button
                  type="button"
                  onClick={() => setTodos(true)}
                  className="min-h-11 font-semibold text-grafite underline underline-offset-4"
                >
                  Mostrar os {meses.length} meses
                </button>
              </li>
            )}
          </ul>
        )}
      </section>
    </div>
  );
}
