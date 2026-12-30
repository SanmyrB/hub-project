import { supabase } from "../../../module-finance/src/services/connectionLogin";

// A conexão do Trabalho com o banco: o schema dele, no mesmo projeto do
// Quintal. Se o módulo ganhar um banco próprio (o da empresa, por exemplo),
// muda só aqui (docs/BANCO-POR-MODULO.md).
export const banco = supabase.schema("trabalho");
