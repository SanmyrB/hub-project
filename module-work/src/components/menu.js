import { FolderKanban, ListTodo, IterationCw, Settings } from "lucide-react";
import { ROTAS } from "../comum";

// PGP entra aqui quando a tela existir
export const ABAS = [
  { rota: ROTAS.trabalhoAtividades, rotulo: "Atividades", icone: ListTodo },
  { rota: ROTAS.trabalhoProjetos, rotulo: "Projetos", icone: FolderKanban },
  { rota: ROTAS.trabalhoSprints, rotulo: "Sprints", icone: IterationCw },
];

export const CONFIGURACOES = {
  rota: ROTAS.trabalhoConfiguracoes,
  rotulo: "Configurações",
  icone: Settings,
};
