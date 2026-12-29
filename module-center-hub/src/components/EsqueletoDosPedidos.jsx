import { Espera } from "../../../module-finance/src/components/Espera";
import { Bloco, PAPEL } from "../../../module-finance/src/components/Esqueletos";
import { vezes } from "../../../module-finance/src/utils/vezes";

// Os pedidos de acesso chegando (pages/pedidos.jsx)
export default function EsqueletoDosPedidos() {
  return (
    <Espera className={`mt-7 ${PAPEL}`}>
      {vezes(3, (i) => (
        <div
          key={i}
          className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-borda/40 px-5 py-4 first-of-type:border-t-0 sm:px-7"
        >
          <div className="min-w-0 flex-1 basis-56">
            <Bloco className="h-4 w-32" />
            <Bloco className="mt-2 h-3.5 w-44" />
          </div>
          <div className="basis-40">
            <Bloco className="h-4 w-20" />
            <Bloco className="mt-2 h-3.5 w-28" />
          </div>
          <div className="flex basis-80 gap-3 sm:justify-end">
            <Bloco className="h-11 w-24" />
            <Bloco className="h-11 w-24" />
          </div>
        </div>
      ))}
    </Espera>
  );
}
