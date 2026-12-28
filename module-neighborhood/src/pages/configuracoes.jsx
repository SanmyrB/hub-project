import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { LogOut } from "lucide-react";
import {
  Button,
  Campo,
  FaixaDeErro,
  avisar,
  dataBR,
  paraCampo,
  paraNumero,
  useEnvio,
} from "../comum";
import JanelaSair from "../components/JanelaSair";
import Topo from "../components/Topo";
import { editarCondominio, erroDoCondominio } from "../services/condominio";

export default function Configuracoes() {
  const { condominio, recarregar, onSaiu } = useOutletContext();
  const [nome, setNome] = useState(condominio.nome);
  const [caixa, setCaixa] = useState(paraCampo(condominio.caixa_inicial));
  const [saindo, setSaindo] = useState(false);
  const { salvando, erro, setErro, enviar } = useEnvio();

  function salvar(e) {
    e.preventDefault();
    const c = paraNumero(caixa);
    if (!nome.trim()) return setErro("Informe o nome do condomínio.");
    if (c === null || Number.isNaN(c)) return setErro("Informe quanto havia em caixa.");
    enviar(
      async () => {
        await editarCondominio({ nome, caixa: c });
        await recarregar();
        avisar("Alterações salvas");
      },
      (err) => erroDoCondominio(err, "salvar"),
    );
  }

  return (
    <>
      <Topo titulo="Configurações" />
      <form
        onSubmit={salvar}
        className="mt-6 grid max-w-xl gap-5 rounded-xl border border-borda/60 bg-cartao p-6"
      >
        <label>
          <Campo label="Nome do condomínio" dica="Aparece para os moradores.">
            <input
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              maxLength={60}
              className="campo"
            />
          </Campo>
        </label>
        <label>
          <Campo
            label={`Quanto havia em caixa em ${dataBR(condominio.comeca_em)} (R$)`}
            dica="Mudar este valor muda o caixa de todos os meses."
          >
            <input
              inputMode="decimal"
              value={caixa}
              onChange={(e) => setCaixa(e.target.value)}
              className="campo"
            />
          </Campo>
        </label>
        <FaixaDeErro>{erro}</FaixaDeErro>
        <Button type="submit" carregando={salvando}>
          Salvar alterações
        </Button>
      </form>
      <section className="mt-6 max-w-xl rounded-xl border border-borda/60 bg-cartao p-6">
        <h2 className="text-xl font-medium">Sair deste módulo</h2>
        <p className="mt-1 text-muda">
          O Condomínio some do seu menu. Os seus outros módulos não mudam.
        </p>
        <Button
          variante="fantasma"
          className="mt-4 border border-borda sm:!w-auto"
          icon={<LogOut size={16} aria-hidden />}
          onClick={() => setSaindo(true)}
        >
          Sair deste módulo
        </Button>
      </section>
      {saindo && (
        <JanelaSair
          condominio={condominio}
          onFechar={() => setSaindo(false)}
          onSaiu={onSaiu}
        />
      )}
    </>
  );
}
