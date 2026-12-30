// Botões lado a lado, com um escolhido. rotulo (opcional): o que se escolhe.
// opcoes: [id, rótulo, ícone (opcional)]
export default function Alternar({ rotulo: nome, opcoes, atual, onMudar }) {
  return (
    <div
      role="group"
      aria-label={nome}
      className="flex rounded-lg md:inline-flex border border-borda bg-superficie p-1"
    >
      {opcoes.map(([id, rotulo, Icone]) => (
        <button
          key={id}
          type="button"
          aria-pressed={atual === id}
          onClick={() => onMudar(id)}
          className={`flex h-10 flex-1 items-center justify-center gap-2 rounded-md px-2 md:h-9 md:flex-none md:px-3.5 text-[0.9375rem] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-celeste ${
            atual === id
              ? "bg-ardosia font-semibold text-nevoa"
              : "text-muda hover:text-ardosia"
          }`}
        >
          {Icone && (
            <Icone size={16} aria-hidden className="max-[375px]:hidden" />
          )}
          {rotulo}
        </button>
      ))}
    </div>
  );
}
