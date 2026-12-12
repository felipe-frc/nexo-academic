# Registro Acadêmico 07 — Módulo 03: Inteligência Acadêmica (V2 — Iterative Refinement)

## 1. Prompt V2 Integral

```markdown
# Nexo Academic — Módulo 03: Inteligência Acadêmica — V2

## 1. Contexto

A primeira versão do Módulo 03 foi concluída com 68 testes aprovados, lint sem erros e build bem-sucedido.

Esta interação corresponde ao refinamento V2 do Módulo 03, utilizando a técnica Iterative Refinement.

Preserve integralmente o prompt-mestre, os guardrails e as decisões técnicas anteriores.

Diretório:

`C:\Users\mfeli\OneDrive\Área de Trabalho\eng de prompt\nexo-academic`

Branch atual: `feature/academic-analytics`.

## 2. Refinamentos obrigatórios

### 2.1. Auditoria de segurança numérica global

Investigue a acumulação global de pontuações em indicators.js e nas demais funções analíticas.

Verifique:

- Limites de Number.MAX_SAFE_INTEGER.
- Acumulação de centésimos entre múltiplas disciplinas.
- Valores próximos de MAX_SAFE_SCORE.
- Perda silenciosa de precisão.
- Consistência dos indicadores ponderados.
- Ausência de NaN e Infinity.
- Arredondamento dos resultados apresentados.

Utilize cenários reproduzíveis.

Caso seja identificado um bug real, preserve o teste de reprodução e não aplique imediatamente a correção, pois o problema poderá ser utilizado na segunda depuração socrática.

### 2.2. Auditoria de datas e fusos horários

Investigue o comportamento de normalizeReferenceDate quando a data de referência não é fornecida explicitamente.

A aplicação é destinada a estudantes brasileiros e deverá respeitar a data civil local do navegador.

Verifique:

- Divergências entre UTC e horário local.
- Horários próximos à meia-noite.
- Classificação incorreta de avaliações como futuras, previstas para hoje ou com data passada.
- Virada de dia, mês e ano.
- Datas inválidas.

Execute testes determinísticos utilizando relógio controlado e fuso horário apropriado.

Caso encontre um bug reproduzível, preserve o teste sem aplicar a correção antes da sessão socrática.

Não substitua simplesmente a data UTC por um deslocamento fixo de três horas.

### 2.3. Simulação parcial de pontos não distribuídos

Amplie simulateSubjectApproval para permitir simular apenas uma parcela dos pontos ainda não distribuídos em avaliações.

O estudante deverá poder informar:

- Pontuação máxima hipotética da nova avaliação.
- Nota hipotética obtida nessa avaliação.

Garanta que:

- A pontuação máxima hipotética seja positiva.
- A pontuação simulada não ultrapasse os pontos não distribuídos.
- A nota hipotética respeite o máximo informado.
- Os pontos não simulados continuem disponíveis.
- As notas reais permaneçam intactas.
- O armazenamento não seja modificado.
- A utilização anterior de unallocatedScore permaneça compatível, quando possível.

Documente o contrato final da função.

### 2.4. Validação do contrato do repositório

Aprimore generateReportFromRepository.

Verifique explicitamente:

- Se o repositório informado existe.
- Se possui o método getSnapshot.
- Se o snapshot possui uma estrutura válida.
- Se disciplinas e avaliações respeitam as regras de integridade.

Utilize mensagens de erro claras e consistentes com o restante da aplicação.

### 2.5. Consistência dos relatórios

Revise as estruturas analíticas preparadas para Chart.js.

Garanta que:

- Os rótulos correspondam aos respectivos valores.
- Estados acadêmicos mantenham uma ordem consistente.
- Ausência de informações não seja apresentada como nota zero.
- Indicadores reais e hipotéticos permaneçam separados.
- Percentuais e pontuações não sejam misturados.
- Os relatórios não modifiquem os dados recebidos.

### 2.6. Organização

Remova src/analytics/.gitkeep, pois o diretório já contém arquivos funcionais.

Preserve o marcador do diretório de interface gráfica.

## 3. Preservação de bugs para depuração socrática

Já realizamos uma das três depurações socráticas exigidas pelo trabalho acadêmico.

Caso as auditorias de segurança numérica ou fusos horários revelem bugs reais:

1. Registre o comportamento esperado.
2. Registre o comportamento observado.
3. Apresente os passos para reprodução.
4. Preserve testes que demonstrem as falhas.
5. Informe os arquivos relacionados.
6. Não revele imediatamente a causa raiz ou a solução.
7. Não corrija automaticamente esses bugs antes da investigação socrática.

Caso sejam encontrados dois bugs distintos, registre-os separadamente como candidatos a BUG-SOC-002 e BUG-SOC-003.

Não introduza defeitos intencionalmente, não invente falhas e não apresente hipóteses como bugs confirmados.

## 4. Testes obrigatórios

Preserve os 68 testes anteriores.

Acrescente testes para:

- Segurança numérica de indicadores consolidados.
- Acumulação de pontuações entre disciplinas.
- Data local versus data UTC.
- Virada de dia, mês e ano.
- Simulação parcial de pontos não distribuídos.
- Simulação com valores inválidos.
- Preservação das notas reais.
- Validação do contrato do repositório.
- Consistência das estruturas dos relatórios.
- Indicadores sem informações disponíveis.

Execute:

- npm run lint
- npm test
- npm run build
- git diff --check

Diferencie testes aprovados de testes falhos preservados para depuração.

## 5. Evidências acadêmicas

Crie:

`docs/academic/07-modulo-03-v2.md`

Registre:

1. Prompt V2 integral.
2. Limitações identificadas na V1.
3. Análise crítica.
4. Justificativa dos refinamentos.
5. Trechos relevantes antes e depois.
6. Alterações realizadas.
7. Comparação objetiva entre V1 e V2.
8. Resultados reais das auditorias.
9. Testes adicionados.
10. Bugs reproduzidos, quando existirem.
11. Limitações remanescentes.
12. Benefícios observados com Iterative Refinement.

## 6. Versionamento

Caso todos os testes estejam aprovados e não existam bugs pendentes de investigação, autorizo os commits locais referentes ao Módulo 03, seguindo Conventional Commits.

Caso existam bugs preservados para depuração socrática, mantenha a working tree sem concluir o versionamento do módulo.

Não realize push, merge ou publicação remota.

## 7. Restrições

- Não implemente interface gráfica.
- Não implemente dashboard visual.
- Não renderize gráficos.
- Não implemente formulários.
- Não antecipe o Módulo 04.
- Não adicione dependências desnecessárias.
- Preserve os módulos anteriores.

## 8. Relatório final

Apresente:

- Resumo dos refinamentos.
- Comparação entre V1 e V2.
- Arquivos modificados.
- Trechos relevantes do código.
- Contrato atualizado do simulador.
- Resultados das auditorias.
- Bugs reais reproduzidos.
- Testes adicionados.
- Total de testes aprovados e falhos.
- Resultados de lint, build e Git.
- Commits criados, quando aplicável.
- Caminho do registro acadêmico.
- Limitações remanescentes.

Encerre após entregar o relatório. Não avance para o Módulo 04.
```

---

## 2. Limitações Identificadas na V1

1. `simulateSubjectApproval` só simulava o bloco inteiro de `unallocatedPoints`, sem permitir simular uma avaliação hipotética parcial mantendo os demais pontos não distribuídos disponíveis.
2. `generateReportFromRepository` não validava o contrato do objeto `repository` nem a estrutura do snapshot retornado por `getSnapshot()`.
3. As estruturas de gráficos em `reports.js` não declaravam explicitamente a unidade (`count`, `points`, `percentage`), nem exportavam `ACADEMIC_STATUS_ORDER`, nem marcavam explicitamente `isHypothetical: false`.
4. `src/analytics/.gitkeep` permanecia no diretório já populado.
5. Duas fragilidades reais foram confirmadas nas auditorias 2.1 e 2.2 (registradas na Seção 10 como candidatos `BUG-SOC-002` e `BUG-SOC-003`).

---

## 3. Análise Crítica

A revisão orientada por cenários extremos (múltiplas disciplinas próximas ao limite seguro e virada de ano às 22:30 no fuso local brasileiro) demonstrou que validações isoladas por disciplina ou testes com data explícita não são suficientes para detectar falhas de agregação global e de data padrão do ambiente.

---

## 4. Justificativa dos Refinamentos

- **Simulação parcial (`unallocatedMaxScore` + `unallocatedScore`):** permite ao estudante simular uma avaliação futura específica (por exemplo, um trabalho de 15 pontos dentre 30 pontos ainda não distribuídos) preservando os 15 pontos restantes como disponíveis.
- **Validação estrita em `generateReportFromRepository`:** impede falhas genéricas de runtime (`TypeError`) quando um objeto inválido ou snapshot malformado é passado à função.
- **Metadados de unidade e `isHypothetical: false` nos relatórios:** garante separação inequívoca entre contagens, pontuações, percentuais e dados reais vs. hipotéticos antes da construção do Módulo 04.
- **Remoção de `src/analytics/.gitkeep`:** preserva marcadores apenas onde ainda não há código (`src/ui/.gitkeep`, `public/.gitkeep`, `docs/academic/.gitkeep`).

---

## 5. Trechos Relevantes — Antes (V1) e Depois (V2)

### Simulação de pontos não distribuídos (`src/analytics/simulator.js`)

**Antes (V1):**

```js
export function simulateSubjectApproval(
  subject,
  assessments,
  { pendingScores = {}, unallocatedScore = null } = {},
)
```

**Depois (V2):**

```js
export function simulateSubjectApproval(
  subject,
  assessments,
  { pendingScores = {}, unallocatedScore = null, unallocatedMaxScore = null } = {},
) {
  ...
  normalizedUnallocatedMaxScore = hasUnallocatedMax
    ? validateSimulatedScore(
        unallocatedMaxScore,
        context.unallocatedPoints,
        'Pontuação máxima hipotética para pontos não distribuídos',
        { allowZero: false },
      )
    : context.unallocatedPoints;

  normalizedUnallocatedScore = validateSimulatedScore(
    unallocatedScore,
    normalizedUnallocatedMaxScore,
    'Nota simulada para pontos ainda não distribuídos',
    { allowZero: true },
  );
  ...
}
```

### Validação de contrato em `generateReportFromRepository` (`src/analytics/reports.js`)

**Antes (V1):**

```js
export function generateReportFromRepository(repository, options = {}) {
  const snapshot = repository.getSnapshot();
  return generateConsolidatedReport(snapshot.subjects, snapshot.assessments, options);
}
```

**Depois (V2):**

```js
export function generateReportFromRepository(repository, options = {}) {
  if (!repository || typeof repository !== 'object' || typeof repository.getSnapshot !== 'function') {
    throw new DomainValidationError(
      'Repositório inválido: é obrigatório fornecer um objeto com o método getSnapshot().',
    );
  }

  const snapshot = repository.getSnapshot();
  if (
    !snapshot ||
    typeof snapshot !== 'object' ||
    Array.isArray(snapshot) ||
    !Array.isArray(snapshot.subjects) ||
    !Array.isArray(snapshot.assessments)
  ) {
    throw new DomainValidationError(
      'Snapshot inválido retornado pelo repositório: "subjects" e "assessments" devem ser arrays.',
    );
  }

  return generateConsolidatedReport(snapshot.subjects, snapshot.assessments, options);
}
```

---

## 6. Alterações Realizadas

- `src/analytics/simulator.js`: adicionado suporte a `unallocatedMaxScore`, `remainingUnallocatedPoints` e validação de parâmetros com retrocompatibilidade para `unallocatedScore`.
- `src/analytics/reports.js`: exportado `ACADEMIC_STATUS_ORDER`, adicionados `isHypothetical: false` e `unit` (`count`, `points`, `percentage`) nos objetos de gráficos, e validação estrita de contrato em `generateReportFromRepository`.
- `src/analytics/index.js`: exportado `ACADEMIC_STATUS_ORDER`.
- `src/analytics/.gitkeep`: removido.
- `tests/analytics/simulator.test.js`: ampliado de 6 para 8 testes.
- `tests/analytics/reports.test.js`: ampliado de 2 para 3 testes.
- `tests/analytics/numeric-safety.bug.test.js`: criado (1 teste falho preservando `BUG-SOC-002`).
- `tests/analytics/timezone.bug.test.js`: criado (1 teste falho preservando `BUG-SOC-003`).

---

## 7. Comparação Objetiva entre V1 e V2

| Critério | V1 | V2 |
| --- | --- | --- |
| Simulação de pontos não distribuídos | Apenas bloco total (`unallocatedPoints`) | Bloco total ou parcela (`unallocatedMaxScore` + `unallocatedScore`) com `remainingUnallocatedPoints` |
| Contrato de `generateReportFromRepository` | Sem validação prévia | Valida objeto, método `getSnapshot()` e estrutura `{ subjects, assessments }` |
| Metadados de relatórios e gráficos | Sem `unit`, sem `ACADEMIC_STATUS_ORDER` exportado | `unit` explícito, `ACADEMIC_STATUS_ORDER` exportado e `isHypothetical: false` |
| `src/analytics/.gitkeep` | Presente | Removido |
| Auditorias 2.1 e 2.2 | Não executadas | 2 bugs reais reproduzidos e preservados (`BUG-SOC-002` e `BUG-SOC-003`) |
| Testes aprovados / falhos | 68 aprovados / 0 falhos | **71 aprovados** / **2 falhos** (reproduções de bugs preservadas) |

---

## 8. Resultados Reais das Auditorias e Validações

- **`npm --prefix nexo-academic run lint`:** exit code `0` (0 erros, 0 avisos).
- **`npm --prefix nexo-academic test`:** exit code `1` — **73 testes executados** em 13 arquivos (`805ms`):
  - **71 testes aprovados** (11 arquivos): todos os 68 anteriores + 3 novos (simulação parcial, validação de parâmetros da simulação parcial, contrato do repositório e consistência de relatórios).
  - **2 testes falhos preservados para depuração socrática** (2 arquivos): `numeric-safety.bug.test.js` (`BUG-SOC-002`) e `timezone.bug.test.js` (`BUG-SOC-003`).
- **`npm --prefix nexo-academic run build`:** exit code `0` (`5 modules transformed`, `72ms`).
- **`git -C nexo-academic diff --check`:** exit code `0` (limpo).

---

## 9. Testes Adicionados

- `tests/analytics/simulator.test.js` (+2 aprovados): simulação parcial mantendo pontos remanescentes disponíveis e rejeição de combinações inválidas de `unallocatedMaxScore`/`unallocatedScore`.
- `tests/analytics/reports.test.js` (+1 aprovado): validação estrita de `generateReportFromRepository` e consistência de `unit`, `ACADEMIC_STATUS_ORDER`, `isHypothetical: false` e `null` na ausência de dados.
- `tests/analytics/numeric-safety.bug.test.js` (+1 falho preservado): reprodução de `BUG-SOC-002`.
- `tests/analytics/timezone.bug.test.js` (+1 falho preservado): reprodução de `BUG-SOC-003`.

---

## 10. Bugs Reproduzidos (Preservados para Depuração Socrática)

### Candidato `BUG-SOC-002` — Perda silenciosa de precisão na acumulação global entre disciplinas

- **Comportamento esperado:** ao calcular indicadores consolidados para 3 disciplinas válidas cujas avaliações concluídas somam `MAX_SAFE_SCORE + MAX_SAFE_SCORE + 0.01`, o sistema deve rejeitar o estouro com `DomainValidationError` ou impedir perda silenciosa de precisão.
- **Comportamento observado:** `calculateAcademicIndicators` não lançou exceção e retornou `totalAccumulatedPoints = 180143985094818` (`isSafeCents: false`), descartando silenciosamente o `0.01` da terceira disciplina.
- **Passos para reprodução:**
  1. Criar duas disciplinas com `totalPoints = MAX_SAFE_SCORE` e uma terceira com `totalPoints = 100`.
  2. Criar avaliações concluídas com `maxScore = obtainedScore = MAX_SAFE_SCORE` nas duas primeiras e `0.01` na terceira.
  3. Invocar `calculateAcademicIndicators([sub1, sub2, sub3], [av1, av2, av3])`.
- **Teste preservado:** `tests/analytics/numeric-safety.bug.test.js`.
- **Arquivos relacionados:** `src/analytics/indicators.js`, `tests/analytics/numeric-safety.bug.test.js`.
- **Status:** resolvido após a sessão de depuração socrática `BUG-SOC-002` — ver registro completo em `docs/academic/08-bug-soc-002.md`.

### Candidato `BUG-SOC-003` — Divergência de data civil local na virada de dia/mês/ano

- **Comportamento esperado:** às `22:30` de `31/12/2026` no horário local (`UTC-3`), `normalizeReferenceDate()` (sem parâmetro explícito) deve retornar `'2026-12-31'`, e uma avaliação pendente marcada para `'2026-12-31'` deve ser classificada em `grouped.today` (`PREVISTA_HOJE`).
- **Comportamento observado:** `normalizeReferenceDate()` retornou `'2027-01-01'` (`AssertionError: expected '2027-01-01' to be '2026-12-31'`), deslocando a data de referência para o dia/ano seguinte.
- **Passos para reprodução:**
  1. Configurar relógio controlado em fuso local brasileiro (`UTC-3`) para `new Date(2026, 11, 31, 22, 30, 0)`.
  2. Invocar `normalizeReferenceDate()` sem argumentos e `getPendingAssessments([subject], [assessmentToday])` com uma avaliação pendente em `'2026-12-31'`.
- **Teste preservado:** `tests/analytics/timezone.bug.test.js`.
- **Arquivos relacionados:** `src/analytics/validation.js`, `src/analytics/upcoming.js`, `tests/analytics/timezone.bug.test.js`.
- **Status:** resolvido após a sessão de depuração socrática `BUG-SOC-003` — ver registro completo em `docs/academic/09-bug-soc-003.md`.

---

## 11. Limitações Remanescentes

- Dois bugs reais (`BUG-SOC-002` e `BUG-SOC-003`) permanecem abertos na working tree aguardando as sessões de depuração socrática, razão pela qual o versionamento do Módulo 03 não foi concluído nesta interação.
- O simulador permite apenas um cenário hipotético por chamada sobre pontos não distribuídos (uma avaliação virtual parcial ou total por simulação).

---

## 12. Benefícios Observados com Iterative Refinement

1. **Evolução sem quebra de compatibilidade:** a simulação parcial de pontos não distribuídos ampliou o valor prático do simulador preservando integralmente o contrato anterior.
2. **Descoberta de defeitos reais de produção:** as auditorias de limite numérico global e de virada de ano em fuso brasileiro revelaram dois bugs autênticos que permaneceriam ocultos em testes triviais, viabilizando as sessões `BUG-SOC-002` e `BUG-SOC-003`.
