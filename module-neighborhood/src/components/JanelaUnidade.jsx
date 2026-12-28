import { useState } from "react";
import {
  Button,
  Campo,
  ConfirmarAcao,
  FaixaDeErro,
  Janela,
  avisar,
  useEnvio,
} from "../comum";
import {
  erroDoCondominio,
  excluirUnidade,
  salvarUnidade,
} from "../services/condominio";
import { mesAtual } from "../utils/condominio";

const Caixa = ({ marcado, onMudar, children }) => (
  <label className="flex items-center gap-3">
    <input
      type="checkbox"
      checked={marcado}
      onChange={(e) => onMudar(e.target.checked)}
      className="size-5 shrink-0 accent-ardosia"
    />
    {children}
  </label>
);

// unidade sem id: nova
export default function JanelaUnidade({ unidade, onFechar, onSalvo }) {
  const { id } = unidade;
  const [numero, setNumero] = useState(unidade.numero ?? "");
  const [vazia, setVazia] = useState(!!unidade.vazia);
  const [isenta, setIsenta] = useState(!!unidade.isenta);
  const [excluindo, setExcluindo] = useState(false);
  const { salvando, erro, setErro, enviar } = useEnvio();

  const gravar = (acao, texto, verbo) =>
    enviar(
      async () => {
        await acao();
        avisar(texto);
        onSalvo();
        onFechar();
      },
      (err) => erroDoCondominio(err, verbo),
    );

  function salvar(e) {
    e.preventDefault();
    if (!numero.trim()) return setErro("Informe o número da unidade.");
    gravar(
      () => salvarUnidade({ id, numero, vazia, isenta, desde: mesAtual() }),
      id ? "Alterações salvas" : "Unidade criada",
      "salvar",
    );
  }

  return (
    <Janela
      aberto
      titulo={id ? "Editar unidade" : "Nova unidade"}
      onFechar={onFechar}
      largura="max-w-md"
    >
      <form onSubmit={salvar} className="flex flex-col gap-4">
        <label>
          <Campo label="Número" dica="Só o número, sem o nome de quem mora.">
            <input
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
              maxLength={12}
              autoFocus={!id}
              className="campo"
            />
          </Campo>
        </label>
        <Caixa marcado={vazia} onMudar={setVazia}>
          Está vazia (o proprietário paga)
        </Caixa>
        <Caixa marcado={isenta} onMudar={setIsenta}>
          É isenta (não paga)
        </Caixa>
        <p className="text-sm text-muda">
          {id
            ? "Mudar a isenção vale deste mês em diante. Os meses passados não mudam."
            : "A unidade entra na conta deste mês em diante."}
        </p>
        <FaixaDeErro>{erro}</FaixaDeErro>
        <Button type="submit" carregando={salvando}>
          {id ? "Salvar alterações" : "Criar unidade"}
        </Button>
        {id &&
          (excluindo ? (
            <ConfirmarAcao
              pergunta={`Excluir a unidade ${unidade.numero}?`}
              confirmar="Sim, excluir"
              onConfirmar={() =>
                gravar(() => excluirUnidade(id), "Unidade excluída", "excluir")
              }
              onCancelar={() => setExcluindo(false)}
              ocupado={salvando}
            />
          ) : (
            <Button type="button" variante="perigo" onClick={() => setExcluindo(true)}>
              Excluir unidade
            </Button>
          ))}
      </form>
    </Janela>
  );
}
