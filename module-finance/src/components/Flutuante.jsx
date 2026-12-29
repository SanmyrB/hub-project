import useSaida from "../hooks/useSaida";

// O que abre por cima da página e some com suavidade ao sair da tela. A
// entrada é uma classe do theme/tailwind.css (entra-menu, entra-aviso...)
export default function Flutuante({ children, ...props }) {
  const ref = useSaida();
  return (
    <div ref={ref} {...props}>
      {children}
    </div>
  );
}
