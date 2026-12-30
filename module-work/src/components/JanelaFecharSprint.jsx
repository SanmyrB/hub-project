import { useState } from "react";
import { Button, Campo, FaixaDeErro, Janela, diaMes } from "../comum";
import { periodo } from "../utils/sprints";
import Alternar from "./Alternar";

// sprint: de montarSprint. dadosDe: o dia da última importação. onFecharSprint
// recebe { levadas, aprendi } e pode falhar.
export default function JanelaFecharSprint({
  sprint,
  dadosDe,
  onFecharSprint,
  onFechar,
}) {
  // Nada passa para a próxima sem escolher: cada aberta pede uma resposta
  const [destinos, setDestinos] = useState({});
  const [aprendi, setAprendi] = useState("");
  const [fechando, setFechando] = useState(false);
  const [erro, setErro] = useState("");

  async function salvar(e) {
    e.preventDefault();
    if (sprint.abertas.some((a) => !destinos[a.id]))
      return setErro("Escolha o que fazer com cada atividade aberta.");
    setFechando(true);
    setErro("");
    try {
      await onFecharSprint({
        levadas: sprint.abertas
          .filter((a) => destinos[a.id] === "levar")
          .map((a) => a.id),
        aprendi: aprendi.trim(),
      });
    } catch (err) {
      console.error(err);
      setErro("Não foi possível fechar. Tente de novo.");
      setFechando(false);
    }
  }

  return (
    <Janela aberto titulo="Fechar a sprint" onFechar={onFechar}>
      <form onSubmit={salvar}>
        <p>
          Você concluiu{" "}
          <strong className="font-semibold text-ardosia">
            {sprint.concluidas.length} de {sprint.atividades.length}
          </strong>{" "}
          atividades de {periodo(sprint.id)}.
        </p>
        {dadosDe < sprint.fim && (
          <p className="mt-2 text-sm text-alerta">
            Os dados do Artia são de {diaMes(dadosDe)}, antes do fim da sprint.
            Importe o CSV antes de fechar.
          </p>
        )}
        {sprint.abertas.length > 0 && (
          <>
            <h3 className="mb-1 mt-4 font-sans font-semibold text-ardosia">
              Ficaram abertas
            </h3>
            <ul className="max-h-[45vh] overflow-y-auto">
              {sprint.abertas.map((a) => (
                <li key={a.id} className="border-t border-borda/40 py-3">
                  <p className="mb-2 break-words font-semibold text-ardosia">
                    {a.titulo}
                  </p>
                  <Alternar
                    rotulo={a.titulo}
                    opcoes={[
                      ["levar", "Levar para a próxima"],
                      ["tirar", "Tirar da sprint"],
                    ]}
                    atual={destinos[a.id]}
                    onMudar={(d) => {
                      setDestinos((antes) => ({ ...antes, [a.id]: d }));
                      setErro("");
                    }}
                  />
                </li>
              ))}
            </ul>
          </>
        )}
        <label className="mt-4 block">
          <Campo label="O que aprendi (opcional)">
            <input
              value={aprendi}
              onChange={(e) => setAprendi(e.target.value)}
              placeholder="Uma frase para lembrar depois"
              maxLength={300}
              className="campo"
            />
          </Campo>
        </label>
        <FaixaDeErro className="mt-3">{erro}</FaixaDeErro>
        <div className="mt-5 flex justify-end gap-3">
          <Button
            type="button"
            variante="fantasma"
            className="!w-auto border border-borda"
            onClick={onFechar}
          >
            Agora não
          </Button>
          <Button type="submit" className="!w-auto" carregando={fechando}>
            Fechar a sprint
          </Button>
        </div>
      </form>
    </Janela>
  );
}
