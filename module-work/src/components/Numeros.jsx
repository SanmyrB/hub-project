// Os números da faixa escura: lado a lado no computador; no celular, uma linha
// para cada um, como na faixa do Início do A Par
export const Numeros = ({ children }) => (
  <div className="flex w-full flex-col md:w-auto md:flex-row md:flex-wrap md:gap-x-10 md:gap-y-3">
    {children}
  </div>
);

export const LINHA_DO_NUMERO =
  "flex items-baseline justify-between gap-4 border-t border-nevoa/20 py-2.5 md:block md:border-t-0 md:py-0";

export const Numero = ({ rotulo, children }) => (
  <div className={LINHA_DO_NUMERO}>
    <p className="text-sm opacity-80">{rotulo}</p>
    <p className="text-xl font-semibold tabular-nums">{children}</p>
  </div>
);
