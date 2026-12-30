import { Link } from "react-router-dom";
import { ROTAS } from "../comum";

// Antes da primeira importação. children: o botão de importar; sem ele, o
// caminho até Atividades
export default function SemAtividades({ children }) {
  return (
    <section className="mt-6 flex flex-col items-start gap-4 rounded-xl border border-borda/60 bg-cartao p-7">
      <div>
        <h2 className="text-xl font-medium">Nenhuma atividade ainda</h2>
        <p className="mt-1 text-muda">
          Exporte as suas atividades do Artia em CSV e importe
          {children ? " aqui" : " em Atividades"}. Os dados ficam só na
          sua conta.
        </p>
      </div>
      {children ?? (
        <Link
          to={ROTAS.trabalhoAtividades}
          className="-my-2 py-2 font-semibold text-ardosia underline underline-offset-4 hover:decoration-2"
        >
          Ir para Atividades
        </Link>
      )}
    </section>
  );
}
