import { useLayoutEffect, useRef } from "react";

const DURACAO_MS = 120;

// Saída suave do que o React tira da tela (janelas, menus, avisos): uma cópia
// parada some por cima, sem segurar a página nem receber cliques. Vale para
// qualquer jeito de fechar, porque quem usa é o próprio elemento que sai
// (components/Flutuante.jsx). Quem pediu menos movimento não vê a cópia.
export default function useSaida() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const pai = el.parentNode;
    return () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const copia = el.cloneNode(true);
      // O que a cópia do navegador não leva: a opção escolhida e a rolagem
      const escolhas = [...el.querySelectorAll("select")].map((s) => s.value);
      copia.querySelectorAll("select").forEach((s, i) => (s.value = escolhas[i]));
      const rolados = [...el.querySelectorAll("*")].map((e) => e.scrollTop);
      const parado = getComputedStyle(el).position === "static";
      const { offsetLeft, offsetTop } = el;
      const { width } = el.getBoundingClientRect();
      queueMicrotask(() => {
        // Continua na tela (StrictMode) ou a página inteira saiu junto
        if (el.isConnected || !pai.isConnected) return;
        copia.inert = true;
        copia.setAttribute("aria-hidden", "true");
        copia.style.animation = "none";
        // Fora da fila dos vizinhos: um aviso novo não anda para o lado
        if (parado)
          Object.assign(copia.style, {
            position: "absolute",
            margin: "0",
            left: `${offsetLeft}px`,
            top: `${offsetTop}px`,
            width: `${Math.ceil(width)}px`,
          });
        pai.append(copia);
        copia.querySelectorAll("*").forEach((e, i) => {
          if (rolados[i]) e.scrollTop = rolados[i];
        });
        copia.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: DURACAO_MS,
          easing: "ease-out",
          fill: "forwards",
        });
        setTimeout(() => copia.remove(), DURACAO_MS);
      });
    };
  }, []);
  return ref;
}
