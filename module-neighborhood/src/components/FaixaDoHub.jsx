import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, LayoutGrid } from "lucide-react";
import { Button, FaixaDeErro, MarcaDoHub, NOME_DO_HUB, ROTAS, useEnvio } from "../comum";
import {
  erroDoCondominio,
  guardarPainel,
  situacaoDoPainel,
  tirarPainel,
} from "../services/condominio";

// No alto do painel dos moradores, só para quem já entrou na conta: guardar
// o condomínio no hub ou tirar. onMudou: lê os módulos de novo (App.jsx)
export default function FaixaDoHub({ codigo, onMudou }) {
  const [situacao, setSituacao] = useState(null);
  const { salvando, erro, enviar } = useEnvio();

  useEffect(() => {
    let ativo = true;
    situacaoDoPainel(codigo).then(
      (s) => ativo && setSituacao(s),
      // Sem resposta, fica só o painel: a faixa é um extra
      (err) => console.error(err),
    );
    return () => {
      ativo = false;
    };
  }, [codigo]);

  if (!situacao) return null;
  const mudar = (acao, nova) =>
    enviar(
      async () => {
        await acao(codigo);
        setSituacao(nova);
        await onMudou();
      },
      (err) => erroDoCondominio(err, "salvar"),
    );

  return (
    <div className="border-b border-borda/50 bg-cartao px-4 py-3 md:px-16">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3">
        <Link to={ROTAS.entrada}>
          <MarcaDoHub />
        </Link>
        {situacao === "guardado" ? (
          <span className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1.5 text-muda">
              <Check size={16} aria-hidden />
              Guardado
            </span>
            <button
              type="button"
              disabled={salvando}
              onClick={() => mudar(tirarPainel, "livre")}
              className="font-semibold text-ardosia underline underline-offset-4 disabled:opacity-50"
            >
              Tirar do meu {NOME_DO_HUB}
            </button>
          </span>
        ) : (
          <Button
            className="!w-auto !py-2 text-sm"
            icon={<LayoutGrid size={16} aria-hidden />}
            carregando={salvando}
            onClick={() => mudar(guardarPainel, "guardado")}
          >
            Guardar no meu {NOME_DO_HUB}
          </Button>
        )}
        <FaixaDeErro className="w-full">{erro}</FaixaDeErro>
      </div>
    </div>
  );
}
