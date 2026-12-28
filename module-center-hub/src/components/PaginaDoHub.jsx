import MenuUsuario from "../../../module-finance/src/components/MenuUsuario";
import MarcaDoHub from "./MarcaDoHub";

// Moldura das telas do hub: a marca, o menu da conta e o título.
// administrador: mostra no menu as mensagens para as contas
export default function PaginaDoHub({
  session,
  titulo,
  apoio,
  administrador,
  children,
}) {
  return (
    <div className="flex min-h-screen flex-col px-4 py-6 sm:px-8 lg:px-16">
      <header className="relative flex items-center justify-between">
        <MarcaDoHub />
        <MenuUsuario session={session} soConta administrador={administrador} />
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 py-8 lg:py-12">
        <h1 className="text-[1.75rem] font-light sm:text-[2.5rem]">{titulo}</h1>
        <p className="mt-1 max-w-2xl text-muda">{apoio}</p>
        {children}
      </main>
    </div>
  );
}
