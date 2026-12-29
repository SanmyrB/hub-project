import { Espera } from "./Espera";

// Espera de uma tela sem forma conhecida (login, convite). Onde se sabe o que
// vai chegar, use um esqueleto (components/Esqueletos.jsx)
export default function Carregando({ telaCheia = false }) {
  return (
    <Espera
      className={`flex items-center justify-center gap-3 p-10 text-muda ${
        telaCheia ? "min-h-screen bg-nevoa" : "min-h-[50vh]"
      }`}
    >
      <span
        aria-hidden="true"
        className="size-5 animate-spin rounded-full border-2 border-borda border-t-ardosia"
      />
      <span aria-hidden="true" className="text-sm">Carregando...</span>
    </Espera>
  );
}
