// ---------------------------------------------------------------------
// Tudo o que o Trabalho usa de fora da própria pasta passa por aqui.
// ---------------------------------------------------------------------
export { default as Avisos } from "../../module-finance/src/components/Avisos";
export { default as Button } from "../../module-finance/src/components/button";
export { default as Campo } from "../../module-finance/src/components/Campo";
export { default as DataPorExtenso } from "../../module-finance/src/components/DataPorExtenso";
export { default as ConfirmarAcao } from "../../module-finance/src/components/ConfirmarAcao";
export { default as Enchimento } from "../../module-finance/src/components/Enchimento";
export { EsqueletoDaCasca } from "../../module-finance/src/components/Esqueletos";
export { default as FaixaDeErro } from "../../module-finance/src/components/FaixaDeErro";
export { default as Janela } from "../../module-finance/src/components/Janela";
export { default as LimiteDeErro } from "../../module-finance/src/components/LimiteDeErro";
export { default as LinksLegais } from "../../module-finance/src/components/LinksLegais";
export { default as MenuUsuario } from "../../module-finance/src/components/MenuUsuario";
export { default as Seletor } from "../../module-finance/src/components/Seletor";
export { decodificar } from "../../module-finance/src/utils/arquivoDoExtrato";
export { avisar } from "../../module-finance/src/utils/avisos";
export {
  dataBR,
  diaMes,
  diasEntre,
  hojeISO,
  mesPorExtenso,
  somarDias,
  somarMeses,
} from "../../module-finance/src/utils/datas";
export { baixarArquivo } from "../../module-finance/src/utils/exportacao";
export { ROTAS } from "../../module-finance/src/utils/rotas";
export {
  juntarNomes,
  maiuscula,
  plural,
  semAcento,
} from "../../module-finance/src/utils/texto";
export { default as CascaDoModulo } from "../../module-center-hub/src/components/CascaDoModulo";
