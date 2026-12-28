import { banco } from "./banco";

// Os condomínios que a pessoa guardou como moradora: [{ codigo, nome }].
// Separado do condominio.js porque o App.jsx lê isto ao entrar: assim o resto
// do módulo não é baixado junto.
export async function buscarMeusPaineis() {
  const { data, error } = await banco.rpc("meus_paineis");
  if (error) throw error;
  return data ?? [];
}
