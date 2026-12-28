# Conta, segurança, backup e testes

O que vale para o site inteiro, e não para um módulo só. Estes textos saíram do README do A Par, onde o projeto nasceu; por isso, alguns ainda falam em "A Par" e apontam para `module-finance/`.

## Acesso

As telas de entrada (login, cadastro, pedir o link e criar a senha nova) abrem com a frase do hub e a gravura do ninho à esquerda, e o formulário à direita.

Para usar o sistema, é preciso criar uma conta com nome, e-mail e senha. A senha deve ter pelo menos 12 caracteres, com letra maiúscula, letra minúscula, número e símbolo, sem ç nem acento: o servidor só conta como símbolo os sinais do teclado americano (! @ # $ % & * ? - ...), e o medidor da tela conta igual. Depois do cadastro, o sistema envia um link de confirmação para o e-mail informado.

Todo campo de senha tem a caixa "Mostrar senha" logo abaixo; onde há mais de um (senha nova e confirmação), uma caixa só, "Mostrar senhas", vale para o grupo. O olho que o Edge põe no campo fica escondido, para a caixa ser o jeito de ver a senha em todo navegador (`module-finance/src/components/CampoSenha.jsx`).

Quem esquecer a senha pode pedir a redefinição na tela de login. O sistema envia um link para o e-mail, que leva a uma tela onde a nova senha é cadastrada.

## Meu perfil

Em Meu perfil, no menu da conta, o usuário pode alterar o próprio perfil: nome, e-mail e senha. A troca de e-mail só passa a valer depois que o usuário confirma pelos links enviados ao endereço atual e ao novo; até lá, o login continua com o e-mail antigo. Para trocar a senha, é preciso informar a senha atual. É também aqui que se ativa a verificação em duas etapas e se apaga a conta.

## Verificação em duas etapas

Opcional e recomendada: cada pessoa ativa em Meu perfil, confirmando a senha e lendo um QR code com um app autenticador (Google Authenticator, Microsoft Authenticator, gerenciador de senhas). Depois disso, o login pede o código de 6 números logo após a senha, e trocar a senha ou apagar a conta também pedem o código. Desativar pede a senha e o código. Pedir a senha para ativar e desativar impede que alguém com o A Par de outra pessoa aberto (num computador em que ela esqueceu de sair) ligue a verificação com o próprio celular e tranque o dono fora, ou a desligue. Essa conferência é feita pela tela: o Supabase não tem uma regra no servidor para isso. Enquanto a pessoa não ativa, uma faixa no topo das páginas recomenda ativar; "Agora não" esconde a faixa por 30 dias.

A tela não é a única proteção: o banco também recusa tudo de quem ativou e ainda não digitou o código (`supabase/dois-fatores.sql`, rodado no SQL Editor). Assim, quem descobrir só a senha não consegue pular a tela chamando o Supabase direto.

**Celular perdido:** o Supabase ainda não tem códigos de recuperação fora do modo experimental. Se alguém perder o acesso ao app autenticador, confirme que é a pessoa (pelo e-mail da conta) e remova o app autenticador dela no painel do Supabase, em Authentication → Users → a pessoa → Multi-Factor Authentication. Depois disso, ela entra só com a senha e pode ativar de novo.

## E-mails do login

Desde 25/12/2026, os e-mails do login (confirmação do cadastro, "Esqueceu a senha?" e troca de e-mail) saem pelo Gmail do A Par (a.par.financas@gmail.com). Antes, sem um envio de e-mails próprio (SMTP), o Supabase só mandava esses e-mails para quem é do time da organização, e no máximo 2 por hora.

Como está ligado, só no projeto **real** do Supabase (o projeto de testes não precisa):

- **Authentication › Emails › SMTP Settings:** servidor `smtp.gmail.com`, porta 465, usuário e remetente o Gmail do A Par, nome "A Par" e, como senha, uma senha de app do Google. O Google só dá senha de app com a verificação em duas etapas ligada na conta. A senha de app não fica em nenhum arquivo.
- **Authentication › Rate Limits:** 30 e-mails por hora.
- **Authentication › Emails › Templates:** os modelos em português, guardados em `supabase/emails-do-login.md` (fora do git).

Testado em 25/12 com um e-mail de fora do time: cadastro, "Esqueceu a senha?" e troca de e-mail. Se a senha da conta Google do A Par mudar, o Google apaga as senhas de app e os e-mails param: é preciso gerar outra e colar no Supabase.

O Gmail gratuito tem um limite diário de algumas centenas de envios, que sobra para o tamanho atual. Com volume, e-mails do Gmail podem cair no spam; quando houver domínio próprio, vale migrar o remetente para ele. Sem domínio, não há outro envio grátis que funcione bem: remetente `@gmail.com` enviado por outro serviço cai no spam.

## Privacidade e LGPD

Os Termos de Uso (`/termos`) e a Política de Privacidade (`/privacidade`) ficam abertos a qualquer pessoa, com links na tela de login e no menu. Quem cria a conta aceita os dois no cadastro; quem já tinha conta vê uma tela de aceite no próximo acesso, e a tela volta sempre que os textos mudam de versão (`VERSAO_TERMOS`, em `module-finance/src/utils/legal.js`). Um convite para a Família também passa pela tela de aceite, se faltar aceitar a versão atual.

**Quem faz.** O link "Quem faz", ao lado de Privacidade e Termos no rodapé do menu e no pé da tela de login, abre uma janela (sem endereço próprio) com quem mantém o A Par, a cidade e por que ele existe, o contato pelo e-mail do A Par, como um app grátis se mantém, onde ficam os dados, o que protege a conta e como levar tudo ou apagar a conta. O nome vem do controlador e a cidade e a frase de `QUEM_FAZ` (`module-finance/src/utils/legal.js`); o e-mail, de `module-finance/src/utils/suporte.js`. Onde ficam os dados e o que protege a conta repetem a Política de Privacidade: ao mudar um texto, confira o outro.

**Se o A Par fechar.** Os Termos (seção 8) e o Quem faz prometem pelo menos 60 dias de aviso, por uma mensagem no sino, com o Exportar funcionando até o último dia. O prazo fica em `DIAS_DE_AVISO_DO_FIM` (`module-finance/src/utils/legal.js`); mudá-lo pede uma `VERSAO_TERMOS` nova.

Em Meu perfil, a pessoa pode apagar a própria conta, confirmando a senha. O espaço pessoal e tudo dele são apagados; na Família, o saldo do momento fica como registro fixo, "Quem saiu da Família". Lançamentos excluídos ficam 30 dias na Lixeira e depois são apagados de vez (veja Transações no [README do A Par](../module-finance/README.md)).

## Relatar um problema

No menu, abaixo de Ver tutorial (no celular, em Mais), o item Relatar um problema abre uma janela que promete resposta em até 2 dias úteis. O botão "Escrever o e-mail" abre o e-mail da pessoa já com o assunto, um roteiro ("O que aconteceu", "O que você esperava") e os detalhes: a página, a data, a versão do app, o navegador e o número do último erro registrado. Quem usa e-mail no navegador, em que o botão não abre nada, pode copiar o endereço e os detalhes. O e-mail e o prazo ficam em `module-finance/src/utils/suporte.js`. O e-mail é o Gmail do A Par (a.par.financas@gmail.com). O contato da Política de Privacidade continua o do controlador.

## Registro de erros

Quando algo que o app não esperava dá errado com alguém logado (uma tela que quebra, um erro solto na página ou uma mensagem genérica de "o servidor não respondeu"), o navegador manda um resumo técnico para a tabela `erros_app` do Supabase. Isso inclui a mensagem, a parte do código, a página, o navegador resumido e a versão (o commit publicado). Antes de mandar, o app tira e-mails, ids, códigos de link e valores (`module-finance/src/utils/registroDeErros.js`). Cada erro é enviado uma vez só, mesmo que a tela mostre a mensagem várias vezes. Não são registrados os erros esperados (sem internet, sessão vencida, publicação nova), os de extensões ou antivírus nem, no `npm run dev`, nenhum erro. Para testar o envio, use `npm run build` e `npm run preview`.

O banco só aceita pela função `registrar_erro` (`supabase/registro-de-erros.sql`, rodado no SQL Editor). O mesmo erro em 24 h só soma uma vez, há limite de 20 erros novos por pessoa e 300 no total por hora, e cada erro some 90 dias depois da última ocorrência, ou na hora em que a pessoa apaga a conta. Ninguém lê a tabela pelo app: os erros são vistos no painel (Table Editor › erros_app). O número que aparece na tela de erro e no e-mail do Relatar um problema é o id da linha.

## Cabeçalhos de segurança

O `vercel.json` manda ao navegador, em todas as páginas do site publicado, cabeçalhos que impedem outro site de abrir o A Par numa moldura (`X-Frame-Options`), desligam câmera, microfone e localização (`Permissions-Policy`) e evitam que endereços com código vazem para outros sites (`Referrer-Policy`). Eles não valem no `npm run dev`.

A **Content-Security-Policy** deixa rodar só scripts do próprio site e só permite conexões com o Supabase do projeto. As fontes também vêm do próprio site (pacotes `@fontsource`), e não do Google Fonts. Ela **está valendo** desde 18/12/2026: o navegador bloqueia o que estiver fora da lista e avisa no console. Antes, ela ficou só observando (`Content-Security-Policy-Report-Only`) desde 12/12. Se algo do próprio app for bloqueado, o console mostra uma mensagem com "Content Security Policy"; para voltar a só observar, troque o nome do cabeçalho de volta.

- **Se o endereço do Supabase mudar** (projeto novo, outra região), troque-o também no `connect-src` da política. Senão, com a política valendo, o app não consegue falar com o banco.
- **Script novo** precisa estar num arquivo do projeto, como o `public/tema.js`. Script escrito dentro do HTML é bloqueado.

**Validade da sessão.** O login dura enquanto a pessoa usa o app, mas o token de acesso que vai em cada pedido ao Supabase vale só 15 minutos e é renovado sozinho (painel do Supabase, Authentication › Sessions). Quando alguém sai de todos os aparelhos ou troca a senha, um token antigo ainda funciona até vencer; com 15 minutos em vez de 1 hora, essa janela fica menor. A documentação do Supabase não recomenda menos de 5 minutos.

## Testes

Os cálculos do sistema (saldos, cartão, orçamento, metas, investimentos, Família e as regras da importação do extrato) e as principais telas têm testes automáticos, que rodam com `npm test`, na raiz do hub. Os testes ficam numa pasta `testes/` dentro da pasta do código que eles testam (por exemplo, `module-finance/src/utils/testes/datas.test.js`).

Eles também rodam sozinhos no GitHub a cada push, em qualquer branch, junto com o ESLint e o build (`.github/workflows/testes.yml`). Se algo quebrar, o commit ganha um X vermelho na lista de commits e na aba Actions. Lá eles rodam no fuso UTC, diferente do computador, o que ajuda a pegar conta de data que dependa do fuso.

## Backup

Toda semana, uma rotina do GitHub Actions (`.github/workflows/backup.yml`) copia o banco do Supabase e guarda a cópia criptografada por 90 dias. As instruções para abrir e restaurar um backup estão no começo desse arquivo.

Para provar que um backup volta de verdade, a rotina "Restaurar no projeto de testes" (`.github/workflows/restaurar-teste.yml`) abre o último backup e o restaura num projeto do Supabase só para testes. Depois, confere se cada tabela voltou com o mesmo número de linhas. Ela só roda pelo botão, só aceita um projeto vazio, recusa o banco de verdade e não mostra nenhum dado no log, que é público. No modo "estrutura", leva só as tabelas, as regras e as funções, sem os dados de ninguém.

**Desde 28/12/2026 não há projeto de testes:** o que existia foi apagado. Para usar essa rotina ou ensaiar um SQL no Supabase, é preciso criar outro.

O projeto de testes serve só para ensaiar SQL: todo `.sql` novo roda primeiro no SQL Editor dele e, sem erro, no projeto real. O app (`npm run dev`, prévias e site publicado) usa sempre o projeto real.

## Banco sempre ativo

No plano gratuito, o Supabase pausa o projeto que passa uma semana com pouca atividade, e o app fica fora do ar até alguém reativar pelo painel. Para isso não acontecer, uma rotina diária do GitHub Actions (`.github/workflows/manter-ativo.yml`) faz uma leitura pequena no banco, com o mesmo segredo do backup. O GitHub desliga as rotinas agendadas depois de 60 dias sem commit no repositório; se isso acontecer, é só reativar na aba Actions.

## Ideias mapeadas

Já discutidas, mas ainda não implementadas. A ordem não é de prioridade.

### Contas e acesso

- **Entrar com o Google:** é gratuito e dispensa o e-mail de confirmação. Antes, apagar a conta precisa de outra confirmação para quem entrou sem senha.
- **Códigos de recuperação da verificação em duas etapas**, quando o Supabase oferecer fora do modo experimental.

### Infraestrutura e qualidade

- **Domínio próprio** (fiqueapar.com.br), quando o projeto puder ter custo.
- **Atualizar as dependências** com correções de segurança.
- **Instalar o app no celular** (PWA).

### Legal

- **Revisão dos Termos de Uso e da Política de Privacidade** por um advogado.

Atualizado em: 28/12/2026
