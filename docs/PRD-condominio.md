# PRD: módulo do condomínio

PRD é o documento de requisitos do produto: o que o sistema faz, para quem e por quê. Como ele é construído fica em [ARQUITETURA.md](ARQUITETURA.md).

Situação em 28/12/2026: etapa 1 programada, em teste local. Os itens marcados como **proposta** ainda precisam ser aprovados.

## Problema

O morador paga o condomínio e não enxerga com clareza onde o dinheiro é gasto. O síndico precisa controlar quem pagou, o que entrou e o que saiu, e prestar contas disso.

## Objetivo

Dar ao síndico o controle financeiro do condomínio e ao morador uma visão clara de onde o dinheiro foi gasto.

## O que ouvimos de quem vai testar

Conversa de 28/12/2026 com a pessoa que vai testar a primeira versão:

- Prédio de 16 unidades. 15 pagam o mesmo valor; a do síndico é isenta.
- Não há administradora. O controle é feito no Excel.
- Unidade vazia continua pagando: o proprietário assume.
- Os moradores não devem ver nada sobre atrasos.
- **O que mais dá trabalho é a comunicação com as pessoas**, e os moradores não se envolvem com as contas. Só ter um painel não basta: o síndico precisa de um jeito fácil de levar os números até eles.
- Não soube dizer se há fundo de reserva ou outra cobrança à parte.

## Quem usa

| Pessoa | Acesso | O que faz |
|---|---|---|
| Síndico | com login, pelo hub | cadastra, registra e acompanha |
| Morador | sem login e sem senha | só vê o painel de transparência. Quem tem conta no hub pode guardá-lo lá |

## Etapa 1: arrecadação e despesas

**Unidades**
- Cadastrar as unidades e um valor só para todas. Mudar o valor vale do mês escolhido em diante.
- Marcar uma unidade como isenta (a do síndico): ela sai da conta do que há para receber.
- Marcar uma unidade como vazia: ela continua na cobrança, porque o proprietário paga.
- Só o número da unidade, sem nome nem telefone.

**Pagamentos das unidades**
- Ver, em cada mês, quais unidades pagaram e quais faltam.
- Marcar uma unidade como paga, com a data. Isso já registra a entrada, sem lançar duas vezes.
- Informar quanto a imobiliária retém de cada pagamento. O valor sai do caixa sozinho, como "Taxa da imobiliária".

**Contas do mês**
- Cadastrar uma vez o que se repete: valor fixo (faxineira) ou que muda (água e luz).
- Registrar com um clique, ou informando só o valor. Nada sai do caixa antes disso.

**Entradas e saídas**
- Informar quanto havia em caixa ao começar a usar o sistema.
- Registrar outras entradas (por exemplo, rendimento ou taxa extra).
- Registrar saídas com data, valor, categoria e descrição.

**Painel do morador**
- Quanto entrou, quanto saiu e quanto há em caixa no mês.
- As saídas por categoria e a lista do que foi pago.
- O painel não mostra nada sobre atrasos, nem nome, e-mail, unidade ou quem pagou.
- A taxa da imobiliária aparece só com o total, sem a quantidade de pagamentos nem o valor de cada um, que diriam quantos pagaram.
- O endereço do painel é longo e difícil de adivinhar, vale 30 dias, e o síndico pode renová-lo ou trocá-lo. Avisar os moradores já renova. Quem guardou o painel no hub continua vendo depois do prazo.

**Mensagem pronta**
- O sistema monta o texto com os números do mês e o link do painel. O síndico confere e envia pelo WhatsApp dele.
- Nada é enviado sozinho, e nenhum telefone é guardado.
- Do dia 1 ao 10, a tela do mês lembra o síndico de avisar sobre o mês que fechou.

**Sair do módulo**
- O síndico escolhe guardar os dados ou apagar tudo. Nos dois casos, o painel dos moradores para de funcionar.

## Etapa 2: calendário e lembretes

- Calendário de compromissos e reuniões.
- E-mail dos moradores e lembretes de reuniões e atualizações.

## Fora do escopo por enquanto

- Boleto, Pix automático e cobrança pelo sistema
- Login de morador
- Mais de um condomínio na tela
- Aplicativo de celular (o site funciona no navegador do celular)

## Regras

- Custo zero.
- O repositório é público: nenhum dado de morador entra no código, nem como exemplo.
- O módulo não depende do código nem das tabelas do A Par, para poder virar um sistema separado. As regras estão em [BANCO-POR-MODULO.md](BANCO-POR-MODULO.md).
- Tela nova só depois de prévia em imagem.

## Como saber que a etapa 1 deu certo

- O síndico fecha um mês inteiro só com o sistema, sem planilha.
- Um morador abre o painel e diz, sem ajuda, em que o dinheiro foi mais gasto.

## Em aberto

1. O painel mostra "Entrou"? Como o valor do condomínio é igual para todos, quem fizer a conta descobre quantas unidades pagaram, mas não quais.
2. Existe fundo de reserva ou outra cobrança à parte?
3. O nome do módulo.
