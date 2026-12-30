# Quintal

**Um lugar só, com uma conta só, para as várias partes da vida.**

O hub reúne sistemas diferentes num único site. Cada sistema é um **módulo**: tem o seu assunto, as suas telas e os seus dados. O hub é a porta de entrada: cuida da conta da pessoa e decide em quais módulos ela pode entrar.

Quintal é o nome do hub: o site que reúne os módulos. No código e nos documentos, "hub" continua sendo essa parte central.

## Por que existe

O projeto começou com o A Par, um sistema de finanças pessoais. Outras necessidades foram surgindo, como cuidar das contas de um condomínio, e cada uma pediria outro site, outro cadastro e outra senha. No hub, um assunto novo entra como mais um módulo.

É um projeto pessoal, aberto a amigos e mantido sem custo.

## Os módulos

| Módulo | Para quê | Situação |
|---|---|---|
| [A Par](../module-finance/README.md) | Finanças pessoais e da Família | em uso |
| [Condomínio](../module-neighborhood/README.md) | O síndico cuida das contas, e os moradores veem para onde foi o dinheiro | etapa 1 em teste local (nome a definir) |
| Trabalho | Atividades do Artia, projetos, sprints e PGP | em construção |
| Vida pessoal | A definir | ideia |

## O que é do hub e o que é do módulo

| Hub | Cada módulo |
|---|---|
| Criar conta, entrar e recuperar a senha | As telas e as regras do seu assunto |
| Pedir e liberar o acesso aos módulos | A configuração inicial |
| Escolher o módulo e trocar de um para outro | Os seus dados |

## Como a pessoa entra

1. **Cria a conta no hub**, com nome, e-mail e senha, e confirma o e-mail.
2. **Escolhe os módulos** que quer usar e pede o acesso.
3. **O administrador responde.** Ele libera ou recusa cada módulo, e um pedido recusado pode ser liberado depois.
4. **Configura o módulo** na primeira vez que entra nele.

Quem tem um módulo só entra direto nele. Quem tiver mais de um vai escolher onde entrar e trocar de módulo pelo menu, sem voltar ao hub.

## Princípios

- **Módulos independentes.** Um módulo não usa os dados de outro, para poder virar um sistema separado no futuro.
- **O banco protege os dados.** Esconder um botão na tela não basta: é o banco que confere o que cada pessoa pode ver e mudar.
- **Só o necessário.** Aparecem apenas os módulos que existem e que a pessoa pode usar, sem "em breve".
- **Custo zero.** O hub usa os planos gratuitos dos serviços.

## Em que pé está

- **Pronto no código, ainda não publicado:** a entrada do hub, o pedido de acesso, a tela de espera e a tela em que o administrador responde.
- **Falta ligar:** os e-mails que avisam do pedido e da resposta.
- **Mais de um módulo:** quem tem dois ou mais escolhe onde entrar e troca pelo alto do menu. Quem tem um só entra direto nele. Pelo menu da conta dá para pedir outro.

## Nesta pasta

| Caminho | Conteúdo |
|---|---|
| `src/pages` | pedir o acesso e esperar a resposta (`acesso.jsx`); responder os pedidos (`pedidos.jsx`) |
| `src/components` | a marca, a moldura das telas e o desenho de cada módulo |
| `src/services` | a conversa com o banco |
| `src/utils` | o nome do hub, o texto de cada módulo e as regras dos pedidos |

O login, o menu da conta e as rotas ainda ficam em `module-finance`, de onde o projeto nasceu.

## Saiba mais

- [Como as partes se comunicam](../docs/ARQUITETURA.md)
- [Um banco hoje, um por módulo no futuro](../docs/BANCO-POR-MODULO.md)
- [Conta, segurança, backup e testes](../docs/OPERACAO.md)

Atualizado em: 28/12/2026
