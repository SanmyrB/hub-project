import { useContext } from "react";
import { Link } from "react-router-dom";
import { Briefcase, Building2, Check, ChevronsUpDown } from "lucide-react";
import Flutuante from "../../../module-finance/src/components/Flutuante";
import usePopover from "../../../module-finance/src/hooks/usePopover";
import { ModulosDaPessoa } from "../utils/contexto";
import { ehCondominio, liberados, rotaDoModulo } from "../utils/modulos";

const simbolo = (modulo) => {
  if (ehCondominio(modulo)) return <Building2 size={16} />;
  if (modulo.id === "trabalho") return <Briefcase size={16} />;
  return modulo.nome[0];
};

const Bola = ({ modulo }) => (
  <span
    aria-hidden="true"
    className="flex size-[1.875rem] shrink-0 items-center justify-center rounded-full bg-ardosia text-sm font-semibold text-cartao"
  >
    {simbolo(modulo)}
  </span>
);

const NOME = "min-w-0 flex-1 truncate text-left font-titulo text-[1.2rem] font-medium text-ardosia lg:text-[1.0625rem] xl:text-[1.2rem]";

// O nome do módulo no alto do menu lateral. Para quem tem mais de um, é o
// botão que troca direto, sem passar pelo hub (prévia 46).
// atual: o id do módulo aberto; reserva: o que mostrar se a lista não veio
export default function TrocarModulo({ atual, reserva = null }) {
  const { aberto, setAberto, caixa } = usePopover();
  const meus = liberados(useContext(ModulosDaPessoa));
  const este = meus.find((m) => m.id === atual);
  if (!este) return reserva;
  if (meus.length === 1)
    return (
      <div className="flex min-w-0 items-center gap-2.5 px-2.5">
        <Bola modulo={este} />
        <span translate="no" className={NOME}>
          {este.nome}
        </span>
      </div>
    );
  return (
    <div ref={caixa} className="relative min-w-0 flex-1">
      <button
        type="button"
        onClick={() => setAberto((a) => !a)}
        aria-expanded={aberto}
        aria-label={`${este.nome}: trocar de módulo`}
        className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 transition hover:bg-superficie focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-celeste/60 ${
          aberto ? "bg-superficie" : ""
        }`}
      >
        <Bola modulo={este} />
        <span translate="no" className={NOME}>
          {este.nome}
        </span>
        <ChevronsUpDown size={18} className="shrink-0 text-muda" aria-hidden />
      </button>
      {aberto && (
        <Flutuante className="entra-menu absolute inset-x-0 top-full z-10 mt-2 origin-top rounded-2xl bg-cartao p-2 shadow-xl">
          <ul>
          {meus.map((m) => (
            <li key={m.id}>
              <Link
                to={rotaDoModulo(m)}
                onClick={() => setAberto(false)}
                aria-current={m.id === atual || undefined}
                className={`flex items-center gap-2.5 rounded-lg p-2 transition hover:bg-superficie ${
                  m.id === atual ? "bg-superficie font-semibold text-ardosia" : ""
                }`}
              >
                <Bola modulo={m} />
                <span className="min-w-0 flex-1">
                  <span translate="no" className="block truncate">
                    {m.nome}
                  </span>
                  {m.papel && (
                    <span className="block text-sm text-muda">{m.papel}</span>
                  )}
                </span>
                {m.id === atual && <Check size={18} aria-hidden />}
              </Link>
            </li>
          ))}
          </ul>
        </Flutuante>
      )}
    </div>
  );
}
