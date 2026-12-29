import { useCallback, useEffect, useState } from "react";
import { Navigate, Route, Routes, Outlet, useLocation } from "react-router-dom";
import {
  Avisos,
  Button,
  EsqueletoDaCasca,
  FaixaDeErro,
  LimiteDeErro,
} from "../comum";
import Casca from "../components/Casca";
import { buscarCondominio, erroDoCondominio } from "../services/condominio";
import Configuracoes from "./configuracoes";
import LinkDoPainel from "./linkDoPainel";
import Mes from "./mes";
import PrimeiraVez from "./primeiraVez";
import Unidades from "./unidades";

function Moldura({ contexto }) {
  const { pathname } = useLocation();
  return (
    <>
      <Casca>
        <LimiteDeErro chave={pathname}>
          <Outlet context={contexto} />
        </LimiteDeErro>
      </Casca>
      <Avisos />
    </>
  );
}

// O módulo do condomínio (App.jsx, ROTAS.condominio/*), só para quem tem ele
// liberado. As páginas recebem { session, condominio, recarregar, onSaiu }.
export default function Condominio({ session, onSaiu }) {
  const [condominio, setCondominio] = useState(undefined); // null: cadastrar
  const [erro, setErro] = useState("");

  const recarregar = useCallback(async () => {
    setCondominio(await buscarCondominio());
  }, []);
  const abrir = useCallback(
    () =>
      buscarCondominio().then(
        (c) => {
          setCondominio(c);
          setErro("");
        },
        (err) => {
          console.error(err);
          setErro(erroDoCondominio(err, "abrir o condomínio"));
        },
      ),
    [],
  );
  useEffect(() => {
    abrir();
  }, [abrir]);

  if (condominio === undefined)
    return erro ? (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6">
        <FaixaDeErro>{erro}</FaixaDeErro>
        <Button className="!w-auto" onClick={abrir}>
          Tentar de novo
        </Button>
      </div>
    ) : (
      <EsqueletoDaCasca />
    );
  if (!condominio)
    return <PrimeiraVez session={session} onConcluido={recarregar} />;

  return (
    <Routes>
      <Route
        element={
          <Moldura contexto={{ session, condominio, recarregar, onSaiu }} />
        }
      >
        <Route path="mes" element={<Mes />} />
        <Route path="unidades" element={<Unidades />} />
        <Route path="painel" element={<LinkDoPainel />} />
        <Route path="configuracoes" element={<Configuracoes />} />
        <Route path="*" element={<Navigate to="/condominio/mes" replace />} />
      </Route>
    </Routes>
  );
}
