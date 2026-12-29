import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutGrid,
  LogOut,
  Megaphone,
  MessageSquareWarning,
  User,
  UserCheck,
  Users,
} from "lucide-react";
import Flutuante from "./Flutuante";
import EscolhaTema from "./EscolhaTema";
import ModalPerfil from "./ModalPerfil";
import JanelaMensagens from "./JanelaMensagens";
import RelatarProblema from "./RelatarProblema";
import usePopover from "../hooks/usePopover";
import { souAdministrador } from "../services/avisos";
import { sair } from "../services/perfil";
import { ROTAS } from "../utils/rotas";
import { nomeDaSessao } from "../utils/texto";
import { ModulosDaPessoa } from "../../../module-center-hub/src/utils/contexto";
import { liberados, porPedir } from "../../../module-center-hub/src/utils/modulos";

function Item({ icone: Icone, children, ...props }) {
  return (
    <button
      type="button"
      role="menuitem"
      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-grafite transition hover:bg-nevoa hover:text-ardosia focus-visible:bg-nevoa focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-celeste"
      {...props}
    >
      <Icone size={18} className="shrink-0 text-muda" aria-hidden />
      {children}
    </button>
  );
}

const Divisor = () => <div className="my-1 border-t border-borda/50" />;

// O círculo com a inicial (canto direito de todas as páginas) abre este
// menu: perfil, Família, tema e Sair (desde a gravura, dez/2026, o Sair
// saiu da barra lateral). Para o administrador, também "Pedidos de acesso" e
// "Mensagens do A Par". soConta: nas telas do hub, sem os itens do A Par;
// ali, administrador diz se a conta é a dele.
export default function MenuUsuario({
  session,
  soConta = false,
  administrador = false,
}) {
  const { aberto, setAberto, caixa } = usePopover();
  const [perfil, setPerfil] = useState(false);
  const [mensagens, setMensagens] = useState(false);
  const [relatando, setRelatando] = useState(false);
  const [admin, setAdmin] = useState(() => souAdministrador.agora() === true);
  const modulos = useContext(ModulosDaPessoa);
  const podePedir = liberados(modulos).length > 0 && porPedir(modulos).length > 0;
  const podeMensagens = soConta ? administrador : admin;
  const navigate = useNavigate();
  const nome = nomeDaSessao(session) || "Usuário";
  const email = session?.user?.email ?? "";

  // A permissão de verdade fica no banco; aqui só decide se mostra o item
  useEffect(() => {
    if (soConta) return;
    let ativo = true;
    // Sem resposta, o item só não aparece
    souAdministrador().then(
      (sim) => ativo && setAdmin(sim),
      (err) => console.error(err),
    );
    return () => {
      ativo = false;
    };
  }, [soConta]);

  const irPara = (rota) => {
    setAberto(false);
    navigate(rota);
  };

  // A guarda das rotas (App.jsx) leva para a entrada quando a sessão acaba
  function sairDaConta() {
    setAberto(false);
    sair();
  }

  return (
    <div ref={caixa} className="sm:relative">
      <button
        type="button"
        onClick={() => setAberto((a) => !a)}
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-label="Menu da sua conta"
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ardosia font-semibold uppercase text-cartao transition hover:bg-ardosia-forte focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-celeste"
      >
        {nome[0]}
      </button>

      {aberto && (
        <Flutuante
          role="menu"
          className="entra-menu absolute origin-top-right right-0 top-full z-40 mt-3 w-72 max-w-[calc(100vw-2rem)] rounded-2xl bg-cartao p-2 shadow-xl ring-1 ring-borda/60"
        >
          <div className="px-3 py-2">
            <p className="truncate font-semibold text-grafite">{nome}</p>
            <p className="truncate text-xs text-muda">{email}</p>
          </div>
          <Divisor />
          <Item icone={User} onClick={() => {
            setAberto(false);
            setPerfil(true);
          }}>
            Meu perfil
          </Item>
          {!soConta && (
            <Item icone={Users} onClick={() => irPara(ROTAS.configuracoes)}>
              Família
            </Item>
          )}
          {podePedir && (
            <Item icone={LayoutGrid} onClick={() => irPara(ROTAS.acesso)}>
              Pedir outro módulo
            </Item>
          )}
          {!soConta && admin && (
            <Item icone={UserCheck} onClick={() => irPara(ROTAS.pedidos)}>
              Pedidos de acesso
            </Item>
          )}
          {podeMensagens && (
            <Item icone={Megaphone} onClick={() => {
              setAberto(false);
              setMensagens(true);
            }}>
              Mensagens do A Par
            </Item>
          )}
          {/* No A Par, este item fica na barra lateral */}
          {soConta && (
            <Item icone={MessageSquareWarning} onClick={() => {
              setAberto(false);
              setRelatando(true);
            }}>
              Relatar um problema
            </Item>
          )}
          <Divisor />
          <div className="px-3 py-2">
            <p className="mb-2 text-xs text-muda">Tema</p>
            <EscolhaTema />
          </div>
          <Divisor />
          <Item icone={LogOut} onClick={sairDaConta}>
            Sair
          </Item>
        </Flutuante>
      )}

      <ModalPerfil aberto={perfil} onFechar={() => setPerfil(false)} />
      {relatando && <RelatarProblema onFechar={() => setRelatando(false)} />}
      {podeMensagens && (
        <JanelaMensagens aberto={mensagens} onFechar={() => setMensagens(false)} />
      )}
    </div>
  );
}
