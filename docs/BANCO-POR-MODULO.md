# Banco: um só hoje, um por módulo no futuro

Decisão de 28/12/2026: **todos os módulos ficam num único projeto do Supabase**. Este documento diz como construir cada módulo para ele poder sair para um banco próprio depois, sem refazer o que já existe.

## De quem é cada tabela

| Dono | Tabelas |
|---|---|
| **Hub** | `perfis`, `modulos`, `acessos_modulos`, `administradores`, `mensagens`, `erros_app` |
| **A Par** | `espacos`, `espaco_membros`, `espaco_convites`, `carteiras`, `carteira_categorias`, `cartoes`, `categorias`, `lancamentos`, `compras_parceladas`, `faturas_pagas`, `orcamentos`, `metas`, `aplicacoes`, `aplicacao_atualizacoes`, `compartilhamentos`, `divisoes`, `divisao_aceites`, `acertos`, `familia_saidas` |
| **Os dois** | `avisos` (mensagens do administrador e avisos da Família) |
| **Condomínio** | no schema `condominio`, fechadas: o app só chama funções |
| **Trabalho** | no schema `trabalho`, fechadas: o app só chama funções. Os dados ficam fora do backup |

O login (`auth.users`) é do hub.

## Regras para todo módulo novo

1. **Uma área própria no banco.** Cada módulo tem o seu schema (`condominio`, por exemplo). As tabelas do A Par continuam no `public`.
2. **Nenhuma ligação com tabelas de outro módulo.** Nem chave estrangeira, nem consulta que junte as duas. O condomínio não usa `espacos`, mesmo que ela aceite o tipo `condominio`: quem é síndico fica numa tabela do próprio módulo.
3. **Do hub, o módulo só usa duas coisas:** o id da pessoa (`auth.uid()`) e a pergunta "tem este módulo liberado?" (`public.tem_modulo('condominio')`), chamada num lugar só.
4. **A pessoa é guardada como um id simples**, sem chave estrangeira para `auth.users`. Em outro banco essa tabela não existe. Em troca, o módulo precisa da própria função para apagar os dados de quem apaga a conta.
5. **No código, uma conexão por módulo.** Cada módulo tem um arquivo só que cria a conexão com o banco. Hoje todos apontam para o mesmo; na separação, muda só esse arquivo.
6. **Os SQL de um módulo ficam separados** (`supabase/condominio/`), na ordem em que devem rodar. Rodar todos num banco vazio precisa montar o módulo inteiro.

### Cuidados com um schema novo no Supabase

- Ele precisa ser incluído em **Exposed schemas**, nas configurações da API, e receber as permissões na mão.
- A proteção automática que liga o RLS só vale para o `public`: no schema novo, cada tabela precisa ligar o RLS no próprio SQL.
- Conferir se o backup semanal inclui o schema novo.

## O que liga o hub ao A Par hoje

São os pontos a desfazer se um dia o A Par sair do banco do hub. Nenhum deles atrapalha a saída do condomínio.

| Ponto | O que fazer na separação |
|---|---|
| Liberar o A Par cria o espaço pessoal na mesma função (`decidir_acesso`) | O A Par cria o espaço na primeira entrada da pessoa |
| Entrar num espaço confere a liberação (`membro_precisa_do_modulo`) | Conferir a liberação de outra forma, pelo login do hub |
| `avisos` mistura hub e Família | Separar em duas tabelas |
| As tabelas do A Par têm chave para `auth.users` | Trocar por id simples e apagar por função |
| O código do hub usa peças da pasta do A Par (botões, menu, conexão) | Mover as peças comuns para uma pasta comum |

## Quando separar

Só quando acontecer uma destas coisas:

- o módulo for vendido ou entregue a outra pessoa;
- os dados do módulo precisarem de outro responsável;
- o banco se aproximar dos 500 MB do plano grátis (em 28/12/2026 usava 31 MB somando dois projetos);
- um módulo deixar os outros lentos.

## Como separar um módulo

1. Criar o banco novo e rodar nele os SQL do módulo.
2. Ligar o login: o banco novo passa a aceitar a sessão do hub. **Testar isto antes de tudo**, inclusive com a verificação em duas etapas.
3. Trocar a regra "tem este módulo liberado?" pela que funcionar no banco novo.
4. Fazer um backup, copiar os dados e comparar a quantidade de linhas de cada tabela.
5. Trocar a conexão no arquivo do módulo e liberar o endereço novo no `vercel.json`.
6. Criar o backup do banco novo e a rotina que evita a pausa, se ele pausar.
7. Atualizar a Política de Privacidade, se o fornecedor mudar.
8. Só depois de alguns dias de uso sem problema, apagar as tabelas antigas.

## Para onde ir

| Opção | A favor | Contra |
|---|---|---|
| Outro projeto no Supabase | mesma ferramenta | o plano grátis só tem 2 projetos ativos, e cada um tem o próprio login |
| Neon | plano grátis com 100 projetos; aceita login de outro serviço | mais um fornecedor; a ligação com o login do hub ainda não foi testada |

Limites consultados em 28/12/2026: conferir de novo na hora.
