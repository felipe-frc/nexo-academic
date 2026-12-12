# Nexo Academic

Sistema web de gerenciamento de desempenho acadêmico desenvolvido em JavaScript puro (ES Modules), HTML5, CSS3, Vite, LocalStorage e Chart.js, como trabalho prático da disciplina **Engenharia de Prompt Aplicada à IA** (Ciência da Computação).

## Objetivo do Sistema

Permitir ao estudante acompanhar e planejar seu desempenho acadêmico com dados exclusivamente reais armazenados localmente:

- **Visão Geral (Dashboard):** indicadores consolidados em tempo real, gráficos Chart.js de desempenho por disciplina e distribuição de situações acadêmicas, próximas avaliações e alerta de disciplinas que exigem atenção.
- **Disciplinas:** cadastro, edição, exclusão com confirmação explícita em cascata, professor opcional, cor de identificação e configuração de critérios de pontuação total e mínima.
- **Avaliações:** gerenciamento com sete tipos acadêmicos padronizados (`Prova`, `Trabalho`, `Exercício`, `Seminário`, `Projeto`, `Atividade prática`, `Outros`), filtros por disciplina e situação/prazo, registro rápido de notas, alteração entre concluída e pendente, transferência entre disciplinas e distinção explícita entre nota zero (`0,00`) e avaliação pendente (`null`).
- **Simulador de Aprovação:** projeções hipotéticas sobre avaliações pendentes e sobre parcelas de pontos ainda não distribuídos, comparando situação real e simulada sem alterar as notas reais nem o `LocalStorage`, com recálculo/invalidação automática quando os dados reais mudam.
- **Relatórios e Recuperação Controlada:** relatório consolidado, desempenho individual por disciplina, exportação JSON bruta e proteção contra armazenamento corrompido (sem apagamento automático; reset somente mediante confirmação explícita).

## Tecnologias Utilizadas

- **HTML5**, **CSS3** e **JavaScript (ES Modules)**
- **Vite** (`^8.4.2`) — servidor de desenvolvimento e build de produção
- **LocalStorage** — persistência local versionada (`nexo_academic:v1:data`)
- **Chart.js** (`^4.6.3`) — visualizações gráficas tree-shaked
- **Vitest** (`^5.1.2`) — 88 testes automatizados (unitários, integração e regressão)
- **ESLint** (`^10.17.0`) — análise estática de código
- **Playwright Core** (`devDependency`) — validação E2E em navegador headless
- **Git** e **GitHub Actions** — integração contínua (`lint`, `test`, `build`)

## Arquitetura dos Quatro Módulos

```text
nexo-academic/
├── .github/workflows/ci.yml   # Pipeline de CI (ESLint, Vitest, Vite build)
├── docs/academic/             # Registros acadêmicos (00 a 13) e capturas reais
├── src/
│   ├── domain/                # Módulo 1 — Núcleo acadêmico (entidades, regras, cálculos e validações)
│   ├── storage/               # Módulo 2 — Gerenciamento e persistência (CRUD, adaptadores e recuperação)
│   ├── analytics/             # Módulo 3 — Inteligência acadêmica (simulador, indicadores, agenda e relatórios)
│   ├── ui/                    # Módulo 4 — Interface visual segura (5 telas, Chart.js, foco e fallback)
│   ├── styles/                # Tokens visuais e estilos responsivos
│   └── main.js                # Ponto de entrada da aplicação
└── tests/                     # Suíte automatizada (88 testes em 16 arquivos)
```

## Pré-requisitos

- **Node.js** `20+` (desenvolvido e validado em `v24.14.1`)
- **npm** `10+` (validado em `11.11.0`)

## Como Executar Localmente

1. Clonar ou extrair o projeto.
2. Acessar o diretório do código-fonte (`nexo-academic`).
3. Instalar as dependências com `npm ci`.
4. Iniciar o servidor de desenvolvimento com `npm run dev`.
5. Acessar o endereço local informado pelo Vite (por padrão `http://localhost:5173`).

```bash
git clone https://github.com/felipe-frc/nexo-academic.git
cd nexo-academic
npm ci
npm run dev
```

## Scripts de Testes, Lint e Build

| Comando | Finalidade |
| --- | --- |
| `npm run dev` | Inicia o servidor local Vite |
| `npm run build` | Gera o build otimizado de produção em `dist/` |
| `npm run preview` | Serve localmente o build gerado em `dist/` |
| `npm test` | Executa todos os 88 testes automatizados com Vitest |
| `npm run test:watch` | Executa Vitest em modo interativo |
| `npm run lint` | Executa análise estática com ESLint |
| `npm run lint:fix` | Corrige automaticamente ajustes simples de lint |

## Persistência Local e Integridade

- Os dados são salvos exclusivamente no navegador do usuário sob a chave `nexo_academic:v1:data`, com versão de esquema `schemaVersion: 1` e validação integral na leitura e na gravação.
- Em caso de JSON inválido, esquema incompatível ou inconsistência nos dados armazenados, a aplicação **não sobrescreve nem apaga os dados**: exibe a tela de recuperação controlada com exportação do conteúdo bruto e reset condicionado à confirmação explícita.

## Metodologia do Aproveitamento Ponderado

O **Aproveitamento Acadêmico Geral Ponderado** é calculado como:

$$\text{Aproveitamento Geral} = \frac{\sum \text{Notas Obtidas}}{\sum \text{Pontuações Máximas das Avaliações Concluídas}} \times 100$$

Essa métrica pondera pelo peso real dos pontos efetivamente avaliados, diferenciando-se da média aritmética simples das médias individuais. Quando não há avaliações concluídas, o indicador é apresentado como **Indisponível** (`null`), nunca como `0%`.

## Capturas Reais da Aplicação

> *Todas as imagens abaixo são capturas reais do build de produção executadas no navegador com dados sintéticos demonstrativos.*

| Dashboard (Estado Vazio) | Dashboard (Preenchido) |
| :---: | :---: |
| ![Dashboard vazio](docs/academic/evidencias/01-dashboard-vazio.png) | ![Dashboard preenchido](docs/academic/evidencias/02-dashboard-preenchido.png) |

| Simulador de Aprovação | Relatórios Consolidados |
| :---: | :---: |
| ![Simulador](docs/academic/evidencias/05-simulador.png) | ![Relatórios](docs/academic/evidencias/06-relatorios.png) |

## Limitações Técnicas Conhecidas

- **Armazenamento local por navegador:** os dados ficam restritos ao perfil/dispositivo local (`LocalStorage`), sem sincronização em nuvem ou backend.
- **Concorrência entre abas:** o `LocalStorage` não oferece transações atômicas nativas entre abas executando escritas verdadeiramente simultâneas; a aplicação sincroniza o estado antes de cada escrita e escuta o evento `storage`.
- **Limite numérico de precisão:** a soma global em centésimos respeita `Number.MAX_SAFE_INTEGER` (rejeitando explicitamente estouros com painel de proteção matemática no Dashboard e em Relatórios).
- **Backup:** a interface oferece exportação do JSON bruto para inspeção, sem importação direta de arquivo `.json` na versão atual.
