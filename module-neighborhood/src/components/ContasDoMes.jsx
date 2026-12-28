import { useState } from "react";
import { Check, Pencil } from "lucide-react";
import { Button, FaixaDeErro, avisar, brl, diaMes, useEnvio } from "../comum";
import { erroDoCondominio, registrarConta } from "../services/condominio";
import { hoje, mesAtual } from "../utils/condominio";
import JanelaContas from "./JanelaContas";
import JanelaRegistrarConta from "./JanelaRegistrarConta";

// Faxineira, água, luz: o que se repete todo mês. Nada sai do caixa antes de
// registrar; registrada, vira uma saída comum (onAbrirMovimento a edita).
export default function ContasDoMes({
  dados,
  mes,
  comeca,
  onAbrirMovimento,
  onSalvo,
}) {
  const contas = dados.contas ?? [];
  const [editando, setEditando] = useState(false);
  const [registrando, setRegistrando] = useState(null); // a conta
  const { salvando, erro, enviar } = useEnvio();

  // Valor fixo no mês atual: um clique, com a data de hoje. Nos outros casos,
  // a janela pergunta o que falta.
  function registrar(conta) {
    if (!conta.valor || mes !== mesAtual()) return setRegistrando(conta);
    enviar(
      async () => {
        await registrarConta(conta.id, conta.valor, hoje());
        avisar(`${conta.nome}: registrada`);
        onSalvo();
      },
      (err) => erroDoCondominio(err, "registrar a conta"),
    );
  }

  return (
    <>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-medium">Contas do mês</h2>
        <Button
          variante="fantasma"
          className="!w-auto border border-borda"
          icon={<Pencil size={16} aria-hidden />}
          onClick={() => setEditando(true)}
        >
          {contas.length ? "Editar contas" : "Cadastrar contas"}
        </Button>
      </div>
      <FaixaDeErro className="mt-3">{erro}</FaixaDeErro>
      {contas.length ? (
        <ul className="mt-3 rounded-xl border border-borda/60 bg-cartao">
          {contas.map((c) => {
            const feita = dados.movimentos.find((m) => m.id === c.movimento);
            return (
              <li
                key={c.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-borda/40 px-5 py-3 first:border-t-0"
              >
                <div className="min-w-0 flex-1 basis-40">
                  <p className="break-words font-semibold text-ardosia">
                    {c.nome}
                  </p>
                  <p className="text-sm text-muda">
                    {feita
                      ? `Registrada em ${diaMes(feita.data)}`
                      : c.valor
                        ? `Todo mês, ${brl(c.valor)}`
                        : `O valor muda.${c.anterior ? ` Mês passado: ${brl(c.anterior)}` : ""}`}
                  </p>
                </div>
                {feita ? (
                  <button
                    type="button"
                    onClick={() => onAbrirMovimento(feita)}
                    aria-label={`Editar ${c.nome}, ${brl(feita.valor)}`}
                    className="flex items-center gap-2 rounded-lg px-2 py-1 tabular-nums transition hover:bg-superficie"
                  >
                    <Check size={16} aria-hidden />
                    {brl(feita.valor)}
                  </button>
                ) : (
                  <Button
                    variante={c.valor ? "primario" : "fantasma"}
                    className={`!w-auto !py-2 ${c.valor ? "" : "border border-borda"}`}
                    disabled={salvando}
                    aria-label={`${c.nome}: ${c.valor ? `registrar ${brl(c.valor)}` : "informar o valor"}`}
                    onClick={() => registrar(c)}
                  >
                    {c.valor ? `Registrar ${brl(c.valor)}` : "Informar o valor"}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-3 text-muda">
          Cadastre uma vez o que se repete, como faxineira, água e luz.
        </p>
      )}
      {editando && (
        <JanelaContas
          contas={contas}
          categorias={dados.categorias ?? []}
          onFechar={() => setEditando(false)}
          onSalvo={onSalvo}
        />
      )}
      {registrando && (
        <JanelaRegistrarConta
          conta={registrando}
          mes={mes}
          comeca={comeca}
          onFechar={() => setRegistrando(null)}
          onSalvo={onSalvo}
        />
      )}
    </>
  );
}
