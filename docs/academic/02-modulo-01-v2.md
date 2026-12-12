# Registro Acadêmico 02 — Módulo 01: Núcleo Acadêmico (V2 — Iterative Refinement)

## 1. Prompt V2 Utilizado na Íntegra

```markdown
# Nexo Academic — Módulo 01: Núcleo Acadêmico — V2

## 1. Contexto

A primeira implementação do Módulo 01 foi concluída com 23 testes aprovados, lint sem erros e build bem-sucedido.

Após análise crítica da resposta inicial, foram identificadas limitações de integridade dos dados e oportunidades de melhoria.

Esta interação corresponde ao refinamento V2 do Módulo 01, utilizando a técnica Iterative Refinement.

Preserve o prompt-mestre e todos os guardrails anteriormente estabelecidos.

Diretório do projeto:

`C:\Users\mfeli\OneDrive\Área de Trabalho\eng de prompt\nexo-academic`

Branch atual: `feature/academic-core`.

## 2. Refinamentos obrigatórios

### 2.1. Unicidade dos identificadores

Implemente a validação de IDs duplicados nas coleções de avaliações.

- Rejeite avaliações com identificadores repetidos.
- Não permita contabilização duplicada de pontuações.
- Verifique se os cálculos de desempenho respeitam essa validação.
- Apresente mensagens de erro claras.
- Adicione testes específicos.

### 2.2. Padronização dos tipos de avaliação

Estabeleça uma constante centralizada com os tipos acadêmicos permitidos:

- Prova.
- Trabalho.
- Exercício.
- Seminário.
- Projeto.
- Atividade prática.
- Outros.

Utilize identificadores internos consistentes e prepare os respectivos rótulos em português brasileiro.

Valide os tipos informados e atualize os testes existentes quando necessário, sem comprometer as demais regras de negócio.

### 2.3. Segurança e precisão numérica

Audite as funções de conversão para centésimos e os cálculos matemáticos.

Verifique:

- Valores numéricos extremos.
- Limites de inteiros seguros do JavaScript.
- Precisão de somas decimais.
- Valores NaN e Infinity.
- Divisões por zero.
- Comparações nas fronteiras de aprovação.

Caso identifique um bug real, registre o cenário de reprodução, o resultado esperado e o resultado observado antes de aplicar a correção.

Não invente problemas nem introduza falhas intencionalmente.

### 2.4. Integridade das coleções

Revise as validações utilizadas pelas funções públicas de domínio.

Garanta que dados inconsistentes, avaliações inválidas, registros duplicados e relacionamentos incorretos não produzam resultados acadêmicos aparentemente válidos.

Amplie os testes para os cenários que ainda não estiverem cobertos.

### 2.5. Organização

Remova o arquivo `src/domain/.gitkeep`, pois o diretório já contém arquivos funcionais.

Preserve os demais marcadores das pastas ainda não implementadas.

## 3. Testes obrigatórios

Preserve todos os testes anteriores e acrescente testes para os refinamentos realizados.

Valide, no mínimo:

- Avaliações com IDs duplicados.
- Tipos de avaliação inválidos.
- Tipos de avaliação válidos.
- Valores numéricos extremos.
- Pontuação exatamente igual à nota mínima.
- Pontuação decimal imediatamente abaixo da nota mínima.
- Coleções inconsistentes.

Execute:

- `npm run lint`
- `npm test`
- `npm run build`
- `git diff --check`

Informe resultados reais, incluindo a quantidade anterior e atual de testes.

## 4. Evidências acadêmicas obrigatórias

Crie o registro `docs/academic/02-modulo-01-v2.md`, contendo:

1. Prompt V2 utilizado na íntegra.
2. Limitações observadas na versão V1.
3. Justificativa de cada refinamento.
4. Trechos relevantes do código antes e depois.
5. Alterações efetivamente realizadas.
6. Resultados reais dos testes.
7. Comparação objetiva entre V1 e V2.
8. Bugs eventualmente identificados, com evidências de reprodução.
9. Limitações remanescentes.
10. Análise técnica dos benefícios obtidos pelo refinamento do prompt.

Não registre como bug confirmado uma hipótese que não foi reproduzida.

## 5. Versionamento

Após concluir os refinamentos e obter aprovação em todas as verificações:

- Autorizo a criação dos commits referentes ao Módulo 01, seguindo Conventional Commits.
- Utilize commits coerentes com a implementação, os refinamentos e a documentação.
- Não realize push.
- Não faça merge.
- Não publique o repositório.

## 6. Restrições

Não implemente LocalStorage, CRUD de persistência, simulador, relatórios, dashboard ou interface gráfica.

Não avance para o Módulo 02.

## 7. Relatório final da interação

Apresente:

- Resumo dos refinamentos.
- Comparação entre V1 e V2.
- Arquivos modificados.
- Trechos relevantes do código.
- Bugs reais identificados, caso existam.
- Testes adicionados.
- Total de testes aprovados.
- Resultados de lint, build e Git.
- Commits criados.
- Caminho do registro acadêmico.
- Limitações remanescentes.

Encerre após a conclusão do Módulo 01.
```

---

## 2. Limitações Observadas na Versão V1

1. **Ausência de validação de IDs duplicados em coleções de avaliações:** duas avaliações com o mesmo `id` eram aceitas e somadas em dobro em `calculateAccumulatedPoints`, `calculateCompletedMaxPoints` e `validateAssessmentsTotalLimit`.
2. **Tipo de avaliação sem catálogo padronizado:** `validateAssessment` aceitava qualquer string não vazia em `type`, permitindo inconsistências entre rótulos e categorias (por exemplo, `'atividade'` vs. `'atividade_pratica'`).
3. **Vulnerabilidade a overflow de inteiros seguros em `toCents`:** `validateScoreNumber` e `hasAtMostTwoDecimals` aceitavam valores como `Number.MAX_SAFE_INTEGER` e `1e15`, cuja multiplicação por `100` ultrapassava `Number.MAX_SAFE_INTEGER` (`9007199254740991`), causando perda silenciosa de precisão nos cálculos.
4. **Validação superficial da disciplina em `validateAssessmentRelationship`:** apenas a existência e igualdade de `subject.id` eram checadas, aceitando objetos de disciplina corrompidos.
5. **Arquivo marcador residual:** `src/domain/.gitkeep` permanecia no diretório já populado.

---

## 3. Justificativa de Cada Refinamento

- **Unicidade de IDs (`validateUniqueAssessmentIds`):** impede corrupção silenciosa de notas acumuladas e teto de pontuação quando uma mesma avaliação aparece duplicada na coleção.
- **Padronização de `ASSESSMENT_TYPES` e `ASSESSMENT_TYPE_LABELS`:** estabelece um vocabulário fechado e consistente no domínio (7 tipos), preparando a camada de interface futura com rótulos em `pt-BR` sem acoplar regras de negócio à UI.
- **Limite seguro `MAX_SAFE_SCORE` e `safeAddCents`:** garante que toda conversão para centésimos e toda soma acumulada permaneçam estritamente dentro de `Number.isSafeInteger`, eliminando perdas silenciosas de precisão.
- **Validação estrita das disciplinas em relacionamentos:** impede que uma avaliação seja considerada validamente vinculada a uma disciplina com dados inválidos.
- **Remoção de `src/domain/.gitkeep`:** mantém o repositório limpo, preservando marcadores apenas nos diretórios ainda vazios (`src/storage`, `src/analytics`, `src/ui`, `public`, `docs/academic`).

---

## 4. Trechos Relevantes do Código — Antes (V1) e Depois (V2)

### 4.1 Conversão para centésimos e limite seguro (`src/domain/validation.js`)

**Antes (V1):**

```js
export function toCents(value) {
  return Math.round(value * 100);
}

export function hasAtMostTwoDecimals(value) {
  if (!isValidFiniteNumber(value)) {
    return false;
  }

  return Math.abs(value * 100 - Math.round(value * 100)) < 1e-9;
}
```

**Depois (V2):**

```js
export function isWithinSafeScoreRange(value) {
  return isValidFiniteNumber(value) && Math.abs(value) <= MAX_SAFE_SCORE;
}

export function toCents(value) {
  if (!isWithinSafeScoreRange(value)) {
    throw new DomainValidationError(
      `Valor numérico fora do limite seguro de precisão (${MAX_SAFE_SCORE}).`,
    );
  }

  const cents = Math.round(value * 100);
  if (!Number.isSafeInteger(cents)) {
    throw new DomainValidationError('Conversão para centésimos excedeu o limite seguro de inteiros.');
  }

  return Object.is(cents, -0) ? 0 : cents;
}

export function safeAddCents(leftCents, rightCents) {
  if (!Number.isSafeInteger(leftCents) || !Number.isSafeInteger(rightCents)) {
    throw new DomainValidationError('Operandos em centésimos fora do limite seguro de inteiros.');
  }

  const sum = leftCents + rightCents;
  if (!Number.isSafeInteger(sum)) {
    throw new DomainValidationError('Soma de pontuações excedeu o limite seguro de inteiros.');
  }

  return sum;
}
```

### 4.2 Validação de coleções em cálculos (`src/domain/calculations.js`)

**Antes (V1):**

```js
function assertValidAssessments(assessments) {
  if (!Array.isArray(assessments)) {
    throw new DomainValidationError('A lista de avaliações deve ser um array.');
  }

  for (const assessment of assessments) {
    const validation = validateAssessment(assessment);
    if (!validation.valid) {
      throw new DomainValidationError(
        `Avaliação inválida na coleção: ${validation.errors.join(' ')}`,
        validation.errors,
      );
    }
  }
}
```

**Depois (V2):**

```js
function assertValidAssessments(assessments) {
  if (!Array.isArray(assessments)) {
    throw new DomainValidationError('A lista de avaliações deve ser um array.');
  }

  const uniqueness = validateUniqueAssessmentIds(assessments);
  if (!uniqueness.valid) {
    throw new DomainValidationError(
      `Coleção de avaliações inválida: ${uniqueness.errors.join(' ')}`,
      uniqueness.errors,
    );
  }

  for (const assessment of assessments) {
    const validation = validateAssessment(assessment);
    if (!validation.valid) {
      throw new DomainValidationError(
        `Avaliação inválida na coleção: ${validation.errors.join(' ')}`,
        validation.errors,
      );
    }
  }
}
```

---

## 5. Alterações Efetivamente Realizadas

- `src/domain/constants.js`: adicionados `MAX_SAFE_SCORE`, `ASSESSMENT_TYPES`, `ASSESSMENT_TYPE_LABELS` e `ALLOWED_ASSESSMENT_TYPES`.
- `src/domain/validation.js`: adicionados `isWithinSafeScoreRange`, `safeAddCents`, `validateAssessmentType`, proteção de inteiros seguros em `toCents`/`fromCents`/`roundToTwoDecimals` e checagem de limite seguro em `validateScoreNumber` e `hasAtMostTwoDecimals`.
- `src/domain/assessment.js`: adicionados `getAssessmentTypeLabel` e `validateUniqueAssessmentIds`; `validateAssessment` passou a exigir tipo padronizado; `validateAssessmentRelationship` passou a validar a disciplina vinculada; `validateAssessmentsTotalLimit` passou a rejeitar IDs duplicados sem contabilizá-los duas vezes e a usar `safeAddCents`.
- `src/domain/calculations.js`: `assertValidAssessments` passou a exigir unicidade de IDs e as somas passaram a utilizar `safeAddCents`.
- `src/domain/index.js`: exportadas as novas constantes e funções (`MAX_SAFE_SCORE`, `ASSESSMENT_TYPES`, `ASSESSMENT_TYPE_LABELS`, `ALLOWED_ASSESSMENT_TYPES`, `isWithinSafeScoreRange`, `getAssessmentTypeLabel`, `validateUniqueAssessmentIds`).
- `src/domain/.gitkeep`: removido.
- `tests/domain/subject.test.js`, `tests/domain/assessment.test.js` e `tests/domain/calculations.test.js`: atualizados tipos para constantes padronizadas e adicionados 8 novos casos de teste cobrindo todos os refinamentos V2.

---

## 6. Resultados Reais dos Testes e Validações

| Verificação | Comando | Resultado V1 | Resultado V2 |
| --- | --- | --- | --- |
| ESLint | `npm --prefix nexo-academic run lint` | Exit `0` (0 erros) | Exit `0` (0 erros) |
| Vitest | `npm --prefix nexo-academic test` | **23 testes** (4 arquivos, 641ms) | **31 testes** (4 arquivos, 707ms) |
| Vite Build | `npm --prefix nexo-academic run build` | Exit `0` (126ms) | Exit `0` (136ms) |
| Git Whitespace | `git -C nexo-academic diff --check` | Exit `0` (limpo) | Exit `0` (limpo) |

Detalhamento da suíte Vitest V2:
- `tests/smoke.test.js`: 1 teste
- `tests/domain/subject.test.js`: 11 testes (antes: 9)
- `tests/domain/assessment.test.js`: 9 testes (antes: 6)
- `tests/domain/calculations.test.js`: 10 testes (antes: 7)

---

## 7. Comparação Objetiva entre V1 e V2

| Critério | V1 | V2 |
| --- | --- | --- |
| Unicidade de IDs em coleções | Não verificada | Validada em `validateUniqueAssessmentIds`, `validateAssessmentsTotalLimit` e em todos os cálculos |
| Tipos de avaliação | Texto livre não vazio | 7 tipos padronizados em `ASSESSMENT_TYPES` com rótulos `pt-BR` em `ASSESSMENT_TYPE_LABELS` |
| Segurança numérica (`toCents`) | Aceitava `1e15` e `Number.MAX_SAFE_INTEGER` (overflow silencioso) | Restrito a `MAX_SAFE_SCORE` + checagem `Number.isSafeInteger` em `toCents`, `safeAddCents` e `fromCents` |
| Validação de disciplina no vínculo | Checava apenas igualdade de `id` | Valida também integridade da disciplina via `validateSubject` |
| Organização do diretório `src/domain/` | Continha `.gitkeep` residual | `.gitkeep` removido |
| Cobertura de testes automatizados | 23 testes | 31 testes (+8 testes) |

---

## 8. Bugs Reais Identificados e Reproduzidos na Auditoria da V1

### Bug 1 — Overflow silencioso de inteiro seguro em `toCents` com valores extremos

- **Cenário de reprodução (executado via `node -e` sobre a V1 antes da correção):**
  - Disciplina: `totalPoints = 1e15`, `minPassingPoints = 1e15`.
  - Avaliação `a1`: `maxScore = 999999999999999`, `obtainedScore = 999999999999999`.
  - Avaliação `a2`: `maxScore = 1`, `obtainedScore = 0.99` (faltando `0.01` ponto para aprovação).
- **Resultado esperado:** rejeição do valor extremo na validação (por exceder o limite seguro de centésimos) ou indicação de `pointsNeeded = 0.01` e `status = REPROVADO_POR_PONTUACAO`.
- **Resultado observado na V1:** `validateSubject` aceitou `totalPoints = 1e15` (`{ valid: true, errors: [] }`); `toCents(1e15)` resultou em `1e17` (`> Number.MAX_SAFE_INTEGER`), provocando perda de precisão na soma em centésimos e retornando `remaining: 0`, `needed: 0` e `status: APROVADO` indevidamente.
- **Correção aplicada na V2:** introdução de `MAX_SAFE_SCORE = Math.floor(Number.MAX_SAFE_INTEGER / 100)` (`90071992547409`), rejeição explícita em `validateScoreNumber` e verificação `Number.isSafeInteger` em `toCents`, `safeAddCents` e `fromCents`.

### Bug 2 — Contabilização duplicada de avaliações com o mesmo `id`

- **Cenário de reprodução (executado via `node -e` sobre a V1 antes da correção):**
  - Duas avaliações com `id: 'dup'` e `obtainedScore: 8` passadas para `calculateAccumulatedPoints`.
- **Resultado esperado:** rejeição da coleção por duplicidade de identificador (`DomainValidationError`).
- **Resultado observado na V1:** `calculateAccumulatedPoints` retornou `16`, contabilizando a mesma avaliação duas vezes.
- **Correção aplicada na V2:** implementação de `validateUniqueAssessmentIds` e verificação obrigatória em `validateAssessmentsTotalLimit` e `assertValidAssessments`.

---

## 9. Limitações Remanescentes

- **Unicidade de IDs entre disciplinas:** o domínio valida unicidade de IDs em coleções de avaliações; a unicidade global entre múltiplas disciplinas ficará sob responsabilidade da camada de gerenciamento/persistência no Módulo 02.
- **Normalização de case em `type`:** os tipos são validados em minúsculas exatas (`'prova'`, `'trabalho'`, etc.); entradas com letras maiúsculas como `'Prova'` são rejeitadas como inválidas por design estrito.
- **Intervalo temporal de datas:** `validateIsoDate` garante que a data existe no calendário (`YYYY-MM-DD`), mas não impõe restrição de período letivo (ano mínimo/máximo), mantendo o domínio reutilizável para registros históricos ou futuros.

---

## 10. Análise Técnica dos Benefícios do Refinamento do Prompt (Iterative Refinement)

A aplicação de **Iterative Refinement** entre a V1 e a V2 demonstrou ganho concreto de confiabilidade:

1. **Detecção de defeito silencioso de fronteira numérica:** a auditoria direcionada aos limites de inteiros seguros do JavaScript revelou um bug real de classificação incorreta (`APROVADO` quando faltava `0.01`) que testes convencionais com notas de `0` a `100` não haviam exposto.
2. **Fechamento de brechas de integridade em coleções:** exigir verificação explícita de duplicidade de IDs e consistência de relacionamentos impediu que coleções malformadas gerassem métricas enganosas.
3. **Estabilização de contrato para os módulos seguintes:** a centralização de `ASSESSMENT_TYPES` e `ASSESSMENT_TYPE_LABELS` reduz acoplamento e retrabalho nos Módulos 02, 03 e 04.
