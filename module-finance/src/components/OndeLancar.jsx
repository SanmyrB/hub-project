// Onde fica o botão de lançar, no meio de uma frase: no celular ele é só o +
// flutuante (ver Cabecalho.jsx)
export default function OndeLancar() {
  return (
    <>
      <span className="sm:hidden">no botão +</span>
      <span className="hidden sm:inline">em “Nova transação”</span>
    </>
  );
}
