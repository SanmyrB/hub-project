import { useState } from "react";
import {
  Button,
  Campo,
  ConfirmarAcao,
  FaixaDeErro,
  Janela,
  avisar,
  paraCampo,
  useEnvio,
} from "../comum";
import {
  erroDoCondominio,
  excluirMovimento,
  salvarMovimento,
} from "../services/condominio";
import { hoje, lerValor } from "../utils/condominio";
import CampoData from "./CampoData";

const TEXTOS = {
  saida: {
    nova: "Nova saída",
    editar: "Editar saída",
    botao: "Registrar saída",
    feito: "Saída registrada",
    excluida: "Saída excluída",
    exemplo: "Limpeza",
    dica: "Os moradores veem este texto. Não escreva nomes.",
  },
  entrada: {
    nova: "Nova entrada",
    editar: "Editar entrada",
    botao: "Registrar entrada",
    feito: "Entrada registrada",
    excluida: "Entrada excluída",
    exemplo: "Rendimento",
    dica: "Só você vê este texto. O valor do condomínio não entra aqui: marque a unidade como paga.",
  },
};

function Formulario({ movimento, categorias, comeca, dataInicial, onFechar, onSalvo }) {
  const { id, tipo } = movimento;
  const t = TEXTOS[tipo];
  const [valor, setValor] = useState(id ? paraCampo(movimento.valor) : "");
  const [categoria, setCategoria] = useState(movimento.categoria ?? "");
  const [descricao, setDescricao] = useState(movimento.descricao ?? "");
  const [data, setData] = useState(movimento.data ?? dataInicial ?? hoje());
  const [excluindo, setExcluindo] = useState(false);
  const { salvando, erro, setErro, enviar } = useEnvio();

  function terminar(texto) {
    avisar(texto);
    onSalvo();
    onFechar();
  }

  function salvar(e) {
    e.preventDefault();
    const v = lerValor(valor);
    if (v === null) return setErro("Informe um valor maior que zero.");
    if (!categoria.trim()) return setErro("Informe a categoria.");
    enviar(
      async () => {
        await salvarMovimento({ id, tipo, categoria, descricao, valor: v, data });
        terminar(id ? "Alterações salvas" : t.feito);
      },
      (err) => erroDoCondominio(err, "salvar"),
    );
  }

  const excluir = () =>
    enviar(
      async () => {
        await excluirMovimento(id);
        terminar(t.excluida);
      },
      (err) => erroDoCondominio(err, "excluir"),
    );

  return (
    <form onSubmit={salvar} className="flex flex-col gap-4">
      <label>
        <Campo label="Valor (R$)">
          <input
            inputMode="decimal"
            placeholder="0,00"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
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
            placeholder={t.exemplo}
            list="categorias-do-condominio"
            className="campo"
          />
        </Campo>
      </label>
      <datalist id="categorias-do-condominio">
        {categorias.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
      <label>
        <Campo label="Descrição (opcional)" dica={t.dica}>
          <input
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            maxLength={120}
            className="campo"
          />
        </Campo>
      </label>
      <CampoData label="Data" valor={data} onMudar={setData} min={comeca} />
      <FaixaDeErro>{erro}</FaixaDeErro>
      <Button type="submit" carregando={salvando}>
        {id ? "Salvar alterações" : t.botao}
      </Button>
      {id &&
        (excluindo ? (
          <ConfirmarAcao
            pergunta="Excluir? Não dá para desfazer."
            confirmar="Sim, excluir"
            onConfirmar={excluir}
            onCancelar={() => setExcluindo(false)}
            ocupado={salvando}
          />
        ) : (
          <Button type="button" variante="perigo" onClick={() => setExcluindo(true)}>
            Excluir
          </Button>
        ))}
    </form>
  );
}

// movimento: { tipo } para um novo, ou o registro para editar
export default function JanelaMovimento({ movimento, onFechar, ...resto }) {
  const t = TEXTOS[movimento.tipo];
  return (
    <Janela
      aberto
      titulo={movimento.id ? t.editar : t.nova}
      onFechar={onFechar}
      largura="max-w-md"
    >
      <Formulario movimento={movimento} onFechar={onFechar} {...resto} />
    </Janela>
  );
}
