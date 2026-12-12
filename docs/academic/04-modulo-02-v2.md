# Registro Acadêmico 04 — Módulo 02: Gerenciamento e Persistência (V2 — Iterative Refinement)

## 1. Prompt V2 Utilizado na Íntegra

```markdown
# Nexo Academic — Módulo 02: Gerenciamento e Persistência — V2

## 1. Contexto

A primeira versão do Módulo 02 foi implementada com sucesso, apresentando 44 testes aprovados, lint sem erros e build bem-sucedido.

Após análise crítica, foram identificadas limitações de recuperação de dados, validação de timestamps e cobertura de testes de integridade.

Esta interação corresponde ao refinamento V2 do Módulo 02, utilizando a técnica Iterative Refinement.

Preserve integralmente o prompt-mestre, os guardrails e as funcionalidades anteriormente validadas.

Diretório:

`C:\Users\mfeli\OneDrive\Área de Trabalho\eng de prompt\nexo-academic`

Branch atual: `feature/data-management`.

## 2. Refinamentos obrigatórios

### 2.1. Recuperação controlada de dados

Implemente um mecanismo seguro para recuperação de armazenamento corrompido.

- Diferencie armazenamento inexistente, JSON inválido, esquema incompatível e inconsistência de dados.
- Nunca apague ou sobrescreva automaticamente dados corrompidos.
- Preserve os dados originais até autorização explícita do usuário.
- Implemente uma operação de reset controlado, exigindo confirmação explícita.
- Permita recuperar ou exportar o conteúdo original para inspeção quando tecnicamente possível.
- Garanta que falhas durante a recuperação não destruam dados anteriormente válidos.
- Não implemente a interface gráfica nesta etapa.

### 2.2. Validação de timestamps

Aprimore a validação de `updatedAt`.

- Aceite `null` quando o estado inicial permitir.
- Valide timestamps ISO-8601 no formato utilizado pela aplicação.
- Rejeite datas inexistentes, strings arbitrárias e valores incompatíveis.
- Preserve a consistência da serialização e desserialização.

### 2.3. Transferência de avaliações

Valide o comportamento de `updateAssessmentRecord` quando houver alteração do identificador da disciplina vinculada.

Garanta que:

- A disciplina de destino exista.
- A avaliação não ultrapasse a pontuação disponível da disciplina de destino.
- As regras de negócio sejam preservadas.
- Uma transferência rejeitada não modifique os dados anteriores.
- A transferência válida atualize corretamente os relacionamentos.

Adicione testes específicos.

### 2.4. Auditoria de isolamento dos dados

Investigue se os objetos e coleções retornados pelas operações de consulta permitem modificar diretamente o estado interno do repositório.

Verifique especialmente:

- `getSnapshot()`
- `listSubjects()`
- `listAssessments()`
- `getSubjectById()`
- `getAssessmentById()`

Caso exista vulnerabilidade de mutação externa, reproduza e documente o comportamento antes de corrigi-lo.

### 2.5. Auditoria de concorrência

Investigue o comportamento de duas instâncias do repositório utilizando a mesma chave de armazenamento.

Verifique se operações realizadas em uma instância podem sobrescrever alterações persistidas por outra instância com estado desatualizado.

Utilize testes reproduzíveis com adaptador compartilhado em memória.

Não introduza mecanismos complexos de sincronização sem necessidade. Documente os resultados e as limitações reais.

### 2.6. Organização

Remova `src/storage/.gitkeep`, pois o diretório já contém arquivos funcionais.

Preserve os marcadores das pastas ainda não implementadas.

## 3. Preservação de bugs para depuração socrática

O trabalho acadêmico exige três sessões reais de depuração socrática.

Caso encontre novos bugs reproduzíveis durante as auditorias das seções 2.4 e 2.5, ou durante os testes adicionais:

1. Registre o comportamento esperado.
2. Registre o comportamento observado.
3. Apresente os passos para reprodução.
4. Preserve o teste que demonstra a falha.
5. Informe os arquivos relacionados, sem revelar imediatamente a causa raiz ou a solução.
6. Não corrija automaticamente esses bugs antes de receber uma instrução específica de depuração socrática.

Não invente defeitos, não introduza bugs intencionalmente e não simule resultados.

Se nenhum bug novo for encontrado, informe isso claramente.

## 4. Testes obrigatórios

Preserve os 44 testes anteriores.

Adicione testes para:

- JSON corrompido.
- Esquema incompatível.
- Recuperação sem perda automática de dados.
- Reset autorizado e não autorizado.
- Timestamps válidos e inválidos.
- Transferência válida de avaliações.
- Transferência para disciplina inexistente.
- Transferência acima do limite de pontuação.
- Preservação do estado após operações rejeitadas.
- Isolamento dos objetos retornados.
- Duas instâncias compartilhando o mesmo armazenamento.

Execute:

- `npm run lint`
- `npm test`
- `npm run build`
- `git diff --check`

Separe claramente os testes aprovados dos testes de reprodução de bugs eventualmente identificados.

Não apresente uma suíte com testes falhos como integralmente aprovada.

## 5. Evidências acadêmicas

Crie:

`docs/academic/04-modulo-02-v2.md`

Registre:

1. Prompt V2 integral.
2. Limitações observadas na V1.
3. Análise crítica da primeira implementação.
4. Justificativa dos refinamentos.
5. Trechos relevantes do código antes e depois.
6. Alterações realizadas.
7. Comparação objetiva entre V1 e V2.
8. Testes efetivamente executados.
9. Bugs reproduzidos, caso existam.
10. Limitações remanescentes.
11. Benefícios obtidos pela técnica Iterative Refinement.

## 6. Versionamento

Caso todas as verificações estejam aprovadas e não existam bugs pendentes de investigação, autorizo a criação dos commits do Módulo 02, utilizando Conventional Commits.

Caso existam bugs reproduzidos ainda pendentes de depuração socrática, preserve a working tree para a próxima interação e não conclua o versionamento do módulo.

Não faça push, merge ou publicação remota.

## 7. Restrições

- Não implemente dashboard.
- Não implemente simulador.
- Não implemente gráficos.
- Não implemente interface gráfica.
- Não implemente relatórios analíticos.
- Não antecipe o Módulo 03.
- Não altere desnecessariamente o núcleo acadêmico.
- Não adicione dependências desnecessárias.

## 8. Relatório final

Apresente:

- Resumo dos refinamentos realizados.
- Comparação entre V1 e V2.
- Arquivos modificados.
- Trechos relevantes do código.
- Resultados das auditorias.
- Bugs reais identificados e respectivos cenários de reprodução.
- Testes adicionados.
- Quantidade de testes aprovados e falhos.
- Resultados de lint, build e Git.
- Commits criados, quando aplicável.
- Caminho do registro acadêmico.
- Limitações remanescentes.

Encerre após entregar o relatório. Não avance para o Módulo 03.
```

---

## 2. Limitações Observadas na V1

1. **Ausência de diagnóstico não destrutivo e recuperação controlada:** `loadState` lançava exceção em dados inválidos, mas não havia uma função de inspeção que diferenciasse `EMPTY`, `VALID`, `INVALID_JSON`, `SCHEMA_MISMATCH`, `CORRUPTED_DATA` e `READ_ERROR`, nem operações dedicadas de exportação do conteúdo bruto ou reset controlado com confirmação explícita.
2. **Validação superficial de `updatedAt`:** aceitava qualquer string (mesmo arbitrária ou com data inexistente no calendário).
3. **Cobertura incompleta de testes de integridade:** faltavam testes explícitos para transferência de avaliações entre disciplinas, isolamento contra mutação externa e comportamento concorrente entre duas instâncias compartilhando o mesmo armazenamento.
4. **Resíduo estrutural:** `src/storage/.gitkeep` ainda estava presente em diretório já populado.

---

## 3. Análise Crítica da Primeira Implementação

- **Isolamento de dados (Auditoria 2.4):** a V1 já aplicava `Object.freeze` em entidades e coleções retornadas (`getSnapshot`, `listSubjects`, `listAssessments`, `getSubjectById`, `getAssessmentById`), impedindo mutação direta. Os novos testes confirmaram a proteção.
- **Concorrência entre instâncias (Auditoria 2.5):** ao testar duas instâncias do repositório utilizando o mesmo adaptador em memória e a mesma chave, foi reproduzido um comportamento real de sobrescrita de dados persistidos por outra instância (registrado na Seção 9 e preservado sem correção para a sessão de depuração socrática).

---

## 4. Justificativa dos Refinamentos

- **Inspeção, exportação bruta e reset controlado (`inspectStoredData`, `exportRawStoredData`, `resetStoredData`):** permite que futuras camadas identifiquem exatamente o tipo de falha no armazenamento, exportem o conteúdo original para inspeção e só zerem o armazenamento mediante confirmação explícita (`{ confirm: true }`), sem perda automática de dados.
- **Validação estrita de timestamps (`isValidIsoTimestamp`):** impede que timestamps inválidos ou datas impossíveis (como `2026-02-30T10:00:00.000Z`) sejam aceitos como metadados válidos.
- **Testes de transferência de avaliações e isolamento:** valida formalmente a integridade de `updateAssessmentRecord` ao alterar `subjectId` e o congelamento dos objetos retornados pelas consultas.
- **Remoção de `src/storage/.gitkeep`:** mantém a higiene do repositório.

---

## 5. Trechos Relevantes do Código — Antes (V1) e Depois (V2)

### Validação de `updatedAt` (`src/storage/persistence.js`)

**Antes (V1):**

```js
if (rawData.updatedAt !== null && rawData.updatedAt !== undefined && typeof rawData.updatedAt !== 'string') {
  throw new StorageError(
    'Estrutura de dados armazenada inválida: "updatedAt" deve ser uma string ISO ou null.',
    STORAGE_ERROR_CODES.CORRUPTED_DATA,
  );
}
```

**Depois (V2):**

```js
if (
  rawData.updatedAt !== null &&
  rawData.updatedAt !== undefined &&
  !isValidIsoTimestamp(rawData.updatedAt)
) {
  throw new StorageError(
    'Estrutura de dados armazenada inválida: "updatedAt" deve ser um timestamp ISO-8601 válido ou null.',
    STORAGE_ERROR_CODES.CORRUPTED_DATA,
  );
}
```

### Reset controlado com confirmação explícita (`src/storage/persistence.js`)

```js
export function resetStoredData(adapter, { confirm = false, storageKey = STORAGE_KEY } = {}) {
  validateStorageAdapter(adapter);

  if (confirm !== true) {
    throw new StorageError(
      'O reset do armazenamento exige confirmação explícita ({ confirm: true }). Os dados existentes foram preservados.',
      STORAGE_ERROR_CODES.RESET_CONFIRMATION_REQUIRED,
    );
  }

  let previousRawContent;
  try {
    previousRawContent = readRawItem(adapter, storageKey) ?? null;
  } catch {
    previousRawContent = null;
  }

  const emptyState = createEmptyState();
  const persistedState = saveState(adapter, emptyState, storageKey);

  return Object.freeze({
    reset: true,
    previousRawContent,
    state: persistedState,
  });
}
```

---

## 6. Alterações Realizadas

- `src/storage/constants.js`: adicionados `RESET_CONFIRMATION_REQUIRED` em `STORAGE_ERROR_CODES` e `STORAGE_INSPECTION_STATUS`.
- `src/storage/persistence.js`: adicionados `isValidIsoTimestamp`, `exportRawStoredData`, `inspectStoredData` e `resetStoredData`; `loadState` passou a reutilizar `inspectStoredData`; validação estrita de `updatedAt` em `validatePersistedState`.
- `src/storage/repository.js`: expostos `exportRawData()` e `resetStorage({ confirm })`.
- `src/storage/index.js`: exportadas as novas constantes e funções.
- `src/storage/.gitkeep`: removido.
- `tests/storage/persistence.test.js`: ampliado de 6 para 9 testes.
- `tests/storage/repository.test.js`: ampliado de 7 para 9 testes.
- `tests/storage/concurrency.bug.test.js`: criado com 1 teste de reprodução do bug de concorrência (preservado falho para depuração socrática).

---

## 7. Comparação Objetiva entre V1 e V2

| Critério | V1 | V2 |
| --- | --- | --- |
| Diagnóstico de armazenamento corrompido | Apenas exceção em `loadState` | `inspectStoredData` diferencia `EMPTY`, `VALID`, `INVALID_JSON`, `SCHEMA_MISMATCH`, `CORRUPTED_DATA` e `READ_ERROR` |
| Exportação de conteúdo bruto | Inexistente | `exportRawStoredData` / `repo.exportRawData()` |
| Reset controlado | Inexistente | `resetStoredData` / `repo.resetStorage({ confirm: true })` com confirmação obrigatória |
| Validação de `updatedAt` | Apenas `typeof === 'string'` | Validação ISO-8601 completa com verificação real de calendário e horário |
| Testes de transferência e isolamento | Não cobertos explicitamente | Cobertos em `tests/storage/repository.test.js` |
| Auditoria de concorrência | Não testada | Bug real reproduzido e preservado em `tests/storage/concurrency.bug.test.js` |
| `src/storage/.gitkeep` | Presente | Removido |
| Testes aprovados / falhos | 44 aprovados / 0 falhos | **49 aprovados** / **1 falho** (reprodução de bug preservada) |

---

## 8. Testes Efetivamente Executados

- **`npm --prefix nexo-academic run lint`:** exit code `0` (após correção de `no-useless-assignment` em `src/storage/persistence.js`).
- **`npm --prefix nexo-academic test`:** exit code `1` — **50 testes executados** em 7 arquivos (`492ms`):
  - **Testes aprovados (49 testes em 6 arquivos):**
    - `tests/smoke.test.js`: 1 aprovado
    - `tests/domain/subject.test.js`: 11 aprovados
    - `tests/domain/assessment.test.js`: 9 aprovados
    - `tests/domain/calculations.test.js`: 10 aprovados
    - `tests/storage/persistence.test.js`: 9 aprovados
    - `tests/storage/repository.test.js`: 9 aprovados
  - **Teste de reprodução de bug (1 teste falho em 1 arquivo, preservado para depuração socrática):**
    - `tests/storage/concurrency.bug.test.js`: 1 falho (`AssertionError: expected [ 'sub-b' ] to include 'sub-a'`)
- **`npm --prefix nexo-academic run build`:** exit code `0` (`5 modules transformed`, `73ms`).
- **`git -C nexo-academic diff --check`:** exit code `0` (limpo).

---

## 9. Bugs Reproduzidos (Preservado para Depuração Socrática)

### Bug 1 — Perda de alteração quando duas instâncias compartilham o mesmo armazenamento

- **Comportamento esperado:** quando `instanceA` e `instanceB` compartilham o mesmo adaptador e a mesma chave de armazenamento, o cadastro de `'sub-a'` por `instanceA` seguido do cadastro de `'sub-b'` por `instanceB` deve preservar ambas as disciplinas no armazenamento compartilhado (ou impedir a sobrescrita silenciosa de dados previamente persistidos).
- **Comportamento observado:** após `instanceB` cadastrar `'sub-b'`, uma nova instância (`freshInstance`) carregada a partir do mesmo adaptador retorna apenas `['sub-b']`, tendo perdido `'sub-a'`.
- **Passos para reprodução:**
  1. Criar um adaptador compartilhado via `createMemoryStorageAdapter()`.
  2. Instanciar `instanceA = createAcademicRepository({ adapter: sharedAdapter })` e `instanceB = createAcademicRepository({ adapter: sharedAdapter })`.
  3. Executar `instanceA.createSubjectRecord({ id: 'sub-a', name: 'Disciplina A' })`.
  4. Executar `instanceB.createSubjectRecord({ id: 'sub-b', name: 'Disciplina B' })`.
  5. Instanciar `freshInstance = createAcademicRepository({ adapter: sharedAdapter })` e inspecionar `freshInstance.listSubjects()`.
- **Teste preservado:** `tests/storage/concurrency.bug.test.js`.
- **Arquivos relacionados:** `src/storage/repository.js`, `src/storage/persistence.js`, `tests/storage/concurrency.bug.test.js`.
- **Status:** resolvido após a sessão de depuração socrática `BUG-SOC-001` — ver registro completo da investigação, confirmação de causa raiz, correção e testes de regressão em `docs/academic/05-bug-soc-001.md`.

---

## 10. Limitações Remanescentes

- Bug de concorrência entre múltiplas instâncias compartilhando a mesma chave de armazenamento (preservado para depuração socrática).
- Não há ainda camada de migração automática entre versões de esquema (apenas detecção explícita de `SCHEMA_MISMATCH`).
- Não há ainda integração com eventos `storage` do navegador entre abas distintas (fora do escopo do Módulo 02).

---

## 11. Benefícios Obtidos pela Técnica Iterative Refinement

1. **Prevenção de perda de dados em falhas de armazenamento:** a exigência de inspeção não destrutiva, exportação bruta e reset com confirmação explícita transformou a recuperação de falhas em um fluxo seguro e auditável.
2. **Rigor na validação de metadados:** a validação de `updatedAt` passou a rejeitar datas impossíveis e strings arbitrárias.
3. **Descoberta de falha real de concorrência:** a auditoria orientada por cenários de múltiplas instâncias expôs um defeito concreto de sobrescrita silenciosa, gerando um caso autêntico e reproduzível para a sessão de depuração socrática.
