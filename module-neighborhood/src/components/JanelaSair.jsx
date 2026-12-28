import { useState } from "react";
import { Button, Campo, FaixaDeErro, Janela, useEnvio } from "../comum";
import { erroDoCondominio, sairDoModulo } from "../services/condominio";
import { mesmoNome } from "../utils/condominio";

const Opcao = ({ marcada, onMarcar, nome, children }) => (
  <label
    className={`flex cursor-pointer gap-3 rounded-xl border p-4 ${
      marcada ? "border-ardosia ring-1 ring-ardosia" : "border-borda"
    }`}
  >
    <input
      type="radio"
      name="sair-do-modulo"
      checked={marcada}
      onChange={onMarcar}
      className="mt-1 size-4 shrink-0 accent-ardosia"
    />
    <span>
      <span className="block font-semibold text-ardosia">{nome}</span>
      <span className="mt-0.5 block text-sm text-muda">{children}</span>
    </span>
  </label>
);

// onSaiu: lê os módulos de novo; sem este, o App.jsx leva para outra tela
export default function JanelaSair({ condominio, onFechar, onSaiu }) {
  const [apagar, setApagar] = useState(false);
  const [nome, setNome] = useState("");
  const { salvando, erro, enviar } = useEnvio();

  function sair(e) {
    e.preventDefault();
    enviar(
      async () => {
        await sairDoModulo({ apagar, nome });
        await onSaiu();
      },
      (err) => erroDoCondominio(err, "sair do módulo"),
    );
  }

  return (
    <Janela
      aberto
      titulo="Sair deste módulo"
      onFechar={onFechar}
      largura="max-w-md"
    >
      <form onSubmit={sair} className="flex flex-col gap-4">
        <Opcao
          marcada={!apagar}
          onMarcar={() => setApagar(false)}
          nome="Guardar os dados"
        >
          Para voltar, peça o acesso de novo. Tudo volta como estava.
        </Opcao>
        <Opcao marcada={apagar} onMarcar={() => setApagar(true)} nome="Apagar tudo">
          Unidades, pagamentos, entradas e saídas são apagados para sempre.
        </Opcao>
        <p className="text-sm text-muda">
          Nos dois casos, o link dos moradores para de funcionar.
        </p>
        {apagar && (
          <label>
            <Campo
              label="Para confirmar, escreva o nome do condomínio"
              dica={condominio.nome}
            >
              <input
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                autoComplete="off"
                className="campo"
              />
            </Campo>
          </label>
        )}
        <FaixaDeErro>{erro}</FaixaDeErro>
        <Button
          type="submit"
          variante={apagar ? "perigoCheio" : "primario"}
          carregando={salvando}
          disabled={apagar && !mesmoNome(nome, condominio.nome)}
        >
          {apagar ? "Sair e apagar tudo" : "Sair e guardar os dados"}
        </Button>
      </form>
    </Janela>
  );
}
