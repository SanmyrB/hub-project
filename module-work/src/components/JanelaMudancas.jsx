import { ArrowRight, ChevronDown } from "lucide-react";
import { Janela, diaMes } from "../comum";
import { SEM_PROJETO, diferencaDoPrazo } from "../utils/atividades";

const deQue = (a) => (
  <span className="text-sm text-muda">{a.projeto || SEM_PROJETO}</span>
);

const TIPOS = [
  [
    "prazo",
    "Prazo alterado",
    (a) => (
      <span className="flex shrink-0 items-center gap-1.5 text-sm tabular-nums">
        {diaMes(a.antes)}
        <ArrowRight size={14} aria-label="para" />
        {diaMes(a.fim)}
        <span className="ml-1 w-24 text-right text-muda">
          {diferencaDoPrazo(a.antes, a.fim)}
        </span>
      </span>
    ),
  ],
  ["concluidas", "Concluídas", deQue],
  ["novas", "Novas", deQue],
  ["reabertas", "Reabertas", deQue],
  [
    "projeto",
    "Mudaram de projeto",
    (a) => (
      <span className="text-right text-sm text-muda">
        {a.antes || SEM_PROJETO} para {a.projeto || SEM_PROJETO}
      </span>
    ),
  ],
  ["sairam", "Saíram da lista", deQue],
];

export default function JanelaMudancas({ mudancas, onFechar }) {
  const comItens = TIPOS.filter(([id]) => mudancas[id].length);
  return (
    <Janela
      aberto
      titulo={`Mudanças desde ${diaMes(mudancas.desde)}`}
      largura="max-w-xl"
      onFechar={onFechar}
    >
      {!comItens.length && <p className="text-muda">Nada mudou.</p>}
      {comItens.map(([id, titulo, detalhe], i) => (
        <details
          key={id}
          open={i === 0}
          className="group border-t border-borda/40 first-of-type:border-t-0"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between rounded py-2.5 font-semibold text-ardosia focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-celeste [&::-webkit-details-marker]:hidden">
            {titulo}
            <span className="flex items-center gap-2 font-normal tabular-nums text-grafite">
              {mudancas[id].length}
              <ChevronDown
                size={16}
                aria-hidden
                className="text-muda group-open:rotate-180"
              />
            </span>
          </summary>
          {id === "sairam" && (
            <p className="pb-2 text-sm text-muda">
              Foram apagadas, passaram para outra pessoa ou ficaram fora do
              filtro do Artia.
            </p>
          )}
          <ul className="pb-2">
            {mudancas[id].map((a) => (
              <li
                key={a.id}
                className="flex items-center justify-between gap-4 border-t border-borda/40 py-2"
              >
                <span className="min-w-0 break-words">{a.titulo}</span>
                {detalhe(a)}
              </li>
            ))}
          </ul>
        </details>
      ))}
    </Janela>
  );
}
