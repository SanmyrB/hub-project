import {
  lazy,
  useCallback,
  useState,
  useEffect,
  useSyncExternalStore,
  Suspense,
} from "react";
import {
  HomePage,
  AuthPage,
  ResetPassword,
  NewPassword,
  DashboardPage,
  Wallet,
  Transactions,
  Budget,
  Investments,
  SettingsPage,
  PrimeiroAcesso,
  Convite,
  Privacidade,
  Termos,
} from "./pages";
import { Routes, Route, Navigate } from "react-router-dom";
import {
  supabase,
  veioDoLinkDeRecuperacao,
} from "./services/connectionLogin";
import {
  apagarRespostasLocais,
  buscarConfiguracao,
} from "./services/primeiroAcesso";
import Button from "./components/button";
import AbrindoTela from "./components/AbrindoTela";
import AceiteTermos from "./components/AceiteTermos";
import VerificarCodigo from "./components/VerificarCodigo";
import { precisaAceitarTermos } from "./utils/legal";
import { precisaDoCodigo } from "./utils/doisFatores";
import {
  assinarConfirmacao,
  estaConfirmando,
} from "./services/doisFatores";
import {
  CHAVES,
  apagarLocal,
  gravarLocal,
  lerLocal,
} from "./utils/armazenamento";
import { ROTAS } from "./utils/rotas";
import {
  buscarMeusModulos,
  souAdministradorDoHub,
} from "../../module-center-hub/src/services/modulos";
import { ModulosDaPessoa } from "../../module-center-hub/src/utils/contexto";
import { buscarMeusPaineis } from "../../module-neighborhood/src/services/paineis";
import {
  comPaineis,
  destinoDeQuemEntrou,
  liberados,
  podeEscolher,
  temProprio,
  temModulo,
} from "../../module-center-hub/src/utils/modulos";

const Acesso = lazy(() => import("../../module-center-hub/src/pages/acesso"));
const Pedidos = lazy(() => import("../../module-center-hub/src/pages/pedidos"));
const Modulos = lazy(() => import("../../module-center-hub/src/pages/modulos"));
const Condominio = lazy(
  () => import("../../module-neighborhood/src/pages/condominio"),
);
const Trabalho = lazy(() => import("../../module-work/src/pages/trabalho"));
const PainelDosMoradores = lazy(
  () => import("../../module-neighborhood/src/pages/painel"),
);

const SEM_MODULOS = [];

// Quem abre o link de "Esqueceu a senha?" já recebe uma sessão (o link
// funciona como um login de uso único), mas ela só serve para cadastrar a
// senha nova. Guarda de quem é essa sessão no navegador, junto da própria
// sessão, para a trava continuar valendo se a página for recarregada.
function guardarRecuperacao(usuarioId) {
  if (usuarioId) gravarLocal(CHAVES.recuperacao, usuarioId);
  else apagarLocal(CHAVES.recuperacao);
  return usuarioId;
}

// Telas que vêm antes das páginas de quem entrou, na ordem em que valem
// (null: nenhuma):
// - recuperando: sessão aberta pelo link de redefinição, ainda sem senha nova
// - precisaCodigo: ativou a verificação em duas etapas e entrou só com a
//   senha (utils/doisFatores.js); vem antes dos termos, porque até o código o
//   banco recusa tudo dessa sessão
// - quem ainda não aceitou a versão atual dos termos vê a tela de aceite
//   (utils/legal.js)
function telaAntes({ session, recuperando, precisaCodigo }) {
  if (!session) return <Navigate to={ROTAS.entrada} replace />;
  if (recuperando) return <Navigate to={ROTAS.novaSenha} replace />;
  if (precisaCodigo) return <VerificarCodigo />;
  if (precisaAceitarTermos(session.user)) return <AceiteTermos />;
  return null;
}

// O banco não respondeu ao abrir. Sem saber os módulos da pessoa, não dá para
// escolher a tela: mandar para o A Par deixaria o síndico numa tela com erros.
const SemResposta = ({ onTentar }) => (
  <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
    <h1 className="text-2xl font-medium">Não foi possível abrir</h1>
    <p className="text-muda">Confira a internet e tente de novo.</p>
    <Button className="!w-auto" onClick={onTentar}>
      Tentar de novo
    </Button>
  </div>
);

// As páginas internas, e o convite de quem já entrou, esperam o administrador
// liberar o A Par e a configuração inicial.
// liberado: null = ainda verificando | false = falta pedir ou liberar
// configurado: null = ainda verificando | false = falta fazer
function telaDaConfiguracao({ liberado, configurado, tentarDeNovo }) {
  if (tentarDeNovo) return <SemResposta onTentar={tentarDeNovo} />;
  if (liberado === false) return <Navigate to={ROTAS.modulos} replace />;
  if (configurado == null) return <AbrindoTela />;
  if (!configurado) return <Navigate to={ROTAS.primeiroAcesso} replace />;
  return null;
}

function RotaPrivada({ conta, children }) {
  return telaAntes(conta) ?? telaDaConfiguracao(conta) ?? children;
}

// A configuração inicial só abre para quem entrou e ainda não configurou
function RotaPrimeiroAcesso({ conta, children }) {
  const antes = telaAntes(conta);
  if (antes) return antes;
  if (conta.tentarDeNovo) return <SemResposta onTentar={conta.tentarDeNovo} />;
  if (conta.liberado === false) return <Navigate to={ROTAS.modulos} replace />;
  if (conta.configurado == null) return <AbrindoTela />;
  return conta.configurado ? <Navigate to={ROTAS.home} replace /> : children;
}

// Telas do hub, que esperam a lista de módulos. pode(conta): se a pessoa não
// pode ver a tela, vai para o lugar dela (destinoDeQuemEntrou).
function RotaDoHub({ conta, pode, children }) {
  const antes = telaAntes(conta);
  if (antes) return antes;
  if (conta.tentarDeNovo) return <SemResposta onTentar={conta.tentarDeNovo} />;
  if (conta.liberado == null) return <AbrindoTela />;
  if (pode(conta)) return children;
  return (
    <Navigate to={destinoDeQuemEntrou(conta.modulos, conta.admin)} replace />
  );
}

// Pedir um módulo: quem não tem nenhum (menos o administrador, que responde
// os pedidos dos outros) ou quem tem e ainda falta algum
const podePedir = ({ modulos, admin }) =>
  liberados(modulos).length
    ? modulos.some((m) => m.situacao !== "liberado")
    : !admin;
const podeCondominio = ({ modulos }) => temModulo(modulos, "condominio");
const podeTrabalho = ({ modulos }) => temModulo(modulos, "trabalho");

const App = () => {
  const [session, setSession] = useState(null);
  const [carregando, setCarregando] = useState(true);
  // Módulos de cada usuário e a resposta de "já configurou o A Par?" (troca
  // de conta = nova consulta)
  const [config, setConfig] = useState({ usuario: null });
  const usuarioId = session?.user?.id ?? null;
  const doUsuario = config.usuario === usuarioId ? config : null;
  const liberado = doUsuario?.liberado ?? null;
  const configurado = doUsuario?.configurado ?? null;
  // Id do usuário cuja sessão veio do link de redefinição de senha
  const [recuperacao, setRecuperacao] = useState(() =>
    lerLocal(CHAVES.recuperacao),
  );
  const recuperando = usuarioId != null && recuperacao === usuarioId;
  // Trocar senha e apagar conta entram de novo com a senha antes do código:
  // nesse meio-tempo, a tela do código não toma o lugar de Meu perfil
  const confirmando = useSyncExternalStore(assinarConfirmacao, estaConfirmando);
  const precisaCodigo = !confirmando && precisaDoCodigo(session);
  const conta = {
    session,
    recuperando,
    precisaCodigo,
    liberado,
    configurado,
    modulos: doUsuario?.modulos,
    admin: doUsuario?.admin ?? false,
    // Só quando a leitura falhou
    tentarDeNovo: doUsuario?.falhou && (() => setConfig({ usuario: null })),
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      // Acabou de chegar pelo link: a sessão recém-criada é a de recuperação.
      // Marca antes da primeira tela, para nenhuma página interna abrir.
      if (data.session && veioDoLinkDeRecuperacao) {
        setRecuperacao(guardarRecuperacao(data.session.user.id));
      }
      setSession(data.session);
      setCarregando(false);
    });

    const { data } = supabase.auth.onAuthStateChange((evento, novaSessao) => {
      if (evento === "PASSWORD_RECOVERY" && novaSessao) {
        setRecuperacao(guardarRecuperacao(novaSessao.user.id));
      }
      if (evento === "SIGNED_OUT") {
        setRecuperacao(guardarRecuperacao(null));
        // Extrato, renda e saldos da configuração inicial não ficam para trás
        apagarRespostasLocais();
      }
      setSession(novaSessao);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  const lerConta = useCallback(async () => {
    const [doHub, paineis] = await Promise.all([
      buscarMeusModulos(),
      // Um extra: sem resposta, o resto do hub abre igual
      buscarMeusPaineis().catch((err) => {
        console.error(err);
        return [];
      }),
    ]);
    const modulos = comPaineis(doHub, paineis);
    const liberado = temModulo(modulos, "financas");
    return {
      usuario: usuarioId,
      modulos,
      liberado,
      // Só importa para quem não tem nenhum módulo (destinoDeQuemEntrou)
      admin: !temProprio(modulos) && (await souAdministradorDoHub()),
      // Sem o A Par liberado não há espaço para configurar. Sem resposta, não
      // trava quem já usa o app
      configurado: liberado
        ? await buscarConfiguracao().catch((err) => {
            console.error(err);
            return true;
          })
        : null,
    };
  }, [usuarioId]);

  const relerConta = async () => setConfig(await lerConta());

  // Quem ativou as duas etapas espera o código: antes dele o banco recusa
  useEffect(() => {
    if (!usuarioId || precisaCodigo || doUsuario) return;
    let ativo = true;
    lerConta()
      .catch((err) => {
        console.error(err);
        return { usuario: usuarioId, falhou: true };
      })
      .then((nova) => ativo && setConfig(nova));
    return () => {
      ativo = false;
    };
  }, [usuarioId, precisaCodigo, doUsuario, lerConta]);

  if (carregando) return <AbrindoTela />;

  return (
    <ModulosDaPessoa value={conta.modulos ?? SEM_MODULOS}>
    <Suspense fallback={<AbrindoTela />}>
      <Routes>
        <Route
          path={ROTAS.entrada}
          element={
            session ? (
              <Navigate
                to={recuperando ? ROTAS.novaSenha : ROTAS.modulos}
                replace
              />
            ) : (
              <AuthPage />
            )
          }
        />
        <Route path={ROTAS.redefinirSenha} element={<ResetPassword />} />
        {/* Públicas: abrem com ou sem login */}
        <Route path={ROTAS.termos} element={<Termos />} />
        <Route path={ROTAS.privacidade} element={<Privacidade />} />
        <Route
          path={ROTAS.novaSenha}
          element={
            precisaCodigo ? (
              <VerificarCodigo />
            ) : (
              <NewPassword
                onSenhaAlterada={() => setRecuperacao(guardarRecuperacao(null))}
              />
            )
          }
        />

        {/* Convite para a Família: funciona antes e depois do login. Sem
            login, a página guarda o convite e manda para a entrada. Com
            login, os termos da versão atual vêm antes, como no resto do app */}
        <Route
          path={ROTAS.convite}
          element={
            recuperando ? (
              <Navigate to={ROTAS.novaSenha} replace />
            ) : precisaCodigo ? (
              <VerificarCodigo />
            ) : session && precisaAceitarTermos(session.user) ? (
              <AceiteTermos />
            ) : (
              <Convite
                session={session}
                telaAntes={session && telaDaConfiguracao(conta)}
              />
            )
          }
        />

        <Route
          path={ROTAS.primeiroAcesso}
          element={
            <RotaPrimeiroAcesso conta={conta}>
              <PrimeiroAcesso
                session={session}
                onConcluido={() =>
                  setConfig((c) => ({ ...c, configurado: true }))
                }
              />
            </RotaPrimeiroAcesso>
          }
        />

        <Route
          path={ROTAS.acesso}
          element={
            <RotaDoHub conta={conta} pode={podePedir}>
              <Acesso
                session={session}
                modulos={doUsuario?.modulos}
                onMudou={relerConta}
              />
            </RotaDoHub>
          }
        />
        <Route
          path={ROTAS.modulos}
          element={
            <RotaDoHub conta={conta} pode={({ modulos }) => podeEscolher(modulos)}>
              <Modulos session={session} modulos={doUsuario?.modulos} />
            </RotaDoHub>
          }
        />
        <Route
          path={`${ROTAS.condominio}/*`}
          element={
            <RotaDoHub conta={conta} pode={podeCondominio}>
              <Condominio session={session} onSaiu={relerConta} />
            </RotaDoHub>
          }
        />
        <Route
          path={`${ROTAS.trabalho}/*`}
          element={
            <RotaDoHub conta={conta} pode={podeTrabalho}>
              <Trabalho session={session} />
            </RotaDoHub>
          }
        />
        {/* Dos moradores: abre com ou sem login */}
        <Route
          path={ROTAS.painelDosMoradores}
          element={
            <PainelDosMoradores
              comConta={!!usuarioId && !recuperando && !precisaCodigo}
              onMudou={relerConta}
            />
          }
        />

        {/* Só o administrador: quem confere é o banco */}
        <Route
          path={ROTAS.pedidos}
          element={telaAntes(conta) ?? <Pedidos session={session} temAPar={liberado} />}
        />

        <Route
          path={ROTAS.home}
          element={
            <RotaPrivada conta={conta}>
              <HomePage session={session} />
            </RotaPrivada>
          }
        >
          <Route index element={<Navigate to={ROTAS.inicio} replace />} />
          <Route
            path={ROTAS.inicio}
            element={<DashboardPage session={session} />}
          />
          <Route
            path={ROTAS.transacoes}
            element={<Transactions session={session} />}
          />
          <Route path={ROTAS.orcamento} element={<Budget session={session} />} />
          <Route path={ROTAS.carteira} element={<Wallet session={session} />} />
          <Route
            path={ROTAS.investimentos}
            element={<Investments session={session} />}
          />
          <Route
            path={ROTAS.configuracoes}
            element={<SettingsPage session={session} />}
          />
          {/* Nome antigo do Início (favoritos): leva ao novo */}
          <Route
            path={ROTAS.dashboard}
            element={<Navigate to={ROTAS.inicio} replace />}
          />
        </Route>

        <Route path="*" element={<Navigate to={ROTAS.entrada} replace />} />
      </Routes>
    </Suspense>
    </ModulosDaPessoa>
  );
};

export default App;
