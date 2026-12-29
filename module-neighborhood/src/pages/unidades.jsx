import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Pencil, Plus } from "lucide-react";
import {
  Button,
  Chegou,
  EsqueletoDeLinhas,
  FaixaDeErro,
  PAPEL,
  brl,
  plural,
} from "../comum";
import JanelaUnidade from "../components/JanelaUnidade";
import JanelaValor from "../components/JanelaValor";
import Topo from "../components/Topo";
import useMes from "../hooks/useMes";
import { mesAtual } from "../utils/condominio";

const situacao = (u) =>
  [u.isenta && "Isenta", u.vazia && (u.isenta ? "vazia" : "Vazia: o proprietário paga")]
    .filter(Boolean)
    .join(", ") || "Ocupada";

export default function Unidades() {
  const { condominio } = useOutletContext();
  const { dados, erro, recarregar } = useMes(mesAtual());
  const [janela, setJanela] = useState(null); // "valor" | { unidade }
  const fechar = () => setJanela(null);
  const pagam = dados?.unidades.filter((u) => !u.isenta).length ?? 0;

  return (
    <>
      <Topo titulo="Unidades">
        <Button
          className="sm:!w-auto"
          icon={<Plus size={18} aria-hidden />}
          disabled={!dados}
          onClick={() => setJanela({ unidade: {} })}
        >
          Nova unidade
        </Button>
      </Topo>
      <FaixaDeErro className="mt-6">{erro}</FaixaDeErro>
      {!dados && !erro && (
        <EsqueletoDeLinhas linhas={6} className={`mt-6 ${PAPEL}`} />
      )}
      {dados && (
        <Chegou>
          <section className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-borda/60 bg-cartao px-6 py-5">
            <div>
              <p className="text-sm text-muda">Valor do condomínio</p>
              <p className="font-titulo text-3xl font-light text-ardosia">
                {brl(dados.valor)}
              </p>
              <p className="mt-1 text-sm text-muda">
                {plural(pagam, "unidade paga", "unidades pagam")}:{" "}
                {brl(pagam * dados.valor)} por mês
              </p>
              {Number(dados.retido_por_unidade) > 0 && (
                <p className="text-sm text-muda">
                  A imobiliária retém {brl(dados.retido_por_unidade)} de cada
                  pagamento
                </p>
              )}
            </div>
            <Button
              variante="fantasma"
              className="!w-auto border border-borda"
              icon={<Pencil size={16} aria-hidden />}
              onClick={() => setJanela("valor")}
            >
              Mudar o valor
            </Button>
          </section>
          <ul className="mt-6 rounded-xl border border-borda/60 bg-cartao">
            {dados.unidades.map((u) => (
              <li key={u.id} className="border-t border-borda/40 first:border-t-0">
                <button
                  type="button"
                  onClick={() => setJanela({ unidade: u })}
                  className="flex w-full items-center gap-4 px-5 py-2.5 text-left transition hover:bg-superficie focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-celeste"
                >
                  <span className="min-w-12 max-w-24 break-words font-semibold text-ardosia">
                    {u.numero}
                  </span>
                  <span className="flex-1 text-sm text-muda">{situacao(u)}</span>
                  <span className="text-sm tabular-nums">
                    {u.isenta ? "Não paga" : brl(dados.valor)}
                  </span>
                  <Pencil size={16} className="shrink-0 text-muda" aria-label="Editar" />
                </button>
              </li>
            ))}
          </ul>
        </Chegou>
      )}
      {janela?.unidade && (
        <JanelaUnidade unidade={janela.unidade} onFechar={fechar} onSalvo={recarregar} />
      )}
      {janela === "valor" && (
        <JanelaValor
          valor={dados.valor}
          retido={dados.retido_por_unidade}
          comeca={condominio.comeca_em}
          onFechar={fechar}
          onSalvo={recarregar}
        />
      )}
    </>
  );
}
