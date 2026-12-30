// Pergunta antes de uma ação que não dá para desfazer pelo botão ao lado
// ("Desativar? ... Não / Sim, desativar"), dentro do próprio formulário.
// No celular as respostas viram botões, para o dedo não errar.
const RESPOSTA =
  "max-md:min-h-11 max-md:flex-1 max-md:rounded-lg max-md:border max-md:px-3";

export default function ConfirmarAcao({
  pergunta,
  confirmar,
  onConfirmar,
  onCancelar,
  ocupado = false,
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-3 rounded-lg bg-erro-fundo p-3 text-sm md:gap-y-2 md:py-2 text-erro">
      <span>{pergunta}</span>
      <div className="flex w-full gap-3 md:w-auto">
        <button
          type="button"
          onClick={onCancelar}
          className={`border-borda font-medium text-grafite ${RESPOSTA}`}
        >
          Não
        </button>
        <button
          type="button"
          onClick={onConfirmar}
          disabled={ocupado}
          className={`border-erro font-semibold ${RESPOSTA}`}
        >
          {confirmar}
        </button>
      </div>
    </div>
  );
}
