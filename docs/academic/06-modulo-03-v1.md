# Registro Acadêmico 06 — Módulo 03: Inteligência Acadêmica (V1)

## 1. Prompt V1 Integral

```markdown
# Nexo Academic — Módulo 03: Inteligência Acadêmica — V1

## 1. Contexto

Continue o desenvolvimento incremental do Nexo Academic, preservando o prompt-mestre, os guardrails e as decisões técnicas anteriormente estabelecidas.

Diretório:

`C:\Users\mfeli\OneDrive\Área de Trabalho\eng de prompt\nexo-academic`

Estado atual:

- Módulo 01 concluído e validado.
- Módulo 02 concluído e validado.
- BUG-SOC-001 corrigido.
- 54 testes aprovados.
- ESLint e build aprovados.
- Branch atual: feature/data-management.
- Working tree limpa.
- Último commit informado: be0182f.

Esta interação corresponde exclusivamente à implementação inicial do Módulo 03 — Inteligência Acadêmica.

## 2. Versionamento

- Verifique o estado atual do Git.
- Confirme os commits e as validações anteriores.
- Autorizo integrar localmente feature/data-management à main.
- Crie a branch feature/academic-analytics a partir da main atualizada.
- Não realize push ou publicação remota.

## 3. Objetivo

Implementar a camada analítica do Nexo Academic, responsável pelo simulador de aprovação, indicadores acadêmicos, projeções e relatórios consolidados.

Utilize JavaScript ES Modules em src/analytics/.

Reutilize as funcionalidades existentes em src/domain/ e src/storage/, sem duplicar regras de negócio.

Mantenha a camada independente da interface gráfica.

## 4. Simulador de aprovação

Implemente funcionalidades para:

- Consultar a situação acadêmica atual de uma disciplina.
- Identificar os pontos já obtidos.
- Identificar os pontos restantes.
- Calcular os pontos necessários para aprovação.
- Calcular o percentual necessário da pontuação restante.
- Simular notas hipotéticas em avaliações pendentes.
- Simular cenários utilizando pontos ainda não distribuídos em avaliações.
- Identificar se a aprovação permanece matematicamente possível.
- Comparar a situação atual com a situação simulada.

Os valores simulados deverão respeitar os limites das avaliações e da disciplina.

O simulador não poderá modificar as notas reais, o estado interno do repositório ou o LocalStorage.

Diferencie explicitamente resultados reais de resultados hipotéticos.

## 5. Indicadores acadêmicos

Implemente funções para produzir:

- Quantidade total de disciplinas.
- Quantidade de disciplinas aprovadas.
- Quantidade de disciplinas em andamento.
- Quantidade de disciplinas com aprovação inviável.
- Quantidade de disciplinas reprovadas por pontuação.
- Quantidade total de avaliações.
- Quantidade de avaliações concluídas.
- Quantidade de avaliações pendentes.
- Percentual de avaliações concluídas.
- Aproveitamento acadêmico geral.
- Pontuação obtida e disponível por disciplina.
- Distribuição percentual dos estados acadêmicos.

Para o aproveitamento acadêmico geral, utilize a soma das notas obtidas dividida pela soma das pontuações máximas das avaliações concluídas, multiplicada por 100.

Documente que essa métrica representa o aproveitamento ponderado pelos pontos avaliados, e não a média aritmética das médias individuais.

Trate adequadamente situações sem dados disponíveis.

## 6. Próximas avaliações

Implemente funções para:

- Listar avaliações pendentes.
- Ordenar avaliações cronologicamente.
- Identificar avaliações com datas anteriores à data de referência.
- Identificar avaliações previstas para a data de referência.
- Identificar avaliações futuras.
- Filtrar avaliações por disciplina.

Permita informar uma data de referência nos testes automatizados, evitando dependência direta da data atual do ambiente.

Não confunda avaliação com nota zero e avaliação pendente.

Uma avaliação passada sem nota registrada deve ser identificada como pendente com data passada, sem afirmar que o estudante necessariamente perdeu a avaliação.

## 7. Relatórios acadêmicos

Implemente funções para gerar estruturas de dados contendo:

- Resumo consolidado do desempenho acadêmico.
- Desempenho individual por disciplina.
- Distribuição das situações acadêmicas.
- Aproveitamento nas avaliações concluídas.
- Pontuação necessária para aprovação.
- Avaliações pendentes.
- Dados estruturados para gráficos futuros.

Prepare estruturas compatíveis com a futura utilização do Chart.js, mas não implemente gráficos ou elementos visuais nesta etapa.

Os relatórios devem representar exclusivamente dados reais fornecidos ao sistema.

## 8. Regras de integridade

- Preserve as validações e regras de negócio existentes.
- Não permita cálculos com disciplinas ou avaliações inválidas.
- Não contabilize avaliações duplicadas.
- Não permita relacionamentos inconsistentes.
- Não gere NaN ou Infinity em resultados analíticos.
- Preserve a precisão decimal.
- Não confunda pontuação acumulada com percentual de aproveitamento.
- Não confunda pontos ainda disponíveis com pontos ainda não distribuídos.
- Não altere dados acadêmicos durante consultas, relatórios ou simulações.
- Não utilize valores fictícios para preencher indicadores vazios.

## 9. Testes automatizados

Preserve todos os 54 testes anteriores.

Adicione testes para:

- Simulação de aprovação possível.
- Simulação de aprovação inviável.
- Simulação de notas acima dos limites.
- Simulação de avaliações pendentes.
- Simulação utilizando pontos ainda não distribuídos.
- Preservação dos dados reais após simulação.
- Indicadores consolidados.
- Aproveitamento ponderado.
- Distribuição dos estados acadêmicos.
- Ausência de disciplinas.
- Ausência de avaliações concluídas.
- Ordenação cronológica.
- Avaliações pendentes com datas passadas.
- Avaliações concluídas com nota zero.
- Relatórios individuais e consolidados.

Execute:

- npm run lint
- npm test
- npm run build
- git diff --check

Registre os resultados efetivamente observados.

## 10. Preservação de bugs reais

Ainda precisamos realizar duas sessões adicionais de depuração socrática.

Caso encontre um bug relevante e reproduzível durante a validação:

- Registre os passos para reprodução.
- Registre o resultado esperado e observado.
- Preserve um teste que demonstre a falha.
- Identifique os arquivos relacionados.
- Não revele imediatamente a causa raiz ou a solução.
- Não corrija automaticamente o bug antes da investigação socrática.

Não introduza erros intencionalmente e não invente falhas.

## 11. Evidências acadêmicas

Crie o arquivo:

`docs/academic/06-modulo-03-v1.md`

Registre:

1. Prompt V1 integral.
2. Resposta técnica da IA.
3. Arquivos criados e modificados.
4. Decisões técnicas.
5. Trechos relevantes do código.
6. Regras matemáticas utilizadas.
7. Exemplos demonstrativos de simulação.
8. Comandos executados.
9. Resultados reais dos testes.
10. Problemas encontrados.
11. Limitações identificadas.
12. Oportunidades de refinamento para a V2.

Os exemplos sintéticos devem ser identificados como cenários demonstrativos.

## 12. Restrições

- Não implemente interface gráfica.
- Não implemente dashboard visual.
- Não renderize gráficos.
- Não implemente formulários.
- Não antecipe o Módulo 04.
- Não adicione dependências desnecessárias.
- Não altere desnecessariamente os módulos anteriores.
- Não crie commits de implementação do Módulo 03 antes da revisão V2.

## 13. Relatório obrigatório

Ao finalizar, apresente:

- Resumo da implementação.
- Arquitetura adotada.
- Estrutura dos arquivos.
- Principais funções implementadas.
- Trechos relevantes do código.
- Exemplos de cálculos e simulações.
- Estrutura dos indicadores e relatórios.
- Testes adicionados.
- Quantidade de testes aprovados e falhos.
- Resultados de lint, build e Git.
- Bugs reais eventualmente encontrados.
- Limitações e oportunidades de refinamento.
- Caminho do registro acadêmico.
- Estado atual do Git.

Encerre após entregar o relatório da primeira versão do Módulo 03. Não avance para o Módulo 04.
```

---

## 2. Resposta Técnica da IA

- Integrada localmente a branch `feature/data-management` à `main` (fast-forward até `be0182f`) e criada a branch `feature/academic-analytics`.
- Implementada a camada analítica pura em `src/analytics/` reutilizando `src/domain/` sem duplicar regras matemáticas ou validações e sem modificar nenhum arquivo dos Módulos 01 e 02.
- Nenhum commit do Módulo 03 foi criado nesta etapa (conforme Seção 12).

---

## 3. Arquivos Criados e Modificados

Nenhum arquivo de `src/domain/` ou `src/storage/` foi modificado.

### Criados em `src/analytics/`

- `src/analytics/validation.js` — validação integral de datasets (`assertValidDataset`) e normalização/validação de data de referência ISO (`normalizeReferenceDate`).
- `src/analytics/simulator.js` — `getSubjectSimulationContext` e `simulateSubjectApproval`.
- `src/analytics/indicators.js` — `calculateAcademicIndicators`.
- `src/analytics/upcoming.js` — `TIMELINE_CATEGORY`, `TIMELINE_CATEGORY_LABELS` e `getPendingAssessments`.
- `src/analytics/reports.js` — `ACADEMIC_STATUS_LABELS`, `generateSubjectReport`, `generateConsolidatedReport` e `generateReportFromRepository`.
- `src/analytics/index.js` — ponto de exportação da camada analítica.

### Criados em `tests/analytics/`

- `tests/analytics/simulator.test.js` (6 testes)
- `tests/analytics/indicators.test.js` (4 testes)
- `tests/analytics/upcoming.test.js` (2 testes)
- `tests/analytics/reports.test.js` (2 testes)

### Criado em `docs/academic/`

- `docs/academic/06-modulo-03-v1.md` (este registro)

---

## 4. Decisões Técnicas

- **Separação explícita entre real e hipotético:** `simulateSubjectApproval` retorna `{ isHypothetical: true, real, simulated, comparison, appliedInputs }` congelados (`Object.freeze`) e nunca altera objetos recebidos nem chama métodos de escrita no repositório.
- **Diferenciação conceitual de pontos:** `remainingPoints` (`T - A`, pontos ainda disponíveis para obtenção) é mantido distinto de `unallocatedPoints` (`T - sum(maxScore)`, pontos ainda não distribuídos em avaliações cadastradas).
- **Ausência de dados sem valores fictícios:** percentuais cujo denominador é zero retornam `null` (nunca `0` artificial, `NaN` ou `Infinity`).
- **Aproveitamento geral ponderado:** `overallWeightedPerformance` usa `(soma global de notas obtidas / soma global de pontuações máximas concluídas) × 100`, documentado como `performanceMethodology: 'weighted_by_completed_points'`.
- **Estruturas prontas para Chart.js sem acoplamento visual:** `reports.js` gera objetos `{ labels, datasets }` puros e congelados, sem importar `chart.js` nem tocar no DOM.

---

## 5. Trechos Relevantes do Código

### Simulação de aprovação (`src/analytics/simulator.js`)

```js
const simulatedAssessments = assessments.map((assessment) => {
  if (Object.hasOwn(normalizedPendingScores, assessment.id)) {
    return createAssessment({
      ...assessment,
      obtainedScore: normalizedPendingScores[assessment.id],
    });
  }

  return assessment;
});
```

### Aproveitamento geral ponderado (`src/analytics/indicators.js`)

```js
const overallWeightedPerformance =
  totalCompletedMaxCents > 0
    ? roundToTwoDecimals((totalObtainedCents / totalCompletedMaxCents) * 100)
    : null;
```

---

## 6. Regras Matemáticas Utilizadas

- **Desempenho por disciplina:** integralmente delegado a `calculateSubjectPerformance` (`src/domain/calculations.js`):
  - `R = T - A`, `N = max(0, M - O)`
  - Aproveitamento individual = `(O / A) × 100` (ou `null` se `A = 0`)
  - Percentual necessário = `(N / R) × 100` (ou `0` se `N = 0`, `null` se `R = 0` e `N > 0`)
- **Pontos ainda não distribuídos:** `unallocatedPoints = T - sum(maxScore de todas as avaliações da disciplina)`.
- **Aproveitamento acadêmico geral ponderado:** `overallWeightedPerformance = (Σ O_i / Σ A_i) × 100` quando `Σ A_i > 0`, senão `null`.
- **Percentual de avaliações concluídas:** `(concluídas / total) × 100` quando `total > 0`, senão `null`.
- **Distribuição percentual de estados acadêmicos:** `(qtd_estado / totalDisciplinas) × 100` quando `totalDisciplinas > 0`, senão `null`.

---

## 7. Exemplos Demonstrativos de Simulação (Cenários Sintéticos)

> *Os exemplos abaixo são cenários demonstrativos sintéticos utilizados para ilustrar o comportamento do simulador.*

- **Cenário demonstrativo A (aprovação possível):** Disciplina `Algoritmos` (`T = 100`, `M = 60`), Prova 1 `20/30` (concluída), Prova 2 `null/40` (pendente), `unallocatedPoints = 30`.
  - Real: `O = 20`, `R = 70`, `N = 40`, `status = EM_ANDAMENTO`.
  - Simulação (`pendingScores: { 'av-2': 40 }`): `O = 60`, `R = 30`, `N = 0`, `status = APROVADO`, `becomesApproved = true`.
- **Cenário demonstrativo B (aprovação inviável):** Mesma disciplina, simulação (`pendingScores: { 'av-2': 5 }`).
  - Simulado: `O = 25`, `A = 70`, `R = 30`, `N = 35` (`N > R`), `status = APROVACAO_INVIAVEL`, `isApprovalPossible = false`.

---

## 8. Comandos Executados

1. `git -C nexo-academic status -sb; git -C nexo-academic log --oneline -n 6; git -C nexo-academic checkout main; git -C nexo-academic merge feature/data-management; git -C nexo-academic checkout -b feature/academic-analytics; git -C nexo-academic status -sb; git -C nexo-academic log --oneline -n 6`
2. `npm --prefix nexo-academic run lint`
3. `npm --prefix nexo-academic test`
4. `npm --prefix nexo-academic run build`
5. `git -C nexo-academic diff --check`

---

## 9. Resultados Reais das Validações

| Verificação | Comando | Resultado real |
| --- | --- | --- |
| ESLint | `npm --prefix nexo-academic run lint` | Exit code `0` (0 erros, 0 avisos) |
| Vitest | `npm --prefix nexo-academic test` | Exit code `0` — **11 arquivos, 68 testes aprovados, 0 falhos** (`676ms`) |
| Vite Build | `npm --prefix nexo-academic run build` | Exit code `0` (`5 modules transformed`, `90ms`) |
| Git Whitespace | `git -C nexo-academic diff --check` | Exit code `0` (limpo) |

---

## 10. Problemas Encontrados

Nenhuma falha de lint, teste, build ou validação foi encontrada nesta V1. Nenhum bug real foi reproduzido nesta etapa.

---

## 11. Limitações Identificadas e Oportunidades de Refinamento para a V2

1. **Arquivo `src/analytics/.gitkeep`:** permanece no repositório agora que `src/analytics/` contém arquivos funcionais e pode ser removido na V2.
2. **Overflow potencial em `indicators.js`:** `totalObtainedCents += Math.round(performance.accumulatedPoints * 100)` soma centésimos de múltiplas disciplinas sem usar `safeAddCents` / checagem de `Number.isSafeInteger` quando há muitas disciplinas com valores próximos a `MAX_SAFE_SCORE`.
3. **Simulação parcial de pontos não distribuídos:** atualmente `unallocatedScore` simula todos os `unallocatedPoints` como uma única avaliação virtual; na V2 pode-se suportar simular apenas uma parcela específica dos pontos não distribuídos (ex.: `{ unallocatedScore, unallocatedMaxScore }`).
4. **Uso de `new Date().toISOString().slice(0, 10)` como fallback de `referenceDate`:** utiliza UTC em vez de fuso local quando `referenceDate` não é informada (pode diferir em 1 dia próximo à meia-noite em fusos negativos como `UTC-3`).
5. **Compatibilidade de `generateReportFromRepository`:** não valida explicitamente se o objeto recebido implementa `getSnapshot()` antes de invocá-lo.
