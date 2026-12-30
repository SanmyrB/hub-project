import { useState } from "react";
import { Search } from "lucide-react";
import { Button, FaixaDeErro, Janela, diaMes, plural } from "../comum";
import {
  SEM_PROJETO,
  concluida,
  filtrar,
  horas,
  vencida,
} from "../utils/atividades";
import { soma } from "../utils/projetos";
import { fimDaSprint, periodo } from "../utils/sprints";

// opcoes e marcadas: de paraEscolher. novo: ainda não há plano salvo.
// onSalvar recebe as atividades escolhidas e pode falhar.
export default function JanelaEscolher({
  inicio,
  opcoes,
  marcadas,
  novo,
  hoje,
  onSalvar,
  onFechar,
}) {
  const [ids, setIds] = useState(marcadas);
  const [busca, setBusca] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const escolhidas = opcoes.filter((a) => ids.has(a.id));
  const mostradas = filtrar(opcoes, { situacao: "todas", busca });

  function marcar(id, sim) {
    setIds((antes) => {
      const outras = new Set(antes);
      if (sim) outras.add(id);
      else outras.delete(id);
      return outras;
    });
  }
  async function salvar() {
    setSalvando(true);
    setErro("");
    try {
      await onSalvar(escolhidas);
    } catch (err) {
      console.error(err);
      setErro("Não foi possível salvar. Tente de novo.");
      setSalvando(false);
    }
  }

  return (
    <Janela aberto titulo={`Sprint de ${periodo(inicio)}`} onFechar={onFechar}>
      <div className="relative">
        <Search
          size={17}
          aria-hidden
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muda"
        />
        <input
          type="search"
          aria-label="Buscar por título ou ID"
          placeholder="Buscar por título ou ID"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="campo !pl-10"
        />
      </div>
      {novo && (
        <p className="mt-4 text-sm text-muda">
          Já vêm marcadas as vencidas e as que terminam até{" "}
          {diaMes(fimDaSprint(inicio))}
        </p>
      )}
      <ul className="mt-2 max-h-[45vh] overflow-y-auto">
        {mostradas.map((a) => (
          <li key={a.id} className="border-t border-borda/40">
            <label className="flex cursor-pointer items-center gap-3 py-2.5 pl-1">
              <input
                type="checkbox"
                checked={ids.has(a.id)}
                onChange={(e) => marcar(a.id, e.target.checked)}
                className="size-5 shrink-0 accent-ardosia"
              />
              <span className="min-w-0 flex-1">
                <span className="block break-words font-semibold leading-tight text-ardosia">
                  {a.titulo}
                </span>
                <span className="text-sm text-muda">
                  {a.sumiu
                    ? "Fora da última importação"
                    : a.projeto || SEM_PROJETO}
                  {concluida(a) && ", concluída"}
                </span>
              </span>
              <span
                className={`shrink-0 text-sm tabular-nums ${
                  vencida(a, hoje) ? "font-semibold text-saida" : ""
                }`}
              >
                {a.fim ? diaMes(a.fim) : "Sem data"}
              </span>
              <span className="w-12 shrink-0 pr-1 text-right text-sm tabular-nums">
                {a.estimado ? horas(a.estimado) : "—"}
              </span>
            </label>
          </li>
        ))}
        {!mostradas.length && (
          <li className="border-t border-borda/40 py-6 text-center text-muda">
            Nenhuma atividade encontrada.
          </li>
        )}
      </ul>
      <FaixaDeErro className="mt-3">{erro}</FaixaDeErro>
      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-sm tabular-nums" aria-live="polite">
          {plural(escolhidas.length, "escolhida", "escolhidas")},{" "}
          {horas(soma(escolhidas, "estimado"))}
        </p>
        <Button className="!w-auto" carregando={salvando} onClick={salvar}>
          Salvar
        </Button>
      </div>
    </Janela>
  );
}
