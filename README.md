# Quintal

O meu hub pessoal: um site só, com um login e um banco, e cada módulo na sua pasta.

| Pasta | O que é | Situação |
|---|---|---|
| `module-center-hub` | Quintal: a ideia geral, a conta e o acesso aos módulos ([README](module-center-hub/README.md)) | em construção |
| `module-finance` | A Par: finanças pessoais e da Família ([README](module-finance/README.md)) | no ar |
| `module-neighborhood` | Condomínio: contas do prédio e painel dos moradores ([README](module-neighborhood/README.md)) | etapa 1 pronta, em teste local |
| `module-work` | Trabalho: atividades do Artia, guardadas só no navegador ([README](module-work/README.md)) | em construção |
| `module-myself` | Vida pessoal | a construir |

A configuração (`package.json`, Vite, Tailwind, ESLint, `vercel.json`, `index.html`, `public/`) e as rotinas do GitHub (`.github/`) ficam na raiz e valem para todos os módulos. Os comandos rodam na raiz:

- `npm run dev`: abre o app no computador
- `npm test`: testes de todos os módulos
- `npm run lint`: ESLint
- `npm run build`: monta o site

Documentos do projeto, em `docs/`: [arquitetura](docs/ARQUITETURA.md), [banco por módulo](docs/BANCO-POR-MODULO.md), [conta, segurança, backup e testes](docs/OPERACAO.md) e [requisitos do condomínio](docs/PRD-condominio.md).
