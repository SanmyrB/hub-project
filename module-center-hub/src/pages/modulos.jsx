import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import {
  nomeDaSessao,
  primeiroNome,
} from "../../../module-finance/src/utils/texto";
import DesenhoDoModulo from "../components/DesenhoDoModulo";
import PaginaDoHub from "../components/PaginaDoHub";
import {
  apoioDoModulo,
  ehCondominio,
  liberados,
  rotaDoModulo,
  saudacao,
} from "../utils/modulos";

// Escolher onde entrar (podeEscolher, utils/modulos.js)
export default function Modulos({ session, modulos }) {
  const [oi] = useState(() => saudacao(new Date().getHours()));
  const nome = primeiroNome(nomeDaSessao(session));
  return (
    <PaginaDoHub
      session={session}
      titulo={nome ? `${oi}, ${nome}` : oi}
      apoio="Onde você quer entrar?"
    >
      <div className="mt-7 grid gap-5 md:grid-cols-2">
        {liberados(modulos).map((m) => (
          <Link
            key={m.id}
            to={rotaDoModulo(m)}
            className="flex flex-col rounded-xl border border-borda/60 bg-cartao p-5 transition hover:border-ardosia focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-celeste/60 sm:p-7"
          >
            <DesenhoDoModulo id={ehCondominio(m) ? "condominio" : m.id} />
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
              <h2 className="min-w-0 break-words text-2xl font-medium">
                {m.nome}
              </h2>
              {m.papel && (
                <span className="rounded-full border border-borda px-3 py-0.5 text-sm text-ardosia">
                  {m.papel}
                </span>
              )}
            </div>
            <p className="mt-1.5 flex-1 text-[0.9375rem] text-muda">
              {apoioDoModulo(m)}
            </p>
            <span className="mt-5 inline-flex items-center gap-2 font-semibold text-ardosia">
              Abrir <ArrowRight size={18} aria-hidden />
            </span>
          </Link>
        ))}
      </div>
    </PaginaDoHub>
  );
}
