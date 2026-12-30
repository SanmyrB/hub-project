// ---------------------------------------------------------------------
// Leitura do CSV de atividades do Artia. Tudo acontece no navegador.
//
// Fica guardado só o que as telas usam: a descrição e o responsável, que
// também vêm no arquivo, são ignorados.
// Atividade: { id, titulo, projeto, inicio, fim, pct, estimado, real }, com
// datas "AAAA-MM-DD" (ou null) e horas em número (estimado null: a coluna
// não veio).
// ---------------------------------------------------------------------
import { decodificar } from "../../../module-finance/src/utils/arquivoDoExtrato";

const COLUNAS = {
  id: "ID da Atividade",
  titulo: "Título",
  fim: "Término Estimado",
  pct: "% Completo Estimado Calculado",
  projeto: "Projeto",
  real: "Esforço Real",
};
const OPCIONAIS = { inicio: "Início Estimado", estimado: "Esforço Estimado" };
const LIMITE_MB = 10;

// Problema no arquivo, com a mensagem para a tela. Não vai para o registro
// de erros, que fica no banco.
export class ErroDoArquivo extends Error {}

// O texto vira linhas de células. Entre aspas podem vir ; e quebras de linha.
export function lerCelulas(texto) {
  const linhas = [];
  let linha = [];
  let celula = "";
  let aspas = false;
  const fecharLinha = () => {
    linha.push(celula);
    if (linha.some((c) => c.trim())) linhas.push(linha);
    linha = [];
    celula = "";
  };
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) {
      if (c !== '"') celula += c;
      else if (texto[i + 1] === '"') celula += texto[++i];
      else aspas = false;
    } else if (c === '"') aspas = true;
    else if (c === ";") {
      linha.push(celula);
      celula = "";
    } else if (c === "\n") fecharLinha();
    else if (c !== "\r") celula += c;
  }
  if (aspas)
    throw new ErroDoArquivo("O arquivo está incompleto. Exporte de novo.");
  fecharLinha();
  return linhas;
}

const limpar = (texto) => (texto ?? "").replace(/\s+/g, " ").trim();

// "08/01/2027" -> "2027-01-08"; vazio ou data que não existe: null
function lerData(texto) {
  const m = limpar(texto).match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return null;
  const iso = `${m[3]}-${m[2]}-${m[1]}`;
  const d = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(+d) && d.toISOString().startsWith(iso) ? iso : null;
}

// "1.234,50" -> 1234.5; vazio: 0
function lerNumero(texto, coluna) {
  const t = limpar(texto).replace("%", "").trim();
  if (!t) return 0;
  const n = Number(t.replace(/\./g, "").replace(",", "."));
  if (Number.isNaN(n))
    throw new ErroDoArquivo(
      `Há um número que não deu para ler na coluna ${coluna}. Exporte de novo.`,
    );
  return n;
}

export function lerAtividades(texto) {
  const [titulos = [], ...linhas] = lerCelulas(texto);
  const onde = (nome) => titulos.findIndex((t) => limpar(t) === nome);
  const faltam = Object.values(COLUNAS).filter((nome) => onde(nome) < 0);
  if (faltam.length === Object.keys(COLUNAS).length)
    throw new ErroDoArquivo("Este arquivo não é o CSV de atividades do Artia.");
  if (faltam.length)
    throw new ErroDoArquivo(
      faltam.length === 1
        ? `Falta a coluna ${faltam[0]}. Inclua essa coluna no Artia e exporte de novo.`
        : `Faltam as colunas ${faltam.join(", ")}. Inclua essas colunas no Artia e exporte de novo.`,
    );
  if (!linhas.length)
    throw new ErroDoArquivo("O arquivo não tem nenhuma atividade.");

  const vistos = new Set();
  return linhas.map((celulas) => {
    const ler = (nome) => celulas[onde(nome)];
    const numero = (nome) => lerNumero(ler(nome), nome);
    const id = limpar(ler(COLUNAS.id));
    if (!id)
      throw new ErroDoArquivo("Há uma atividade sem ID. Exporte de novo.");
    if (vistos.has(id))
      throw new ErroDoArquivo(
        `A atividade ${id} aparece duas vezes. Exporte de novo.`,
      );
    vistos.add(id);
    return {
      id,
      titulo: limpar(ler(COLUNAS.titulo)) || "Sem título",
      projeto: limpar(ler(COLUNAS.projeto)),
      inicio: lerData(ler(OPCIONAIS.inicio)),
      fim: lerData(ler(COLUNAS.fim)),
      pct: numero(COLUNAS.pct),
      estimado:
        onde(OPCIONAIS.estimado) < 0 ? null : numero(OPCIONAIS.estimado),
      real: numero(COLUNAS.real),
    };
  });
}

const p2 = (n) => String(n).padStart(2, "0");
const momentoLocal = (d) =>
  `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`;

// Quando o arquivo foi exportado ("2027-01-06T08:12"): está no nome dado pelo
// Artia. Arquivo renomeado: vale a data dele no computador.
export function quandoExportou(nome, modificadoEm) {
  const m = nome.match(/_(\d\d)-(\d\d)-(\d{4})_(\d\d)-(\d\d)-\d\d/);
  if (m) {
    const [, dia, mes, ano, hora, minuto] = m;
    if (lerData(`${dia}/${mes}/${ano}`) && hora < 24 && minuto < 60)
      return `${ano}-${mes}-${dia}T${hora}:${minuto}`;
  }
  return momentoLocal(new Date(modificadoEm));
}

// O arquivo escolhido vira uma importação: { dia, quando, arquivo, atividades }
export async function lerArquivoDoArtia(arquivo) {
  if (arquivo.size > LIMITE_MB * 1024 * 1024)
    throw new ErroDoArquivo(`O arquivo passa de ${LIMITE_MB} MB.`);
  const texto = decodificar(new Uint8Array(await arquivo.arrayBuffer()));
  const quando = quandoExportou(arquivo.name, arquivo.lastModified);
  return {
    dia: quando.slice(0, 10),
    quando,
    arquivo: arquivo.name,
    atividades: lerAtividades(texto),
  };
}
