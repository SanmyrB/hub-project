import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { LinksLegais, TrocarModulo } from "../comum";
import { ABAS, CONFIGURACOES } from "./menu";

function Item({ rota, rotulo, icone: Icone, onNavegar }) {
  return (
    <NavLink
      to={rota}
      onClick={onNavegar}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-lg px-3 py-[0.5625rem] text-[0.9375rem] transition ${
          isActive
            ? "bg-superficie font-semibold text-ardosia shadow-[inset_3px_0_0_rgb(var(--cor-ardosia))]"
            : "text-grafite hover:bg-superficie hover:text-ardosia"
        }`
      }
    >
      <Icone size={18} aria-hidden />
      {rotulo}
    </NavLink>
  );
}

const aba = (ativo) =>
  `flex h-16 w-full flex-col items-center justify-center gap-1 text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-celeste ${
    ativo ? "font-semibold text-ardosia" : "text-muda hover:text-ardosia"
  }`;

// Barra lateral no computador; no celular, as abas embaixo e o "Mais", que
// abre a mesma barra (configurações e troca de módulo), como no A Par
export default function Casca({ children }) {
  const [aberto, setAberto] = useState(false);
  const { pathname } = useLocation();
  const fechar = () => setAberto(false);

  useEffect(() => {
    if (!aberto) return;
    const esc = (e) => e.key === "Escape" && setAberto(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [aberto]);

  return (
    <div className="flex min-h-screen">
      <nav
        aria-label="Abas"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-borda/60 bg-cartao pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-4">
          {ABAS.map(({ rota, rotulo, curto, icone: Icone }) => (
            <li key={rota}>
              <NavLink to={rota} className={({ isActive }) => aba(isActive)}>
                <Icone size={20} aria-hidden />
                {curto ?? rotulo}
              </NavLink>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => setAberto(true)}
              aria-expanded={aberto}
              aria-controls="menu-do-condominio"
              className={aba(pathname === CONFIGURACOES.rota)}
            >
              <Menu size={20} aria-hidden />
              Mais
            </button>
          </li>
        </ul>
      </nav>

      <div
        aria-hidden="true"
        onClick={fechar}
        className={`fixed inset-0 z-40 bg-grafite/40 transition-opacity lg:hidden ${
          aberto ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        id="menu-do-condominio"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r border-borda/55 bg-cartao px-4 py-6 shadow-md transition-[transform,visibility] duration-200 lg:visible lg:sticky lg:top-0 lg:h-screen lg:w-56 lg:translate-x-0 lg:shadow-none xl:w-64 ${
          aberto ? "translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="mb-6 flex items-center justify-between gap-2">
          <TrocarModulo atual="condominio" />
          <button
            type="button"
            onClick={fechar}
            aria-label="Fechar menu"
            className="rounded-full p-1.5 text-muda transition hover:bg-nevoa lg:hidden"
          >
            <X size={20} />
          </button>
        </div>
        <nav aria-label="Condomínio" className="flex flex-1 flex-col gap-1">
          {ABAS.map((item) => (
            <Item key={item.rota} {...item} onNavegar={fechar} />
          ))}
          <div className="mx-2.5 my-2 border-t border-borda/45" />
          <Item {...CONFIGURACOES} onNavegar={fechar} />
        </nav>
        <LinksLegais
          className="flex flex-col gap-1 px-1 text-xs text-muda"
          classeDoLink="hover:text-ardosia hover:underline"
        />
      </aside>

      <main className="min-w-0 flex-1 bg-nevoa px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-6 md:px-10 lg:pb-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
