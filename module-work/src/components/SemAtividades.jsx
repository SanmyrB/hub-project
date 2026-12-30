// Antes da primeira importação. children: o botão
export default function SemAtividades({ children }) {
  return (
    <section className="mt-6 flex flex-col items-start gap-4 rounded-xl border border-borda/60 bg-cartao p-7">
      <div>
        <h2 className="text-xl font-medium">Nenhuma atividade ainda</h2>
        <p className="mt-1 text-muda">
          Exporte as suas atividades do Artia em CSV e importe
          {children ? " aqui" : " em Atividades"}. Os dados ficam só neste
          navegador.
        </p>
      </div>
      {children}
    </section>
  );
}
