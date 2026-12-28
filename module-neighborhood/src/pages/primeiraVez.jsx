import { useState } from "react";
import {
  Button,
  Campo,
  FaixaDeErro,
  MenuUsuario,
  Seletor,
  TrocarModulo,
  maiuscula,
  mesPorExtenso,
  paraNumero,
  plural,
  somarMeses,
  useEnvio,
} from "../comum";
import { criarCondominio, erroDoCondominio } from "../services/condominio";
import {
  lerRetido,
  lerUnidades,
  lerValor,
  mesAtual,
  mesesDe,
} from "../utils/condominio";

// Até quantos meses atrás o controle pode começar por esta tela
const MESES_ATRAS = 24;

// Cadastro do condomínio: uma tela só, uma vez só
export default function PrimeiraVez({ session, onConcluido }) {
  const [nome, setNome] = useState("");
  const [mes, setMes] = useState(mesAtual);
  const [caixa, setCaixa] = useState("");
  const [valor, setValor] = useState("");
  const [retido, setRetido] = useState("");
  const [texto, setTexto] = useState("");
  const [isentas, setIsentas] = useState([]);
  const { salvando, erro, setErro, enviar } = useEnvio();
  const { unidades, repetidas } = lerUnidades(texto);

  const trocarIsenta = (u) =>
    setIsentas((l) => (l.includes(u) ? l.filter((x) => x !== u) : [...l, u]));

  function salvar(e) {
    e.preventDefault();
    const c = paraNumero(caixa);
    const v = lerValor(valor);
    if (!nome.trim()) return setErro("Informe o nome do condomínio.");
    if (c === null || Number.isNaN(c))
      return setErro("Informe quanto havia em caixa. Se não havia nada, escreva 0.");
    if (v === null) return setErro("Informe o valor do condomínio.");
    const r = lerRetido(retido, v);
    if (r === null)
      return setErro("O valor retido precisa ser menor que o do condomínio.");
    if (!unidades.length) return setErro("Informe as unidades.");
    if (repetidas.length)
      return setErro(`Unidade repetida na lista: ${repetidas.join(", ")}.`);
    enviar(
      async () => {
        await criarCondominio({
          nome,
          mes,
          caixa: c,
          valor: v,
          retido: r,
          unidades,
          isentas: isentas.filter((u) => unidades.includes(u)),
        });
        await onConcluido();
      },
      (err) => erroDoCondominio(err, "cadastrar o condomínio"),
    );
  }

  return (
    <div className="min-h-screen bg-nevoa px-4 py-6 md:px-16">
      <div className="mx-auto max-w-2xl">
        <div className="relative mb-8 flex items-center justify-between">
          <div className="w-56">
            <TrocarModulo atual="condominio" />
          </div>
          <MenuUsuario session={session} soConta />
        </div>
        <h1 className="text-[1.75rem] font-light leading-tight md:text-[2.5rem]">
          Vamos cadastrar o condomínio
        </h1>
        <p className="mt-1 text-muda">Leva uns dois minutos. Dá para mudar depois.</p>
        <form
          onSubmit={salvar}
          className="mt-6 grid gap-5 rounded-2xl border border-borda/60 bg-cartao p-6 md:p-8"
        >
          <label>
            <Campo label="Nome do condomínio" dica="Aparece para os moradores.">
              <input
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                maxLength={60}
                className="campo"
              />
            </Campo>
          </label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label>
              <Campo
                label="Começar o controle em"
                dica="O mês de início não muda depois."
              >
                <Seletor value={mes} onChange={(e) => setMes(e.target.value)}>
                  {mesesDe(somarMeses(mesAtual(), -MESES_ATRAS), mesAtual())
                    .reverse()
                    .map((m) => (
                      <option key={m} value={m}>
                        {maiuscula(mesPorExtenso(m))}
                      </option>
                    ))}
                </Seletor>
              </Campo>
            </label>
            <label>
              <Campo label="Quanto havia em caixa no dia 1º (R$)">
                <input
                  inputMode="decimal"
                  placeholder="0,00"
                  value={caixa}
                  onChange={(e) => setCaixa(e.target.value)}
                  className="campo"
                />
              </Campo>
            </label>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <label>
              <Campo label="Valor do condomínio por mês (R$)">
                <input
                  inputMode="decimal"
                  placeholder="0,00"
                  value={valor}
                  onChange={(e) => setValor(e.target.value)}
                  className="campo"
                />
              </Campo>
            </label>
            <label>
              <Campo
                label="A imobiliária retém (R$)"
                dica="De cada pagamento. Deixe em branco se não houver."
              >
                <input
                  inputMode="decimal"
                  placeholder="0,00"
                  value={retido}
                  onChange={(e) => setRetido(e.target.value)}
                  className="campo"
                />
              </Campo>
            </label>
          </div>
          <label>
            <Campo
              label="Unidades"
              dica={`Escreva os números separados por vírgula, ou cole do Excel.${
                unidades.length
                  ? ` Encontramos ${plural(unidades.length, "unidade", "unidades")}.`
                  : ""
              }`}
            >
              <textarea
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                rows={3}
                placeholder="101, 102, 103"
                className="campo h-auto resize-y py-2.5"
              />
            </Campo>
          </label>
          {unidades.length > 0 && !repetidas.length && (
            <fieldset>
              <legend className="text-sm font-medium text-grafite">
                Alguma é isenta, como a do síndico?
              </legend>
              <div className="mt-2 flex max-h-56 flex-wrap gap-2 overflow-y-auto p-1">
                {unidades.map((u) => {
                  const sim = isentas.includes(u);
                  return (
                    <button
                      key={u}
                      type="button"
                      aria-pressed={sim}
                      onClick={() => trocarIsenta(u)}
                      className={`rounded-lg border px-3 py-1.5 text-sm transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-celeste/60 ${
                        sim
                          ? "border-ardosia bg-ardosia font-semibold text-cartao"
                          : "border-borda hover:border-ardosia"
                      }`}
                    >
                      {u}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}
          <FaixaDeErro>{erro}</FaixaDeErro>
          <Button type="submit" carregando={salvando}>
            Começar
          </Button>
        </form>
      </div>
    </div>
  );
}
