# Condomínio

**Para o síndico cuidar das contas, e os moradores verem para onde foi o dinheiro.**

Módulo do [Quintal](../module-center-hub/README.md) para um prédio ou condomínio pequeno, sem administradora, que hoje controla tudo numa planilha. O nome ainda é provisório.

A conta, o login, a segurança e o backup valem para o site inteiro e estão em [docs/OPERACAO.md](../docs/OPERACAO.md). O que o módulo deve fazer, e o que ficou de fora, está no [PRD](../docs/PRD-condominio.md).

## Quem usa

| Pessoa | Como entra | O que faz |
|---|---|---|
| Síndico | com login, depois de o administrador liberar o módulo | cadastra, registra e avisa os moradores |
| Morador | pelo link do painel, sem login | só vê os totais e os gastos |
| Morador com conta | pelo mesmo link | pode guardar o painel no Quintal, também só para ver |

## As telas do síndico

- **Primeira vez:** uma tela só, com o nome, o mês de início, o caixa no dia 1º, o valor do condomínio e as unidades, que podem ser coladas do Excel.
- **Mês:** quanto há em caixa, o que entrou, o que saiu e o que falta receber. Nela se marcam os pagamentos das unidades e se registram as contas do mês, as entradas e as saídas.
- **Unidades:** o valor do condomínio e a lista de unidades, com as vazias e as isentas.
- **Painel dos moradores:** o link, a validade dele e a mensagem pronta para o WhatsApp.
- **Configurações:** o nome, o caixa inicial e a saída do módulo.

No celular, as abas ficam embaixo da tela, e o botão Mais abre as Configurações.

## Regras

- **O dinheiro conta no mês em que entrou ou saiu.** Quem paga dezembro em janeiro quita dezembro, mas aparece no caixa de janeiro.
- **O passado não muda.** Um valor novo, ou uma unidade que passa a ser isenta, vale do mês escolhido em diante. Um pagamento já marcado guarda o valor da época.
- **Unidade vazia paga:** a cobrança é do proprietário. Unidade isenta, como a do síndico, sai da conta.
- **Imobiliária:** o valor que ela retém sai do caixa sozinho a cada pagamento marcado, como "Taxa da imobiliária".
- **Contas do mês:** faxineira, água e luz são cadastradas uma vez e voltam todo mês. Só saem do caixa quando o síndico registra.
- **Lembrete:** do dia 1 ao 10, a tela do mês lembra de avisar os moradores sobre o mês que fechou.

## O que o morador vê

Quanto entrou, quanto saiu, quanto há em caixa e cada gasto. **Nunca** aparecem atrasos, unidades, nomes ou quantas pessoas pagaram.

O link vale 30 dias. Avisar os moradores já renova o prazo, e o síndico pode trocar o link se ele chegar a quem não devia. Quem guardou o painel no Quintal continua vendo depois do prazo, até o link ser trocado.

Os moradores leem a descrição das saídas e o nome das contas. Por isso, as telas pedem para não escrever nomes de pessoas.

## Sair do módulo

O síndico escolhe entre guardar os dados, e encontrar tudo como estava se voltar, ou apagar tudo. Nos dois casos, o link dos moradores para de funcionar.

## Nesta pasta

Os caminhos ficam dentro de `module-neighborhood/`.

| Caminho | Conteúdo |
|---|---|
| `src/pages` | as telas do síndico e o painel dos moradores (`painel.jsx`) |
| `src/components` | o menu, as janelas, as contas do mês e o lembrete |
| `src/services` | a conversa com o banco. `banco.js` é a única conexão |
| `src/hooks` | a leitura de um mês |
| `src/utils` | as regras das telas, com testes em `utils/testes` |
| `src/comum.js` | tudo o que o módulo usa de fora da pasta |

## Feito para poder se separar

O módulo pode virar um sistema próprio no futuro:

- As tabelas ficam num schema só dele, `condominio`, sem ligação com as do A Par.
- As tabelas são fechadas. O app só chama funções, e cada uma confere quem pede.
- Tudo o que vem de fora passa por `src/comum.js`, e a conexão, por `src/services/banco.js`.

As regras completas estão em [BANCO-POR-MODULO.md](../docs/BANCO-POR-MODULO.md).

## O que vem depois

Calendário de compromissos e reuniões, com lembretes por e-mail aos moradores.

Atualizado em: 28/12/2026
