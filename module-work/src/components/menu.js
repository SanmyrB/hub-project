import { FolderKanban, ListTodo, IterationCw, Settings, Target } from "lucide-react";
import { ROTAS } from "../comum";

export const ABAS = [
  { rota: ROTAS.trabalhoAtividades, rotulo: "Atividades", icone: ListTodo },
  { rota: ROTAS.trabalhoProjetos, rotulo: "Projetos", icone: FolderKanban },
  { rota: ROTAS.trabalhoSprints, rotulo: "Sprints", icone: IterationCw },
  { rota: ROTAS.trabalhoPgp, rotulo: "PGP", icone: Target },
];

export const CONFIGURACOES = {
  rota: ROTAS.trabalhoConfiguracoes,
  rotulo: "Configurações",
  icone: Settings,
};
