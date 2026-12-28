// Caixa de marcar que abre mais campos (ou uma explicação) quando marcada.
// Usada no Nova transação (compra antiga, repetir todo mês) e no resgate
// (resgatei tudo).
export default function OpcaoExtra({ marcado, onMudar, rotulo, children }) {
  return (
    <div
      className={`flex flex-col gap-3 rounded-xl ${marcado ? "border border-borda p-4" : ""}`}
    >
      <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-grafite">
        <input
          type="checkbox"
          checked={marcado}
          onChange={(e) => onMudar(e.target.checked)}
          className="size-4 accent-ardosia"
        />
        {rotulo}
      </label>
      {marcado && children}
    </div>
  );
}
