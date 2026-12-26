# 🎓 Nexo Academic

**Clareza e precisão no acompanhamento do seu desempenho acadêmico.**

Aplicação web de **gerenciamento de desempenho acadêmico**, desenvolvida em **HTML5, CSS3, JavaScript ES Modules, Vite 8, LocalStorage e Chart.js 4**, reunindo painel consolidado com aproveitamento ponderado, gerenciamento completo de disciplinas e avaliações, simulador hipotético de aprovação, relatórios analíticos, recuperação controlada de armazenamento corrompido e validação automatizada com **88 testes Vitest** e **Playwright E2E**.

📂 [Repositório](https://github.com/felipe-frc/nexo-academic) • 🧪 [GitHub Actions](https://github.com/felipe-frc/nexo-academic/actions) • 📄 [Consolidação Acadêmica](docs/academic/13-consolidacao-final.md)

[![CI — Lint, Testes e Build](https://github.com/felipe-frc/nexo-academic/actions/workflows/ci.yml/badge.svg)](https://github.com/felipe-frc/nexo-academic/actions)
![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-14243B?logo=javascript&logoColor=F7DF1E)
![Vite](https://img.shields.io/badge/Vite-8-2563EB?logo=vite&logoColor=white)
![Chart.js](https://img.shields.io/badge/Chart.js-4-14243B?logo=chartdotjs&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-88%20passing-3B927B?logo=vitest&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-0%20errors-4B32C3?logo=eslint&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-E2E-2EAD33?logo=playwright&logoColor=white)
![Security](https://img.shields.io/badge/audit-0%20vulnerabilities-brightgreen)

---

## 📌 Sobre o projeto

O **Nexo Academic** foi desenvolvido de forma incremental como trabalho prático da disciplina **Engenharia de Prompt Aplicada à IA** (Ciência da Computação), estruturado em quatro módulos independentes sem frameworks frontend, backend ou banco de dados remoto.

Todo o sistema opera exclusivamente com **dados reais cadastrados pelo estudante** e persistidos no navegador (`LocalStorage`), diferenciando explicitamente notas zero (`0,00`), avaliações pendentes (`null`), indicadores indisponíveis e projeções hipotéticas.

### 🎯 O que este projeto demonstra

| Competência | Aplicação prática no projeto |
| :--- | :--- |
| **Arquitetura Modular (ES Modules)** | Separação rigorosa entre `domain/`, `storage/`, `analytics/` e `ui/`, sem duplicação de regras matemáticas ou validações |
| **Integridade Numérica** | Aritmética em centésimos protegida contra `Number.MAX_SAFE_INTEGER` (`toCents`, `safeAddCents`, `fromCents`) e tratamento de divisão por zero |
| **Persistência Resiliente** | Esquema JSON versionado (`schemaVersion: 1`), prevenção de *Lost Update*, exportação bruta e reset somente com confirmação explícita |
| **Inteligência Acadêmica** | Aproveitamento geral ponderado pelos pontos avaliados, classificação cronológica em data civil local e simulador não destrutivo |
| **Segurança & Acessibilidade UI** | Renderização segura sem `innerHTML` (proteção XSS), gerenciamento de foco, badges com texto + símbolo + cor e responsividade de `360px` a `1440px` |
| **Engenharia de Qualidade** | 88 testes Vitest (`America/Sao_Paulo` e `UTC`), ESLint, CI no GitHub Actions, 3 depurações socráticas e 3 casos de QA adversarial |

---

## 🚀 Funcionalidades

| Área | Recursos implementados |
| :--- | :--- |
| 📊 **Visão Geral (Dashboard)** | 4 indicadores consolidados reais, gráficos Chart.js (desempenho por disciplina preservando `null` e distribuição das situações), próximas avaliações, disciplinas que exigem atenção e estado vazio orientativo |
| 📚 **Disciplinas** | Cadastro, edição e exclusão com confirmação explícita em cascata, professor opcional, cor de identificação, critérios de pontuação total/mínima e situação acadêmica automática |
| 📝 **Avaliações** | CRUD completo com 7 tipos padronizados (`Prova`, `Trabalho`, `Exercício`, `Seminário`, `Projeto`, `Atividade prática`, `Outros`), filtros por disciplina e prazo, nota rápida inline, retorno para pendente, transferência entre disciplinas e distinção clara entre nota zero e pendente |
| 🎯 **Simulador de Aprovação** | Projeções hipotéticas em avaliações pendentes e sobre parcelas de pontos ainda não distribuídos, comparativo real vs. simulado sem alterar o `LocalStorage` e recálculo/invalidação automática quando os dados reais mudam |
| 📈 **Relatórios** | Resumo consolidado, nota metodológica do aproveitamento ponderado, gráfico de pontuações por disciplina, desempenho individual, distribuição percentual, lista de pendentes e exportação JSON bruta |
| 🛡️ **Recuperação Controlada** | Diagnóstico de `INVALID_JSON`, `SCHEMA_MISMATCH` e `CORRUPTED_DATA` sem sobrescrita automática, exportação do conteúdo original e fallback controlado para exceções analíticas |

---

## 📸 Interface

Todas as capturas abaixo foram geradas em alta resolução (`deviceScaleFactor: 2`) a partir do **build real de produção** com **dados sintéticos demonstrativos**. Clique em qualquer imagem para abri-la em resolução original.

### 📊 Visão Geral — Dashboard

Painel consolidado com os 4 indicadores reais, gráfico de desempenho por disciplina (preservando disciplinas sem avaliações concluídas como dados indisponíveis, e não `0%`), distribuição das situações acadêmicas, próximas avaliações e alerta de disciplinas que exigem atenção.

[![Visão Geral — Dashboard Desktop](docs/images/dashboard-desktop.png)](docs/images/dashboard-desktop.png)

### 📚 Disciplinas

Cadastro e edição com critérios configuráveis de pontuação total e mínima, cor de identificação, professor opcional, pontuação acumulada, aproveitamento e proteção por confirmação explícita de exclusão em cascata.

[![Disciplinas Desktop](docs/images/disciplinas-desktop.png)](docs/images/disciplinas-desktop.png)

### 📝 Avaliações

Gerenciamento com os sete tipos acadêmicos padronizados, filtros por disciplina e situação/prazo, registro rápido de notas, alteração entre concluída e pendente e diferenciação visual e textual entre **Concluída (Nota zero)** e **Pendente**.

[![Avaliações Desktop](docs/images/avaliacoes-desktop.png)](docs/images/avaliacoes-desktop.png)

### 🎯 Simulador de Aprovação

Projeção hipotética claramente isolada dos dados reais, comparando lado a lado a **Situação Real (Persistida)** e o **Cenário Simulado (Hipotético)** com deltas de pontuação e recálculo automático caso os dados reais sejam alterados.

[![Simulador de Aprovação Desktop](docs/images/simulador-desktop.png)](docs/images/simulador-desktop.png)

### 📈 Relatórios Consolidados

Visão analítica completa com explicação da metodologia de aproveitamento ponderado, gráfico Chart.js de pontuações obtidas/restantes/necessárias, desempenho individual por disciplina, distribuição percentual e exportação JSON bruta.

[![Relatórios Consolidados Desktop](docs/images/relatorios-desktop.png)](docs/images/relatorios-desktop.png)

### 📱 Responsividade — Desktop (`1440×900`) e Mobile (`390×844`)

Adaptação responsiva com menu lateral recolhível, empilhamento de indicadores, tabelas com rolagem interna controlada e zero overflow horizontal validado até `360×800`.

| Dashboard Mobile (`390×844`) | Simulador Mobile (`390×844`) |
| :---: | :---: |
| [![Dashboard Mobile](docs/images/dashboard-mobile.png)](docs/images/dashboard-mobile.png) | [![Simulador Mobile](docs/images/simulador-mobile.png)](docs/images/simulador-mobile.png) |

---

## 🛠️ Tecnologias

| Camada / Área | Tecnologia | Aplicação real no repositório |
| :--- | :--- | :--- |
| **Interface Web** | HTML5 + CSS3 + JavaScript ES Modules | `index.html`, `src/styles/`, `src/ui/` — 5 telas, foco acessível e renderização segura sem `innerHTML` |
| **Empacotamento** | Vite 8 (`^8.4.2`) | Servidor local (`npm run dev`) e bundle otimizado em `dist/` (`npm run build`) |
| **Visualização de Dados** | Chart.js 4 (`^4.6.3`) | Gráficos tree-shaked de desempenho, distribuição de situações e pontuações por disciplina |
| **Persistência Local** | Web Storage API (`LocalStorage`) | Chave exclusiva `nexo_academic:v1:data`, esquema v1, validação integral e adaptador em memória para testes |
| **Testes Automatizados** | Vitest 5 (`^5.1.2`) | 88 testes cobrindo domínio, persistência, inteligência acadêmica, UI e regressões QA |
| **Validação E2E** | Playwright Core (`devDependency`) | Validação funcional dos 8 fluxos, cenários adversariais, 5 resoluções e capturas em alta resolução |
| **Qualidade & CI** | ESLint 10 (`^10.17.0`) + GitHub Actions | Análise estática e pipeline automatizado (`lint`, `test`, `build`) em `.github/workflows/ci.yml` |

---

## 🏗️ Arquitetura

A arquitetura separa o núcleo matemático, a camada de persistência, os serviços analíticos e a interface gráfica em fluxos unidirecionais:

```mermaid
flowchart LR
    User["Estudante (Navegador)"] --> UI["Módulo 4 — Interface (src/ui/)"]
    UI --> Analytics["Módulo 3 — Inteligência Acadêmica (src/analytics/)"]
    UI --> Storage["Módulo 2 — Repositório & Persistência (src/storage/)"]
    Analytics --> Domain["Módulo 1 — Núcleo Acadêmico (src/domain/)"]
    Storage --> Domain
    Storage <--> LS[("LocalStorage (nexo_academic:v1:data)")]
    UI --> Charts["Chart.js 4 (src/ui/charts.js)"]
```

### 📁 Estrutura do repositório

```txt
nexo-academic/
├── .github/workflows/ci.yml   # CI: npm ci, ESLint, Vitest e Vite build
├── docs/
│   ├── images/                # Capturas 2x de apresentação do README
│   └── academic/              # Registros acadêmicos (00 a 13) e evidências originais
├── src/
│   ├── domain/                # Módulo 1 — Entidades, validações, precisão e cálculos
│   ├── storage/               # Módulo 2 — Adaptadores, persistência JSON e repositório CRUD
│   ├── analytics/             # Módulo 3 — Simulador, indicadores ponderados, agenda e relatórios
│   ├── ui/                    # Módulo 4 — Controlador, 5 telas, Chart.js, fallback e recuperação
│   ├── styles/                # Tokens de paleta (#14243B, #2563EB, #3B927B) e layout responsivo
│   └── main.js                # Ponto de entrada da aplicação
├── tests/                     # 88 testes automatizados em 16 arquivos (domain, storage, analytics, ui)
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

---

## ✅ Qualidade e testes

| Suíte / Verificação | Comando verificado | Aprovados | Reprovados | Escopo |
| :--- | :--- | ---: | ---: | :--- |
| **Vitest (`America/Sao_Paulo` e `UTC`)** | `npm test` | **88** | **0** | 16 arquivos: Domínio (`30`), Persistência e `BUG-SOC-001` (`23`), Inteligência Acadêmica, `BUG-SOC-002` e `BUG-SOC-003` (`24`), UI e Regressões QA (`10`), Smoke (`1`) |
| **ESLint** | `npm run lint` | **0 erros** | **0** | Análise estática de `src/`, `tests/` e configurações |
| **Vite Build** | `npm run build` | **38 módulos** | **0** | Empacotamento de produção limpo em `dist/` |
| **Auditoria de dependências** | `npm audit` | **0 vuln.** | **0** | Verificação de segurança da árvore de pacotes |
| **Validação E2E (Playwright + Chrome)** | Execução sobre `vite preview` | **8/8 fluxos + QA** | **0** | CRUD, simulador, persistência, cascata, `QA-ADV-001/002/003`, `0` erros de console/página e `0px` de overflow em `1440×900`, `1366×768`, `768×1024`, `390×844` e `360×800` |

### 📐 Metodologia do aproveitamento ponderado e limitações

- **Aproveitamento Geral Ponderado:** calculado como $(\sum \text{Notas Obtidas} \div \sum \text{Pontuações Máximas Concluídas}) \times 100$, ponderando pelo peso real dos pontos já avaliados (distinto da média aritmética simples). Sem avaliações concluídas, exibe **Indisponível** (`null`).
- **Persistência local:** os dados ficam armazenados exclusivamente no `LocalStorage` do navegador local (`nexo_academic:v1:data`), sem sincronização em nuvem ou transações atômicas nativas entre abas em escrita verdadeiramente paralela.
- **Limites numéricos e backup:** somas globais respeitam `Number.MAX_SAFE_INTEGER` em centésimos (exibindo painel controlado em caso de estouro) e a interface oferece exportação JSON bruta para inspeção, sem importação direta de arquivo `.json` na versão atual.

---

## ⚙️ Instalação e execução local

### Pré-requisitos

- **Node.js 24 LTS** (validado em `v24.14.1`)
- **npm** `10+` (validado em `11.11.0`)

### Passo a passo

1. Clone ou extraia o repositório do projeto.
2. Acesse o diretório do código-fonte (`nexo-academic`).
3. Instale as dependências com `npm ci`.
4. Inicie o servidor local com `npm run dev`.
5. Acesse o endereço exibido pelo Vite no navegador (padrão: `http://localhost:5173`).

```bash
git clone https://github.com/felipe-frc/nexo-academic.git
cd nexo-academic
npm ci
npm run dev
```

### Conferindo o build de produção

Para testar a versão compilada antes de distribuir o projeto:

```bash
npm run build
npm run preview
```

Abra o endereço informado pelo Vite (normalmente `http://localhost:4173`). Como o LocalStorage é isolado por origem, os dados cadastrados no servidor de desenvolvimento (`localhost:5173`) não aparecem automaticamente no preview. Utilize dados demonstrativos para testar e preserve o endereço original para consultar seus registros.

### Cuidados com os dados e exportação

O Nexo Academic não possui conta nem sincronização entre dispositivos. Para preservar os registros acadêmicos:

- Utilize sempre o mesmo navegador, perfil e endereço (protocolo, host e porta); mudanças nessas condições podem fazer o painel parecer vazio, sem que os registros originais tenham sido apagados.
- Antes de limpar os dados do navegador, trocar de dispositivo ou redefinir a aplicação, exporte o JSON pela área de **Relatórios**. Guarde o arquivo em um local privado, pois ele contém os registros acadêmicos cadastrados.
- Em caso de erro de armazenamento, preserve primeiro o conteúdo original pela exportação oferecida na tela de recuperação. Só confirme a redefinição depois de ter guardado o arquivo e entendido que os registros locais serão removidos.

**Limitação:** a exportação preserva uma cópia dos dados para inspeção; a versão atual não oferece importação/restauração automática pela interface.

### Comandos disponíveis

| Comando | Finalidade |
| :--- | :--- |
| `npm run dev` | Inicia o servidor de desenvolvimento Vite |
| `npm run build` | Gera o build de produção em `dist/` |
| `npm run preview` | Serve localmente o build gerado em `dist/` |
| `npm test` | Executa os 88 testes automatizados com Vitest |
| `npm run test:watch` | Executa o Vitest em modo interativo |
| `npm run lint` | Executa análise estática com ESLint |
| `npm run lint:fix` | Aplica correções automáticas de lint |

---

## 👨🏻‍💻 Autor

**Marcos Felipe França**

[LinkedIn](https://www.linkedin.com/in/marcosfelipefrc) • [GitHub](https://github.com/felipe-frc)
