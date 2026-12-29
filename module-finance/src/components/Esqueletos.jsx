import Esqueleto from "./Esqueleto";
import { Espera } from "./Espera";
import { vezes } from "../utils/vezes";

// Esqueletos com a forma do que vai chegar, para nada pular de lugar
// (prévia 73). Os de uma tela só ficam ao lado dela.
export const Bloco = ({ className }) => (
  <Esqueleto className={`!block ${className}`} />
);
export const PAPEL = "rounded-xl border border-borda/60 bg-cartao";

// Listas: nome e apoio à esquerda, valor à direita
export function EsqueletoDeLinhas({ linhas = 3, className = PAPEL }) {
  return (
    <Espera className={className}>
      {vezes(linhas, (i) => (
        <div
          key={i}
          className="flex items-center gap-4 border-t border-borda/40 px-5 py-3 first-of-type:border-t-0"
        >
          <div className="min-w-0 flex-1">
            <Bloco className={`h-4 ${["w-28", "w-36", "w-24"][i % 3]}`} />
            <Bloco className="mt-2 h-3 w-40" />
          </div>
          <Bloco className="h-4 w-16" />
        </div>
      ))}
    </Espera>
  );
}

const Pagina = () => (
  <>
    <div className="flex justify-between gap-4">
      <Bloco className="h-9 w-56" />
      <Bloco className="size-10 shrink-0 !rounded-full" />
    </div>
    <Bloco className="mt-8 h-32 w-full !rounded-xl" />
    <div className="mt-6 grid gap-5 sm:grid-cols-2">
      <Bloco className="h-44 w-full !rounded-xl" />
      <Bloco className="h-44 w-full !rounded-xl" />
    </div>
  </>
);

// Uma página, com o menu já na tela
export const EsqueletoDaPagina = () => (
  <Espera className="mx-auto w-full max-w-screen-2xl p-4 md:p-6 lg:p-8 2xl:p-12">
    <Pagina />
  </Espera>
);

// Um módulo inteiro abrindo: o menu (embaixo no celular) e a página
export const EsqueletoDaCasca = () => (
  <Espera className="flex min-h-screen bg-nevoa">
    <div className="hidden w-56 shrink-0 border-r border-borda/55 bg-cartao px-7 py-7 lg:block xl:w-64">
      <Bloco className="mb-9 h-7 w-32" />
      {["w-14", "w-24", "w-20", "w-16", "w-28"].map((largura) => (
        <div key={largura} className="mb-5 flex items-center gap-3">
          <Bloco className="size-[1.125rem]" />
          <Bloco className={`h-4 ${largura}`} />
        </div>
      ))}
    </div>
    <div className="min-w-0 flex-1 p-4 md:p-6 lg:p-8 2xl:p-12">
      <Pagina />
    </div>
    <div className="fixed inset-x-0 bottom-0 h-[calc(4rem+env(safe-area-inset-bottom))] border-t border-borda/60 bg-cartao lg:hidden" />
  </Espera>
);

export const EsqueletoDaCarteira = () => (
  <Espera className="grid items-stretch gap-8 lg:grid-cols-[1.55fr_1fr]">
    <div>
      <Bloco className="mb-5 mt-1 h-6 w-36" />
      <div className={`${PAPEL} grid items-center gap-8 px-6 py-7 md:px-8 xl:grid-cols-[minmax(0,24rem)_1fr]`}>
        <Bloco className="aspect-[1.6] w-full max-w-96 !rounded-xl" />
        <div>
          <Bloco className="h-4 w-40" />
          <Bloco className="mt-3 h-8 w-44" />
          <Bloco className="mt-4 h-1 w-full" />
          <Bloco className="mt-3 h-4 w-48" />
        </div>
      </div>
    </div>
    <div>
      <Bloco className="mb-5 mt-1 h-6 w-40" />
      <div className={`${PAPEL} px-6 py-5`}>
        <Bloco className="h-4 w-28" />
        <Bloco className="mt-3 h-8 w-40" />
        {vezes(4, (i) => (
          <div
            key={i}
            className="mt-4 flex justify-between border-t border-borda/30 pt-4"
          >
            <Bloco className="h-4 w-28" />
            <Bloco className="h-4 w-20" />
          </div>
        ))}
      </div>
    </div>
  </Espera>
);

export const EsqueletoDasMetas = () => (
  <Espera className="grid items-stretch gap-7 lg:grid-cols-[1.25fr_1fr]">
    {vezes(2, (i) => (
      <div key={i} className={`${PAPEL} px-6 py-6 md:px-7`}>
        <Bloco className="h-5 w-44" />
        <Bloco className="mt-5 h-8 w-52" />
        <Bloco className="mt-5 h-1 w-full" />
        <Bloco className="mt-4 h-4 w-72" />
        <div className="mt-5 grid grid-cols-3 gap-3 border-t border-borda/40 pt-4">
          {vezes(3, (j) => (
            <div key={j}>
              <Bloco className="h-3 w-16" />
              <Bloco className="mt-2 h-4 w-20" />
            </div>
          ))}
        </div>
      </div>
    ))}
  </Espera>
);
