import { useEffect, useState } from "react";
import { Copy, Send } from "lucide-react";
import {
  Button,
  EsqueletoDeLinhas,
  FaixaDeErro,
  Janela,
  SeletorMes,
  useCopiar,
} from "../comum";
import useMes from "../hooks/useMes";
import { erroDoCondominio, renovarLink } from "../services/condominio";
import {
  comTaxa,
  hoje,
  linkDoWhatsApp,
  mensagemDoMes,
  mesAtual,
} from "../utils/condominio";

function Texto({ inicial, onEnviado }) {
  const [texto, setTexto] = useState(inicial);
  const [erro, setErro] = useState("");
  const { copiado, copiar } = useCopiar();
  return (
    <>
      <textarea
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        rows={9}
        aria-label="Mensagem"
        className="campo h-auto resize-y py-3"
      />
      <FaixaDeErro>{erro}</FaixaDeErro>
      <div className="grid gap-3 sm:grid-cols-2">
        <Button
          variante="fantasma"
          className="border border-borda"
          icon={<Copy size={16} aria-hidden />}
          onClick={() =>
            copiar(texto).then(onEnviado, () =>
              setErro("Não deu para copiar. Selecione o texto e copie à mão."),
            )
          }
        >
          {copiado ? "Copiado" : "Copiar"}
        </Button>
        <a
          href={linkDoWhatsApp(texto)}
          onClick={onEnviado}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-ardosia px-4 py-2.5 font-semibold text-cartao transition hover:bg-ardosia-forte focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-celeste/60"
        >
          <Send size={16} aria-hidden />
          Abrir no WhatsApp
        </a>
      </div>
    </>
  );
}

// Mensagem pronta para o síndico enviar. O app não envia nada sozinho: abre
// o WhatsApp com o texto, e a pessoa escolhe para quem vai. Abrir a janela já
// renova o link por 30 dias: ele nunca sai vencido na mensagem.
// onRenovado: lê o condomínio de novo; onEnviado: copiou ou abriu o WhatsApp
export default function JanelaMensagem({
  link,
  comeca,
  mesInicial,
  onFechar,
  onRenovado,
  onEnviado,
}) {
  const [mes, setMes] = useState(mesInicial ?? mesAtual);
  const { dados, erro } = useMes(mes);
  const [erroDoLink, setErroDoLink] = useState("");
  useEffect(() => {
    renovarLink()
      .then(onRenovado)
      .catch((err) => {
        console.error(err);
        setErroDoLink(erroDoCondominio(err, "renovar o link"));
      });
  }, [onRenovado]);
  const [ano, m] = mes.split("-").map(Number);
  return (
    <Janela aberto titulo="Avisar os moradores" onFechar={onFechar}>
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muda">
          O texto já vem pronto com os números do mês. Mude o que quiser.
        </p>
        <div className="flex">
          <SeletorMes
            ano={ano}
            mes={m}
            min={comeca}
            max={mesAtual()}
            onChange={(a, n) => setMes(`${a}-${String(n).padStart(2, "0")}`)}
          />
        </div>
        <FaixaDeErro>{erro || erroDoLink}</FaixaDeErro>
        {dados ? (
          <Texto
            key={mes}
            onEnviado={onEnviado}
            inicial={mensagemDoMes({
              mes,
              entrou: dados.entrou,
              saiu: dados.saiu,
              caixa: dados.caixa,
              saidas: comTaxa(
                dados.movimentos.filter((x) => x.tipo === "saida"),
                dados.taxa,
              ),
              link,
              ate: mes === mesAtual() ? hoje() : null,
            })}
          />
        ) : (
          !erro && <EsqueletoDeLinhas />
        )}
      </div>
    </Janela>
  );
}
