import { maiuscula } from "../utils/texto";

// Celular em outro idioma (prévia 31): o campo de data mostra o formato do
// aparelho (num celular em inglês, 12/05/2026 é 5 de dezembro). Embaixo do
// campo vai a data por extenso em português, só quando o navegador não está
// em português. valor: "AAAA-MM-DD". É um span (e não um p) porque também
// fica dentro de <label>
const emPortugues = () =>
  (globalThis.navigator?.language ?? "pt").toLowerCase().startsWith("pt");

export default function DataPorExtenso({ valor }) {
  if (emPortugues() || !/^\d{4}-\d{2}-\d{2}$/.test(valor ?? "")) return null;
  const [a, m, d] = valor.split("-").map(Number);
  const texto = new Date(a, m - 1, d).toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return (
    <span className="mt-1 block text-xs font-normal text-muda">
      {maiuscula(texto)}
    </span>
  );
}
