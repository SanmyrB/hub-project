import { useCallback, useEffect, useState } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import {
  Avisos,
  Button,
  EsqueletoDaCasca,
  FaixaDeErro,
  LimiteDeErro,
  ROTAS,
  avisar,
} from "../comum";
import Casca from "../components/Casca";
import { buscarAtividades, trazerDoNavegador } from "../services/guardado";
import Atividades from "./atividades";
import Configuracoes from "./configuracoes";
import Pgp from "./pgp";
import Projetos from "./projetos";
import Sprints from "./sprints";

// O que ficou só neste navegador vai para a conta. Se não der, continua aqui e
// a tela abre do mesmo jeito.
const trazer = (usuario) =>
  trazerDoNavegador(usuario).then(
    (trouxe) =>
      trouxe && avisar("Os dados deste navegador agora estão na sua conta"),
    (err) => {
      console.error(err);
      avisar(
        "Os dados deste navegador ainda não foram para a sua conta. Recarregue a página para tentar de novo.",
      );
    },
  );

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
      trazer(usuario)
        .then(() => buscarAtividades(usuario))
        .then(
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
          Não foi possível abrir os seus dados. Confira a internet e tente de
          novo.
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
