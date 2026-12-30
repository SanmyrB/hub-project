import { useState } from "react";
import { Button, ConfirmarAcao, FaixaDeErro } from "../comum";

// O formulário das janelas: valida, salva, mostra o erro e os botões.
// validar: devolve a mensagem do que falta, ou "". onSalvar e excluir.acao
// podem falhar: a janela fica aberta. excluir (opcional): { rotulo, pergunta,
// acao }.
export default function Formulario({
  validar,
  onSalvar,
  onFechar,
  excluir,
  children,
}) {
  const [ocupado, setOcupado] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState("");

  async function fazer(acao, falha) {
    setOcupado(true);
    setErro("");
    try {
      await acao();
    } catch (err) {
      console.error(err);
      setErro(falha);
      setOcupado(false);
    }
  }
  function enviar(e) {
    e.preventDefault();
    const falta = validar?.();
    if (falta) return setErro(falta);
    fazer(onSalvar, "Não foi possível salvar. Tente de novo.");
  }

  return (
    <form onSubmit={enviar} noValidate className="grid gap-4">
      {children}
      <FaixaDeErro>{erro}</FaixaDeErro>
      {excluindo ? (
        <ConfirmarAcao
          pergunta={excluir.pergunta}
          confirmar="Sim, excluir"
          ocupado={ocupado}
          onConfirmar={() =>
            fazer(excluir.acao, "Não foi possível excluir. Tente de novo.")
          }
          onCancelar={() => setExcluindo(false)}
        />
      ) : (
        <div className="mt-1 flex flex-wrap justify-end gap-3">
          {excluir && (
            <Button
              type="button"
              variante="perigo"
              className="mr-auto !w-auto"
              onClick={() => setExcluindo(true)}
            >
              {excluir.rotulo}
            </Button>
          )}
          <Button
            type="button"
            variante="fantasma"
            className="!w-auto border border-borda"
            onClick={onFechar}
          >
            Cancelar
          </Button>
          <Button type="submit" className="!w-auto" carregando={ocupado}>
            Salvar
          </Button>
        </div>
      )}
    </form>
  );
}
