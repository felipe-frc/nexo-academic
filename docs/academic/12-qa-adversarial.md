# Registro Acadêmico 12 — QA Adversarial e Correções Finais

> **Nota sobre evidência externa:** a auditoria inicial por *Adversarial Prompting* foi conduzida de forma independente no Codex. Como este ambiente não possui acesso ao relatório original completo gerado no Codex, a transcrição literal daquela auditoria externa permanece como evidência externa pendente de incorporação pelo estudante no relatório final.

---

## 1. Casos de QA Adversarial Consolidados

### QA-ADV-001 — Integridade Matemática (`QA-FIND-001`)

- **Cenário extremo:** duas disciplinas individualmente válidas com `totalPoints = MAX_SAFE_SCORE` (`90071992547409`) e avaliações concluídas de `MAX_SAFE_SCORE` cada. A soma consolidada em centésimos (`18014398509481800`) excede `Number.MAX_SAFE_INTEGER` (`9007199254740991`).
- **Proteção existente no domínio/analytics:** `calculateAcademicIndicators` rejeita corretamente o estouro lançando `DomainValidationError` (corrigido em `BUG-SOC-002`).
- **Falha de integração observada (`QA-FIND-001`):** na V2 inicial do Módulo 04, Dashboard e Relatórios não tratavam a exceção lançada por `generateReportFromRepository`, deixando a área principal vazia ao tentar renderizar.
- **Correção aplicada:** criado `src/ui/analyticsFallback.js` (`renderAnalyticsErrorFallback`) e integrado via `try/catch` em `src/ui/views/dashboard.js` e `src/ui/views/reports.js`. A proteção matemática foi 100% preservada; a tela exibe alerta acessível (`role="alert"`), lista as disciplinas armazenadas com seus totais, não executa reset automático e oferece botões diretos para **Disciplinas** e **Avaliações**.
- **Resultado antes e depois:**
  - *Antes:* exceção não tratada na renderização deixando Dashboard/Relatórios vazios.
  - *Depois:* painel controlado exibido no Dashboard e em Relatórios, `0` erros de console/página, dados preservados após reload e navegação funcional.
- **Evidências:** `tests/ui/qa-regressions.test.js` e captura real `docs/academic/evidencias/09-qa-integridade-matematica.png`.

### QA-ADV-002 — Persistência e Integridade sob Falha de Gravação

- **Cenário:** avaliação de 40 pontos com nota persistida `20`; tentativa de atualização para `39` sob falha simulada de gravação (`QuotaExceededError` -> `STORAGE_WRITE_ERROR`).
- **Proteção existente comprovada:** `repository.js` só atualiza `currentState` após `saveState` concluir com sucesso. O JSON armazenado e o snapshot em memória permaneceram intactos com nota `20`, e uma nova instância recarregada recuperou `20`.
- **Teste de regressão:** `tests/ui/qa-regressions.test.js` (`QA-ADV-002`).

### QA-ADV-003 — Entradas Adversariais (HTML / XSS)

- **Cenário:** cadastro de disciplina com nome contendo payload HTML/script inofensivo (`<img src=x onerror="window.__xssTriggered=true"><script>window.__xssTriggered=true</script>`), seguido de recarregamento da página.
- **Proteção existente comprovada:** toda a camada de UI usa `document.createElement` e `textContent` (nenhum uso de `innerHTML` com dados do usuário). No teste real em Google Chrome headless, `window.__xssTriggered` permaneceu `false` antes e após reload, e o texto foi renderizado literalmente na tabela.

---

## 2. Registro dos Três Defeitos Encontrados no QA (`QA-FIND-001`, `QA-FIND-002`, `QA-FIND-003`)

### `QA-FIND-001` — Exceção analítica não tratada no Dashboard e em Relatórios

- **Status:** **Corrigido e validado** (ver `QA-ADV-001` acima).
- **Arquivos alterados:** `src/ui/analyticsFallback.js`, `src/ui/views/dashboard.js`, `src/ui/views/reports.js`, `src/ui/index.js`.

### `QA-FIND-002` — Simulação desatualizada após alteração de dados reais

- **Sintoma:** após simular nota `40` em avaliação pendente de `60` pts (com avaliação concluída de `20/40`, resultando em `60 pts / Aprovado`), alterar a nota real de `20` para `0` e voltar ao Simulador continuava exibindo `60 pts / Aprovado`.
- **Causa raiz:** `viewState.lastSimulation` armazenava o resultado simulado sem verificar se a disciplina ou suas avaliações haviam sido alteradas desde o cálculo.
- **Correção aplicada:** implementadas `computeSubjectSimulationSignature(subject, assessments)` e `reconcileSimulationState(simulationRecord, subject, assessments)` em `src/ui/views/simulator.js`. A cada renderização do Simulador, a assinatura do estado real é comparada à assinatura salva: se houver mudança, o cenário é **recalculado automaticamente** com os dados reais atualizados (exibindo `40,00 pts / Reprovado por pontuação` e aviso explícito `#simulation-sync-notice`), ou **invalidado explicitamente** caso os inputs hipotéticos não sejam mais válidos (ex.: avaliação excluída ou concluída). Nunca modifica o `LocalStorage`.
- **Evidências:** `tests/ui/qa-regressions.test.js` e captura real `docs/academic/evidencias/10-qa-simulacao-atualizada.png`.

### `QA-FIND-003` — Overflow horizontal com textos extensos sem espaços em mobile

- **Sintoma:** um nome de disciplina com 2.000 caracteres consecutivos sem espaços provocava overflow horizontal e recorte na edição em `360×800` e `390×844`.
- **Causa raiz:** títulos de cards (`.card-title`), banners, células de tabela e campos `<select>` não tinham regras explícitas de quebra de palavras longas (`overflow-wrap: anywhere; word-break: break-word`) nem truncamento acessível com `title`.
- **Correção aplicada:** adicionadas classes `.text-clamp` e `.cell-text-wrap` e `overflow-wrap: anywhere` / `word-break: break-word` em `src/styles/main.css`, com atributo `title` contendo o texto completo nos títulos de edição e células de `subjects.js` e `assessments.js` (além de acesso integral no `<input>` de edição).
- **Validação real no Chrome headless:** `overflow: false` (`scrollWidth === innerWidth`) em **todas as 5 resoluções** (`1440×900`, `1366×768`, `768×1024`, `390×844` e `360×800`) com `inputValueLength === 2000`.
- **Evidência:** captura real `docs/academic/evidencias/11-qa-texto-longo-mobile.png`.
