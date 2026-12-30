import { CascaDoModulo } from "../comum";
import { ABAS, CONFIGURACOES } from "./menu";

export default function Casca({ children }) {
  return (
    <CascaDoModulo
      modulo="trabalho"
      rotulo="Trabalho"
      abas={ABAS}
      configuracoes={CONFIGURACOES}
      classeDoMain="pt-6 md:pt-8 lg:pb-8"
      largura="max-w-6xl"
    >
      {children}
    </CascaDoModulo>
  );
}
