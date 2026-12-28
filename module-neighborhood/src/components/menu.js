import { Building2, CalendarDays, Eye, Settings } from "lucide-react";
import { ROTAS } from "../comum";

// Abas do condomínio. curto: o nome na barra de baixo do celular.
export const ABAS = [
  { rota: ROTAS.condominioMes, rotulo: "Mês", icone: CalendarDays },
  { rota: ROTAS.condominioUnidades, rotulo: "Unidades", icone: Building2 },
  {
    rota: ROTAS.condominioPainel,
    rotulo: "Painel dos moradores",
    curto: "Painel",
    icone: Eye,
  },
];

export const CONFIGURACOES = {
  rota: ROTAS.condominioConfiguracoes,
  rotulo: "Configurações",
  icone: Settings,
};
