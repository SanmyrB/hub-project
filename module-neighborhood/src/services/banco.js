import { supabase } from "../../../module-finance/src/services/connectionLogin";

// A conexão do condomínio com o banco: o schema dele, no mesmo projeto do
// hub. Se o módulo ganhar um banco próprio, muda só aqui
// (docs/BANCO-POR-MODULO.md).
export const banco = supabase.schema("condominio");
