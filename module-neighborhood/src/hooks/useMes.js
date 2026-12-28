import { useCallback, useEffect, useState } from "react";
import { erroDoCondominio, verMes } from "../services/condominio";

// Os dados de um mês ("2026-12"). recarregar: lê de novo depois de gravar,
// com os dados de antes na tela até os novos chegarem.
export default function useMes(mes) {
  const [estado, setEstado] = useState({ mes: null });
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    let ativo = true;
    verMes(mes).then(
      (dados) => ativo && setEstado({ mes, dados }),
      (err) => {
        console.error(err);
        if (ativo) setEstado({ mes, erro: erroDoCondominio(err, "abrir o mês") });
      },
    );
    return () => {
      ativo = false;
    };
  }, [mes, versao]);

  const recarregar = useCallback(() => setVersao((v) => v + 1), []);
  const { dados, erro } = estado.mes === mes ? estado : {};
  return { dados, erro, recarregar };
}
