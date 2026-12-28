import { useCallback, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Plus } from "lucide-react";
import Button from "./button";
import BotaoOlho from "./BotaoOlho";
import SinoDeAvisos from "./SinoDeAvisos";
import MenuUsuario from "./MenuUsuario";
import { maiuscula, nomeDaSessao, primeiroNome } from "../utils/texto";

// "Boa tarde" pela hora; "Segunda-feira, 21 de dezembro"
function saudacaoDeAgora(nome) {
  const agora = new Date();
  const h = agora.getHours();
  const oi = h >= 5 && h < 12 ? "Bom dia" : h >= 12 && h < 18 ? "Boa tarde" : "Boa noite";
  const dia = agora.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return {
    titulo: nome ? `${oi}, ${nome}` : oi,
    data: maiuscula(dia),
  };
}

// saudacao: no Início o título vira "Boa tarde, Ana" e o subtítulo, a data
// de hoje (gravura, dez/2026)
// semValores: página sem dinheiro na tela, sem o olho de ocultar valores
export default function Cabecalho({
  titulo,
  saudacao = false,
  semValores = false,
  session,
  rotuloAcao,
  Modal,
  onSalvo,
  children,
}) {
  const [aberto, setAberto] = useState(false);
  // O sino fica só no espaço pessoal: os avisos são da pessoa, inclusive os
  // da Família (proposta de divisão, categoria dividida com você), e
  // aparecem quando ela volta para "Eu" (pages/home.jsx passa os espaços)
  const naFamilia = !!useOutletContext()?.naFamilia;
  const fechar = useCallback(() => setAberto(false), []);
  const temAcao = Modal && rotuloAcao;
  // Calculada uma vez ao abrir a página
  const [oi] = useState(() =>
    saudacaoDeAgora(primeiroNome(nomeDaSessao(session))),
  );
  const tituloNaTela = saudacao ? oi.titulo : titulo;

  return (
    <>
      {/* No celular (prévia 26): título, olho, sino e conta na primeira
          linha; o mês e os botões da página na segunda, na largura toda.
          No computador fica tudo numa linha, como antes */}
      <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-4 sm:gap-4">
        {/* Sem min-w-0: o título que não cabe ao lado dos ícones (Metas e
            investimentos num celular estreito) empurra os ícones para baixo */}
        <div className="flex-1 sm:flex-initial">
          <h1 className="text-2xl font-medium leading-tight tracking-tight text-ardosia sm:text-[1.75rem]">
            {tituloNaTela}
          </h1>
          {saudacao && <p className="text-sm text-muda">{oi.data}</p>}
        </div>

        {/* Ordem da gravura: mês, olho, sino, ação principal e a conta.
            No computador é um grupo só, como antes; no celular ("contents")
            o mês desce para a última linha e os ícones ficam ao lado do título */}
        <div className="contents sm:flex sm:items-center sm:gap-3">
          {children && (
            <div className="order-last flex w-full items-center gap-2 sm:contents">
              {children}
            </div>
          )}
          {/* relative: no celular os painéis do sino e da conta se alinham
              pela direita deste grupo, sem sair da tela */}
          <div className="relative ml-auto flex items-center gap-2 sm:contents">
            {!semValores && <BotaoOlho />}
            {!naFamilia && <SinoDeAvisos />}
            {temAcao && (
              <Button
                onClick={() => setAberto(true)}
                icon={<Plus size={18} />}
                className="!w-auto hidden sm:inline-flex"
                data-tour="acao"
              >
                {rotuloAcao}
              </Button>
            )}
            <MenuUsuario session={session} />
          </div>
        </div>
      </header>

      {temAcao && (
        <>
          {/* No celular o botão vira um "+" redondo no canto, logo acima
              da barra de abas (components/BarraDeAbas.jsx) */}
          <button
            type="button"
            onClick={() => setAberto(true)}
            aria-label={rotuloAcao}
            data-tour="acao"
            className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-30 flex size-14 items-center justify-center rounded-full bg-ardosia text-cartao shadow-lg sm:hidden"
          >
            <Plus size={24} />
          </button>

          <Modal
            aberto={aberto}
            onFechar={fechar}
            onSalvo={onSalvo}
          />
        </>
      )}
    </>
  );
}
