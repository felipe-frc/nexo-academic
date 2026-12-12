# Registro Acadêmico 01 — Módulo 01: Núcleo Acadêmico (V1)

## 1. Prompt Integral Enviado

```markdown
# Nexo Academic — Módulo 01: Núcleo Acadêmico — V1

## 1. Contexto

Continue o desenvolvimento do projeto Nexo Academic, preservando integralmente o prompt-mestre, os guardrails e as decisões técnicas estabelecidas anteriormente.

Diretório do projeto:

`C:\Users\mfeli\OneDrive\Área de Trabalho\eng de prompt\nexo-academic`

A preparação do ambiente foi concluída com sucesso. Nesta interação, implemente exclusivamente o Módulo 01 — Núcleo Acadêmico.

## 2. Versionamento inicial

Antes de implementar o módulo:

- Verifique o estado atual do Git.
- Registre integralmente o primeiro prompt e seu relatório real de execução em `docs/academic/`.
- Valide os arquivos existentes.
- Autorizo a criação do commit inicial: `chore: initialize Nexo Academic project`.
- Crie a branch `feature/academic-core`.

Não realize push ou publicação remota.

## 3. Objetivo do módulo

Implementar o núcleo de regras de negócio do sistema, responsável pelas entidades acadêmicas, validações e cálculos de desempenho.

Utilize JavaScript ES Modules e mantenha a lógica independente da interface gráfica e do armazenamento.

## 4. Entidades

### Disciplina

A entidade deverá possuir:

- Identificador único.
- Nome.
- Professor, opcional.
- Cor de identificação.
- Pontuação total, com valor padrão de 100.
- Pontuação mínima para aprovação, com valor padrão de 60.

### Avaliação

A entidade deverá possuir:

- Identificador único.
- Identificador da disciplina vinculada.
- Título.
- Tipo de avaliação.
- Data.
- Pontuação máxima.
- Nota obtida, podendo ser nula enquanto estiver pendente.

## 5. Funcionalidades

Implemente funções responsáveis por:

- Criar e validar disciplinas.
- Criar e validar avaliações.
- Validar o relacionamento entre disciplinas e avaliações.
- Verificar o limite de pontuação total das avaliações.
- Calcular a pontuação acumulada.
- Calcular a pontuação máxima das avaliações concluídas.
- Calcular os pontos restantes.
- Calcular os pontos necessários para aprovação.
- Calcular o percentual de aproveitamento.
- Calcular o percentual necessário nas avaliações restantes.
- Classificar a situação acadêmica.

## 6. Regras de negócio

- A pontuação total deverá ser positiva.
- A pontuação mínima deverá ser positiva e não poderá ultrapassar a pontuação total.
- O nome da disciplina deverá ser obrigatório.
- A avaliação deverá estar vinculada a uma disciplina existente.
- A pontuação máxima da avaliação deverá ser positiva.
- A nota obtida não poderá ser negativa ou superior à pontuação máxima da avaliação.
- A soma das pontuações máximas das avaliações não poderá ultrapassar a pontuação total da disciplina.
- Uma avaliação pendente deverá possuir nota nula, diferentemente de uma avaliação concluída com nota zero.
- As pontuações deverão respeitar a precisão de até duas casas decimais.
- Valores numéricos inválidos deverão ser rejeitados.
- Divisões por zero deverão ser tratadas.

## 7. Regras matemáticas

Considere:

T = pontuação total da disciplina.

M = pontuação mínima para aprovação.

A = soma das pontuações máximas das avaliações concluídas.

O = soma das notas obtidas.

R = T - A.

N = máximo entre zero e M - O.

Aproveitamento = (O / A) × 100, quando A for maior que zero.

Percentual necessário = (N / R) × 100, quando aplicável.

A classificação acadêmica deverá considerar:

- Aprovado: O maior ou igual a M.
- Reprovado por pontuação: R igual a zero e O menor que M.
- Aprovação inviável: N maior que R, quando ainda existem pontos restantes.
- Em andamento: ainda existem pontos suficientes para alcançar a aprovação.

A classificação deverá considerar exclusivamente a pontuação, sem regras de frequência ou recuperação.

## 8. Restrições

- Não implementar interface gráfica.
- Não implementar LocalStorage.
- Não implementar operações de persistência.
- Não implementar dashboard ou gráficos.
- Não implementar o simulador interativo.
- Não antecipar funcionalidades dos módulos seguintes.
- Não adicionar dependências desnecessárias.
- Não criar bugs intencionalmente.

## 9. Testes

Utilize Vitest para testar as principais regras de negócio e funcionalidades implementadas.

Execute:

- `npm run lint`
- `npm test`
- `npm run build`
- `git diff --check`

Registre os resultados reais.

Caso encontre falhas relevantes durante a primeira validação, preserve os respectivos registros e informe os sintomas antes de realizar correções que alterem a lógica de negócio.

## 10. Evidências acadêmicas obrigatórias

Esta implementação corresponde à primeira versão do Módulo 01 e será utilizada no relatório da disciplina Engenharia de Prompt.

Registre em `docs/academic/`:

- O conteúdo integral deste prompt.
- A resposta técnica da IA.
- Os arquivos criados e modificados.
- As decisões técnicas adotadas.
- Trechos relevantes da implementação.
- Os comandos executados.
- Os resultados reais dos testes.
- Os problemas ou limitações efetivamente encontrados.

Não invente evidências ou resultados.

## 11. Relatório de execução

Ao finalizar, apresente:

1. Resumo da implementação.
2. Estrutura dos arquivos.
3. Código das principais funções de domínio.
4. Regras de negócio implementadas.
5. Exemplo demonstrativo de cálculo acadêmico.
6. Relação dos testes executados.
7. Resultados de lint, testes e build.
8. Problemas encontrados.
9. Limitações ou possíveis melhorias.
10. Caminhos dos registros acadêmicos.
11. Estado atual do Git.

Não crie o commit de implementação do módulo neste momento. Ele será realizado após a revisão e o refinamento da primeira versão.

Encerre após entregar o relatório. Não avance para o Módulo 02.
```

---

## 2. Resposta Técnica e Decisões Arquiteturais

### 2.1 Versionamento prévio

1. Verificado o estado inicial do Git (`main`, sem commits).
2. Registrado o prompt-mestre e o relatório de inicialização em `docs/academic/00-inicializacao.md`.
3. Criado o commit inicial autorizado `chore: initialize Nexo Academic project` (`0e8089d`) na branch `main`.
4. Criada e ativada a branch `feature/academic-core`.
5. Nenhum push remoto e nenhum commit do Módulo 01 foram realizados.

### 2.2 Decisões técnicas adotadas

- **Separação de responsabilidades em `src/domain/`:** o domínio foi dividido em módulos pequenos e puros (`constants.js`, `validation.js`, `subject.js`, `assessment.js`, `calculations.js`, `index.js`), sem qualquer dependência de DOM, LocalStorage ou bibliotecas externas.
- **Imutabilidade das entidades:** `createSubject` e `createAssessment` retornam objetos congelados com `Object.freeze(...)`, prevenindo mutações acidentais após validação.
- **Precisão decimal segura (centésimos):** somas, subtrações e comparações de pontuação utilizam conversão para inteiros em centésimos (`toCents` / `fromCents`), evitando erros clássicos de ponto flutuante IEEE 754 (ex.: `33.33 + 33.33 + 33.34 = 100` e `100 - 59.99 = 40.01`). Percentuais usam `roundToTwoDecimals`.
- **Validação em duas camadas:** funções `validate*` retornam `{ valid, errors }` para inspeção sem exceções; funções `create*` e de cálculo lançam `DomainValidationError` com a lista de erros quando recebem dados inválidos ou inconsistentes.
- **Distinção explícita entre pendente (`null`) e concluída com nota zero (`0`):** `isAssessmentCompleted` verifica `assessment.obtainedScore !== null`, garantindo que nota `0` entre em `A` e `O`, enquanto `null` permaneça excluída de `A` e `O`.
- **Tratamento explícito de divisão por zero:**
  - `calculatePerformancePercentage` retorna `null` quando `A === 0`.
  - `calculateRequiredPercentageOnRemaining` retorna `0` quando `N === 0` e `null` quando `R === 0` e `N > 0`.
- **Datas validadas no calendário:** `validateIsoDate` exige formato `YYYY-MM-DD` e verifica se a data realmente existe no calendário UTC (rejeitando datas inválidas como `2026-02-30`).

---

## 3. Arquivos Criados nesta Etapa

### Código do domínio (`src/domain/`)

- `src/domain/constants.js` — constantes padrão (`DEFAULT_TOTAL_POINTS`, `DEFAULT_MIN_PASSING_POINTS`, `DEFAULT_SUBJECT_COLOR`) e enum congelado `ACADEMIC_STATUS`.
- `src/domain/validation.js` — `DomainValidationError`, precisão decimal (`roundToTwoDecimals`, `toCents`, `fromCents`, `hasAtMostTwoDecimals`), validadores de texto, cor hexadecimal, data ISO, pontuação e gerador de ID (`crypto.randomUUID()`).
- `src/domain/subject.js` — `validateSubject` e `createSubject`.
- `src/domain/assessment.js` — `isAssessmentCompleted`, `validateAssessment`, `createAssessment`, `validateAssessmentRelationship` e `validateAssessmentsTotalLimit`.
- `src/domain/calculations.js` — `calculateAccumulatedPoints`, `calculateCompletedMaxPoints`, `calculateRemainingPoints`, `calculatePointsNeededForApproval`, `calculatePerformancePercentage`, `calculateRequiredPercentageOnRemaining`, `classifyAcademicStatus` e `calculateSubjectPerformance`.
- `src/domain/index.js` — ponto único de exportação do Módulo 01.

### Testes (`tests/domain/`)

- `tests/domain/subject.test.js` — 9 testes unitários da entidade Disciplina.
- `tests/domain/assessment.test.js` — 6 testes unitários da entidade Avaliação, relacionamentos e limite de pontuação total.
- `tests/domain/calculations.test.js` — 7 testes unitários de cálculos matemáticos, divisões por zero, nota zero vs nula e classificação acadêmica.

### Documentação acadêmica (`docs/academic/`)

- `docs/academic/00-inicializacao.md` (commitado na base `0e8089d`).
- `docs/academic/01-modulo-01-v1.md` (este registro, ainda não commitado).

---

## 4. Trechos Relevantes da Implementação

### Validação de precisão decimal e faixa numérica (`src/domain/validation.js`)

```js
export function hasAtMostTwoDecimals(value) {
  if (!isValidFiniteNumber(value)) {
    return false;
  }

  return Math.abs(value * 100 - Math.round(value * 100)) < 1e-9;
}

export function validateScoreNumber(value, fieldLabel, { allowZero = false, max = Infinity } = {}) {
  if (!isValidFiniteNumber(value)) {
    return `${fieldLabel} deve ser um número válido.`;
  }

  if (!hasAtMostTwoDecimals(value)) {
    return `${fieldLabel} deve ter no máximo duas casas decimais.`;
  }

  if (allowZero ? value < 0 : value <= 0) {
    return allowZero
      ? `${fieldLabel} não pode ser negativa.`
      : `${fieldLabel} deve ser maior que zero.`;
  }

  if (value > max) {
    return `${fieldLabel} não pode ultrapassar ${max}.`;
  }

  return null;
}
```

### Classificação acadêmica e percentuais (`src/domain/calculations.js`)

```js
export function calculatePerformancePercentage(assessments) {
  assertValidAssessments(assessments);

  const completedMaxPoints = calculateCompletedMaxPoints(assessments);
  if (completedMaxPoints === 0) {
    return null;
  }

  const accumulatedPoints = calculateAccumulatedPoints(assessments);
  return roundToTwoDecimals((accumulatedPoints / completedMaxPoints) * 100);
}

export function calculateRequiredPercentageOnRemaining(subject, assessments) {
  assertValidSubjectAndAssessments(subject, assessments);

  const pointsNeeded = calculatePointsNeededForApproval(subject, assessments);
  if (pointsNeeded === 0) {
    return 0;
  }

  const remainingPoints = calculateRemainingPoints(subject, assessments);
  if (remainingPoints === 0) {
    return null;
  }

  return roundToTwoDecimals((pointsNeeded / remainingPoints) * 100);
}

export function classifyAcademicStatus(subject, assessments) {
  assertValidSubjectAndAssessments(subject, assessments);

  const accumulatedPoints = calculateAccumulatedPoints(assessments);
  const remainingPoints = calculateRemainingPoints(subject, assessments);
  const pointsNeeded = calculatePointsNeededForApproval(subject, assessments);

  if (toCents(accumulatedPoints) >= toCents(subject.minPassingPoints)) {
    return ACADEMIC_STATUS.APPROVED;
  }

  if (toCents(remainingPoints) === 0) {
    return ACADEMIC_STATUS.FAILED_BY_SCORE;
  }

  if (toCents(pointsNeeded) > toCents(remainingPoints)) {
    return ACADEMIC_STATUS.INFEASIBLE;
  }

  return ACADEMIC_STATUS.IN_PROGRESS;
}
```

---

## 5. Comandos Executados

1. `git -C nexo-academic status`
2. `git -C nexo-academic add -A; git -C nexo-academic commit -m "chore: initialize Nexo Academic project"; git -C nexo-academic checkout -b feature/academic-core; git -C nexo-academic status -sb; git -C nexo-academic log -n 1 --oneline`
3. `npm --prefix nexo-academic run lint`
4. `npm --prefix nexo-academic test`
5. `npm --prefix nexo-academic run build`
6. `git -C nexo-academic diff --check`

---

## 6. Resultados Reais das Validações

- **`npm --prefix nexo-academic run lint`:** exit code `0` — sem erros ou avisos.
- **`npm --prefix nexo-academic test`:** exit code `0` — Vitest `v5.1.2`:
  - `tests/smoke.test.js` (1 test) — passou
  - `tests/domain/subject.test.js` (9 tests) — passou
  - `tests/domain/assessment.test.js` (6 tests) — passou
  - `tests/domain/calculations.test.js` (7 tests) — passou
  - Total: **4 arquivos de teste, 23 testes aprovados em 641ms**.
- **`npm --prefix nexo-academic run build`:** exit code `0` — Vite `v8.4.2`, `5 modules transformed`, build concluído em `126ms`.
- **`git -C nexo-academic diff --check`:** exit code `0` — nenhuma inconsistência de espaçamento ou fim de linha.

---

## 7. Problemas e Limitações Encontrados

- **Aviso de fim de linha (LF -> CRLF) no Windows:** durante o `git add -A` do commit inicial, o Git emitiu avisos padrão `LF will be replaced by CRLF the next time Git touches it` devido à configuração `core.autocrlf=true` no Windows. Não gerou falhas de validação nem erros em `git diff --check`.
- **Nenhuma falha funcional ou de validação encontrada** durante a execução de ESLint, Vitest e Vite build.
- **Limitações conhecidas desta V1 (potenciais pontos de refinamento):**
  - `type` em Avaliação aceita qualquer string não vazia; caso o domínio venha a padronizar categorias fixas (ex.: `prova`, `trabalho`, `seminario`), pode ser restringido ou normalizado na revisão.
  - IDs duplicados dentro de uma mesma coleção de avaliações (ex.: duas avaliações com o mesmo `id`) ainda não são validados em `validateAssessmentsTotalLimit`.
  - O arquivo `src/domain/.gitkeep` criado na inicialização permaneceu no repositório e pode ser removido no refinamento agora que `src/domain/` contém módulos reais.
