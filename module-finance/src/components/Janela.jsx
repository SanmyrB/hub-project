import { useEffect, useEffectEvent } from "react";
import { X } from "lucide-react";
import Flutuante from "./Flutuante";

// Janelas abertas, da de baixo para a de cima: o Esc fecha só a de cima
// (uma janela pode abrir outra, como Categorias abre Nova categoria)
const abertas = [];

// Moldura de todas as janelas: fundo escurecido, título, botão de fechar e
// Esc fecha. Clicar fora NÃO fecha (em nenhuma janela do app): um clique sem
// querer fazia perder o que foi digitado. largura: classe max-w-* (padrão
// max-w-lg). subtitulo (opcional): linha embaixo do título. icone
// (opcional): desenho antes do título. O conteúdo só
// existe com a janela aberta: o formulário começa do zero a cada vez que ela
// abre.
export default function Janela({
  aberto,
  titulo,
  subtitulo,
  icone,
  onFechar,
  largura = "max-w-lg",
  children,
}) {
  // Sem onFechar nas dependências: um onFechar novo a cada desenho não tira
  // a janela do lugar na pilha (nem a põe por cima de uma aberta depois)
  const fechar = useEffectEvent(() => onFechar());
  useEffect(() => {
    if (!aberto) return;
    const eu = {};
    abertas.push(eu);
    const esc = (e) => e.key === "Escape" && abertas.at(-1) === eu && fechar();
    window.addEventListener("keydown", esc);
    // A página de trás não rola com a janela aberta (no celular, o dedo
    // arrastava a página junto)
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", esc);
      abertas.splice(abertas.indexOf(eu), 1);
      if (!abertas.length) document.documentElement.style.overflow = "";
    };
  }, [aberto]);

  if (!aberto) return null;

  return (
    <Flutuante
      className="entra-fundo fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:backdrop-blur-sm sm:items-center sm:p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        className={`entra-janela max-h-[95vh] w-full supports-[height:100dvh]:max-h-[95dvh] ${largura} overflow-y-auto overflow-x-hidden overscroll-contain rounded-t-2xl bg-cartao p-6 shadow-xl sm:rounded-2xl`}
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="flex items-center gap-2.5 text-xl font-medium text-ardosia">
              {icone}
              {titulo}
            </h2>
            {subtitulo}
          </div>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar"
            className="-m-2 rounded-full p-2.5 text-muda hover:bg-nevoa sm:m-0 sm:p-1"
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </Flutuante>
  );
}
