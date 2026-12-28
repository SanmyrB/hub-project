import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Check } from "lucide-react";
import Button from "../../../module-finance/src/components/button";
import FaixaDeErro from "../../../module-finance/src/components/FaixaDeErro";
import { ROTAS } from "../../../module-finance/src/utils/rotas";
import { mensagemDoErro } from "../../../module-finance/src/utils/erros";
import {
  nomeDaSessao,
  primeiroNome,
} from "../../../module-finance/src/utils/texto";
import DesenhoDoModulo from "../components/DesenhoDoModulo";
import PaginaDoHub from "../components/PaginaDoHub";
import { pedirModulos } from "../services/modulos";
import {
  jaPediu,
  liberados,
  nomeDaSituacao,
  porPedir,
  textoDoModulo,
} from "../utils/modulos";

const Voltar = () => (
  <Link
    to={ROTAS.entrada}
    className="mt-9 inline-flex items-center gap-2 font-semibold text-ardosia hover:underline"
  >
    <ArrowLeft size={18} aria-hidden /> Voltar
  </Link>
);

function Escolha({ modulo, marcado, onMudar }) {
  return (
    <label
      className={`block cursor-pointer rounded-xl bg-cartao p-5 ring-inset transition focus-within:outline focus-within:outline-4 focus-within:outline-celeste sm:p-7 ${
        marcado ? "ring-2 ring-ardosia" : "ring-1 ring-borda/60 hover:ring-borda"
      }`}
    >
      <DesenhoDoModulo id={modulo.id} />
      <span className="mt-5 flex items-start justify-between gap-4">
        <span>
          <span className="block font-titulo text-2xl font-medium text-ardosia">
            {modulo.nome}
          </span>
          <span className="mt-1.5 block text-[0.9375rem] text-muda">
            {textoDoModulo(modulo.id)}
          </span>
        </span>
        <input
          type="checkbox"
          className="sr-only"
          checked={marcado}
          onChange={(e) => onMudar(e.target.checked)}
        />
        <span
          aria-hidden="true"
          className={`mt-1 flex size-6 shrink-0 items-center justify-center rounded-md border-2 border-ardosia ${
            marcado ? "bg-ardosia text-cartao" : ""
          }`}
        >
          {marcado && <Check size={16} strokeWidth={3} />}
        </span>
      </span>
    </label>
  );
}

function Pedir({ session, modulos, onMudou, voltar }) {
  // Com um módulo só, ele já vem marcado
  const [marcados, setMarcados] = useState(() =>
    modulos.length === 1 ? [modulos[0].id] : [],
  );
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const nome = primeiroNome(nomeDaSessao(session));

  const mudar = (id, sim) =>
    setMarcados((m) => (sim ? [...m, id] : m.filter((x) => x !== id)));

  async function pedir(e) {
    e.preventDefault();
    setEnviando(true);
    setErro("");
    try {
      await pedirModulos(marcados);
      await onMudou();
    } catch (err) {
      console.error(err);
      setErro(mensagemDoErro(err, "pedir o acesso"));
      setEnviando(false);
    }
  }

  return (
    <PaginaDoHub
      session={session}
      titulo={`O que você quer usar${nome ? `, ${nome}` : ""}?`}
      apoio={
        modulos.length > 1
          ? "Marque um ou mais. O administrador recebe o seu pedido e libera o acesso."
          : "O administrador recebe o seu pedido e libera o acesso."
      }
    >
      <form onSubmit={pedir} className="mt-7">
        {/* O botão ocupa uma coluna: a mesma largura de um módulo */}
        <div className="grid gap-5 md:grid-cols-2">
          {modulos.map((m) => (
            <Escolha
              key={m.id}
              modulo={m}
              marcado={marcados.includes(m.id)}
              onMudar={(sim) => mudar(m.id, sim)}
            />
          ))}
          <div className="flex flex-col gap-4 md:col-start-1">
            <FaixaDeErro>{erro}</FaixaDeErro>
            <Button
              type="submit"
              disabled={!marcados.length}
              carregando={enviando}
              className="py-3.5"
            >
              Pedir acesso
            </Button>
          </div>
        </div>
      </form>
      {voltar && <Voltar />}
    </PaginaDoHub>
  );
}

function Aguardar({ session, modulos, voltar }) {
  const pedidos = modulos.filter((m) => m.situacao && m.situacao !== "liberado");
  const esperando = pedidos.some((m) => m.situacao === "pedido");
  return (
    <PaginaDoHub
      session={session}
      titulo={esperando ? "Pedido enviado" : "Acesso não liberado"}
      apoio={
        esperando
          ? "O administrador vai responder. Volte aqui mais tarde: quando ele liberar, o módulo abre."
          : "O administrador não liberou o seu acesso."
      }
    >
      <div className="mt-7 grid gap-5 md:grid-cols-2">
        {pedidos.map((m) => (
          <div
            key={m.id}
            className="rounded-xl border border-borda/60 bg-cartao p-5 sm:p-7"
          >
            <DesenhoDoModulo id={m.id} />
            <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-2xl font-medium">{m.nome}</h2>
              <span className="text-[0.9375rem] text-muda">
                {nomeDaSituacao(m.situacao)}
              </span>
            </div>
          </div>
        ))}
      </div>
      {voltar && <Voltar />}
    </PaginaDoHub>
  );
}

// Conta sem nenhum módulo liberado (App.jsx): escolhe o que quer usar e,
// depois, vê a situação do pedido. Quem já tem um módulo pede aqui os que
// faltam (menu da conta). onMudou: busca os módulos de novo.
export default function Acesso(props) {
  if (liberados(props.modulos).length) {
    const faltam = porPedir(props.modulos);
    return faltam.length ? (
      <Pedir {...props} modulos={faltam} voltar />
    ) : (
      <Aguardar {...props} voltar />
    );
  }
  return jaPediu(props.modulos) ? <Aguardar {...props} /> : <Pedir {...props} />;
}
