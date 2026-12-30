import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Chegou } from "../../../module-finance/src/components/Espera";
import FaixaDeErro from "../../../module-finance/src/components/FaixaDeErro";
import Button from "../../../module-finance/src/components/button";
import { mensagemDoErro } from "../../../module-finance/src/utils/erros";
import { ROTAS } from "../../../module-finance/src/utils/rotas";
import EsqueletoDosPedidos from "../components/EsqueletoDosPedidos";
import PaginaDoHub from "../components/PaginaDoHub";
import { buscarPedidos, responderPedido } from "../services/modulos";
import { diaDe, nomeDaSituacao, separarPedidos } from "../utils/modulos";

const SO_ADMIN = { 42501: "Só o administrador pode ver os pedidos de acesso." };

function Pedido({ pedido, ocupado, onResponder }) {
  const { nome, email, modulo, situacao, pedido_em, decidido_em } = pedido;
  const quem = `${nome || email}: ${modulo}`;
  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-borda/40 px-5 py-4 first:border-t-0 sm:px-7">
      <div className="min-w-0 flex-1 basis-56">
        <p className="break-words font-semibold text-ardosia">{nome}</p>
        <p className="break-all text-sm text-muda">{email}</p>
      </div>
      <div className="basis-40">
        <p>{modulo}</p>
        <p className="text-sm text-muda">Pediu em {diaDe(pedido_em)}</p>
      </div>
      <div className="flex basis-80 flex-wrap items-center gap-3 sm:justify-end">
        {situacao !== "pedido" && (
          <span className="text-sm text-muda">
            {nomeDaSituacao(situacao)} em {diaDe(decidido_em)}
          </span>
        )}
        {situacao === "pedido" && (
          <Button
            variante="fantasma"
            className="!w-auto border border-borda"
            disabled={ocupado}
            aria-label={`Recusar ${quem}`}
            onClick={() => onResponder(pedido, false)}
          >
            Recusar
          </Button>
        )}
        {situacao !== "liberado" && (
          <Button
            className="!w-auto"
            disabled={ocupado}
            aria-label={`Liberar ${quem}`}
            onClick={() => onResponder(pedido, true)}
          >
            Liberar
          </Button>
        )}
      </div>
    </li>
  );
}

const LISTA = "rounded-xl border border-borda/60 bg-cartao";

// Pedidos de acesso aos módulos: só o administrador, com as duas etapas. Quem
// confere é o banco (pedidos_de_acesso e decidir_acesso).
// temAPar: a conta só do hub não tem para onde voltar.
export default function Pedidos({ session, temAPar }) {
  const [pedidos, setPedidos] = useState(null);
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);

  const carregar = useCallback(
    () =>
      buscarPedidos().then(
        (lista) => {
          setPedidos(lista);
          return true;
        },
        (err) => {
          console.error(err);
          setErro(mensagemDoErro(err, "abrir os pedidos", SO_ADMIN));
        },
      ),
    [],
  );
  // De novo quando a sessão muda: quem acabou de ativar as duas etapas em
  // Meu perfil vê os pedidos sem recarregar a página
  const sessao = session?.access_token;
  useEffect(() => {
    carregar().then((ok) => ok && setErro(""));
  }, [carregar, sessao]);

  async function responder(pedido, liberar) {
    setOcupado(true);
    setErro("");
    try {
      await responderPedido(pedido, liberar);
    } catch (err) {
      console.error(err);
      setErro(mensagemDoErro(err, "responder o pedido", SO_ADMIN));
    }
    await carregar();
    setOcupado(false);
  }

  const { abertos, respondidos } = separarPedidos(pedidos ?? []);
  const linha = (p) => (
    <Pedido
      key={`${p.user_id}|${p.modulo_id}`}
      pedido={p}
      ocupado={ocupado}
      onResponder={responder}
    />
  );

  return (
    <PaginaDoHub
      session={session}
      titulo="Pedidos de acesso"
      apoio="Depois de liberar, avise a pessoa: o módulo já abre para ela."
      administrador={!!pedidos}
    >
      <FaixaDeErro className="mt-7">{erro}</FaixaDeErro>
      {!pedidos && !erro && <EsqueletoDosPedidos />}
      {pedidos && (
        <Chegou>
          {!abertos.length && (
            <p className="mt-7 text-muda">Nenhum pedido esperando resposta.</p>
          )}
          {abertos.length > 0 && (
            <ul className={`mt-7 ${LISTA}`}>{abertos.map(linha)}</ul>
          )}
          {respondidos.length > 0 && (
            <>
              <h2 className="mt-9 text-xl font-medium">Respondidos</h2>
              <ul className={`mt-3 ${LISTA}`}>{respondidos.map(linha)}</ul>
            </>
          )}
        </Chegou>
      )}
      {temAPar && (
        <Link
          to={ROTAS.inicio}
          className="mt-6 inline-flex min-h-11 items-center lg:mt-9 lg:min-h-0 gap-2 font-semibold text-ardosia hover:underline"
        >
          <ArrowLeft size={18} aria-hidden /> Voltar ao A Par
        </Link>
      )}
    </PaginaDoHub>
  );
}
