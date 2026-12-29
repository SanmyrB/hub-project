import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Check, Minus, Pencil, Plus } from "lucide-react";
import {
  Button,
  Chegou,
  FaixaDeErro,
  SeletorMes,
  avisar,
  brl,
  diaMes,
  maiuscula,
  mesPorExtenso,
  nomeDoMes,
  plural,
  somarMeses,
} from "../comum";
import EsqueletoDoMes from "../components/EsqueletoDoMes";
import ContasDoMes from "../components/ContasDoMes";
import JanelaMovimento from "../components/JanelaMovimento";
import JanelaPagamento from "../components/JanelaPagamento";
import LembreteDoMes from "../components/LembreteDoMes";
import Topo from "../components/Topo";
import useMes from "../hooks/useMes";
import { erroDoCondominio, marcarPaga } from "../services/condominio";
import { MESES_A_FRENTE, TAXA, hoje, mesAtual } from "../utils/condominio";

const Numero = ({ rotulo, valor }) => (
  <div>
    <p className="text-sm opacity-80">{rotulo}</p>
    <p className="text-xl font-semibold tabular-nums">{brl(valor)}</p>
  </div>
);

function Unidade({ unidade, ocupada, onMarcar, onAbrir }) {
  const { numero, isenta, pago_em } = unidade;
  const caixa = "rounded-xl px-4 py-3 text-left";
  const foco =
    "transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-celeste/60";
  if (pago_em)
    return (
      <button
        type="button"
        onClick={onAbrir}
        className={`${caixa} ${foco} border border-borda/60 bg-cartao hover:border-ardosia`}
      >
        <span className="block font-semibold text-ardosia">{numero}</span>
        <span className="mt-0.5 flex items-center gap-1.5 text-sm text-muda">
          <Check size={15} className="shrink-0" aria-hidden />
          Pagou em {diaMes(pago_em)}
        </span>
      </button>
    );
  if (isenta)
    return (
      <div className={`${caixa} border border-dashed border-borda`}>
        <p className="font-semibold text-ardosia">{numero}</p>
        <p className="mt-0.5 text-sm text-muda">Isenta</p>
      </div>
    );
  return (
    <button
      type="button"
      onClick={onMarcar}
      disabled={ocupada}
      className={`${caixa} ${foco} border-2 border-ardosia bg-cartao hover:bg-superficie disabled:opacity-50`}
    >
      <span className="block font-semibold text-ardosia">{numero}</span>
      <span className="mt-0.5 block text-sm font-semibold text-ardosia underline underline-offset-4">
        Marcar como paga
      </span>
    </button>
  );
}

function Conteudo({ dados, mes, comeca, recarregar }) {
  const [janela, setJanela] = useState(null); // { unidade } | { movimento }
  const [marcando, setMarcando] = useState([]); // ids a caminho do banco
  const [erro, setErro] = useState("");
  const { unidades, movimentos, recebidos, recebido, taxa } = dados;
  const fechar = () => setJanela(null);
  const agora = mesAtual();
  const pagantes = unidades.filter((u) => !u.isenta || u.pago_em);
  const pagaram = pagantes.filter((u) => u.pago_em).length;

  // No mês atual, um clique marca com a data de hoje. Nos outros, pergunta a
  // data: ela decide em que mês o dinheiro entrou no caixa.
  async function marcar(unidade) {
    if (mes !== agora) return setJanela({ unidade });
    setMarcando((l) => [...l, unidade.id]);
    setErro("");
    try {
      await marcarPaga(unidade.id, mes, hoje());
      avisar(`Unidade ${unidade.numero} paga`);
      recarregar();
    } catch (err) {
      console.error(err);
      setErro(erroDoCondominio(err, "marcar o pagamento"));
    }
    setMarcando((l) => l.filter((id) => id !== unidade.id));
  }

  return (
    <>
      <section className="mt-5 rounded-2xl bg-ardosia p-6 text-cartao">
        <p className="font-titulo text-2xl font-light md:text-3xl">
          {mes < agora
            ? `${brl(dados.caixa)} em caixa no fim de ${nomeDoMes(mes)}`
            : `Há ${brl(dados.caixa)} em caixa`}
        </p>
        <div className="mt-5 flex flex-wrap gap-x-12 gap-y-4">
          <Numero rotulo="Entrou" valor={dados.entrou} />
          <Numero rotulo="Saiu" valor={dados.saiu} />
          <Numero rotulo="Falta receber" valor={dados.falta} />
        </div>
      </section>

      <div className="mt-8 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-medium">Pagamentos das unidades</h2>
        <p className="text-sm text-muda">
          {pagaram} de {pagantes.length} pagaram
        </p>
      </div>
      <FaixaDeErro className="mt-3">{erro}</FaixaDeErro>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {unidades.map((u) => (
          <Unidade
            key={u.id}
            unidade={u}
            ocupada={marcando.includes(u.id)}
            onMarcar={() => marcar(u)}
            onAbrir={() => setJanela({ unidade: u })}
          />
        ))}
      </div>

      {/* Num mês que ainda não chegou, não há o que registrar */}
      {mes <= agora && (
        <ContasDoMes
          dados={dados}
          mes={mes}
          comeca={comeca}
          onAbrirMovimento={(movimento) => setJanela({ movimento })}
          onSalvo={recarregar}
        />
      )}

      {mes <= agora && (
        <>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-medium">Entradas e saídas</h2>
            <div className="flex gap-3">
              <Button
                variante="fantasma"
                className="!w-auto border border-borda"
                icon={<Plus size={16} aria-hidden />}
                onClick={() => setJanela({ movimento: { tipo: "entrada" } })}
              >
                Entrada
              </Button>
              <Button
                className="!w-auto"
                icon={<Minus size={16} aria-hidden />}
                onClick={() => setJanela({ movimento: { tipo: "saida" } })}
              >
                Saída
              </Button>
            </div>
          </div>
          {movimentos.length || recebidos ? (
            <ul className="mt-3 rounded-xl border border-borda/60 bg-cartao">
              {movimentos.map((m) => (
                <li key={m.id} className="border-t border-borda/40 first:border-t-0">
                  <button
                    type="button"
                    onClick={() => setJanela({ movimento: m })}
                    className="flex w-full items-center gap-4 px-5 py-3 text-left transition hover:bg-superficie focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-celeste"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block break-words font-semibold text-ardosia">
                        {m.categoria}
                      </span>
                      <span className="block break-words text-sm text-muda">
                        {[m.descricao, diaMes(m.data)].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                    <span className="shrink-0 tabular-nums">
                      {m.tipo === "entrada" ? "+" : "-"} {brl(m.valor)}
                    </span>
                    <Pencil size={15} className="shrink-0 text-muda" aria-label="Editar" />
                  </button>
                </li>
              ))}
              {recebidos > 0 && (
                <li className="flex items-center gap-4 border-t border-borda/40 px-5 py-3 first:border-t-0">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-ardosia">Condomínio</p>
                    <p className="text-sm text-muda">
                      {plural(recebidos, "pagamento recebido", "pagamentos recebidos")}{" "}
                      neste mês
                    </p>
                  </div>
                  <p className="shrink-0 tabular-nums">+ {brl(recebido)}</p>
                  <span className="w-[15px]" aria-hidden="true" />
                </li>
              )}
              {Number(taxa?.valor) > 0 && (
                <li className="flex items-center gap-4 border-t border-borda/40 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-ardosia">{TAXA}</p>
                    <p className="text-sm text-muda">
                      Sai sozinha de cada pagamento
                    </p>
                  </div>
                  <p className="shrink-0 tabular-nums">- {brl(taxa.valor)}</p>
                  <span className="w-[15px]" aria-hidden="true" />
                </li>
              )}
            </ul>
          ) : (
            <p className="mt-3 text-muda">Nenhuma entrada ou saída neste mês.</p>
          )}
        </>
      )}

      {janela?.unidade && (
        <JanelaPagamento
          unidade={janela.unidade}
          mes={mes}
          comeca={comeca}
          onFechar={fechar}
          onSalvo={recarregar}
        />
      )}
      {janela?.movimento && (
        <JanelaMovimento
          movimento={janela.movimento}
          categorias={dados.categorias ?? []}
          comeca={comeca}
          // Num mês passado, começa no dia 1 dele, e não em hoje
          dataInicial={mes < agora ? `${mes}-01` : hoje()}
          onFechar={fechar}
          onSalvo={recarregar}
        />
      )}
    </>
  );
}

export default function Mes() {
  const { condominio } = useOutletContext();
  const comeca = condominio.comeca_em;
  const [mes, setMes] = useState(mesAtual);
  const { dados, erro, recarregar } = useMes(mes);
  const [ano, m] = mes.split("-").map(Number);

  return (
    <>
      <Topo titulo={maiuscula(mesPorExtenso(mes))}>
        <SeletorMes
          ano={ano}
          mes={m}
          min={comeca}
          max={somarMeses(mesAtual(), MESES_A_FRENTE)}
          onChange={(a, n) => setMes(`${a}-${String(n).padStart(2, "0")}`)}
        />
      </Topo>
      {mes === mesAtual() && <LembreteDoMes />}
      {erro && (
        <div className="mt-6 flex flex-col items-start gap-3">
          <FaixaDeErro>{erro}</FaixaDeErro>
          <Button className="!w-auto" onClick={recarregar}>
            Tentar de novo
          </Button>
        </div>
      )}
      {dados ? (
        <Chegou key={mes}>
          <Conteudo
            dados={dados}
            mes={mes}
            comeca={comeca}
            recarregar={recarregar}
          />
        </Chegou>
      ) : (
        !erro && <EsqueletoDoMes />
      )}
    </>
  );
}
