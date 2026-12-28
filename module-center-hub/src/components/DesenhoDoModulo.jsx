import { AGUADA, Passaro } from "../../../module-finance/src/components/Gravuras";

// Gravura de cada módulo: um ninho e o pássaro no A Par, três ninhos no
// condomínio. Módulo sem desenho fica só com o galho.
const Ninho = (props) => (
  <g {...props}>
    <path
      className={AGUADA}
      d="M-47 0 C -55 -43, -31 -75, 1 -77 C 33 -75, 55 -43, 47 -3 C 17 2, -17 2, -47 0 Z"
      strokeWidth="1.2"
    />
    <path
      d="M-41 -13 C -15 -21, 17 -21, 43 -15 M-43 -27 C -17 -37, 19 -37, 45 -29 M-39 -41 C -15 -53, 17 -53, 41 -43 M-29 -56 C -11 -65, 13 -65, 31 -57"
      strokeWidth=".7"
    />
    <path
      d="M13 -9 C 7 -21, 7 -39, 19 -43 C 29 -41, 31 -21, 27 -9 Z"
      fill="currentColor"
      fillOpacity=".85"
      strokeWidth="1"
    />
  </g>
);

const DESENHOS = {
  financas: (
    <>
      <Ninho transform="translate(150 141)" />
      <Passaro transform="translate(232 86) scale(1.45)" />
    </>
  ),
  condominio: (
    <>
      <Ninho transform="translate(95 143) scale(.86)" />
      <Ninho transform="translate(205 142) scale(1.12)" />
      <Ninho transform="translate(315 138) scale(.86)" />
    </>
  ),
};

export default function DesenhoDoModulo({ id }) {
  return (
    <svg
      viewBox="0 0 420 170"
      aria-hidden="true"
      className="h-auto w-full text-ardosia"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M0 146 C 110 140, 260 140, 420 126" strokeWidth="1.5" />
      <path d="M0 153 C 110 147, 260 147, 420 133" strokeWidth="1.2" />
      <path
        d="M22 146 l6 6 M60 144 l6 6 M392 129 l5 6 M364 132 l5 6"
        strokeWidth=".7"
      />
      {DESENHOS[id]}
    </svg>
  );
}
