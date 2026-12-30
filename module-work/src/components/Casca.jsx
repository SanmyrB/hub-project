import { NavLink } from "react-router-dom";
import { LinksLegais, TrocarModulo } from "../comum";
import { ABAS, CONFIGURACOES } from "./menu";

function Item({ rota, rotulo, icone: Icone }) {
  return (
    <NavLink
      to={rota}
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

// O módulo é só para computador: em janela estreita o menu vai para cima
export default function Casca({ children }) {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <aside className="z-20 flex shrink-0 flex-col border-b border-borda/55 bg-cartao px-4 py-4 lg:sticky lg:top-0 lg:h-screen lg:w-56 lg:border-b-0 lg:border-r lg:py-6 xl:w-64">
        <div className="mb-3 flex items-center lg:mb-6">
          <TrocarModulo atual="trabalho" />
        </div>
        <nav aria-label="Trabalho" className="flex gap-1 lg:flex-1 lg:flex-col">
          {ABAS.map((item) => (
            <Item key={item.rota} {...item} />
          ))}
          <div className="mx-2.5 my-2 hidden border-t border-borda/45 lg:block" />
          <Item {...CONFIGURACOES} />
        </nav>
        <LinksLegais
          className="hidden flex-col gap-1 px-1 text-xs text-muda lg:flex"
          classeDoLink="hover:text-ardosia hover:underline"
        />
      </aside>
      <main className="min-w-0 flex-1 bg-nevoa px-4 py-6 md:px-10 md:py-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
