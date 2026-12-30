import { CascaDoModulo } from "../comum";
import { ABAS, CONFIGURACOES } from "./menu";

export default function Casca({ children }) {
  return (
    <CascaDoModulo
      modulo="condominio"
      rotulo="Condomínio"
      abas={ABAS}
      configuracoes={CONFIGURACOES}
    >
      {children}
    </CascaDoModulo>
  );
}
