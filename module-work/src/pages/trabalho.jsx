import { useCallback, useEffect, useState } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import {
  Avisos,
  Button,
  EsqueletoDaCasca,
  FaixaDeErro,
  LimiteDeErro,
  ROTAS,
} from "../comum";
import Casca from "../components/Casca";
import { buscarAtividades } from "../services/guardado";
import Atividades from "./atividades";
import Configuracoes from "./configuracoes";
import Pgp from "./pgp";
import Projetos from "./projetos";
import Sprints from "./sprints";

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

// O módulo do trabalho (App.jsx, ROTAS.trabalho/*). As páginas recebem
// { session, usuario, dados, recarregar } (dados: buscarAtividades).
export default function Trabalho({ session }) {
  const usuario = session.user.id;
  const [dados, setDados] = useState(null);
  const [falhou, setFalhou] = useState(false);

  const recarregar = useCallback(
    async () => setDados(await buscarAtividades(usuario)),
    [usuario],
  );
  const abrir = useCallback(
    () =>
      buscarAtividades(usuario).then(
        (d) => {
          setDados(d);
          setFalhou(false);
        },
        (err) => {
          console.error(err);
          setFalhou(true);
        },
      ),
    [usuario],
  );
  useEffect(() => {
    abrir();
  }, [abrir]);

  if (!dados)
    return falhou ? (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6">
        <FaixaDeErro>
          Não foi possível abrir os dados guardados neste navegador. Confira se
          a janela não é anônima.
        </FaixaDeErro>
        <Button className="!w-auto" onClick={abrir}>
          Tentar de novo
        </Button>
      </div>
    ) : (
      <EsqueletoDaCasca />
    );

  return (
    <Routes>
      <Route
        element={<Moldura contexto={{ session, usuario, dados, recarregar }} />}
      >
        <Route path="atividades" element={<Atividades />} />
        <Route path="projetos" element={<Projetos />} />
        <Route path="sprints" element={<Sprints />} />
        <Route path="pgp" element={<Pgp />} />
        <Route path="configuracoes" element={<Configuracoes />} />
        <Route
          path="*"
          element={<Navigate to={ROTAS.trabalhoAtividades} replace />}
        />
      </Route>
    </Routes>
  );
}
