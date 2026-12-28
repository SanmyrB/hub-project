import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Send, X } from "lucide-react";
import {
  Button,
  CHAVES,
  gravarLocal,
  lerLocal,
  maiuscula,
  nomeDoMes,
} from "../comum";
import { hoje, linkDoPainel, mesParaAvisar } from "../utils/condominio";
import JanelaMensagem from "./JanelaMensagem";

// "Dezembro fechou": nos primeiros dias do mês, lembra o síndico de avisar.
// Some ao avisar ou fechar; o navegador guarda só o mês já avisado.
export default function LembreteDoMes() {
  const { session, condominio, recarregar } = useOutletContext();
  const chave = CHAVES.mesAvisado(session.user.id);
  const [avisado, setAvisado] = useState(() => lerLocal(chave));
  const [aberta, setAberta] = useState(null); // o mês da mensagem aberta
  const mes = mesParaAvisar({
    dia: hoje(),
    comeca: condominio.comeca_em,
    avisado,
  });

  function guardar(qual) {
    gravarLocal(chave, qual);
    setAvisado(qual);
  }

  return (
    <>
      {mes && (
        <section className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border-2 border-ardosia bg-cartao px-5 py-4">
          <div className="min-w-0 flex-1 basis-56">
            <p className="font-semibold text-ardosia">
              {maiuscula(nomeDoMes(mes))} fechou
            </p>
            <p className="text-sm text-muda">
              Confira se falta lançar algo e avise os moradores.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              className="!w-auto"
              icon={<Send size={16} aria-hidden />}
              onClick={() => setAberta(mes)}
            >
              Avisar os moradores
            </Button>
            <button
              type="button"
              onClick={() => guardar(mes)}
              aria-label="Fechar o lembrete"
              className="rounded-full p-1.5 text-muda transition hover:bg-nevoa"
            >
              <X size={20} />
            </button>
          </div>
        </section>
      )}
      {aberta && (
        <JanelaMensagem
          link={linkDoPainel(condominio.codigo_painel)}
          comeca={condominio.comeca_em}
          mesInicial={aberta}
          onRenovado={recarregar}
          onEnviado={() => guardar(aberta)}
          onFechar={() => setAberta(null)}
        />
      )}
    </>
  );
}
