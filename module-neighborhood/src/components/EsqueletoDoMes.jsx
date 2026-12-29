import { Bloco, Espera, PAPEL, vezes } from "../comum";

const Claro = ({ className }) => (
  <span
    aria-hidden="true"
    className={`block max-w-full animate-pulse rounded-md bg-cartao/25 ${className}`}
  />
);

// O mês do síndico chegando: a faixa do caixa e as unidades (pages/mes.jsx)
export default function EsqueletoDoMes() {
  return (
    <Espera className="mt-5">
      <div className="rounded-2xl bg-ardosia p-6">
        <Claro className="h-9 w-64" />
        <div className="mt-5 flex flex-wrap gap-x-12 gap-y-4">
          {vezes(3, (i) => (
            <div key={i}>
              <Claro className="h-4 w-16" />
              <Claro className="mt-2 h-6 w-28" />
            </div>
          ))}
        </div>
      </div>
      <Bloco className="mt-9 h-6 w-56" />
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {vezes(12, (i) => (
          <div key={i} className={`${PAPEL} px-4 py-3`}>
            <Bloco className="h-5 w-12" />
            <Bloco className="mt-2.5 h-4 w-24" />
          </div>
        ))}
      </div>
    </Espera>
  );
}
