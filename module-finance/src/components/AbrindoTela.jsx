import { useLocation } from "react-router-dom";
import { ROTAS } from "../utils/rotas";
import Carregando from "./Carregando";
import { EsqueletoDaCasca } from "./Esqueletos";

// Enquanto o App descobre quem entrou e baixa a tela. Os módulos têm o menu
// ao lado; as outras telas não têm forma conhecida: só "Carregando"
export default function AbrindoTela() {
  const { pathname } = useLocation();
  const modulo = [ROTAS.home, ROTAS.condominio, ROTAS.trabalho].some(
    (rota) => pathname === rota || pathname.startsWith(`${rota}/`),
  );
  return modulo ? <EsqueletoDaCasca /> : <Carregando telaCheia />;
}
