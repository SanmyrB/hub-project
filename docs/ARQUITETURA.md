# Arquitetura: como as partes do hub se comunicam

Situação em 28/12/2026. O que está **no ar** e o que está **planejado** aparecem separados. Ao mudar uma ligação, atualize o desenho.

## Hoje: o A Par no ar

```mermaid
flowchart LR
  P["Pessoa no navegador"] -->|abre o site| V["Vercel: site em React"]
  P -->|entra e lê ou grava dados| S["Supabase: login e banco"]
  S -->|e-mails do login| G["Gmail do A Par"]
  G --> P
  GH["GitHub Actions"] -->|backup semanal e leitura diária| S
  R["GitHub: financeSystem"] -->|cada envio à main publica| V
```

- **O site não tem servidor próprio.** A Vercel só entrega os arquivos; o navegador fala direto com o Supabase.
- **Quem protege os dados é o banco.** As regras do Supabase decidem o que cada pessoa lê e grava. Esconder um botão na tela não protege nada.
- **O navegador só pode falar com o próprio site e com o Supabase.** Essa trava fica no `vercel.json`.

## Planejado: o hub

```mermaid
flowchart TD
  N["Conta nova"] --> Q["Pede os módulos"]
  Q --> O["Administrador libera"]
  O --> L
  L["Login do hub"] --> E{"Quantos módulos a pessoa tem?"}
  E -->|só o A Par| A["A Par: Pessoal e Família"]
  E -->|mais de um| M["Escolha do módulo"]
  M --> A
  M --> C["Condomínio: só o síndico"]
  A --> TA[("Tabelas do A Par")]
  C --> TC[("Tabelas do condomínio")]
  X["Morador, sem login"] --> D["Painel de transparência"]
  D -->|só o resumo permitido| TC
```

- **Um site, um login e um banco.** Cada módulo tem a sua pasta e as suas tabelas. Como construir para poder separar os bancos depois: [BANCO-POR-MODULO.md](BANCO-POR-MODULO.md).
- **Conta nova não entra direto.** A pessoa pede os módulos, e o administrador libera cada um. O pedido e a resposta também vão por e-mail. As telas estão prontas, mas ainda não foram publicadas.
- **Um módulo não importa o código do outro.** O que for comum a mais de um vai para um lugar comum.
- **O painel do morador não lê as tabelas diretamente.** Ele pede ao banco um resumo pronto, que nunca inclui nome, e-mail ou dívida de uma unidade.

## Onde fica cada coisa

| Pasta | Conteúdo |
|---|---|
| raiz | configuração do site, `public/` e rotinas do GitHub |
| `module-center-hub` | pedido e liberação de acesso; depois, a escolha do módulo |
| `module-finance` | A Par |
| `module-neighborhood` | condomínio: `comum.js` reúne tudo o que ele usa do A Par, e `services/banco.js` é a única conexão |
| `module-work` | trabalho: `comum.js` reúne o que ele usa do A Par, e `services/guardado.js` guarda tudo no navegador (IndexedDB), nunca no banco |
| `docs` | estes documentos |

As senhas ficam no `.env.local` e nos segredos do GitHub, nunca no código. Os arquivos `.sql` ficam na pasta `supabase`, só no computador, e são testados antes de rodar no banco real.

## E-mail que envia

Uma conta do Gmail envia tudo. Para trocá-la por uma conta geral do hub, são estes os lugares:

1. Supabase, SMTP do login: endereço, nome do remetente e senha de app.
2. Supabase, segredos da função `avisar-acesso`: `GMAIL_USUARIO` e `GMAIL_SENHA_DE_APP`.
3. Modelos dos e-mails do login e a Política de Privacidade, que citam o A Par.

O endereço não fica no código nem nestes documentos.

## Em aberto

- **Lembretes por e-mail aos moradores (etapa 2):** o envio de hoje serve só para os e-mails do login. Falta escolher um jeito grátis de enviar os lembretes.
- **Projeto novo na Vercel para o hub:** entra nos endereços permitidos do login e no segredo `ENDERECO_DO_SITE`.
- **Troca do repositório:** a Vercel, os segredos e o backup ainda estão ligados ao `financeSystem`.
