// Botões lado a lado, com um escolhido. rotulo (opcional): o que se escolhe.
// opcoes: [id, rótulo, ícone (opcional)]
export default function Alternar({ rotulo: nome, opcoes, atual, onMudar }) {
  return (
    <div
      role="group"
      aria-label={nome}
      className="inline-flex rounded-lg border border-borda bg-superficie p-1"
    >
      {opcoes.map(([id, rotulo, Icone]) => (
        <button
          key={id}
          type="button"
          aria-pressed={atual === id}
          onClick={() => onMudar(id)}
          className={`flex h-9 items-center gap-2 rounded-md px-3.5 text-[0.9375rem] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-celeste ${
            atual === id
              ? "bg-ardosia font-semibold text-nevoa"
              : "text-muda hover:text-ardosia"
          }`}
        >
          {Icone && <Icone size={16} aria-hidden />}
          {rotulo}
        </button>
      ))}
    </div>
  );
}
