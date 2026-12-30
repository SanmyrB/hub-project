import { diaMes, plural } from "../comum";
import { PROXIMOS_DIAS, fraseDasMudancas } from "../utils/atividades";
import { LINHA_DO_NUMERO, Numeros } from "./Numeros";

const FOCO =
  "rounded text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cartao";
const NUMEROS = [
  ["proximas", `Próximos ${PROXIMOS_DIAS} dias`],
  ["paradas", "Paradas"],
  ["semData", "Sem data"],
  ["semProjeto", "Sem projeto"],
];

// A faixa do alto. Clicar em um número mostra essas atividades na lista.
export default function Resumo({ numeros, mudancas, onSituacao, onMudancas }) {
  return (
    <section className="mt-6 rounded-xl bg-ardosia px-5 py-5 text-nevoa md:px-7">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <button
          type="button"
          onClick={() => onSituacao("vencidas")}
          className={`font-titulo text-[1.75rem] font-light leading-tight hover:underline hover:decoration-1 hover:underline-offset-4 ${FOCO}`}
        >
          {numeros.vencidas
            ? plural(numeros.vencidas, "atividade vencida", "atividades vencidas")
            : "Nenhuma atividade vencida"}
        </button>
        <Numeros>
          {NUMEROS.map(([id, rotulo]) => (
            <button
              key={id}
              type="button"
              onClick={() => onSituacao(id)}
              className={`group w-full md:w-auto ${LINHA_DO_NUMERO} max-md:!rounded-none ${FOCO}`}
            >
              <span className="block text-sm opacity-80 group-hover:underline group-hover:underline-offset-2">
                {rotulo}
              </span>
              <span className="block text-xl font-semibold tabular-nums">
                {numeros[id]}
              </span>
            </button>
          ))}
        </Numeros>
      </div>
      <p className="mt-4 border-t border-nevoa/25 pt-3.5 text-[0.9375rem]">
        {mudancas ? (
          <>
            Desde {diaMes(mudancas.desde)}: {fraseDasMudancas(mudancas)}.{" "}
            <button
              type="button"
              onClick={onMudancas}
              className={`ml-1 font-semibold underline underline-offset-[3px] ${FOCO}`}
            >
              Ver mudanças
            </button>
          </>
        ) : (
          "Na próxima importação, o que mudou aparece aqui."
        )}
      </p>
    </section>
  );
}
