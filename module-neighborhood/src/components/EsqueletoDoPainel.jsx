import { Bloco, Espera, vezes } from "../comum";

// O painel dos moradores chegando (pages/painel.jsx)
export default function EsqueletoDoPainel() {
  return (
    <Espera className="min-h-screen bg-nevoa px-4 py-6 md:px-16">
      <div className="mx-auto max-w-4xl">
        <div className="flex justify-between gap-4">
          <Bloco className="h-7 w-44" />
          <Bloco className="h-7 w-32" />
        </div>
        <Bloco className="mt-9 h-10 w-full" />
        <Bloco className="mt-2 h-10 w-2/3" />
        <div className="mt-7 flex flex-wrap gap-x-12 gap-y-4">
          {vezes(3, (i) => (
            <div key={i}>
              <Bloco className="h-4 w-16" />
              <Bloco className="mt-2 h-6 w-28" />
            </div>
          ))}
        </div>
        <Bloco className="mt-10 h-6 w-56" />
        {["w-full", "w-2/3", "w-1/2", "w-1/3"].map((largura) => (
          <div key={largura} className="mt-5">
            <Bloco className="h-4 w-40" />
            <Bloco className={`mt-2 h-3 ${largura}`} />
          </div>
        ))}
      </div>
    </Espera>
  );
}
