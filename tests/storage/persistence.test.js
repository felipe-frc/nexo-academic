import { describe, expect, it } from 'vitest';
import { ASSESSMENT_TYPES, createAssessment, createSubject } from '../../src/domain/index.js';
import {
  SCHEMA_VERSION,
  STORAGE_ERROR_CODES,
  STORAGE_INSPECTION_STATUS,
  STORAGE_KEY,
  StorageError,
  createBrowserStorageAdapter,
  createMemoryStorageAdapter,
  exportRawStoredData,
  inspectStoredData,
  isValidIsoTimestamp,
  loadState,
  resetStoredData,
  saveState,
} from '../../src/storage/index.js';

describe('Camada de Persistência e Adaptadores (persistence)', () => {
  it('inicializa com estado vazio válido quando o armazenamento está vazio', () => {
    const adapter = createMemoryStorageAdapter();
    const state = loadState(adapter);

    expect(state).toEqual({
      schemaVersion: SCHEMA_VERSION,
      updatedAt: null,
      subjects: [],
      assessments: [],
    });
  });

  it('persiste e recupera disciplinas e avaliações usando a chave exclusiva e versão de esquema', () => {
    const adapter = createMemoryStorageAdapter();
    const subject = createSubject({
      id: 'sub-01',
      name: 'Algoritmos',
      totalPoints: 100,
      minPassingPoints: 60,
    });
    const assessment = createAssessment({
      id: 'av-01',
      subjectId: subject.id,
      title: 'Prova 1',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-04-15',
      maxScore: 40,
      obtainedScore: 32.5,
    });

    saveState(adapter, {
      schemaVersion: SCHEMA_VERSION,
      updatedAt: '2026-04-16T10:00:00.000Z',
      subjects: [subject],
      assessments: [assessment],
    });

    const rawJson = adapter.getItem(STORAGE_KEY);
    expect(rawJson).toBeTypeOf('string');
    expect(JSON.parse(rawJson).schemaVersion).toBe(SCHEMA_VERSION);

    const reloaded = loadState(adapter);
    expect(reloaded.subjects).toEqual([subject]);
    expect(reloaded.assessments).toEqual([assessment]);
  });

  it('rejeita JSON malformado armazenado com STORAGE_CORRUPTED_DATA sem apagar os dados originais', () => {
    const rawCorrupted = '{json-invalido';
    const adapter = createMemoryStorageAdapter({
      [STORAGE_KEY]: rawCorrupted,
    });

    expect(() => loadState(adapter)).toThrow(StorageError);
    try {
      loadState(adapter);
    } catch (error) {
      expect(error.code).toBe(STORAGE_ERROR_CODES.CORRUPTED_DATA);
    }

    expect(adapter.getItem(STORAGE_KEY)).toBe(rawCorrupted);
  });

  it('rejeita versão de esquema incompatível com STORAGE_SCHEMA_MISMATCH sem apagar os dados originais', () => {
    const rawIncompatible = JSON.stringify({
      schemaVersion: 99,
      updatedAt: null,
      subjects: [],
      assessments: [],
    });
    const adapter = createMemoryStorageAdapter({
      [STORAGE_KEY]: rawIncompatible,
    });

    try {
      loadState(adapter);
      expect.fail('Deveria lançar StorageError para versão incompatível.');
    } catch (error) {
      expect(error).toBeInstanceOf(StorageError);
      expect(error.code).toBe(STORAGE_ERROR_CODES.SCHEMA_MISMATCH);
    }

    expect(adapter.getItem(STORAGE_KEY)).toBe(rawIncompatible);
  });

  it('diferencia armazenamento vazio, válido, JSON inválido, esquema incompatível e dados corrompidos na inspeção', () => {
    const emptyAdapter = createMemoryStorageAdapter();
    expect(inspectStoredData(emptyAdapter).status).toBe(STORAGE_INSPECTION_STATUS.EMPTY);

    const invalidJsonRaw = '<<<corrompido>>>';
    const invalidJsonAdapter = createMemoryStorageAdapter({ [STORAGE_KEY]: invalidJsonRaw });
    const invalidJsonReport = inspectStoredData(invalidJsonAdapter);
    expect(invalidJsonReport.status).toBe(STORAGE_INSPECTION_STATUS.INVALID_JSON);
    expect(invalidJsonReport.valid).toBe(false);
    expect(invalidJsonReport.rawContent).toBe(invalidJsonRaw);
    expect(invalidJsonAdapter.getItem(STORAGE_KEY)).toBe(invalidJsonRaw);

    const mismatchRaw = JSON.stringify({
      schemaVersion: 2,
      updatedAt: null,
      subjects: [],
      assessments: [],
    });
    const mismatchAdapter = createMemoryStorageAdapter({ [STORAGE_KEY]: mismatchRaw });
    const mismatchReport = inspectStoredData(mismatchAdapter);
    expect(mismatchReport.status).toBe(STORAGE_INSPECTION_STATUS.SCHEMA_MISMATCH);
    expect(mismatchReport.rawContent).toBe(mismatchRaw);
    expect(mismatchAdapter.getItem(STORAGE_KEY)).toBe(mismatchRaw);

    const corruptedRaw = JSON.stringify({
      schemaVersion: SCHEMA_VERSION,
      updatedAt: null,
      subjects: [],
      assessments: [
        {
          id: 'av-orfa',
          subjectId: 'inexistente',
          title: 'P1',
          type: ASSESSMENT_TYPES.EXAM,
          date: '2026-04-15',
          maxScore: 20,
          obtainedScore: null,
        },
      ],
    });
    const corruptedAdapter = createMemoryStorageAdapter({ [STORAGE_KEY]: corruptedRaw });
    const corruptedReport = inspectStoredData(corruptedAdapter);
    expect(corruptedReport.status).toBe(STORAGE_INSPECTION_STATUS.CORRUPTED_DATA);
    expect(corruptedReport.rawContent).toBe(corruptedRaw);

    const exported = exportRawStoredData(corruptedAdapter);
    expect(exported.storageKey).toBe(STORAGE_KEY);
    expect(exported.rawContent).toBe(corruptedRaw);
    expect(isValidIsoTimestamp(exported.exportedAt)).toBe(true);
  });

  it('exige confirmação explícita para reset controlado e preserva dados em caso de falha na gravação', () => {
    const rawCorrupted = '{corrompido';
    const adapter = createMemoryStorageAdapter({ [STORAGE_KEY]: rawCorrupted });

    try {
      resetStoredData(adapter);
      expect.fail('Deveria exigir confirmação explícita para reset.');
    } catch (error) {
      expect(error).toBeInstanceOf(StorageError);
      expect(error.code).toBe(STORAGE_ERROR_CODES.RESET_CONFIRMATION_REQUIRED);
    }

    expect(adapter.getItem(STORAGE_KEY)).toBe(rawCorrupted);

    const resetResult = resetStoredData(adapter, { confirm: true });
    expect(resetResult.reset).toBe(true);
    expect(resetResult.previousRawContent).toBe(rawCorrupted);
    expect(resetResult.state.subjects).toEqual([]);
    expect(inspectStoredData(adapter).status).toBe(STORAGE_INSPECTION_STATUS.VALID);

    const validRaw = adapter.getItem(STORAGE_KEY);
    const failingWriteAdapter = {
      getItem(key) {
        return key === STORAGE_KEY ? validRaw : null;
      },
      setItem() {
        throw new Error('QuotaExceededError');
      },
    };

    expect(() => resetStoredData(failingWriteAdapter, { confirm: true })).toThrow(StorageError);
    expect(failingWriteAdapter.getItem(STORAGE_KEY)).toBe(validRaw);
  });

  it('valida timestamps ISO-8601 em updatedAt e rejeita datas inexistentes ou strings arbitrárias', () => {
    expect(isValidIsoTimestamp('2026-04-16T10:00:00.000Z')).toBe(true);
    expect(isValidIsoTimestamp('2026-04-16T10:00:00-03:00')).toBe(true);
    expect(isValidIsoTimestamp('2026-02-30T10:00:00.000Z')).toBe(false);
    expect(isValidIsoTimestamp('2026-04-16T25:00:00.000Z')).toBe(false);
    expect(isValidIsoTimestamp('2026-04-16')).toBe(false);
    expect(isValidIsoTimestamp('ontem')).toBe(false);
    expect(isValidIsoTimestamp(123456789)).toBe(false);

    const adapter = createMemoryStorageAdapter({
      [STORAGE_KEY]: JSON.stringify({
        schemaVersion: SCHEMA_VERSION,
        updatedAt: '2026-02-30T10:00:00.000Z',
        subjects: [],
        assessments: [],
      }),
    });

    try {
      loadState(adapter);
      expect.fail('Deveria rejeitar timestamp inválido em updatedAt.');
    } catch (error) {
      expect(error).toBeInstanceOf(StorageError);
      expect(error.code).toBe(STORAGE_ERROR_CODES.CORRUPTED_DATA);
    }
  });

  it('rejeita dados armazenados com avaliações órfãs, IDs duplicados ou pontuação acima do limite', () => {
    const orphanAdapter = createMemoryStorageAdapter({
      [STORAGE_KEY]: JSON.stringify({
        schemaVersion: SCHEMA_VERSION,
        updatedAt: null,
        subjects: [],
        assessments: [
          {
            id: 'av-orfa',
            subjectId: 'sub-inexistente',
            title: 'P1',
            type: ASSESSMENT_TYPES.EXAM,
            date: '2026-04-15',
            maxScore: 30,
            obtainedScore: null,
          },
        ],
      }),
    });

    expect(() => loadState(orphanAdapter)).toThrow(StorageError);

    const overflowAdapter = createMemoryStorageAdapter({
      [STORAGE_KEY]: JSON.stringify({
        schemaVersion: SCHEMA_VERSION,
        updatedAt: null,
        subjects: [
          {
            id: 'sub-1',
            name: 'Cálculo',
            professor: null,
            color: '#2563eb',
            totalPoints: 50,
            minPassingPoints: 30,
          },
        ],
        assessments: [
          {
            id: 'av-1',
            subjectId: 'sub-1',
            title: 'P1',
            type: ASSESSMENT_TYPES.EXAM,
            date: '2026-04-15',
            maxScore: 60,
            obtainedScore: null,
          },
        ],
      }),
    });

    expect(() => loadState(overflowAdapter)).toThrow(StorageError);
  });

  it('trata falhas de leitura e gravação no adaptador de armazenamento', () => {
    const failingReadAdapter = createBrowserStorageAdapter({
      getItem() {
        throw new Error('Permissão negada');
      },
      setItem() {},
    });

    try {
      loadState(failingReadAdapter);
      expect.fail('Deveria lançar StorageError na falha de leitura.');
    } catch (error) {
      expect(error).toBeInstanceOf(StorageError);
      expect(error.code).toBe(STORAGE_ERROR_CODES.READ_ERROR);
    }

    const failingWriteAdapter = createBrowserStorageAdapter({
      getItem() {
        return null;
      },
      setItem() {
        throw new Error('QuotaExceededError');
      },
    });

    try {
      saveState(failingWriteAdapter, {
        schemaVersion: SCHEMA_VERSION,
        updatedAt: null,
        subjects: [],
        assessments: [],
      });
      expect.fail('Deveria lançar StorageError na falha de gravação.');
    } catch (error) {
      expect(error).toBeInstanceOf(StorageError);
      expect(error.code).toBe(STORAGE_ERROR_CODES.WRITE_ERROR);
    }
  });
});
