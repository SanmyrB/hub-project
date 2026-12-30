# Trabalho

Módulo do Quintal para acompanhar as atividades do Artia. Funciona no computador e no celular.

**Os dados são da empresa.** Ficam no banco, na conta de cada pessoa (schema `trabalho`, `services/guardado.js`): cada função confere o acesso e só devolve o que é de quem está logado. Nenhum exemplo real entra neste repositório, que é público, e as tabelas ficam fora do backup semanal, que é guardado no GitHub. Em Configurações dá para salvar e restaurar uma cópia.

Até 30/12/2026, os dados ficavam no navegador. Ao abrir o módulo, o que ainda estiver lá passa para a conta (`services/antigo.js`).

## Telas

| Tela | Situação |
|---|---|
| Atividades: lembretes, prioridade, calendário, lista, importação do CSV e o que mudou | pronta |
| Configurações: cópia de segurança e apagar os dados | pronta |
| Projetos: entrega, atividades e nomes juntados | pronta |
| Sprints: escolher as atividades, acompanhar e fechar | pronta |
| PGP: metas, evidências e notas das competências | pronta |

## Importação

O CSV precisa ter estas colunas: `ID da Atividade`, `Título`, `Término Estimado`, `% Completo Estimado Calculado`, `Projeto` e `Esforço Real`. `Início Estimado` e `Esforço Estimado` são opcionais. A descrição e o responsável são ignorados.

Fica guardada uma importação por dia, e as anteriores formam o histórico. Um arquivo antigo pode entrar depois: ele vai só para o histórico.

- `utils/artia.js`: lê o arquivo
- `utils/atividades.js`: situações, comparação, grupos e calendário
- `utils/prioridade.js`: a fila do que fazer primeiro e o ritmo (horas lançadas por dia útil, com quatro semanas de histórico)
- `utils/projetos.js`: junta o cadastro (entrega, nomes) com as atividades do Artia
- `utils/previsao.js`: se o projeto chega a tempo, pelas horas que faltam e o ritmo nele
- `utils/sprints.js`: datas, plano e fechamento das sprints de duas semanas
- `utils/entrega.js`: quanto se entrega por sprint e se o plano cabe nisso
- `utils/pgp.js`: metas, evidências, notas e ciclo
- `utils/atraso.js`: a meta comparada com o esperado para hoje
- `utils/lembretes.js`: os post-its do topo de Atividades, no máximo cinco
- `utils/copia.js`: a cópia de segurança
