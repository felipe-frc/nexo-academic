# Nexo Academic

Sistema web de gerenciamento de desempenho acadêmico desenvolvido como trabalho prático da disciplina **Engenharia de Prompt Aplicada à IA** (Ciência da Computação).

## Stack Tecnológica

- **HTML5**, **CSS3** e **JavaScript (ES Modules)**
- **Vite** (servidor de desenvolvimento e build)
- **LocalStorage** (persistência local)
- **Chart.js** (gráficos e visualizações)
- **Vitest** (testes automatizados)
- **ESLint** (análise estática e padronização de código)
- **Git** e **GitHub Actions** (versionamento e integração contínua)

## Estrutura Modular Prevista

```text
nexo-academic/
├── .github/workflows/   # Pipeline de CI (lint, testes e build)
├── docs/academic/       # Registro de evidências acadêmicas
├── public/              # Arquivos estáticos
├── src/
│   ├── domain/          # Módulo 1 — Núcleo acadêmico (entidades, regras, cálculos e validações)
│   ├── storage/         # Módulo 2 — Gerenciamento e persistência (CRUD e LocalStorage)
│   ├── analytics/       # Módulo 3 — Inteligência acadêmica (simulador, indicadores e relatórios)
│   ├── ui/              # Módulo 4 — Interface e integração (dashboard, gráficos, formulários)
│   ├── styles/          # Folhas de estilo CSS
│   └── main.js          # Ponto de entrada da aplicação
└── tests/               # Suíte de testes automatizados (Vitest)
```

## Scripts Disponíveis

- `npm run dev` — inicia o servidor de desenvolvimento Vite.
- `npm run build` — gera o build de produção em `dist/`.
- `npm run preview` — pré-visualiza o build de produção.
- `npm test` — executa a suíte de testes com Vitest.
- `npm run test:watch` — executa o Vitest em modo interativo.
- `npm run lint` — verifica o código com ESLint.
- `npm run lint:fix` — corrige automaticamente problemas simples de lint.

## Estado Atual

Ambiente inicializado e validado. Os quatro módulos funcionais ainda não foram implementados.
