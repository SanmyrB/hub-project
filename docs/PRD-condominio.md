# PRD: módulo do condomínio

PRD é o documento de requisitos do produto: o que o sistema faz, para quem e por quê. Como ele é construído fica em [ARQUITETURA.md](ARQUITETURA.md).

Situação: rascunho de 28/12/2026. Os itens marcados como **proposta** ainda precisam ser aprovados.

## Problema

O morador paga o condomínio e não enxerga com clareza onde o dinheiro é gasto. O síndico precisa controlar quem pagou, o que entrou e o que saiu, e prestar contas disso.

## Objetivo

Dar ao síndico o controle financeiro do condomínio e ao morador uma visão clara de onde o dinheiro foi gasto.

## Quem usa

| Pessoa | Acesso | O que faz |
|---|---|---|
| Síndico | com login, pelo hub | cadastra, registra e acompanha |
| Morador | sem login e sem senha | só vê o painel de transparência |

## Etapa 1: arrecadação e despesas

**Unidades**
- Cadastrar as unidades e o valor do condomínio.
- Marcar as unidades sem locatário.

**Pagamentos das unidades**
- Ver, em cada mês, quais unidades pagaram e quais faltam.
- Marcar uma unidade como paga, com a data. **Proposta:** isso já registra a entrada, sem lançar duas vezes.

**Entradas e saídas**
- Registrar outras entradas (por exemplo, multa ou aluguel de salão).
- Registrar saídas com data, valor, categoria e descrição.

**Painel do morador**
- Quanto entrou, quanto saiu e quanto há em caixa no mês.
- As saídas por categoria e a lista do que foi pago.
- **Proposta:** o painel não mostra nome, e-mail nem qual unidade deve. No máximo, o total arrecadado e o total que falta.
- **Proposta:** o endereço do painel é longo e difícil de adivinhar, e o síndico pode trocá-lo. Quem tem o endereço consegue ver.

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

1. Unidade sem locatário continua pagando (o proprietário paga) ou fica fora da arrecadação?
2. O valor é igual para todas as unidades ou muda por unidade?
3. O painel pode mostrar o total em atraso, sem dizer de quais unidades?
4. Já existe um condomínio real para testar? Quantas unidades ele tem?
