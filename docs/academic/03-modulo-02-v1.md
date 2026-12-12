# Registro Acadêmico 03 — Módulo 02: Gerenciamento e Persistência (V1)

## 1. Prompt Utilizado Integralmente

```markdown
# Nexo Academic — Módulo 02: Gerenciamento e Persistência — V1

## 1. Contexto

Continue o desenvolvimento do Nexo Academic, respeitando o prompt-mestre, os guardrails e as decisões técnicas anteriores.

Diretório:

`C:\Users\mfeli\OneDrive\Área de Trabalho\eng de prompt\nexo-academic`

O Módulo 01 foi concluído e versionado, com 31 testes aprovados, lint sem erros e build bem-sucedido.

Esta interação corresponde exclusivamente à implementação inicial (V1) do Módulo 02.

## 2. Versionamento

- Verifique se a working tree está limpa.
- Confirme os commits do Módulo 01.
- Autorizo integrar a branch `feature/academic-core` à branch `main`, localmente.
- Crie a branch `feature/data-management` a partir da main atualizada.
- Não realize push ou publicação remota.

## 3. Objetivo

Implementar a camada de gerenciamento e persistência dos dados acadêmicos, reutilizando integralmente as entidades, validações e regras de negócio do Módulo 01.

Utilize JavaScript ES Modules e LocalStorage.

Mantenha a camada desacoplada da interface gráfica.

## 4. Gerenciamento de disciplinas

Implemente operações para:

- Cadastrar disciplinas.
- Consultar disciplinas pelo identificador.
- Listar disciplinas.
- Editar disciplinas.
- Excluir disciplinas.
- Impedir identificadores duplicados.
- Preservar a consistência das avaliações vinculadas durante alterações e exclusões.

A alteração da pontuação total de uma disciplina não poderá invalidar avaliações previamente cadastradas.

A exclusão de uma disciplina deverá remover suas avaliações vinculadas, mediante autorização explícita da operação.

## 5. Gerenciamento de avaliações

Implemente operações para:

- Cadastrar avaliações.
- Consultar avaliações pelo identificador.
- Listar todas as avaliações.
- Listar avaliações por disciplina.
- Editar avaliações.
- Excluir avaliações.
- Registrar e atualizar notas.
- Alterar uma avaliação concluída para pendente.
- Impedir identificadores duplicados globalmente.
- Impedir avaliações vinculadas a disciplinas inexistentes.
- Respeitar os limites de pontuação e as validações do domínio.

## 6. Persistência

Implemente um mecanismo de armazenamento utilizando LocalStorage e serialização JSON.

O armazenamento deverá:

- Preservar disciplinas e avaliações após recarregar a aplicação.
- Inicializar corretamente quando ainda não existirem dados.
- Recuperar os dados armazenados.
- Validar os dados recuperados.
- Tratar falhas de leitura, gravação e desserialização.
- Impedir que operações inválidas modifiquem dados previamente válidos.
- Utilizar uma chave de armazenamento exclusiva do Nexo Academic.
- Possuir uma versão de esquema para futuras alterações estruturais.

Permita a utilização de um adaptador de armazenamento em memória nos testes automatizados, sem adicionar dependências desnecessárias.

## 7. Integração com o domínio

Reutilize as funções e constantes existentes em `src/domain/`.

Não duplique regras matemáticas ou validações já implementadas.

Preserve os sete tipos acadêmicos padronizados, a diferenciação entre nota zero e nota nula, os quatro estados acadêmicos e as proteções numéricas da V2.

## 8. Testes

Utilize Vitest para testar as funcionalidades implementadas.

Preserve todos os 31 testes anteriores.

Inclua testes para:

- Cadastro, consulta, edição e exclusão de disciplinas.
- Cadastro, consulta, edição e exclusão de avaliações.
- Registro e atualização de notas.
- Identificadores duplicados.
- Avaliações órfãs.
- Exclusão em cascata.
- Alteração inválida da pontuação total.
- Persistência e recuperação dos dados.
- Armazenamento inicialmente vazio.
- Dados inválidos armazenados.
- Falhas nas operações de armazenamento.

Execute:

- `npm run lint`
- `npm test`
- `npm run build`
- `git diff --check`

Preserve as evidências de eventuais falhas encontradas durante a implementação. Não invente bugs nem resultados.

## 9. Evidências acadêmicas

Crie o arquivo:

`docs/academic/03-modulo-02-v1.md`

Registre:

1. Prompt utilizado integralmente.
2. Resposta técnica da IA.
3. Arquivos criados e modificados.
4. Decisões técnicas e justificativas.
5. Trechos relevantes do código.
6. Comandos executados.
7. Resultados reais das validações.
8. Problemas encontrados.
9. Limitações e possíveis melhorias.
10. Eventuais bugs reproduzidos, incluindo resultado esperado e observado.

Caso encontre um bug relevante ainda não corrigido, preserve o cenário de reprodução para uma futura sessão de depuração socrática.

Não introduza defeitos intencionalmente.

## 10. Restrições

- Não implementar interface gráfica.
- Não implementar dashboard ou gráficos.
- Não implementar simulador.
- Não implementar relatórios analíticos.
- Não antecipar os módulos seguintes.
- Não modificar desnecessariamente o Módulo 01.
- Não adicionar dependências sem justificativa.
- Não criar o commit de implementação do Módulo 02 antes da revisão V2.

## 11. Relatório obrigatório

Ao finalizar, apresente:

- Resumo da implementação.
- Arquitetura adotada.
- Estrutura dos arquivos.
- Principais funções e métodos implementados.
- Estrutura JSON utilizada no armazenamento.
- Trechos relevantes do código.
- Resultados dos testes anteriores e atuais.
- Problemas reais encontrados.
- Limitações identificadas.
- Caminho do registro acadêmico.
- Estado atual do Git.

Encerre após concluir a primeira versão do Módulo 02. Não avance para o Módulo 03.
```

---

## 2. Resposta Técnica da IA

### 2.1 Versionamento prévio

- Confirmada working tree limpa em `feature/academic-core` e os 3 commits do Módulo 01 (`3a1e52c`, `1d018d0`, `01f570b`).
- Integrada localmente `feature/academic-core` à `main` via fast-forward (`0e8089d..01f570b`).
- Criada e ativada a branch `feature/data-management` a partir da `main` atualizada.
- Nenhum push remoto e nenhum commit de implementação do Módulo 02 foram criados.

### 2.2 Arquitetura implementada (`src/storage/`)

A camada foi estruturada segundo o padrão **Repository + Storage Adapter**, separando:

1. **Constantes e códigos de erro (`constants.js`, `errors.js`):** chave exclusiva `nexo_academic:v1:data`, versão de esquema `SCHEMA_VERSION = 1` e classe `StorageError` com códigos padronizados (`STORAGE_ERROR_CODES`).
2. **Adaptadores (`adapters.js`):** `createBrowserStorageAdapter` (encapsula `LocalStorage` com tratamento de exceções) e `createMemoryStorageAdapter` (adaptador em memória sem dependências externas para testes).
3. **Persistência e validação de esquema (`persistence.js`):** `createEmptyState`, `validatePersistedState`, `loadState` e `saveState`. Reutiliza integralmente `createSubject`, `createAssessment`, `validateAssessmentRelationship`, `validateAssessmentsTotalLimit` e `validateUniqueAssessmentIds` de `src/domain/`.
4. **Repositório (`repository.js`):** `createAcademicRepository` centraliza todas as operações CRUD de disciplinas e avaliações com commit atômico em memória + armazenamento (o estado em memória só é atualizado após gravação bem-sucedida).

---

## 3. Arquivos Criados e Modificados

Nenhum arquivo do Módulo 01 (`src/domain/`) foi modificado.

### Criados em `src/storage/`

- `src/storage/constants.js`
- `src/storage/errors.js`
- `src/storage/adapters.js`
- `src/storage/persistence.js`
- `src/storage/repository.js`
- `src/storage/index.js`

### Criados em `tests/storage/`

- `tests/storage/persistence.test.js` (6 testes)
- `tests/storage/repository.test.js` (7 testes)

### Criado em `docs/academic/`

- `docs/academic/03-modulo-02-v1.md` (este registro)

---

## 4. Decisões Técnicas e Justificativas

- **Injeção de adaptador (`adapter`) no repositório:** permite executar toda a suíte de testes em Node.js via `createMemoryStorageAdapter` sem precisar de `jsdom` ou dependências externas, mantendo compatibilidade direta com `window.localStorage` via `createBrowserStorageAdapter`.
- **Commit atômico (validate -> persist -> swap):** toda operação mutável constrói e valida integralmente o próximo estado antes de gravar no adaptador; caso ocorra falha de gravação (ex.: `QuotaExceededError`), o estado anterior válido permanece intacto tanto no armazenamento quanto na instância em memória.
- **Autorização explícita para exclusão em cascata:** `deleteSubjectRecord(id, { cascade: true })` bloqueia exclusão de disciplinas com avaliações vinculadas quando `cascade !== true`, lançando `StorageError` com código `CASCADE_CONFIRMATION_REQUIRED` e metadados (`linkedAssessmentsCount`).
- **Separação entre `recordAssessmentScore` e `markAssessmentAsPending`:** evita ambiguidade entre nota `0` (concluída) e `null` (pendente), rejeitando `null`/`undefined` em `recordAssessmentScore`.
- **Imutabilidade de snapshots e listas:** retornos congelados com `Object.freeze` impedem mutações externas acidentais no estado interno do repositório.

---

## 5. Trechos Relevantes do Código

### Estrutura JSON persistida

```json
{
  "schemaVersion": 1,
  "updatedAt": "2026-04-16T10:00:00.000Z",
  "subjects": [
    {
      "id": "sub-01",
      "name": "Algoritmos",
      "professor": null,
      "color": "#2563eb",
      "totalPoints": 100,
      "minPassingPoints": 60
    }
  ],
  "assessments": [
    {
      "id": "av-01",
      "subjectId": "sub-01",
      "title": "Prova 1",
      "type": "prova",
      "date": "2026-04-15",
      "maxScore": 40,
      "obtainedScore": 32.5
    }
  ]
}
```

### Commit atômico e exclusão em cascata (`src/storage/repository.js`)

```js
function commit(nextSubjects, nextAssessments) {
  const candidateState = {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    subjects: nextSubjects,
    assessments: nextAssessments,
  };

  const persistedState = saveState(storageAdapter, candidateState, storageKey);
  currentState = persistedState;
  return currentState;
}

function deleteSubjectRecord(subjectId, { cascade = false } = {}) {
  const normalizedId = normalizeIdParam(subjectId, 'Identificador da disciplina');

  const existing = currentState.subjects.find((subject) => subject.id === normalizedId);
  if (!existing) {
    throw new StorageError(
      `Disciplina com identificador "${normalizedId}" não encontrada.`,
      STORAGE_ERROR_CODES.RECORD_NOT_FOUND,
    );
  }

  const linkedAssessments = currentState.assessments.filter(
    (assessment) => assessment.subjectId === normalizedId,
  );

  if (linkedAssessments.length > 0 && cascade !== true) {
    throw new StorageError(
      `A disciplina "${existing.name}" possui ${linkedAssessments.length} avaliação(ões) vinculada(s). Confirme explicitamente a exclusão em cascata ({ cascade: true }).`,
      STORAGE_ERROR_CODES.CASCADE_CONFIRMATION_REQUIRED,
      { details: { subjectId: normalizedId, linkedAssessmentsCount: linkedAssessments.length } },
    );
  }

  const nextSubjects = currentState.subjects.filter((subject) => subject.id !== normalizedId);
  const nextAssessments = currentState.assessments.filter(
    (assessment) => assessment.subjectId !== normalizedId,
  );

  commit(nextSubjects, nextAssessments);

  return Object.freeze({
    deletedSubject: existing,
    deletedAssessmentsCount: linkedAssessments.length,
  });
}
```

---

## 6. Comandos Executados

1. `git -C nexo-academic status -sb; git -C nexo-academic log --oneline -n 5; git -C nexo-academic checkout main; git -C nexo-academic merge feature/academic-core; git -C nexo-academic checkout -b feature/data-management; git -C nexo-academic status -sb; git -C nexo-academic log --oneline -n 5`
2. `npm --prefix nexo-academic run lint`
3. `npm --prefix nexo-academic test`
4. `npm --prefix nexo-academic run build`
5. `git -C nexo-academic diff --check`

---

## 7. Resultados Reais das Validações

| Verificação | Comando | Resultado real |
| --- | --- | --- |
| ESLint | `npm --prefix nexo-academic run lint` | Exit code `0` (0 erros, 0 avisos) |
| Vitest | `npm --prefix nexo-academic test` | Exit code `0` — **6 arquivos, 44 testes aprovados** (`923ms`) |
| Vite Build | `npm --prefix nexo-academic run build` | Exit code `0` — `5 modules transformed` (`131ms`) |
| Git Whitespace | `git -C nexo-academic diff --check` | Exit code `0` (limpo) |

Comparativo de testes:
- **Anteriores (Módulo 01 V2 + smoke):** 31 testes (4 arquivos) — todos preservados e aprovados.
- **Novos (Módulo 02 V1):** +13 testes (2 arquivos: `persistence.test.js` com 6 testes e `repository.test.js` com 7 testes).
- **Total atual:** **44 testes aprovados**.

---

## 8. Problemas Encontrados

Nenhuma falha de lint, teste, build ou integração com o domínio foi encontrada durante a execução desta V1.

---

## 9. Limitações e Possíveis Melhorias (Candidatas à Revisão V2)

- **Arquivo `src/storage/.gitkeep`:** permanece presente no diretório agora populado e pode ser removido na revisão V2.
- **Operação de limpeza/reset explícita (`clearAll`):** o repositório ainda não expõe uma função dedicada de limpeza/recuperação controlada quando o armazenamento externo estiver corrompido.
- **Sincronização entre múltiplas instâncias/abas:** `createAcademicRepository` mantém cache em memória (`currentState`) sincronizado por `reload()`; escritas externas simultâneas em outra aba exigem chamada explícita a `reload()`.
- **Movimentação de avaliação entre disciplinas:** `updateAssessmentRecord` já suporta alterar `subjectId` respeitando os limites da disciplina de destino, mas ainda não há teste específico dedicado à transferência de avaliação entre duas disciplinas.
- **Validação de `updatedAt`:** `validatePersistedState` valida que `updatedAt` é string ou `null`, mas ainda não verifica se a string representa uma data ISO-8601 válida.

---

## 10. Bugs Reproduzidos

Nenhum bug foi reproduzido nesta interação.
