import { useState } from "react";
import { CircleAlert, FileSpreadsheet, Upload } from "lucide-react";
import { Button, Janela, avisar, diaMes, hojeISO, plural } from "../comum";
import { buscarUltima, guardar } from "../services/guardado";
import { ErroDoArquivo, lerArquivoDoArtia } from "../utils/artia";
import { comparar, quandoPorExtenso } from "../utils/atividades";

const BOTAO =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-ardosia px-4 py-2.5 font-semibold text-cartao transition hover:bg-ardosia-forte focus-within:ring-4 focus-within:ring-celeste/60";

const Arquivo = ({ nome, children }) => (
  <div className="flex items-center gap-3 rounded-lg border border-borda/60 bg-superficie px-4 py-3">
    <FileSpreadsheet size={22} className="shrink-0 text-ardosia" aria-hidden />
    <div className="min-w-0">
      <p className="truncate font-semibold text-ardosia" title={nome}>
        {nome}
      </p>
      <p className="text-sm text-muda">{children}</p>
    </div>
  </div>
);

const Escolher = ({ children, ocupado, onArquivo }) => (
  <label className={`${BOTAO} ${ocupado ? "pointer-events-none opacity-60" : ""}`}>
    {ocupado ? "Lendo o arquivo…" : children}
    <input
      type="file"
      accept=".csv"
      className="sr-only"
      disabled={ocupado}
      onChange={(e) => {
        const [arquivo] = e.target.files;
        e.target.value = ""; // escolher o mesmo arquivo de novo também vale
        if (arquivo) onArquivo(arquivo);
      }}
    />
  </label>
);

const LINHAS = [
  ["concluidas", "Concluídas"],
  ["novas", "Novas"],
  ["prazo", "Prazo alterado"],
  ["reabertas", "Reabertas", true],
  ["projeto", "Mudaram de projeto", true],
  ["sairam", "Saíram da lista"],
];

function Conferir({ nova, anterior, soHistorico }) {
  const mudancas = anterior && comparar(anterior, nova);
  return (
    <>
      <Arquivo nome={nova.arquivo}>
        {plural(nova.atividades.length, "atividade, exportada", "atividades, exportadas")}{" "}
        {nova.dia === hojeISO() ? "" : "em "}
        {quandoPorExtenso(nova.quando, hojeISO()).replace(",", "")}
      </Arquivo>
      {soHistorico && (
        <p className="mt-4 rounded-lg bg-superficie px-4 py-3">
          Este arquivo é mais antigo que o da tela. Ele entra só no histórico.
        </p>
      )}
      {mudancas ? (
        <>
          <h3 className="mt-4 font-sans font-semibold text-ardosia">
            O que muda desde {diaMes(mudancas.desde)}
          </h3>
          <dl className="mt-1">
            {LINHAS.filter(([id, , soSeHouver]) => !soSeHouver || mudancas[id].length).map(
              ([id, rotulo]) => (
                <div
                  key={id}
                  className="flex justify-between border-t border-borda/40 py-2"
                >
                  <dt>{rotulo}</dt>
                  <dd className="font-semibold tabular-nums text-ardosia">
                    {mudancas[id].length}
                  </dd>
                </div>
              ),
            )}
          </dl>
        </>
      ) : (
        <p className="mt-4 text-muda">
          {soHistorico
            ? "Não há importação anterior a esta para comparar."
            : "É a primeira importação. A partir da próxima, você vê o que mudou."}
        </p>
      )}
    </>
  );
}

// Nada é gravado antes de conferir. ultima: a importação que está na tela
export default function JanelaImportar({ usuario, ultima, onImportou, onFechar }) {
  const [lido, setLido] = useState(null); // { nova, anterior }
  const [falha, setFalha] = useState(null); // { nome, texto }
  const [ocupado, setOcupado] = useState(false);
  const [arrastando, setArrastando] = useState(false);

  async function ler(arquivo) {
    setOcupado(true);
    setFalha(null);
    try {
      const nova = await lerArquivoDoArtia(arquivo);
      if (ultima?.dia === nova.dia && ultima.quando > nova.quando)
        throw new ErroDoArquivo(
          "Já há uma importação mais nova deste mesmo dia. Exporte de novo.",
        );
      setLido({ nova, anterior: await buscarUltima(usuario, nova.dia) });
    } catch (err) {
      if (!(err instanceof ErroDoArquivo)) console.error(err);
      setFalha({
        nome: arquivo.name,
        texto:
          err instanceof ErroDoArquivo
            ? err.message
            : "Não foi possível ler o arquivo. Tente de novo.",
      });
    } finally {
      setOcupado(false);
    }
  }

  async function importar() {
    setOcupado(true);
    try {
      await guardar([lido.nova]);
      await onImportou();
      avisar("Atividades importadas");
      onFechar();
    } catch (err) {
      console.error(err);
      setFalha({
        nome: lido.nova.arquivo,
        texto:
          "Não foi possível guardar as atividades. Confira a internet e tente de novo.",
      });
      setLido(null);
      setOcupado(false);
    }
  }

  if (lido)
    return (
      <Janela aberto titulo="Conferir a importação" onFechar={onFechar}>
        <Conferir
          {...lido}
          soHistorico={!!ultima && ultima.quando > lido.nova.quando}
        />
        <div className="mt-5 flex justify-end gap-3">
          <Button
            variante="fantasma"
            className="!w-auto border border-borda"
            onClick={onFechar}
          >
            Cancelar
          </Button>
          <Button className="!w-auto" carregando={ocupado} onClick={importar}>
            Importar
          </Button>
        </div>
      </Janela>
    );

  return (
    <Janela aberto titulo="Importar CSV do Artia" onFechar={onFechar}>
      {falha ? (
        <>
          <Arquivo nome={falha.nome}>Este arquivo não foi importado</Arquivo>
          <p
            role="alert"
            className="mt-4 flex gap-2.5 rounded-lg bg-erro-fundo px-4 py-3 text-erro"
          >
            <CircleAlert size={19} className="mt-0.5 shrink-0" aria-hidden />
            {falha.texto}
          </p>
          {ultima && (
            <p className="mt-3 text-sm text-muda">
              As atividades que já estavam na tela continuam iguais.
            </p>
          )}
          <div className="mt-5 flex justify-end">
            <Escolher ocupado={ocupado} onArquivo={ler}>
              Escolher outro arquivo
            </Escolher>
          </div>
        </>
      ) : (
        <>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setArrastando(true);
            }}
            onDragLeave={() => setArrastando(false)}
            onDrop={(e) => {
              e.preventDefault();
              setArrastando(false);
              const [arquivo] = e.dataTransfer.files;
              if (arquivo && !ocupado) ler(arquivo);
            }}
            className={`flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-9 text-center ${
              arrastando ? "border-ardosia bg-superficie" : "border-borda"
            }`}
          >
            <Upload size={26} className="text-ardosia" aria-hidden />
            <p className="md:hidden">Escolha o arquivo exportado do Artia</p>
            <p className="hidden md:block">Arraste o arquivo para cá</p>
            <Escolher ocupado={ocupado} onArquivo={ler}>
              Escolher arquivo
            </Escolher>
          </div>
          <p className="mt-4 text-sm text-muda">
            O arquivo é lido neste aparelho. Só as atividades são gravadas, na
            sua conta.
          </p>
          <p className="mt-3 text-sm text-muda">
            No Artia, inclua a coluna{" "}
            <strong className="font-semibold text-grafite">ID da Atividade</strong>{" "}
            e use sempre o mesmo filtro.
          </p>
        </>
      )}
    </Janela>
  );
}
