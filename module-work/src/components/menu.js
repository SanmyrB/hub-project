import { ListTodo, Settings } from "lucide-react";
import { ROTAS } from "../comum";

// Projetos, Sprints e PGP entram aqui quando as telas existirem
export const ABAS = [
  { rota: ROTAS.trabalhoAtividades, rotulo: "Atividades", icone: ListTodo },
];

export const CONFIGURACOES = {
  rota: ROTAS.trabalhoConfiguracoes,
  rotulo: "Configurações",
  icone: Settings,
};
