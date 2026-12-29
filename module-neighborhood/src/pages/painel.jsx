import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Chegou,
  FaixaDeErro,
  ROTAS,
  SeletorMes,
  brl,
  dataBR,
  diaMes,
} from "../comum";
import EsqueletoDoPainel from "../components/EsqueletoDoPainel";
import FaixaDoHub from "../components/FaixaDoHub";
import { erroDoCondominio, verPainel } from "../services/condominio";
import { comTaxa, fraseDoPainel } from "../utils/condominio";

const Numero = ({ rotulo, valor }) => (
  <div>
    <p className="text-sm text-muda">{rotulo}</p>
    <p className="text-xl font-semibold tabular-nums text-ardosia">{brl(valor)}</p>
  </div>
);

function Conteudo({ dados, onMes }) {
  const { nome, mes, ultimo_mes, primeiro_mes } = dados;
  const saidas = comTaxa(dados.saidas, dados.taxa);
  const [ano, m] = mes.split("-").map(Number);
  const maior = Math.max(...saidas.map((s) => Number(s.valor)), 0);
  return (
    <div className="mx-auto max-w-4xl">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <p className="min-w-0 break-words font-titulo text-[1.2rem] font-medium text-ardosia">
          {nome}
        </p>
        <div className="flex w-full sm:w-auto">
          <SeletorMes
            ano={ano}
            mes={m}
            min={primeiro_mes}
            max={ultimo_mes}
            onChange={(a, n) => onMes(`${a}-${String(n).padStart(2, "0")}`)}
          />
        </div>
      </header>
      <main>
        <h1 className="mt-8 max-w-2xl text-balance text-[1.75rem] font-light leading-tight md:text-[2.75rem]">
          {fraseDoPainel({
            mes: mes.slice(0, 7),
            saiu: dados.saiu,
            atual: mes === ultimo_mes,
          })}
        </h1>
        <div className="mt-6 flex flex-wrap gap-x-12 gap-y-4">
          <Numero rotulo="Entrou" valor={dados.entrou} />
          <Numero rotulo="Saiu" valor={dados.saiu} />
          <Numero rotulo="Em caixa" valor={dados.caixa} />
        </div>
        {saidas.length > 0 && (
          <>
            <h2 className="mt-9 text-xl font-medium">Para onde foi o dinheiro</h2>
            <ul className="mt-4 grid gap-4">
              {saidas.map((s, i) => (
                <li key={i}>
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="min-w-0 break-words">
                      <strong className="font-semibold text-ardosia">{s.categoria}</strong>{" "}
                      <span className="text-sm text-muda">
                        {[
                          // "Água, Água" não diz nada a mais
                          s.descricao !== s.categoria && s.descricao,
                          s.data && diaMes(s.data),
                        ].filter(Boolean).join(", ")}
                      </span>
                    </p>
                    <p className="shrink-0 tabular-nums">{brl(s.valor)}</p>
                  </div>
                  <div
                    aria-hidden="true"
                    className="mt-1.5 h-3 min-w-1 rounded-r bg-ardosia"
                    style={{ width: `${(Number(s.valor) / maior) * 100}%` }}
                  />
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
      <footer className="mt-9 border-t border-borda/50 pt-4 text-sm text-muda">
        Atualizado pelo síndico em {dataBR(dados.atualizado_em)}.{" "}
        <Link to={ROTAS.privacidade} className="underline underline-offset-4">
          Política de Privacidade
        </Link>
      </footer>
    </div>
  );
}

// O painel dos moradores (ROTAS.painelDosMoradores): abre só com o código do
// link, sem login. O banco devolve totais e gastos, e nada das unidades.
// comConta: quem já entrou pode guardar o painel no hub
export default function Painel({ comConta, onMudou }) {
  const { codigo } = useParams();
  const [mes, setMes] = useState(null); // null: o atual
  const [estado, setEstado] = useState({});

  useEffect(() => {
    let ativo = true;
    verPainel(codigo, mes).then(
      (dados) => ativo && setEstado({ dados, lido: true }),
      (err) => {
        console.error(err);
        if (ativo)
          setEstado((e) => ({ ...e, erro: erroDoCondominio(err, "abrir o painel") }));
      },
    );
    return () => {
      ativo = false;
    };
  }, [codigo, mes]);

  const { dados, lido, erro } = estado;
  if (!lido && !erro) return <EsqueletoDoPainel />;
  return (
    <Chegou className="min-h-screen bg-nevoa">
      {comConta && dados && !dados.vencido && (
        <FaixaDoHub key={codigo} codigo={codigo} onMudou={onMudou} />
      )}
      <div className="px-4 py-6 md:px-16">
      <FaixaDeErro className="mx-auto mb-6 max-w-4xl">{erro}</FaixaDeErro>
      {dados && !dados.vencido && <Conteudo dados={dados} onMes={setMes} />}
      {lido && (!dados || dados.vencido) && (
        <div className="mx-auto max-w-md py-24 text-center">
          <h1 className="text-2xl font-medium">
            {dados ? "Este link venceu" : "Este link não funciona mais"}
          </h1>
          <p className="mt-2 text-muda">
            {dados
              ? "Peça ao síndico para enviar de novo."
              : "Peça o link novo ao síndico."}
          </p>
        </div>
      )}
      </div>
    </Chegou>
  );
}
