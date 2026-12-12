# Registro Acadêmico 05 — BUG-SOC-001 (Depuração Socrática 01)

## 1. Identificação do Bug

- **Código:** `BUG-SOC-001`
- **Módulo:** Módulo 02 — Gerenciamento e Persistência (`src/storage/`)
- **Branch:** `feature/data-management`
- **Classificação:** Lost Update (sobrescrita silenciosa de dados persistidos por instância com estado em memória desatualizado)

---

## 2. Sintoma Observado

Quando duas instâncias independentes de `createAcademicRepository` compartilhavam o mesmo adaptador e a mesma chave de armazenamento (`nexo_academic:v1:data`), uma operação de gravação realizada pela segunda instância sobrescrevia e apagava registros previamente persistidos pela primeira instância, sem lançar erro.

---

## 3. Passos de Reprodução

1. Criar um adaptador em memória compartilhado via `createMemoryStorageAdapter()`.
2. Instanciar `instanceA = createAcademicRepository({ adapter: sharedAdapter })` e `instanceB = createAcademicRepository({ adapter: sharedAdapter })`.
3. Executar `instanceA.createSubjectRecord({ id: 'sub-a', name: 'Disciplina A' })`.
4. Executar `instanceB.createSubjectRecord({ id: 'sub-b', name: 'Disciplina B' })`.
5. Instanciar `freshInstance = createAcademicRepository({ adapter: sharedAdapter })`.
6. Consultar `freshInstance.listSubjects()`.

---

## 4. Resultado Esperado

As duas disciplinas (`'sub-a'` e `'sub-b'`) devem permanecer armazenadas após ambas as gravações (ou qualquer conflito real deve ser rejeitado explicitamente sem perda de dados previamente persistidos).

---

## 5. Resultado Incorreto Observado (Antes da Correção)

Apenas `'sub-b'` permaneceu armazenada. Saída real do teste original (`tests/storage/concurrency.bug.test.js`):

```text
AssertionError: expected [ 'sub-b' ] to include 'sub-a'
```

---

## 6. Prompt Socrático Efetivamente Utilizado

> **Nota de integridade acadêmica:** O prompt abaixo corresponde ao texto integral enviado nesta sessão (`# Nexo Academic — Depuração Socrática 01`). Caso o estudante tenha utilizado uma variante ou sessão externa separada no Codex, deverá anexar ou complementar abaixo o log original daquela ferramenta, pois este ambiente não possui acesso ao histórico externo do Codex.

```markdown
# Nexo Academic — Depuração Socrática 01

## Contexto
...
Atue como mentor técnico e especialista em depuração de software, utilizando exclusivamente a abordagem socrática nesta interação.

## Problema identificado
Foi reproduzido um bug de perda de dados quando duas instâncias do repositório compartilham o mesmo adaptador e a mesma chave de armazenamento.
...
## Guardrails obrigatórios
- Não forneça a solução pronta.
- Não revele diretamente a causa raiz.
- Não apresente código corrigido.
- Não modifique os arquivos do projeto.
- Não altere os testes existentes.
- Não execute commits, merges ou push.
- Não invente evidências.
- Não antecipe a correção.
```

---

## 7. Resposta Socrática Real (Perguntas e Pistas)

> **Nota de integridade acadêmica:** Abaixo estão registradas as perguntas e pistas produzidas na sessão socrática executada neste ambiente. Caso o estudante deseje incluir também a transcrição literal da sessão externa no Codex, deve inseri-la neste bloco sem reconstrução artificial.

- **Funções indicadas para investigação:** `createAcademicRepository`, `currentState`, `createSubjectRecord`, `commit`, `reload`, `loadState`, `saveState`.
- **Perguntas socráticas apresentadas:**
  1. Em que momentos exatos do ciclo de vida de uma instância `adapter.getItem` e `adapter.setItem` são chamados?
  2. `instanceA` e `instanceB` compartilham `sharedAdapter`, mas compartilham a variável `currentState`? O que contém `currentState` em `instanceB` antes e depois de `instanceA.createSubjectRecord(...)`?
  3. `adapter.setItem(storageKey, serialized)` faz mesclagem ou substitui integralmente o conteúdo da chave?
  4. De onde `instanceB.createSubjectRecord` obtém a lista base de disciplinas antes de chamar `commit`?
  5. Existe verificação em `commit` ou `saveState` sobre se o conteúdo do adaptador mudou desde a última leitura?
- **Pistas progressivas:**
  - Pista 1: comparar o conteúdo de `sharedAdapter` antes de A gravar, após A gravar e após B gravar.
  - Pista 2: observar o spread `[...currentState.subjects, newSubject]` em `createSubjectRecord`.
  - Pista 3: contrastar a frequência de chamada de `loadState` com o efeito integral de `saveState`.
- **Verificações sugeridas:** criar `instanceB` após a gravação de `instanceA`, inspecionar `instanceB.listSubjects()` após gravação de `instanceA`, e testar `instanceB.reload()` antes da gravação de `instanceB`.

---

## 8. Hipótese Formulada Após a Análise

As instâncias do repositório compartilham o mesmo adaptador de armazenamento, mas mantêm estados internos (`currentState`) independentes em memória. Quando a primeira instância altera o armazenamento, a segunda permanece com uma representação desatualizada. Ao gravar novamente, a segunda instância substitui integralmente o conteúdo armazenado utilizando seu estado anterior, caracterizando um **Lost Update**.

---

## 9. Evidências Reais de Confirmação da Hipótese (Antes da Correção)

Comandos executados antes de qualquer edição em `src/storage/repository.js`:

1. `npx --prefix nexo-academic vitest run tests/storage/concurrency.bug.test.js`
   - Resultado: `FAIL` — `AssertionError: expected [ 'sub-b' ] to include 'sub-a'`.
2. Experimento controlado via Node.js sobre `src/storage/index.js`:
   - `Exp1 before A write -> A: [] B: []`
   - `Exp1 after A write -> A: [ 'sub-a' ] B: []` (confirmou estado desatualizado em B)
   - `Exp1 after B write -> storage: [ 'sub-b' ]` (confirmou Lost Update)
   - `Exp2 B created after A write -> storage: [ 'sub-a', 'sub-b' ]`
   - `Exp3 B.reload() before write -> storage: [ 'sub-a', 'sub-b' ]`

**Conclusão:** hipótese integralmente **confirmada**.

---

## 10. Causa Raiz Confirmada

Em `src/storage/repository.js`:
- `createAcademicRepository` executava `let currentState = loadState(storageAdapter, storageKey);` apenas uma vez na criação da instância.
- As operações mutáveis (`createSubjectRecord`, `updateSubjectRecord`, `deleteSubjectRecord`, `createAssessmentRecord`, `updateAssessmentRecord`, `deleteAssessmentRecord`) liam e manipulavam diretamente `currentState` em memória.
- `saveState` grava o snapshot completo em `adapter.setItem(storageKey, serialized)`, substituindo o valor anterior da chave e descartando alterações feitas por outras instâncias desde a inicialização.

---

## 11. Estratégia de Correção

Introduzir a leitura síncrona do estado mais recente (`readLatestState()`) no início de todas as operações mutáveis em `src/storage/repository.js` antes de validar regras de negócio, detectar conflitos (`DUPLICATE_ID`, `RECORD_NOT_FOUND`, `CASCADE_CONFIRMATION_REQUIRED`, limites de pontuação) e persistir via `commit(...)`.

Dessa forma:
- Operações não conflitantes preservam alterações feitas por outras instâncias.
- Operações conflitantes (IDs duplicados, registros já excluídos, estouro de pontuação total, exclusão sem `cascade: true` quando outra instância vinculou avaliações) são rejeitadas explicitamente sem modificar o armazenamento.
- `resetStorage` continua utilizando `resetStoredData`, que já lê diretamente o conteúdo atual do adaptador e exige `{ confirm: true }`.

---

## 12. Trechos Relevantes — Antes e Depois (`src/storage/repository.js`)

### Antes (V2 pré-correção)

```js
function createSubjectRecord(data) {
  const newSubject = createSubject(data);

  const alreadyExists = currentState.subjects.some((subject) => subject.id === newSubject.id);
  if (alreadyExists) {
    throw new StorageError(
      `Já existe uma disciplina cadastrada com o identificador "${newSubject.id}".`,
      STORAGE_ERROR_CODES.DUPLICATE_ID,
    );
  }

  commit([...currentState.subjects, newSubject], [...currentState.assessments]);
  return newSubject;
}
```

### Depois (Corrigido)

```js
function readLatestState() {
  return loadState(storageAdapter, storageKey);
}

function createSubjectRecord(data) {
  const newSubject = createSubject(data);
  const latestState = readLatestState();

  const alreadyExists = latestState.subjects.some((subject) => subject.id === newSubject.id);
  if (alreadyExists) {
    throw new StorageError(
      `Já existe uma disciplina cadastrada com o identificador "${newSubject.id}".`,
      STORAGE_ERROR_CODES.DUPLICATE_ID,
    );
  }

  commit([...latestState.subjects, newSubject], [...latestState.assessments]);
  return newSubject;
}
```

O mesmo padrão (`const latestState = readLatestState()`) foi aplicado em `updateSubjectRecord`, `deleteSubjectRecord`, `createAssessmentRecord`, `updateAssessmentRecord` (usado também por `recordAssessmentScore` e `markAssessmentAsPending`) e `deleteAssessmentRecord`.

---

## 13. Resultado do Teste Original Após a Correção

O teste original em `tests/storage/concurrency.bug.test.js` foi preservado integralmente, sem enfraquecer nenhuma asserção, e passou a ser aprovado (`PASS`).

---

## 14. Resultados dos Testes de Regressão e Validações

| Verificação | Comando | Resultado real |
| --- | --- | --- |
| ESLint | `npm --prefix nexo-academic run lint` | Exit code `0` (0 erros, 0 avisos) |
| Vitest | `npm --prefix nexo-academic test` | Exit code `0` — **7 arquivos, 54 testes aprovados, 0 falhos** (`465ms`) |
| Vite Build | `npm --prefix nexo-academic run build` | Exit code `0` (`5 modules transformed`, `76ms`) |
| Git Whitespace | `git -C nexo-academic diff --check` | Exit code `0` (limpo) |

Testes de regressão adicionados em `tests/storage/concurrency.bug.test.js` (total de 5 testes no arquivo):
1. Teste original: preservação de cadastros feitos por duas instâncias compartilhadas.
2. Conflito de identificadores duplicados entre duas instâncias (`DUPLICATE_ID`).
3. Atualização com estado desatualizado sem perda de outras disciplinas e bloqueio de atualização após exclusão por outra instância (`RECORD_NOT_FOUND`).
4. Revalidação de limites de pontuação total, redução inválida de `totalPoints`, exigência de `cascade: true` e registro de notas considerando avaliações criadas por outra instância.
5. Preservação integral dos dados persistidos quando ocorre falha de gravação (`WRITE_ERROR`) em instância concorrente.

---

## 15. Limitações Remanescentes

- **Ausência de transações atômicas nativas no `LocalStorage`:** a API `window.localStorage` dos navegadores não oferece transações atômicas nem bloqueios distribuídos entre múltiplas abas executando escritas no exato mesmo instante em processos paralelos. A correção elimina completamente o Lost Update causado por estado em memória desatualizado entre operações sequenciais, mas não substitui um mecanismo transacional de banco de dados entre abas simultâneas.
- **Consultas somente leitura (`listSubjects`, `listAssessments`, `getSnapshot`):** continuam lendo o snapshot em memória (`currentState`) até a próxima operação mutável ou chamada explícita a `reload()`.

---

## 16. Contribuição da Técnica Socratic Prompting para a Investigação

A abordagem socrática impediu o salto prematuro para uma correção automática e conduziu a investigação de forma científica:

1. **Rastreamento causal orientado por perguntas:** focar no momento exato das chamadas a `getItem` vs. `setItem` e no escopo de `currentState` levou diretamente à identificação do padrão clássico de **Lost Update**.
2. **Validação experimental antes da mudança:** os três experimentos (`Exp1`, `Exp2`, `Exp3`) confirmaram a hipótese antes de alterar uma única linha de código.
3. **Solução proporcional e sem sobre-engenharia:** compreender a causa raiz permitiu uma correção simples (`readLatestState()` antes de cada escrita), abrangendo todas as operações mutáveis e evitando complexidade arquitetural desnecessária.
