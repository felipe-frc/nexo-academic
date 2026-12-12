# Registro Acadêmico 08 — BUG-SOC-002 (Depuração Socrática 02)

## 1. Identificação do Bug

- **Código:** `BUG-SOC-002`
- **Módulo:** Módulo 03 — Inteligência Acadêmica (`src/analytics/indicators.js`)
- **Branch:** `feature/academic-analytics`
- **Classificação:** Overflow silencioso de inteiro seguro (`Number.MAX_SAFE_INTEGER`) na acumulação global de pontuações em centésimos

---

## 2. Sintoma Observado

Ao calcular indicadores consolidados para múltiplas disciplinas válidas com valores próximos a `MAX_SAFE_SCORE`, a soma global de centésimos ultrapassava `Number.MAX_SAFE_INTEGER` sem lançar erro, descartando silenciosamente frações decimais (`0.01`) no total acumulado.

---

## 3. Passos de Reprodução

1. Criar duas disciplinas válidas (`sub-max-1`, `sub-max-2`) com `totalPoints = MAX_SAFE_SCORE` (`90071992547409`) e uma terceira (`sub-small`) com `totalPoints = 100`.
2. Criar avaliações concluídas com `maxScore = obtainedScore = MAX_SAFE_SCORE` nas duas primeiras e `0.01` na terceira.
3. Invocar `calculateAcademicIndicators([sub1, sub2, sub3], assessments)`.

---

## 4. Resultado Esperado

Rejeição explícita do estouro numérico com `DomainValidationError` (impedindo perda silenciosa de precisão).

---

## 5. Resultado Incorreto Observado (Antes da Correção)

`calculateAcademicIndicators` não lançou exceção (`AssertionError: expected function to throw an error, but it didn't`) e retornou `totalAccumulatedPoints = 180143985094818` (`isSafeCents: false`), perdendo silenciosamente `0.01`.

---

## 6. Evidências Anteriores à Correção

- Execução isolada de `tests/analytics/numeric-safety.bug.test.js`: `FAIL` (`AssertionError: expected function to throw an error, but it didn't`).

---

## 7. Referência à Sessão Socrática Realizada no Codex

> **Evidência externa pendente de incorporação pelo estudante:** a sessão de depuração socrática do `BUG-SOC-002` foi conduzida independentemente no Codex. Como este ambiente não possui acesso ao histórico externo daquela ferramenta, a transcrição integral das perguntas e pistas do Codex deve ser anexada aqui pelo estudante sem reconstrução artificial.

---

## 8. Hipótese Formulada Após a Investigação

A validação individual das disciplinas não garante a segurança das operações matemáticas consolidadas. Durante a acumulação global em centésimos, somas intermediárias podem ultrapassar `Number.MAX_SAFE_INTEGER`, ocasionando perda silenciosa de precisão.

---

## 9. Experimentos Efetivamente Executados

Experimento via Node.js comparando `Number` com referência exata em `BigInt` antes da correção:

- `c1 = Math.round(MAX_SAFE_SCORE * 100) = 9007199254740900` (`Number.isSafeInteger(c1) === true`)
- **Primeira operação insegura (`step2 = c1 + c2`):** `18014398509481800` (`Number.isSafeInteger(step2) === false`; `BigInt`: `18014398509481800n`)
- **Perda real de precisão (`step3 = step2 + c3`):** `Number` retornou `18014398509481800`, enquanto `BigInt` retornou `18014398509481801n` (`diffCents = 1`, perda silenciosa de `0.01`).

**Conclusão:** hipótese integralmente **confirmada**.

---

## 10. Causa Raiz Confirmada

Em `src/analytics/indicators.js`, as linhas de acumulação global:
```js
totalObtainedCents += Math.round(performance.accumulatedPoints * 100);
totalCompletedMaxCents += Math.round(performance.completedMaxPoints * 100);
```
somavam diretamente inteiros em `Number` sem utilizar as guardas `toCents`, `safeAddCents` e `fromCents` já implementadas em `src/domain/validation.js`.

---

## 11. Estratégia de Correção

- Exportar `toCents`, `safeAddCents` e `fromCents` em `src/domain/index.js` (reutilizando diretamente o Módulo 01 sem duplicar lógica).
- Substituir a acumulação direta em `src/analytics/indicators.js` por `safeAddCents(..., toCents(...))` tanto para `totalObtainedCents` quanto para `totalCompletedMaxCents`, e converter na saída via `fromCents(...)`.
- Auditoria nas demais funções analíticas (`simulator.js`, `reports.js`, `upcoming.js`) confirmou que todas já delegam somas de pontuação ao domínio ou subtraem valores limitados individualmente a `MAX_SAFE_SCORE`.

---

## 12. Trechos de Código — Antes e Depois (`src/analytics/indicators.js`)

### Antes

```js
totalObtainedCents += Math.round(performance.accumulatedPoints * 100);
totalCompletedMaxCents += Math.round(performance.completedMaxPoints * 100);
...
totalAccumulatedPoints: totalObtainedCents / 100,
totalCompletedMaxPoints: totalCompletedMaxCents / 100,
```

### Depois

```js
totalObtainedCents = safeAddCents(totalObtainedCents, toCents(performance.accumulatedPoints));
totalCompletedMaxCents = safeAddCents(
  totalCompletedMaxCents,
  toCents(performance.completedMaxPoints),
);
...
totalAccumulatedPoints: fromCents(totalObtainedCents),
totalCompletedMaxPoints: fromCents(totalCompletedMaxCents),
```

---

## 13. Resultado do Teste Original Após a Correção

O teste original em `tests/analytics/numeric-safety.bug.test.js` foi preservado sem alterações nas asserções e passou (`PASS`).

---

## 14. Testes de Regressão

Adicionados em `tests/analytics/numeric-safety.bug.test.js` (total de 3 testes aprovados):
1. Teste original de estouro na acumulação global de 3 disciplinas.
2. Estouro no denominador global (`totalCompletedMaxCents`) mesmo quando as notas obtidas são `0`.
3. Acumulação válida próxima ao limite seguro (`45000000000000.5 + 45000000000000.5 = 90000000000001`) e acumulação decimal clássica (`0.1 + 0.2 = 0.3`) preservando o aproveitamento ponderado (`30%`).

---

## 15. Limitações Remanescentes

- Por usar aritmética inteira em `Number` (centésimos), a soma global máxima suportada entre todas as disciplinas é `90071992547409.91` pontos (equivalente a `Number.MAX_SAFE_INTEGER` centésimos), amplamente superior a qualquer escala acadêmica real; valores acima desse teto são explicitamente rejeitados com `DomainValidationError`.

---

## 16. Contribuição da Técnica Socratic Prompting

A investigação socrática orientou a verificação passo a passo com `Number.isSafeInteger` e `BigInt` como oráculo exato, evidenciando o ponto exato em que a soma intermediária deixava de ser segura (`step2`) antes mesmo da perda visível em `step3`, e levou à reutilização direta das primitivas do domínio (`toCents`, `safeAddCents`, `fromCents`).
