import { useOutletContext } from "react-router-dom";
import { MenuUsuario } from "../comum";

// Título da página, os botões dela e o menu da conta
export default function Topo({ titulo, apoio, children }) {
  const { session } = useOutletContext();
  return (
    <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-4">
      <div className="min-w-0 flex-1">
        <h1 className="text-[1.75rem] font-light leading-tight md:text-[2.25rem]">
          {titulo}
        </h1>
        {apoio && <p className="mt-1 text-muda">{apoio}</p>}
      </div>
      {children && (
        <div className="order-last flex w-full gap-3 sm:order-none sm:w-auto">
          {children}
        </div>
      )}
      <div className="relative">
        <MenuUsuario session={session} soConta />
      </div>
    </header>
  );
}
