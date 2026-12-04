# Ágora — projeto reorganizado

## Estrutura

```text
ana-organizado/
├── index.html          # estrutura da página
├── css/
│   └── style.css       # todos os estilos
├── js/
│   └── app.js          # lógica JavaScript
├── sql/
│   └── schema.sql      # estrutura MySQL consolidada
└── README.md
```

## O que foi reorganizado

- CSS removido do `index.html` e colocado em `css/style.css`.
- JavaScript removido do `index.html` e colocado em `js/app.js`.
- Os cinco arquivos SQL foram consolidados em um único `sql/schema.sql`.
- A ordem de criação das tabelas respeita as chaves estrangeiras: `users` antes das tabelas dependentes.
- O SQL consolidado não usa `DROP TABLE`, para reduzir o risco de apagar dados existentes.

## Como abrir

Abra a pasta no VS Code e execute o `index.html` com uma extensão de servidor local (por exemplo, Live Server). Os caminhos CSS e JS são relativos à pasta do projeto.

## Atenção: estado atual da aplicação

A interface original usa `localStorage` do navegador (`agora`) para armazenar os dados. Portanto:

- os dados ficam no navegador em que foram cadastrados;
- o banco MySQL ainda não é utilizado pela interface;
- criar as tabelas no MySQL, por si só, não ativa login real, sincronização ou persistência no servidor.

O `schema.sql` consolida a estrutura que veio nos arquivos enviados. A próxima etapa para transformar o protótipo em sistema com MySQL é criar uma API/backend, substituir as leituras e gravações em `localStorage` por requisições autenticadas e implementar sessões no servidor. Não coloque senhas em texto puro nem credenciais do banco no JavaScript do navegador.

## Banco de dados

No MySQL Workbench ou terminal MySQL, execute o conteúdo de `sql/schema.sql`. Se já existir um banco com tabelas e dados, faça backup antes de aplicar alterações. O script usa `CREATE TABLE IF NOT EXISTS`, então não recria nem altera tabelas que já existam.
