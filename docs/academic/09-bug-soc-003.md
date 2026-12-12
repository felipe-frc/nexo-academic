# Registro Acadêmico 09 — BUG-SOC-003 (Depuração Socrática 03)

## 1. Identificação do Bug

- **Código:** `BUG-SOC-003`
- **Módulo:** Módulo 03 — Inteligência Acadêmica (`src/analytics/validation.js` e `src/analytics/upcoming.js`)
- **Branch:** `feature/academic-analytics`
- **Classificação:** Divergência entre data civil local e data UTC na determinação da data de referência padrão

---

## 2. Sintoma Observado

Quando `referenceDate` não era informada explicitamente, instantes noturnos no fuso horário brasileiro (a partir de `21:00` em `America/Sao_Paulo`, `UTC-3`) faziam `normalizeReferenceDate()` retornar a data do dia seguinte (em UTC), classificando avaliações previstas para o dia atual como `PENDENTE_DATA_PASSADA` e avaliações do dia seguinte como `PREVISTA_HOJE`.

---

## 3. Passos de Reprodução

1. Executar o processo com `TZ=America/Sao_Paulo`.
2. Fixar o relógio controlado em `new Date(2026, 11, 31, 22, 30, 0)` (31/12/2026 às 22:30 local).
3. Invocar `normalizeReferenceDate()` e `getPendingAssessments([subject], [assessmentToday])` sem `referenceDate`, com uma avaliação pendente em `'2026-12-31'`.

---

## 4. Resultado Esperado

`normalizeReferenceDate()` deve retornar `'2026-12-31'`, e a avaliação de `'2026-12-31'` deve ser classificada em `grouped.today` (`PREVISTA_HOJE`).

---

## 5. Resultado Incorreto Observado (Antes da Correção)

`normalizeReferenceDate()` retornou `'2027-01-01'`:

```text
AssertionError: expected '2027-01-01' to be '2026-12-31'
```

---

## 6. Evidências Anteriores à Correção

- Execução isolada de `tests/analytics/timezone.bug.test.js` com `TZ=America/Sao_Paulo`: `FAIL` (`Expected: "2026-12-31"`, `Received: "2027-01-01"`).

---

## 7. Referência à Sessão Socrática Realizada no Codex

> **Evidência externa pendente de incorporação pelo estudante:** a sessão de depuração socrática do `BUG-SOC-003` foi conduzida independentemente no Codex. Como este ambiente não possui acesso ao histórico externo daquela ferramenta, a transcrição integral das perguntas e pistas do Codex deve ser anexada aqui pelo estudante sem reconstrução artificial.

---

## 8. Hipótese Formulada Após a Investigação

A função `normalizeReferenceDate` utilizava a representação UTC (`toISOString().slice(0, 10)`) do instante atual para determinar a data de referência padrão, divergindo da data civil local observada pelo estudante.

---

## 9. Experimentos Efetivamente Executados

Com `TZ=America/Sao_Paulo` (`Intl.DateTimeFormat().resolvedOptions().timeZone = "America/Sao_Paulo"`, `offsetMin = 180`):

| Instante local | Data civil local | `toISOString().slice(0, 10)` (UTC) | Divergência |
| --- | --- | --- | --- |
| `2026-12-31 20:59` | `2026-12-31` | `2026-12-31` | Não |
| `2026-12-31 21:00` | `2026-12-31` | `2027-01-01` | **Sim** |
| `2026-12-31 23:59` | `2026-12-31` | `2027-01-01` | **Sim** |
| `2027-01-01 00:00` | `2027-01-01` | `2027-01-01` | Não |

**Conclusão:** hipótese integralmente **confirmada**.

---

## 10. Causa Raiz Confirmada

Em `src/analytics/validation.js`, quando `referenceDate` era `undefined` ou `null`, a função executava:
```js
return new Date().toISOString().slice(0, 10);
```
O método `Date.prototype.toISOString()` converte o instante para UTC (`Z`), adiantando a data civil em 1 dia nos fusos negativos sempre que o relógio local ultrapassa `24h + offset` (ex.: `21:00` em `UTC-3`).

---

## 11. Estratégia de Correção

Implementar `formatLocalCalendarDate(date = new Date())` utilizando os métodos civis locais nativos (`date.getFullYear()`, `date.getMonth() + 1` e `date.getDate()`), sem nenhum deslocamento fixo de fuso horário, preservando o formato `YYYY-MM-DD` e o comportamento exato para datas explícitas.

---

## 12. Trechos de Código — Antes e Depois (`src/analytics/validation.js`)

### Antes

```js
export function normalizeReferenceDate(referenceDate) {
  if (referenceDate === undefined || referenceDate === null) {
    return new Date().toISOString().slice(0, 10);
  }
```

### Depois

```js
export function formatLocalCalendarDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function normalizeReferenceDate(referenceDate) {
  if (referenceDate === undefined || referenceDate === null) {
    return formatLocalCalendarDate(new Date());
  }
```

---

## 13. Resultado do Teste Original Após a Correção

O teste original em `tests/analytics/timezone.bug.test.js` foi preservado integralmente e passou (`PASS`), tanto em `TZ=America/Sao_Paulo` quanto em `TZ=UTC`.

---

## 14. Testes de Regressão

Adicionados em `tests/analytics/timezone.bug.test.js` (total de 4 testes aprovados em ambos os fusos `America/Sao_Paulo` e `UTC`):
1. Teste original na virada de ano (`2026-12-31 22:30` local).
2. Verificação independente do fuso da máquina (CI/UTC) com objeto `Date`-like divergente entre getters locais (`2026-12-31`) e `toISOString()` (`2027-01-01T01:30:00.000Z`).
3. Virada de dia (`23:59:59 -> 00:00:00`) e virada de mês (`30/04 -> 01/05`).
4. Transição na virada da meia-noite de ano (`31/12 23:59:59` -> `01/01 00:00:00`) reclassificando avaliações entre `PREVISTA_HOJE`, `FUTURA` e `PENDENTE_DATA_PASSADA`, e preservação de `referenceDate` explícita.

---

## 15. Limitações Remanescentes

- A função utiliza o relógio e o fuso horário configurados no dispositivo do usuário; caso o relógio do sistema operacional esteja incorreto, a data padrão refletirá essa configuração (podendo sempre ser sobrescrita via `referenceDate` explícita).

---

## 16. Contribuição da Técnica Socratic Prompting

A abordagem socrática levou à investigação controlada da fronteira exata entre `20:59` e `21:00` em `America/Sao_Paulo`, afastando atalhos frágeis (como subtrair 3 horas manualmente) em favor da solução correta via getters civis locais (`getFullYear`, `getMonth`, `getDate`), portável para qualquer fuso horário e ambiente de CI.
