import { useLayoutEffect, useRef } from "react";

// ---------------------------------------------------------------------
// Espera de uma tela. O desenho só aparece depois de 150 ms: resposta rápida
// não pisca. Abrir um endereço passa por várias esperas seguidas (sessão,
// módulos, código da página, dados): a contagem é uma só, e o que já estava
// na tela não some para aparecer de novo.
// ---------------------------------------------------------------------
const ATRASO_MS = 150; // o mesmo de .entra-esqueleto (theme/tailwind.css)
const SEGUIDAS_MS = 50;
let inicio = 0;
let fim = -Infinity;

export function Espera({ className = "", children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const agora = performance.now();
    if (agora - fim > SEGUIDAS_MS) inicio = agora;
    else {
      const falta = ATRASO_MS - (agora - inicio);
      if (falta > 0) ref.current.style.animationDelay = `${falta}ms`;
      else ref.current.style.animation = "none";
    }
    return () => {
      fim = performance.now();
    };
  }, []);
  return (
    <div ref={ref} role="status" className={`entra-esqueleto ${className}`}>
      <span className="sr-only">Carregando...</span>
      {children}
    </div>
  );
}

// O conteúdo no lugar da espera: aparece com suavidade só se ela chegou a
// ser vista. Sem espera (trocar de mês com a resposta rápida), entra direto.
export function Chegou({ className = "", children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (performance.now() - fim < SEGUIDAS_MS && fim - inicio > ATRASO_MS)
      ref.current.classList.add("entra-conteudo");
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
