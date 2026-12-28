import { useState } from "react";
import {
  Button,
  Campo,
  FaixaDeErro,
  Janela,
  avisar,
  brl,
  paraCampo,
  useEnvio,
} from "../comum";
import { erroDoCondominio, registrarConta } from "../services/condominio";
import { hoje, lerValor, mesAtual } from "../utils/condominio";
import CampoData from "./CampoData";

export default function JanelaRegistrarConta({
  conta,
  mes,
  comeca,
  onFechar,
  onSalvo,
}) {
  const [valor, setValor] = useState(conta.valor ? paraCampo(conta.valor) : "");
  const [data, setData] = useState(mes < mesAtual() ? `${mes}-01` : hoje());
  const { salvando, erro, setErro, enviar } = useEnvio();

  function salvar(e) {
    e.preventDefault();
    const v = lerValor(valor);
    if (v === null) return setErro("Informe um valor maior que zero.");
    enviar(
      async () => {
        await registrarConta(conta.id, v, data);
        avisar(`${conta.nome}: registrada`);
        onSalvo();
        onFechar();
      },
      (err) => erroDoCondominio(err, "registrar a conta"),
    );
  }

  return (
    <Janela aberto titulo={conta.nome} onFechar={onFechar} largura="max-w-md">
      <form onSubmit={salvar} className="flex flex-col gap-4">
        <label>
          <Campo
            label="Valor (R$)"
            dica={conta.anterior ? `Mês passado: ${brl(conta.anterior)}` : null}
          >
            <input
              inputMode="decimal"
              placeholder="0,00"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              autoFocus
              className="campo"
            />
          </Campo>
        </label>
        <CampoData label="Data" valor={data} onMudar={setData} min={comeca} />
        <FaixaDeErro>{erro}</FaixaDeErro>
        <Button type="submit" carregando={salvando}>
          Registrar
        </Button>
      </form>
    </Janela>
  );
}
