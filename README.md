<div align="center">

<h1>Nexo Academic</h1>

<p>
  <strong>Sistema web de gerenciamento de desempenho acadêmico</strong><br />
  Planejamento de disciplinas, controle de avaliações, indicadores ponderados e simulação hipotética de aprovação com persistência local.
</p>

<p>
  <a href="https://github.com/felipe-frc/nexo-academic/actions/workflows/ci.yml">
    <img src="https://github.com/felipe-frc/nexo-academic/actions/workflows/ci.yml/badge.svg" alt="CI — Lint, Testes e Build" />
  </a>
  <img src="https://img.shields.io/badge/tests-88%20passing-3B927B?style=flat-square" alt="88 testes aprovados" />
  <img src="https://img.shields.io/badge/ESLint-0%20errors-2563EB?style=flat-square" alt="ESLint sem erros" />
  <img src="https://img.shields.io/badge/JavaScript-ES%20Modules-14243B?style=flat-square" alt="JavaScript ES Modules" />
  <img src="https://img.shields.io/badge/Vite-8.x-2563EB?style=flat-square" alt="Vite" />
  <img src="https://img.shields.io/badge/Chart.js-4.x-14243B?style=flat-square" alt="Chart.js" />
</p>

<p>
  <a href="#funcionalidades-principais">Funcionalidades</a> ·
  <a href="#galeria-da-aplicação">Galeria</a> ·
  <a href="#arquitetura-do-sistema">Arquitetura</a> ·
  <a href="#qualidade-e-testes">Qualidade e Testes</a> ·
  <a href="#instalação-e-execução-local">Execução Local</a>
</p>

</div>

---

## 📌 Apresentação do Projeto

O **Nexo Academic** é uma aplicação web desenvolvida de forma incremental como trabalho prático da disciplina **Engenharia de Prompt Aplicada à IA** (Ciência da Computação).

Construído em **HTML5, CSS3 e JavaScript puro (ES Modules)**, sem frameworks frontend ou backend externo, o sistema permite acompanhar disciplinas, registrar avaliações e notas, consultar indicadores consolidados e simular cenários de aprovação utilizando exclusivamente dados reais armazenados no navegador.

---

## ✨ Funcionalidades Principais

| Módulo / Tela | Capacidades implementadas |
| --- | --- |
| **Visão Geral (Dashboard)** | 4 indicadores reais em tempo real, gráficos Chart.js de desempenho por disciplina e distribuição de situações, próximas avaliações, alerta de disciplinas críticas e estado vazio orientativo (sem dados fictícios). |
| **Disciplinas** | Cadastro, edição e exclusão com confirmação explícita em cascata, professor opcional, cor de identificação, critérios de pontuação total/mínima e classificação acadêmica automática. |
| **Avaliações** | Gerenciamento completo com 7 tipos padronizados (`Prova`, `Trabalho`, `Exercício`, `Seminário`, `Projeto`, `Atividade prática`, `Outros`), filtros por disciplina e prazo, registro rápido de notas, retorno para pendente, transferência entre disciplinas e distinção explícita entre nota zero (`0,00`) e pendente (`null`). |
| **Simulador de Aprovação** | Projeções hipotéticas em avaliações pendentes e sobre parcelas de pontos ainda não distribuídos, comparativo lado a lado (real vs. simulado) sem alterar o `LocalStorage`, com recálculo/invalidação automática quando os dados reais mudam. |
| **Relatórios e Recuperação** | Resumo consolidado, nota metodológica de aproveitamento ponderado, gráfico de pontuações por disciplina, exportação JSON bruta e tela de recuperação controlada para armazenamento corrompido (sem apagamento automático). |

---

## 🖼️ Galeria da Aplicação

> *Capturas reais do build de produção executadas no navegador com dados sintéticos demonstrativos.*

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/academic/evidencias/02-dashboard-preenchido.png" alt="Dashboard preenchido com gráficos Chart.js" width="100%" /><br />
      <sub><strong>Visão Geral (Dashboard)</strong> — Indicadores reais e gráficos Chart.js</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/academic/evidencias/03-disciplinas.png" alt="Tela de gerenciamento de disciplinas" width="100%" /><br />
      <sub><strong>Disciplinas</strong> — Critérios de aprovação, cores e status acadêmico</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/academic/evidencias/04-avaliacoes.png" alt="Tela de gerenciamento de avaliações" width="100%" /><br />
      <sub><strong>Avaliações</strong> — Filtros, prazos e distinção entre nota zero e pendente</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/academic/evidencias/05-simulador.png" alt="Tela do simulador de aprovação" width="100%" /><br />
      <sub><strong>Simulador de Aprovação</strong> — Comparativo real vs. cenário hipotético</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/academic/evidencias/06-relatorios.png" alt="Tela de relatórios consolidados" width="100%" /><br />
      <sub><strong>Relatórios</strong> — Aproveitamento ponderado e pontuações por disciplina</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/academic/evidencias/08-responsividade-mobile.png" alt="Layout responsivo em smartphone" width="100%" /><br />
      <sub><strong>Responsividade Mobile</strong> — Validado em 360×800 e 390×844 sem overflow</sub>
    </td>
  </tr>
</table>

<details>
  <summary>Ver capturas adicionais de estado vazio e validação de qualidade (QA)</summary>
  <br />
  <table>
    <tr>
      <td align="center" width="50%">
        <img src="docs/academic/evidencias/01-dashboard-vazio.png" alt="Dashboard em estado inicial vazio" width="100%" /><br />
        <sub><strong>Estado Inicial Vazio</strong> — Sem dados fictícios</sub>
      </td>
      <td align="center" width="50%">
        <img src="docs/academic/evidencias/07-validacao-entrada-invalida.png" alt="Validação de entrada inválida" width="100%" /><br />
        <sub><strong>Validação de Formulários</strong> — Rejeição preservando dados válidos</sub>
      </td>
    </tr>
    <tr>
      <td align="center" width="50%">
        <img src="docs/academic/evidencias/09-qa-integridade-matematica.png" alt="Painel de proteção de integridade matemática" width="100%" /><br />
        <sub><strong>QA-ADV-001</strong> — Fallback controlado de integridade matemática</sub>
      </td>
      <td align="center" width="50%">
        <img src="docs/academic/evidencias/10-qa-simulacao-atualizada.png" alt="Recálculo automático da simulação" width="100%" /><br />
        <sub><strong>QA-FIND-002</strong> — Recálculo automático após alteração de nota real</sub>
      </td>
    </tr>
  </table>
</details>

---

## 🛠️ Tecnologias Utilizadas

<p>
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white" alt="CSS3" />
  <img src="https://img.shields.io/badge/JavaScript-ES%20Modules-14243B?style=flat-square&logo=javascript&logoColor=F7DF1E" alt="JavaScript ES Modules" />
  <img src="https://img.shields.io/badge/Vite-2563EB?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Chart.js-14243B?style=flat-square&logo=chartdotjs&logoColor=white" alt="Chart.js" />
  <img src="https://img.shields.io/badge/Vitest-3B927B?style=flat-square&logo=vitest&logoColor=white" alt="Vitest" />
  <img src="https://img.shields.io/badge/ESLint-14243B?style=flat-square&logo=eslint&logoColor=white" alt="ESLint" />
  <img src="https://img.shields.io/badge/GitHub%20Actions-2563EB?style=flat-square&logo=githubactions&logoColor=white" alt="GitHub Actions" />
</p>

- **Frontend e Build:** HTML5, CSS3, JavaScript ES Modules, Vite (`^8.4.2`) e Chart.js (`^4.6.3`)
- **Persistência:** `LocalStorage` com serialização JSON e esquema versionado (`schemaVersion: 1`)
- **Qualidade:** Vitest (`^5.1.2`), ESLint (`^10.17.0`), Playwright Core (validação E2E em desenvolvimento) e GitHub Actions

---

## 🧱 Arquitetura do Sistema

A aplicação separa estritamente regras de negócio, persistência, inteligência analítica e interface visual:

```text
nexo-academic/
├── .github/workflows/ci.yml   # Pipeline de CI (ESLint, Vitest e Vite build)
├── docs/academic/             # Registros acadêmicos (00 a 13) e capturas reais
├── src/
│   ├── domain/                # Módulo 1 — Entidades, validações e cálculos matemáticos
│   ├── storage/               # Módulo 2 — Repositório CRUD, adaptadores e recuperação
│   ├── analytics/             # Módulo 3 — Simulador, indicadores ponderados, agenda e relatórios
│   ├── ui/                    # Módulo 4 — 5 telas, componentes seguros, Chart.js e fallback
│   ├── styles/                # Tokens da paleta visual e estilos responsivos
│   └── main.js                # Ponto de entrada da aplicação
└── tests/                     # 88 testes automatizados (domain, storage, analytics e ui)
```

---

## 🧪 Qualidade e Testes

- **88 testes automatizados aprovados** em 16 arquivos Vitest, validados em `America/Sao_Paulo` e `UTC`.
- **Análise estática e segurança:** ESLint com `0` erros e `0` avisos; `npm audit` com `0` vulnerabilidades.
- **Integração Contínua:** GitHub Actions executa `npm ci`, `npm run lint`, `npm test` e `npm run build` em cada push e pull request para `main`.
- **Validação em navegador real:** 8 fluxos funcionais + cenários adversariais (`QA-ADV-001`, `QA-ADV-002`, `QA-ADV-003`) verificados com Playwright Core + Google Chrome headless em 5 resoluções (`1440×900`, `1366×768`, `768×1024`, `390×844` e `360×800`), com `0` erros de console/página e `0` overflows horizontais.
- **Rastreabilidade acadêmica:** 3 sessões de depuração socrática (`BUG-SOC-001`, `BUG-SOC-002`, `BUG-SOC-003`) e 3 correções de QA adversarial (`QA-FIND-001`, `QA-FIND-002`, `QA-FIND-003`) documentadas em `docs/academic/`.

---

## 🚀 Instalação e Execução Local

### Pré-requisitos

- **Node.js** `20+` (validado em `v24.14.1`)
- **npm** `10+` (validado em `11.11.0`)

### Passo a passo

1. Clone ou extraia o repositório do projeto.
2. Acesse o diretório do código-fonte (`nexo-academic`).
3. Instale as dependências exatamente conforme o lockfile com `npm ci`.
4. Inicie o servidor local com `npm run dev`.
5. Abra no navegador o endereço informado pelo Vite (padrão: `http://localhost:5173`).

```bash
git clone https://github.com/felipe-frc/nexo-academic.git
cd nexo-academic
npm ci
npm run dev
```

---

## 📋 Comandos Disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento Vite |
| `npm run build` | Gera o build de produção otimizado em `dist/` |
| `npm run preview` | Pré-visualiza localmente o build gerado em `dist/` |
| `npm test` | Executa a suíte completa com os 88 testes automatizados (Vitest) |
| `npm run test:watch` | Executa o Vitest em modo interativo |
| `npm run lint` | Executa análise estática com ESLint |
| `npm run lint:fix` | Aplica correções automáticas de lint quando disponíveis |

---

## 📐 Persistência, Metodologia de Cálculo e Limitações Técnicas

### Persistência Local e Recuperação Controlada

Os dados são gravados localmente sob a chave exclusiva `nexo_academic:v1:data` com versão de esquema `schemaVersion: 1` e validação integral na leitura e na escrita. Caso o armazenamento contenha JSON inválido, versão incompatível ou dados inconsistentes, o Nexo Academic **nunca sobrescreve ou apaga os dados automaticamente**, exibindo a tela de recuperação com exportação do conteúdo bruto e reset somente mediante confirmação explícita.

### Metodologia do Aproveitamento Ponderado

O **Aproveitamento Acadêmico Geral Ponderado** considera o peso real dos pontos já avaliados (e não a média aritmética simples entre disciplinas):

$$\text{Aproveitamento Geral} = \frac{\sum \text{Notas Obtidas}}{\sum \text{Pontuações Máximas das Avaliações Concluídas}} \times 100$$

Quando não existem avaliações concluídas, o indicador é exibido como **Indisponível** (`null`), nunca como `0%`. A classificação acadêmica considera exclusivamente a pontuação (`Aprovado`, `Em andamento`, `Aprovação inviável` e `Reprovado por pontuação`).

### Limitações Técnicas Conhecidas

- **Persistência restrita ao navegador:** os dados ficam armazenados no perfil local (`LocalStorage`), sem sincronização em nuvem ou backend.
- **Concorrência entre abas:** a API `LocalStorage` não oferece transações atômicas nativas entre abas em escrita verdadeiramente simultânea; o sistema sincroniza o estado antes de cada gravação e escuta o evento `storage`.
- **Limite numérico de precisão:** somas globais em centésimos respeitam `Number.MAX_SAFE_INTEGER`; consolidações acima desse limite são rejeitadas com painel controlado preservando os dados.
- **Backup:** a interface disponibiliza exportação do JSON bruto para inspeção, sem importação direta de arquivo `.json` na versão atual.

---

## 👤 Autor

Desenvolvido por **[@felipe-frc](https://github.com/felipe-frc)** como trabalho acadêmico da disciplina **Engenharia de Prompt Aplicada à IA** — Curso de Ciência da Computação.
