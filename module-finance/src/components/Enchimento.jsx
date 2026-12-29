// A parte cheia de uma barra de progresso. Desliza quando o valor muda, em
// vez de animar a largura (que faz o navegador recalcular a página). Vai
// dentro de um trilho com overflow-hidden. pct: de 0 a 100
export default function Enchimento({ pct, cor }) {
  const cheio = Math.min(Math.max(pct || 0, 0), 100);
  return (
    <div
      className={`h-full rounded-full transition-transform duration-300 ease-suave ${cor}`}
      style={{ transform: `translateX(${cheio - 100}%)` }}
    />
  );
}
