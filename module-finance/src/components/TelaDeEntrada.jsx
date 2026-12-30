import { useState } from "react";
import MarcaDoHub from "../../../module-center-hub/src/components/MarcaDoHub";
import { PranchaDaEntrada } from "./Gravuras";
import LinksLegais from "./LinksLegais";
import QuemFaz from "./QuemFaz";

// ---------------------------------------------------------------------
// Moldura das telas de quem ainda não entrou (login, cadastro, pedir o
// link e criar a senha nova): a marca e a frase do hub com a gravura do
// ninho (dez/2026, no lugar da cascata em miniatura) à esquerda e o
// formulário no papel à direita. No celular, a frase fica em cima e o
// formulário embaixo, sem a gravura.
// ---------------------------------------------------------------------

// aviso: mensagem deixada por outra tela (ex.: "Senha alterada.")
export default function TelaDeEntrada({ aviso, children }) {
  const [vendoQuemFaz, setVendoQuemFaz] = useState(false);
  return (
    <div className="flex min-h-screen flex-col px-4 py-6 sm:px-8 lg:px-16">
      <MarcaDoHub />

      <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 py-10 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <div className="flex flex-col gap-8">
          <p className="max-w-xl text-balance font-titulo text-[2rem] font-light leading-[1.08] tracking-tight text-ardosia sm:text-[2.75rem] lg:text-[3.375rem] lg:leading-[1.06]">
            As suas contas e o seu condomínio, com uma entrada só.
          </p>
          <PranchaDaEntrada className="hidden h-auto w-full max-w-xl text-ardosia sm:block" />
        </div>

        <div className="flex flex-col gap-4">
          {aviso && (
            <p
              role="status"
              className="rounded-xl bg-salvia/60 px-4 py-3 text-sm text-grafite"
            >
              {aviso}
            </p>
          )}
          <div className="rounded-2xl border border-borda/60 bg-cartao p-6 sm:p-9">
            {children}
          </div>
        </div>
      </div>

      <LinksLegais
        className="flex flex-wrap gap-x-6 lg:gap-y-2 text-sm text-muda"
        classeDoLink="inline-flex min-h-11 items-center lg:min-h-0 hover:text-ardosia hover:underline"
        onQuemFaz={() => setVendoQuemFaz(true)}
      />
      <QuemFaz aberto={vendoQuemFaz} onFechar={() => setVendoQuemFaz(false)} />
    </div>
  );
}
