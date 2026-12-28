import { NOME_DO_HUB } from "../utils/modulos";

// O círculo com a inicial e o nome do hub (utils/modulos.js)
export default function MarcaDoHub() {
  return (
    <div className="flex items-center gap-2">
      <span
        aria-hidden="true"
        className="flex size-8 items-center justify-center rounded-full bg-ardosia font-bold text-nevoa"
      >
        {NOME_DO_HUB[0]}
      </span>
      {/* translate="no": a tradução automática do navegador não troca o nome */}
      <span
        translate="no"
        className="font-titulo text-[1.2rem] font-medium text-ardosia"
      >
        {NOME_DO_HUB}
      </span>
    </div>
  );
}
