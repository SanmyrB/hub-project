// ---------------------------------------------------------------------
// Tudo o que o condomínio usa de fora da própria pasta passa por aqui: os
// botões, as janelas e os textos que nasceram no A Par. Se este módulo virar
// um sistema separado, é só este arquivo que muda (e services/banco.js).
// ---------------------------------------------------------------------
export { default as Avisos } from "../../module-finance/src/components/Avisos";
export { default as Button } from "../../module-finance/src/components/button";
export { default as Campo } from "../../module-finance/src/components/Campo";
export { default as ConfirmarAcao } from "../../module-finance/src/components/ConfirmarAcao";
export { default as DataPorExtenso } from "../../module-finance/src/components/DataPorExtenso";
export { Chegou, Espera } from "../../module-finance/src/components/Espera";
export {
  Bloco,
  EsqueletoDaCasca,
  EsqueletoDeLinhas,
  PAPEL,
} from "../../module-finance/src/components/Esqueletos";
export { default as FaixaDeErro } from "../../module-finance/src/components/FaixaDeErro";
export { default as Janela } from "../../module-finance/src/components/Janela";
export { default as LimiteDeErro } from "../../module-finance/src/components/LimiteDeErro";
export { default as LinksLegais } from "../../module-finance/src/components/LinksLegais";
export { default as MenuUsuario } from "../../module-finance/src/components/MenuUsuario";
export { default as Seletor } from "../../module-finance/src/components/Seletor";
export { default as SeletorMes } from "../../module-finance/src/components/selectMonth";
export { default as useCopiar } from "../../module-finance/src/hooks/useCopiar";
export { default as useEnvio } from "../../module-finance/src/hooks/useEnvio";
export {
  CHAVES,
  gravarLocal,
  lerLocal,
} from "../../module-finance/src/utils/armazenamento";
export { avisar } from "../../module-finance/src/utils/avisos";
export {
  dataBR,
  diaEmBrasilia,
  diaMes,
  mesPorExtenso,
  nomeDoMes,
  somarMeses,
} from "../../module-finance/src/utils/datas";
export { mensagemDoErro } from "../../module-finance/src/utils/erros";
export { brl } from "../../module-finance/src/utils/moeda";
export { paraCampo, paraNumero } from "../../module-finance/src/utils/numero";
export { ROTAS } from "../../module-finance/src/utils/rotas";
export { maiuscula, plural } from "../../module-finance/src/utils/texto";
export { vezes } from "../../module-finance/src/utils/vezes";
export { default as MarcaDoHub } from "../../module-center-hub/src/components/MarcaDoHub";
export { NOME_DO_HUB } from "../../module-center-hub/src/utils/modulos";
export { default as TrocarModulo } from "../../module-center-hub/src/components/TrocarModulo";
export { default as CascaDoModulo } from "../../module-center-hub/src/components/CascaDoModulo";
