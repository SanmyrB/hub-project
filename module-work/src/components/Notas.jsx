import { NOTAS } from "../utils/pgp";

const BOLA =
  "flex size-7 items-center justify-center rounded-full text-sm tabular-nums";
const cor = (n, atual, anterior) =>
  n === atual
    ? "bg-ardosia font-semibold text-nevoa"
    : n === anterior
      ? "border border-ardosia text-ardosia"
      : "text-muda";

// Só consulta: a nota atual cheia e a anterior em contorno
export const VerNota = ({ atual, anterior }) => (
  <span
    role="img"
    aria-label={
      atual == null
        ? "Sem nota"
        : `Nota ${atual}${anterior == null ? "" : `, antes ${anterior}`}`
    }
    className="flex items-center gap-1.5"
  >
    {NOTAS.map((n) => (
      <span key={n} className={`${BOLA} ${cor(n, atual, anterior)}`}>
        {n}
      </span>
    ))}
  </span>
);

// Clicar de novo na escolhida deixa em branco
export const EscolherNota = ({ rotulo, nota, onMudar }) => (
  <div
    role="group"
    aria-label={rotulo}
    className="flex items-center gap-1 lg:gap-1.5"
  >
    {NOTAS.map((n) => (
      <button
        key={n}
        type="button"
        aria-pressed={n === nota}
        onClick={() => onMudar(n === nota ? null : n)}
        className={`${BOLA} max-lg:size-10 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-celeste ${cor(n, nota)} ${n === nota ? "" : "hover:bg-latte"}`}
      >
        {n}
      </button>
    ))}
  </div>
);
