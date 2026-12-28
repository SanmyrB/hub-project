import { useState } from "react";
import {
  Button,
  Campo,
  FaixaDeErro,
  Janela,
  Seletor,
  avisar,
  brl,
  maiuscula,
  mesPorExtenso,
  paraCampo,
  somarMeses,
  useEnvio,
} from "../comum";
import { erroDoCondominio, mudarValor } from "../services/condominio";
import {
  MESES_A_FRENTE,
  lerRetido,
  lerValor,
  mesAtual,
  mesesDe,
} from "../utils/condominio";

export default function JanelaValor({
  valor: atual,
  retido: retidoAtual,
  comeca,
  onFechar,
  onSalvo,
}) {
  const [valor, setValor] = useState(paraCampo(atual));
  const [retido, setRetido] = useState(
    Number(retidoAtual) ? paraCampo(retidoAtual) : "",
  );
  const [desde, setDesde] = useState(mesAtual);
  const { salvando, erro, setErro, enviar } = useEnvio();

  const v = lerValor(valor);
  const r = v === null ? null : lerRetido(retido, v);

  function salvar(e) {
    e.preventDefault();
    if (v === null) return setErro("Informe um valor maior que zero.");
    if (r === null)
      return setErro("O valor retido precisa ser menor que o do condomínio.");
    enviar(
      async () => {
        await mudarValor({ valor: v, retido: r, desde });
        avisar("Valor alterado");
        onSalvo();
        onFechar();
      },
      (err) => erroDoCondominio(err, "mudar o valor"),
    );
  }

  return (
    <Janela aberto titulo="Mudar o valor" onFechar={onFechar} largura="max-w-md">
      <form onSubmit={salvar} className="flex flex-col gap-4">
        <label>
          <Campo label="O morador paga (R$)">
            <input
              inputMode="decimal"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              autoFocus
              className="campo"
            />
          </Campo>
        </label>
        <label>
          <Campo
            label="A imobiliária retém (R$)"
            dica="Deixe em branco se não houver."
          >
            <input
              inputMode="decimal"
              placeholder="0,00"
              value={retido}
              onChange={(e) => setRetido(e.target.value)}
              className="campo"
            />
          </Campo>
        </label>
        {r > 0 && (
          <p className="rounded-lg bg-superficie px-4 py-3">
            Entram no caixa{" "}
            <strong className="font-semibold text-ardosia">{brl(v - r)}</strong>{" "}
            por unidade.
          </p>
        )}
        <label>
          <Campo
            label="Vale a partir de"
            dica="Os meses antes desse e os pagamentos já marcados não mudam."
          >
            <Seletor value={desde} onChange={(e) => setDesde(e.target.value)}>
              {mesesDe(
                comeca.slice(0, 7),
                somarMeses(mesAtual(), MESES_A_FRENTE),
              ).map((m) => (
                <option key={m} value={m}>
                  {maiuscula(mesPorExtenso(m))}
                </option>
              ))}
            </Seletor>
          </Campo>
        </label>
        <FaixaDeErro>{erro}</FaixaDeErro>
        <Button type="submit" carregando={salvando}>
          Salvar o valor
        </Button>
      </form>
    </Janela>
  );
}
