import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import {
  Button,
  Campo,
  ConfirmarAcao,
  FaixaDeErro,
  Janela,
  avisar,
  brl,
  paraCampo,
  useEnvio,
} from "../comum";
import {
  erroDoCondominio,
  excluirConta,
  salvarConta,
} from "../services/condominio";
import { lerValor } from "../utils/condominio";

function Formulario({ conta, categorias, onPronto }) {
  const { id } = conta;
  const [nome, setNome] = useState(conta.nome ?? "");
  const [categoria, setCategoria] = useState(conta.categoria ?? "");
  const [valor, setValor] = useState(conta.valor ? paraCampo(conta.valor) : "");
  const [excluindo, setExcluindo] = useState(false);
  const { salvando, erro, setErro, enviar } = useEnvio();

  const gravar = (acao, texto, verbo) =>
    enviar(
      async () => {
        await acao();
        avisar(texto);
        onPronto();
      },
      (err) => erroDoCondominio(err, verbo),
    );

  function salvar(e) {
    e.preventDefault();
    const v = valor.trim() ? lerValor(valor) : null;
    if (!nome.trim()) return setErro("Informe o nome da conta.");
    if (!categoria.trim()) return setErro("Informe a categoria.");
    if (valor.trim() && v === null)
      return setErro("Informe um valor maior que zero, ou deixe em branco.");
    gravar(
      () => salvarConta({ id, nome, categoria, valor: v }),
      id ? "Alterações salvas" : "Conta criada",
      "salvar a conta",
    );
  }

  return (
    <form onSubmit={salvar} className="flex flex-col gap-4">
      <label>
        <Campo
          label="Nome"
          dica="Os moradores veem este texto. Não escreva nomes de pessoas."
        >
          <input
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            maxLength={40}
            placeholder="Faxineira"
            autoFocus={!id}
            className="campo"
          />
        </Campo>
      </label>
      <label>
        <Campo label="Categoria">
          <input
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            maxLength={40}
            placeholder="Limpeza"
            list="categorias-das-contas"
            className="campo"
          />
        </Campo>
      </label>
      <datalist id="categorias-das-contas">
        {categorias.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
      <label>
        <Campo
          label="Valor (R$)"
          dica="Deixe em branco se muda todo mês, como água e luz."
        >
          <input
            inputMode="decimal"
            placeholder="0,00"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            className="campo"
          />
        </Campo>
      </label>
      <FaixaDeErro>{erro}</FaixaDeErro>
      <Button type="submit" carregando={salvando}>
        {id ? "Salvar alterações" : "Criar conta"}
      </Button>
      {id &&
        (excluindo ? (
          <ConfirmarAcao
            pergunta="Excluir a conta? O que já foi registrado continua."
            confirmar="Sim, excluir"
            onConfirmar={() =>
              gravar(() => excluirConta(id), "Conta excluída", "excluir a conta")
            }
            onCancelar={() => setExcluindo(false)}
            ocupado={salvando}
          />
        ) : (
          <Button
            type="button"
            variante="perigo"
            onClick={() => setExcluindo(true)}
          >
            Excluir conta
          </Button>
        ))}
    </form>
  );
}

// A lista das contas e, no lugar dela, o cadastro de uma. Sem nenhuma, abre
// direto no cadastro.
export default function JanelaContas({ contas, categorias, onFechar, onSalvo }) {
  const [conta, setConta] = useState(contas.length ? null : {});

  return (
    <Janela
      aberto
      titulo={
        !conta ? "Contas do mês" : conta.id ? "Editar conta" : "Nova conta do mês"
      }
      onFechar={onFechar}
      largura="max-w-md"
    >
      {conta ? (
        <Formulario
          key={conta.id ?? "nova"}
          conta={conta}
          categorias={categorias}
          onPronto={() => {
            onSalvo();
            setConta(null);
          }}
        />
      ) : (
        <div className="flex flex-col gap-4">
          <ul className="rounded-xl border border-borda/60">
            {contas.map((c) => (
              <li key={c.id} className="border-t border-borda/40 first:border-t-0">
                <button
                  type="button"
                  onClick={() => setConta(c)}
                  className="flex w-full items-center gap-4 px-4 py-3 text-left transition hover:bg-superficie focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-celeste"
                >
                  <span className="min-w-0 flex-1 break-words font-semibold text-ardosia">
                    {c.nome}
                  </span>
                  <span className="text-sm text-muda">
                    {c.valor ? brl(c.valor) : "O valor muda"}
                  </span>
                  <Pencil size={15} className="shrink-0 text-muda" aria-label="Editar" />
                </button>
              </li>
            ))}
          </ul>
          <Button icon={<Plus size={16} aria-hidden />} onClick={() => setConta({})}>
            Nova conta
          </Button>
        </div>
      )}
    </Janela>
  );
}
