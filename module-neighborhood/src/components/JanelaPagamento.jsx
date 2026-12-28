import { useState } from "react";
import {
  Button,
  FaixaDeErro,
  Janela,
  avisar,
  brl,
  maiuscula,
  mesPorExtenso,
  useEnvio,
} from "../comum";
import {
  desfazerPagamento,
  erroDoCondominio,
  marcarPaga,
} from "../services/condominio";
import { hoje } from "../utils/condominio";
import CampoData from "./CampoData";

// Marcar como paga com outra data, corrigir a data ou desfazer
export default function JanelaPagamento({ unidade, mes, comeca, onFechar, onSalvo }) {
  const paga = !!unidade.pago_em;
  const [data, setData] = useState(unidade.pago_em ?? hoje());
  const { salvando, erro, enviar } = useEnvio();

  const gravar = (acao, texto) =>
    enviar(
      async () => {
        await acao();
        avisar(texto);
        onSalvo();
        onFechar();
      },
      (err) => erroDoCondominio(err, "salvar o pagamento"),
    );

  return (
    <Janela
      aberto
      titulo={`Unidade ${unidade.numero}`}
      onFechar={onFechar}
      largura="max-w-md"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          gravar(
            () => marcarPaga(unidade.id, mes, data),
            paga ? "Data corrigida" : `Unidade ${unidade.numero} paga`,
          );
        }}
        className="flex flex-col gap-4"
      >
        <p className="text-muda">
          {maiuscula(mesPorExtenso(mes))}, {brl(unidade.valor)}
        </p>
        <CampoData label="Pagou em" valor={data} onMudar={setData} min={comeca} />
        <FaixaDeErro>{erro}</FaixaDeErro>
        <Button type="submit" carregando={salvando}>
          {paga ? "Salvar a data" : "Marcar como paga"}
        </Button>
        {paga && (
          <Button
            type="button"
            variante="perigo"
            disabled={salvando}
            onClick={() =>
              gravar(
                () => desfazerPagamento(unidade.id, mes),
                "Pagamento desfeito",
              )
            }
          >
            Desfazer o pagamento
          </Button>
        )}
      </form>
    </Janela>
  );
}
