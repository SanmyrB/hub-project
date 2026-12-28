import { supabase } from "../../../module-finance/src/services/connectionLogin";
import { TUDO, gravacao } from "../../../module-finance/src/services/cache";

// ---------------------------------------------------------------------
// Módulos do hub: o que a pessoa pode usar, o pedido de acesso e a
// resposta do administrador (supabase/hub-acessos.sql). A permissão de
// verdade fica no banco, em cada função.
// Sem comCache: ele precisa do espaço do A Par, que a conta nova não tem.
// ---------------------------------------------------------------------

// [{ id, nome, situacao }]; situacao vazia: ainda não pediu
export async function buscarMeusModulos() {
  const { data, error } = await supabase.rpc("meus_modulos");
  if (error) throw error;
  return data ?? [];
}

// Pede para a função mandar os e-mails que estão na fila (pedido novo para o
// administrador, resposta para a pessoa). O pedido já está gravado: se o
// e-mail falhar, continua na fila e sai na próxima chamada.
async function avisarPorEmail() {
  try {
    const { error } = await supabase.functions.invoke("avisar-acesso");
    if (error) throw error;
  } catch (err) {
    console.error(err);
  }
}

export const pedirModulos = gravacao(TUDO, async (ids) => {
  const { error } = await supabase.rpc("pedir_modulos", { p_modulos: ids });
  if (error) throw error;
  await avisarPorEmail();
});

// ---------- Administrador ----------

// Só decide qual tela abrir: a permissão de verdade fica no banco
export async function souAdministradorDoHub() {
  const { data, error } = await supabase.rpc("sou_administrador");
  if (error) throw error;
  return data === true;
}

export async function buscarPedidos() {
  const { data, error } = await supabase.rpc("pedidos_de_acesso");
  if (error) throw error;
  return data ?? [];
}

export const responderPedido = gravacao(TUDO, async (pedido, liberar) => {
  const { error } = await supabase.rpc("decidir_acesso", {
    p_user: pedido.user_id,
    p_modulo: pedido.modulo_id,
    p_liberar: liberar,
  });
  if (error) throw error;
  await avisarPorEmail();
});
