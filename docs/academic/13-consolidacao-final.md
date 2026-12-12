# Registro Acadêmico 13 — Consolidação Final do Projeto Nexo Academic

## 1. Descrição Final do Projeto

O **Nexo Academic** é uma aplicação web de gerenciamento de desempenho acadêmico desenvolvida de forma estritamente incremental em quatro módulos independentes, utilizando HTML5, CSS3, JavaScript ES Modules, Vite, LocalStorage, Chart.js, Vitest, ESLint e GitHub Actions.

- **Repositório GitHub:** https://github.com/felipe-frc/nexo-academic

---

## 2. Funcionalidades Implementadas

- **Módulo 01 — Núcleo Acadêmico (`src/domain/`):** entidades imutáveis `Disciplina` e `Avaliação`, 7 tipos acadêmicos padronizados com rótulos `pt-BR`, diferenciação entre nota zero (`0`) e pendente (`null`), precisão decimal segura em centésimos (`MAX_SAFE_SCORE`, `toCents`, `safeAddCents`, `fromCents`), tratamento de divisão por zero e 4 classificações acadêmicas (`APROVADO`, `EM_ANDAMENTO`, `APROVACAO_INVIAVEL`, `REPROVADO_POR_PONTUACAO`).
- **Módulo 02 — Gerenciamento e Persistência (`src/storage/`):** repositório CRUD completo com adaptador injetável (`LocalStorage` / memória), chave exclusiva `nexo_academic:v1:data`, esquema versionado (`schemaVersion: 1`), validação ISO-8601 de `updatedAt`, confirmação explícita de exclusão em cascata, inspeção não destrutiva, exportação bruta e reset controlado, além de prevenção contra *Lost Update* entre instâncias.
- **Módulo 03 — Inteligência Acadêmica (`src/analytics/`):** simulador de aprovação (avaliações pendentes + simulação total ou parcial de pontos não distribuídos, sem alterar dados reais), indicadores consolidados com aproveitamento geral ponderado pelos pontos avaliados, agenda cronológica de avaliações pendentes com data civil local, e relatórios individuais/consolidados com estruturas compatíveis com Chart.js.
- **Módulo 04 — Interface Visual e Integração (`src/ui/`, `src/styles/`):** 5 telas funcionais em português brasileiro (Visão Geral, Disciplinas, Avaliações, Simulador, Relatórios), tela de recuperação controlada, painel de fallback para exceções analíticas, renderização segura sem `innerHTML`, gerenciamento acessível de foco, gráficos Chart.js com preservação de `null` e responsividade validada em 5 resoluções.

---

## 3. Comparação V1 / V2 por Módulo

| Módulo | Foco da V1 | Principais evoluções na V2 |
| --- | --- | --- |
| **Módulo 01** | Entidades, validações e cálculos básicos (23 testes) | Unicidade de IDs, 7 tipos padronizados + rótulos `pt-BR`, limite `MAX_SAFE_SCORE` / `safeAddCents` corrigindo overflow real (31 testes) |
| **Módulo 02** | CRUD, adaptadores e persistência JSON v1 (44 testes) | Inspeção não destrutiva, exportação bruta, reset controlado, validação ISO-8601 de `updatedAt`, testes de transferência/isolamento e correção de `BUG-SOC-001` (54 testes) |
| **Módulo 03** | Simulador, indicadores ponderados, agenda e relatórios (68 testes) | Simulação parcial de pontos não distribuídos, validação de contrato do repositório, `unit` nos gráficos e correção de `BUG-SOC-002` e `BUG-SOC-003` (78 testes) |
| **Módulo 04** | 5 telas, paleta institucional, Chart.js e recuperação (82 testes) | Preservação de `null` em gráficos, gerenciamento de foco, validação real em Chrome headless (8 fluxos + 5 resoluções + 8 capturas), correções `QA-FIND-001`, `QA-FIND-002` e `QA-FIND-003` (88 testes) |

---

## 4. Evolução Quantitativa dos Testes Automatizados (Vitest)

| Marco | Arquivos de teste | Testes aprovados | Testes falhos |
| --- | :---: | :---: | :---: |
| Inicialização | 1 | 1 | 0 |
| Módulo 01 — V1 | 4 | 23 | 0 |
| Módulo 01 — V2 | 4 | 31 | 0 |
| Módulo 02 — V1 | 6 | 44 | 0 |
| Módulo 02 — V2 (com `BUG-SOC-001` preservado) | 7 | 49 | 1 |
| Pós-correção `BUG-SOC-001` | 7 | 54 | 0 |
| Módulo 03 — V1 | 11 | 68 | 0 |
| Módulo 03 — V2 (com `BUG-SOC-002` e `003` preservados) | 13 | 71 | 2 |
| Pós-correção `BUG-SOC-002` e `BUG-SOC-003` | 13 | 78 | 0 |
| Módulo 04 — V1 | 14 | 82 | 0 |
| Módulo 04 — V2 | 15 | 85 | 0 |
| **Consolidação Final (pós-QA)** | **16** | **88** | **0** |

---

## 5. Resumo das Três Depurações Socráticas

1. **`BUG-SOC-001` (`05-bug-soc-001.md`):** *Lost Update* entre duas instâncias do repositório compartilhando o mesmo adaptador. Corrigido com `readLatestState()` antes de toda operação mutável em `src/storage/repository.js`.
2. **`BUG-SOC-002` (`08-bug-soc-002.md`):** Overflow silencioso de `Number.MAX_SAFE_INTEGER` na acumulação global em `src/analytics/indicators.js`. Corrigido reutilizando `toCents`, `safeAddCents` e `fromCents` do domínio.
3. **`BUG-SOC-003` (`09-bug-soc-003.md`):** Divergência de data civil local vs. UTC na virada de dia/mês/ano (`toISOString().slice(0, 10)`). Corrigido com `formatLocalCalendarDate` usando `getFullYear()`, `getMonth() + 1` e `getDate()`.

---

## 6. Resumo dos Três Casos de QA Adversarial e Correções Finais

- **`QA-ADV-001` / `QA-FIND-001`:** exceção analítica em consolidação extrema tratada por `renderAnalyticsErrorFallback` em Dashboard e Relatórios, preservando dados e navegação.
- **`QA-ADV-002`:** integridade sob `STORAGE_WRITE_ERROR` comprovada (nota `20` preservada após falha ao tentar salvar `39`).
- **`QA-ADV-003`:** entradas HTML/XSS renderizadas literalmente sem execução antes e após reload.
- **`QA-FIND-002`:** recálculo/invalidação automática de simulações via `computeSubjectSimulationSignature` e `reconcileSimulationState` quando os dados reais mudam.
- **`QA-FIND-003`:** tratamento de textos extensos (2.000 caracteres sem espaços) sem overflow horizontal nas 5 resoluções (`360×800` a `1440×900`).

---

## 7. Resultados Finais de Validação

- **ESLint:** `0` erros, `0` avisos.
- **Vitest (`America/Sao_Paulo` e `UTC`):** `16` arquivos, **`88` testes aprovados, `0` falhos**.
- **Vite Build:** `38` módulos transformados, saída em `dist/`.
- **`npm audit`:** `0 vulnerabilities`.
- **Playwright Core + Google Chrome headless:** 8/8 fluxos funcionais + todos os cenários QA aprovados, `0` erros de console/página, `0` overflows horizontais nas 5 resoluções e 11 capturas reais em `docs/academic/evidencias/`.

---

## 8. Relação Completa de Evidências Disponíveis

- Registros em `docs/academic/`: `00-inicializacao.md` até `13-consolidacao-final.md` (14 arquivos).
- Capturas reais em `docs/academic/evidencias/`: `01-dashboard-vazio.png` até `11-qa-texto-longo-mobile.png` (11 arquivos PNG).
- **Evidências externas pendentes de incorporação pelo estudante:** transcrições literais das sessões conduzidas externamente no Codex (`BUG-SOC-001`, `BUG-SOC-002`, `BUG-SOC-003` e relatório integral de QA Adversarial do Codex).

---

## 9. Limitações Remanescentes

- Persistência restrita ao `LocalStorage` do navegador local (sem backend/nuvem).
- `LocalStorage` não fornece transações atômicas nativas entre abas em escrita verdadeiramente paralela.
- Testes E2E em navegador não executam automaticamente no pipeline do GitHub Actions (que valida ESLint, Vitest e Vite build).
- Exportação de backup JSON disponível; importação direta de arquivo `.json` pela interface fora do escopo atual.
