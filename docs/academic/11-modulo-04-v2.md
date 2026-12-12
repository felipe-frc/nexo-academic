# Registro Acadêmico 11 — Módulo 04: Interface Visual e Integração (V2 — Iterative Refinement)

## 1. Prompt V2 Integral

```markdown
# Nexo Academic — Módulo 04: Interface Visual e Integração — V2

## 1. Contexto

A primeira versão da interface visual do Nexo Academic foi implementada com 82 testes aprovados, lint sem erros e build bem-sucedido.

Esta interação corresponde ao refinamento V2 do Módulo 04, utilizando a técnica Iterative Refinement.

Preserve o prompt-mestre, os guardrails, a identidade visual e todas as funcionalidades anteriormente implementadas.

Diretório:

`C:\Users\mfeli\OneDrive\Área de Trabalho\eng de prompt\nexo-academic`

Branch atual: `feature/user-interface`.

## 2. Refinamentos obrigatórios

### 2.1. Correção da representação dos indicadores

Corrija o comportamento identificado em `src/ui/views/dashboard.js`, no qual valores de aproveitamento iguais a null são convertidos em zero no dataset do Chart.js.

Garanta que:

- Disciplinas sem avaliações concluídas sejam representadas como dados indisponíveis.
- Disciplinas com nota zero apresentem aproveitamento de 0%.
- Valores nulos sejam preservados nos datasets.
- Tooltips, legendas e estados vazios sejam coerentes.
- Os demais gráficos e relatórios respeitem a mesma distinção.

Registre o comportamento anterior, a correção e o resultado obtido.

### 2.2. Acessibilidade e gerenciamento de foco

Aprimore o gerenciamento de foco durante:

- Cadastro e edição de disciplinas.
- Cadastro e edição de avaliações.
- Registro de notas.
- Confirmações de exclusão.
- Exibição de erros de validação.
- Navegação entre telas.
- Renderização dos resultados do simulador.

Garanta navegação por teclado, foco visível, associação correta de labels e mensagens acessíveis.

Não adicione complexidade desnecessária.

### 2.3. Refinamento visual

Preserve a identidade visual existente.

Revise:

- Consistência dos espaçamentos.
- Alinhamento dos componentes.
- Hierarquia tipográfica.
- Legibilidade dos indicadores.
- Dimensionamento de gráficos.
- Estados vazios.
- Formulários.
- Mensagens de erro e sucesso.
- Contraste dos textos.
- Consistência dos botões.
- Organização das tabelas.

Corrija apenas inadequações efetivamente identificadas.

Não redesenhe integralmente a aplicação e não adicione funcionalidades fora do escopo acadêmico.

### 2.4. Responsividade

Valide a aplicação nas seguintes resoluções:

- Desktop: 1440 × 900.
- Notebook: 1366 × 768.
- Tablet: 768 × 1024.
- Smartphone: 390 × 844.
- Smartphone compacto: 360 × 800.

Verifique:

- Ausência de overflow horizontal indevido.
- Navegação funcional.
- Formulários utilizáveis.
- Gráficos corretamente dimensionados.
- Tabelas legíveis.
- Botões acessíveis.
- Ausência de sobreposição de componentes.

## 3. Validação em navegador real

A tentativa anterior de conexão com Chrome DevTools falhou devido à ausência de DevToolsActivePort.

Não dependa exclusivamente da conexão com uma instância existente do Chrome.

Verifique a disponibilidade de ferramentas alternativas, incluindo:

- Navegador integrado do agente.
- Playwright com Chromium.
- Automação por navegador headless.
- Execução de uma instância dedicada do navegador com perfil temporário.

Priorize ferramentas existentes no ambiente. Caso necessário, utilize Playwright para executar os testes funcionais, sem adicionar dependências de produção desnecessárias.

Não altere configurações pessoais do navegador do estudante.

Não simule resultados de testes de navegador.

## 4. Fluxos funcionais obrigatórios

Execute no navegador, utilizando dados sintéticos explicitamente identificados como demonstrativos:

### Fluxo 01 — Estado inicial
### Fluxo 02 — Disciplinas
### Fluxo 03 — Avaliações
### Fluxo 04 — Simulador
### Fluxo 05 — Persistência
### Fluxo 06 — Validações
### Fluxo 07 — Exclusão
### Fluxo 08 — Relatórios

## 5. Capturas de tela obrigatórias

Produza capturas reais da aplicação executada no navegador.
Salve as imagens em `docs/academic/evidencias/`:
- `01-dashboard-vazio.png`
- `02-dashboard-preenchido.png`
- `03-disciplinas.png`
- `04-avaliacoes.png`
- `05-simulador.png`
- `06-relatorios.png`
- `07-validacao-entrada-invalida.png`
- `08-responsividade-mobile.png`

## 6. Testes automatizados
## 7. Evidências acadêmicas
## 8. Versionamento
## 9. Restrições
## 10. Relatório obrigatório
```

---

## 2. Limitações Observadas na V1

1. `src/ui/views/dashboard.js` convertia `null` para `0` no dataset de barras de desempenho por disciplina do Chart.js quando outra disciplina já possuía avaliações concluídas.
2. Após re-renderizações (troca de tela, edição, confirmação em cascata, simulação e erro de validação), o foco não era direcionado explicitamente ao elemento relevante.
3. A validação real em navegador e as capturas de tela não haviam sido executadas na V1 por indisponibilidade de `DevToolsActivePort`.
4. Na primeira execução real em navegador headless, foram detectados: (a) erro `404` no console por falta de `favicon` em `index.html`; (b) overflow horizontal em `390×844` e `360×800` (`scrollWidth: 752px`) devido à ausência de `min-width: 0` nos itens de CSS Grid contendo tabelas.

---

## 3. Análise Crítica e Justificativa dos Refinamentos

- **Preservação de `null` nos gráficos (`buildPerformanceBarChartConfig`):** evita distorção conceitual entre "sem avaliações concluídas" (`null`, sem barra + nota explicativa + tooltip explícito) e "nota zero" (`0%`).
- **Gerenciamento de foco (`applyPendingFocus` + foco em `role="alert"`):** melhora usabilidade por teclado e leitores de tela sem complexidade excessiva.
- **Correções descobertas em navegador real:** adicionar `favicon` SVG inline em `index.html` e `min-width: 0` em `.card`, `.kpi-card` e filhos de grid eliminou integralmente erros de console e overflow horizontal em todas as 5 resoluções.

---

## 4. Alterações Realizadas

- `src/ui/charts.js`: criados `buildPerformanceBarChartConfig`, `buildStatusDoughnutChartConfig` e `buildPointsBySubjectChartConfig` preservando `null` no dataset e formatando tooltips em `pt-BR`.
- `src/ui/views/dashboard.js` e `src/ui/views/reports.js`: migrados para os builders centralizados em `src/ui/charts.js`; adicionada nota explicativa no Dashboard quando há disciplinas sem avaliações concluídas.
- `src/ui/app.js`, `src/ui/feedback.js`, `src/ui/views/subjects.js`, `src/ui/views/assessments.js`, `src/ui/views/simulator.js`: adicionado gerenciamento de foco (`nextFocusSelector` / `applyPendingFocus`) para navegação, edição, confirmação de cascata (`#cascade-confirm-box`), erros (`role="alert"`) e resultados do simulador (`#simulation-results`).
- `src/styles/main.css` e `index.html`: adicionado `min-width: 0` nos cards e filhos de grid, `overflow-x: hidden`, `.chart-footnote`, espaçamento de subtítulos de formulário e favicon SVG inline `NX`.
- `package.json` / `package-lock.json`: adicionado `playwright-core` como `devDependency` (0 vulnerabilidades; nenhuma dependência de produção adicionada).
- `tests/ui/charts.test.js`: criados 3 novos testes automatizados (total: 85 testes).
- `docs/academic/evidencias/`: salvas 8 capturas de tela reais.

---

## 5. Código Relevante — Antes (V1) e Depois (V2)

### Dataset de desempenho no Dashboard (`src/ui/views/dashboard.js` -> `src/ui/charts.js`)

**Antes (V1):**

```js
data: charts.performanceBySubject.datasets[0].data.map((val) =>
  val === null ? 0 : val,
),
```

**Depois (V2 — `buildPerformanceBarChartConfig`):**

```js
const dataValues = [...performanceChartData.datasets[0].data];
...
tooltip: {
  callbacks: {
    label(context) {
      const raw = context.raw;
      if (raw === null || raw === undefined) {
        return 'Sem avaliações concluídas (indisponível)';
      }
      return `Aproveitamento: ${formatPercentage(raw)}`;
    },
  },
}
```

---

## 6. Comparação Objetiva entre V1 e V2

| Critério | V1 | V2 |
| --- | --- | --- |
| Representação de `null` no gráfico de desempenho | Convertido para `0` | Preservado como `null` + tooltip e nota explicativa |
| Gerenciamento de foco | Apenas foco nativo | Direcionado em navegação, edição, confirmação, erros e simulador |
| Overflow horizontal em mobile (`390×844` e `360×800`) | `scrollWidth: 752px` (detectado na 1ª execução) | `scrollWidth === innerWidth` (`overflow: false` em todas as 5 resoluções) |
| Erros no console do navegador | 1 erro `404` (`favicon.ico`) | `0` erros de console e `0` erros de página |
| Validação funcional em navegador real | Não executada | 8/8 fluxos aprovados via Playwright Core + Google Chrome headless |
| Capturas de tela reais | 0 | 8/8 salvas em `docs/academic/evidencias/` |
| Testes automatizados (Vitest) | 82 aprovados | **85 aprovados** (+3 em `tests/ui/charts.test.js`) |

---

## 7. Resultados Reais dos Testes Automatizados

| Verificação | Comando | Resultado real |
| --- | --- | --- |
| ESLint | `npm --prefix nexo-academic run lint` | Exit code `0` (0 erros, 0 avisos) |
| Vitest | `npm --prefix nexo-academic test` | Exit code `0` — **15 arquivos, 85 testes aprovados, 0 falhos** |
| Vite Build | `npm --prefix nexo-academic run build` | Exit code `0` (`37 modules transformed`) |
| Git Whitespace | `git -C nexo-academic diff --check` | Exit code `0` (limpo) |

---

## 8. Resultados dos Testes em Navegador Real

- **Ferramenta utilizada:** `Playwright Core` (`devDependency`) + Google Chrome local (`C:\Program Files\Google\Chrome\Application\chrome.exe`) em modo headless com perfil temporário efêmero sobre `vite preview` (`dist/` de produção).
- **Erros de console:** `0` | **Erros de página:** `0`.
- **Resultados individuais dos 8 fluxos (dados sintéticos demonstrativos):**
  1. **Fluxo 01 — Estado inicial:** APROVADO (0 disciplinas, Aproveitamento `Indisponível`, sem dados fictícios).
  2. **Fluxo 02 — Disciplinas:** APROVADO (3 disciplinas cadastradas, edição para `Engenharia de Software II` validada).
  3. **Fluxo 03 — Avaliações:** APROVADO (nota decimal `32,50`, nota zero concluída `Concluída (Nota zero)`, pendente futura e `Pendente com data passada`).
  4. **Fluxo 04 — Simulador:** APROVADO (cenário hipotético `70,50 pts` / `Aprovado` preservando situação real `32,50 pts` / `Em andamento`).
  5. **Fluxo 05 — Persistência:** APROVADO (reload preservou integralmente 3 disciplinas, 4 avaliações e notas reais).
  6. **Fluxo 06 — Validações:** APROVADO (rejeitou nota `25 > 15` e soma `110 > 100`, preservando os 4 registros válidos).
  7. **Fluxo 07 — Exclusão:** APROVADO (exigiu confirmação explícita, preservou no cancelamento e removeu disciplina + avaliação na confirmação).
  8. **Fluxo 08 — Relatórios:** APROVADO (metodologia ponderada, gráfico Chart.js, `54,17%` geral, `0,00%` para nota zero e `Indisponível` para disciplina sem concluídas).

---

## 9. Resoluções Efetivamente Validadas

| Dispositivo | Resolução | `scrollWidth` | `innerWidth` | Menu mobile | Overflow horizontal |
| --- | --- | --- | --- | --- | --- |
| Desktop | `1440 × 900` | `1440` | `1440` | Não | Não (`false`) |
| Notebook | `1366 × 768` | `1366` | `1366` | Não | Não (`false`) |
| Tablet | `768 × 1024` | `768` | `768` | Sim | Não (`false`) |
| Smartphone | `390 × 844` | `390` | `390` | Sim | Não (`false`) |
| Smartphone compacto | `360 × 800` | `360` | `360` | Sim | Não (`false`) |

---

## 10. Capturas de Tela Produzidas (Dados Demonstrativos)

Todas salvas em `C:\Users\mfeli\OneDrive\Área de Trabalho\eng de prompt\nexo-academic\docs\academic\evidencias\`:
1. `01-dashboard-vazio.png`
2. `02-dashboard-preenchido.png`
3. `03-disciplinas.png`
4. `04-avaliacoes.png`
5. `05-simulador.png`
6. `06-relatorios.png`
7. `07-validacao-entrada-invalida.png`
8. `08-responsividade-mobile.png`

---

## 11. Problemas Encontrados e Limitações Remanescentes

- **Problemas encontrados e corrigidos nesta V2:** `404` de `favicon.ico` e overflow horizontal em `390×844` e `360×800` (`min-width: 0` em itens de grid).
- **Limitações remanescentes:** testes E2E no navegador não foram incorporados ao workflow de CI do GitHub Actions (que executa lint, Vitest e build); importação direta de arquivo `.json` pela interface não faz parte do escopo atual (apenas exportação bruta e recuperação controlada).

---

## 12. Benefícios Obtidos com Iterative Refinement

A validação em navegador real durante a V2 expôs dois defeitos concretos invisíveis em testes unitários (overflow em grid mobile e `404` de favicon), além de consolidar a distinção rigorosa entre `null` e `0%` nos gráficos Chart.js e o gerenciamento acessível de foco.
