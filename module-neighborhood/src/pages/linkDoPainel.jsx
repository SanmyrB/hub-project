import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { CalendarClock, Copy, ExternalLink, RefreshCw, Send } from "lucide-react";
import {
  Button,
  Campo,
  ConfirmarAcao,
  FaixaDeErro,
  avisar,
  dataBR,
  useCopiar,
  useEnvio,
} from "../comum";
import JanelaMensagem from "../components/JanelaMensagem";
import Topo from "../components/Topo";
import {
  erroDoCondominio,
  renovarLink,
  trocarLink,
} from "../services/condominio";
import { hoje, linkDoPainel } from "../utils/condominio";

// Aba "Painel dos moradores" do síndico: o link, e não o painel em si
export default function LinkDoPainel() {
  const { condominio, recarregar } = useOutletContext();
  const link = linkDoPainel(condominio.codigo_painel);
  const [avisando, setAvisando] = useState(false);
  const [trocando, setTrocando] = useState(false);
  const { copiado, copiar } = useCopiar();
  const { salvando, erro, setErro, enviar } = useEnvio();

  const trocar = () =>
    enviar(
      async () => {
        await trocarLink();
        await recarregar();
        setTrocando(false);
        avisar("Link trocado");
      },
      (err) => erroDoCondominio(err, "trocar o link"),
    );

  const renovar = () =>
    enviar(
      async () => {
        await renovarLink();
        await recarregar();
        avisar("Link renovado");
      },
      (err) => erroDoCondominio(err, "renovar o link"),
    );
  const vence = condominio.link_vence_em;

  const claro =
    "inline-flex items-center justify-center gap-2 rounded-lg border border-borda px-4 py-2.5 font-semibold text-ardosia transition hover:bg-celeste/25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-celeste/60";

  return (
    <>
      <Topo
        titulo="Painel dos moradores"
        apoio="Quem tem o link vê os totais e os gastos, sem login. Atrasos e unidades nunca aparecem."
      />
      <section className="mt-6 flex max-w-2xl flex-col gap-3 rounded-xl border border-borda/60 bg-cartao p-6">
        <label>
          <Campo label="Link do painel">
            <input
              readOnly
              value={link}
              onFocus={(e) => e.target.select()}
              className="campo"
            />
          </Campo>
        </label>
        {vence && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-superficie px-4 py-3">
            <p className="flex items-center gap-2">
              <CalendarClock size={18} className="shrink-0" aria-hidden />
              {vence < hoje() ? "Venceu em" : "Vale até"} {dataBR(vence)}
            </p>
            <button
              type="button"
              onClick={renovar}
              disabled={salvando}
              className="-my-2.5 min-h-11 font-semibold text-ardosia underline underline-offset-4 disabled:opacity-50 lg:my-0 lg:min-h-0"
            >
              Renovar por 30 dias
            </button>
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            className={claro}
            onClick={() =>
              copiar(link).catch(() =>
                setErro("Não deu para copiar. Selecione o link e copie à mão."),
              )
            }
          >
            <Copy size={16} aria-hidden />
            {copiado ? "Copiado" : "Copiar o link"}
          </button>
          <a href={link} target="_blank" rel="noopener noreferrer" className={claro}>
            <ExternalLink size={16} aria-hidden />
            Ver como morador
          </a>
        </div>
        <Button icon={<Send size={16} aria-hidden />} onClick={() => setAvisando(true)}>
          Avisar os moradores
        </Button>
        <p className="text-sm text-muda">
          Avisar também renova o link por 30 dias.
        </p>
        <FaixaDeErro>{erro}</FaixaDeErro>
        <div className="mt-2 border-t border-borda/40 pt-4 text-sm">
          {trocando ? (
            <ConfirmarAcao
              pergunta="Trocar o link? O antigo para de funcionar, e os moradores vão precisar do novo."
              confirmar="Sim, trocar"
              onConfirmar={trocar}
              onCancelar={() => setTrocando(false)}
              ocupado={salvando}
            />
          ) : (
            <p className="flex items-center gap-2">
              <RefreshCw size={16} className="shrink-0" aria-hidden />
              <span>
                <button
                  type="button"
                  onClick={() => setTrocando(true)}
                  className="font-semibold text-ardosia underline underline-offset-4"
                >
                  Trocar o link
                </button>{" "}
                se ele chegou a quem não devia. O antigo para de funcionar.
              </span>
            </p>
          )}
        </div>
      </section>
      {avisando && (
        <JanelaMensagem
          link={link}
          comeca={condominio.comeca_em}
          onRenovado={recarregar}
          onFechar={() => setAvisando(false)}
        />
      )}
    </>
  );
}
