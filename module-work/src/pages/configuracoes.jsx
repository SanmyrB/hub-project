import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Download, Trash2, Upload } from "lucide-react";
import {
  Button,
  ConfirmarAcao,
  FaixaDeErro,
  avisar,
  baixarArquivo,
  dataBR,
  hojeISO,
  plural,
} from "../comum";
import Topo from "../components/Topo";
import {
  CADASTROS_DA_PESSOA,
  apagarTudo,
  buscarDias,
  buscarTudo,
  juntar,
} from "../services/guardado";
import { ErroDaCopia, lerCopia, montarCopia } from "../utils/copia";

const CARTAO = "mt-6 max-w-2xl rounded-xl border border-borda/60 bg-cartao p-6";

const resumoDe = (dias) => {
  if (!dias) return "";
  if (!dias.length) return "Nenhuma importação guardada.";
  const quantas = plural(dias.length, "importação guardada", "importações guardadas");
  return dias.length === 1
    ? `${quantas}, de ${dataBR(dias[0])}.`
    : `${quantas}, de ${dataBR(dias[0])} a ${dataBR(dias.at(-1))}.`;
};

export default function Configuracoes() {
  const { usuario, dados, recarregar } = useOutletContext();
  const [dias, setDias] = useState(null);
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [apagando, setApagando] = useState(false);
  const temDados =
    dias?.length > 0 || CADASTROS_DA_PESSOA.some((nome) => dados[nome].length);

  useEffect(() => {
    let ativo = true;
    buscarDias(usuario).then(
      (d) => ativo && setDias(d),
      (err) => console.error(err),
    );
    return () => {
      ativo = false;
    };
  }, [usuario, dados]);

  async function fazer(acao, falha) {
    setOcupado(true);
    setErro("");
    try {
      await acao();
    } catch (err) {
      if (!(err instanceof ErroDaCopia)) console.error(err);
      setErro(err instanceof ErroDaCopia ? err.message : falha);
    } finally {
      setOcupado(false);
    }
  }

  const salvar = () =>
    fazer(async () => {
      baixarArquivo(
        montarCopia(await buscarTudo(usuario)),
        `trabalho-copia-${hojeISO()}.json`,
        "application/json",
      );
    }, "Não foi possível salvar a cópia. Tente de novo.");

  const restaurar = (arquivo) =>
    fazer(async () => {
      const { importacoes, ...listas } = lerCopia(await arquivo.text());
      await juntar(usuario, importacoes, listas);
      await recarregar();
      avisar("Cópia restaurada");
    }, "Não foi possível restaurar a cópia. Tente de novo.");

  const apagar = () =>
    fazer(async () => {
      await apagarTudo(usuario);
      await recarregar();
      setApagando(false);
      avisar("Dados apagados");
    }, "Não foi possível apagar. Tente de novo.");

  return (
    <>
      <Topo titulo="Configurações" />
      <section className={CARTAO}>
        <h2 className="text-xl font-medium">Cópia de segurança</h2>
        <p className="mt-1 text-muda">
          Os dados ficam na sua conta e aparecem em qualquer aparelho. Por
          serem da empresa, não entram no backup do Quintal: guarde a cópia em
          uma pasta da empresa.
        </p>
        <p className="mt-3 min-h-6">{resumoDe(dias)}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button
            className="md:!w-auto"
            disabled={ocupado || !temDados}
            icon={<Download size={18} aria-hidden />}
            onClick={salvar}
          >
            Salvar cópia
          </Button>
          <label
            className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-borda px-4 py-2.5 font-semibold text-ardosia transition focus-within:ring-4 focus-within:ring-celeste/60 hover:bg-celeste/25 md:w-auto ${
              ocupado ? "pointer-events-none opacity-50" : ""
            }`}
          >
            <Upload size={18} aria-hidden />
            Restaurar cópia
            <input
              type="file"
              accept=".json"
              className="sr-only"
              disabled={ocupado}
              onChange={(e) => {
                const [arquivo] = e.target.files;
                e.target.value = "";
                if (arquivo) restaurar(arquivo);
              }}
            />
          </label>
        </div>
        <p className="mt-3 text-sm text-muda">
          Restaurar junta a cópia ao que já está na conta. Se o mesmo dia estiver
          nos dois, fica o mais novo. Nos projetos, sprints, PGP e lembretes, vale o
          que já está na conta.
        </p>
        <FaixaDeErro className="mt-4">{erro}</FaixaDeErro>
      </section>
      {temDados && (
        <section className={CARTAO}>
          <h2 className="text-xl font-medium">Apagar os dados</h2>
          <p className="mb-4 mt-1 text-muda">
            Tira da sua conta as importações, os projetos, as sprints, o PGP e os lembretes. No
            Artia, nada muda.
          </p>
          {apagando ? (
            <ConfirmarAcao
              pergunta="Apagar tudo? Só dá para recuperar com uma cópia."
              confirmar="Sim, apagar"
              ocupado={ocupado}
              onConfirmar={apagar}
              onCancelar={() => setApagando(false)}
            />
          ) : (
            <Button
              variante="perigo"
              className="md:!w-auto"
              icon={<Trash2 size={18} aria-hidden />}
              onClick={() => setApagando(true)}
            >
              Apagar os dados
            </Button>
          )}
        </section>
      )}
    </>
  );
}
