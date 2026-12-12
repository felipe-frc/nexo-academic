import { describe, expect, it } from 'vitest';
import { ASSESSMENT_TYPES, DomainValidationError } from '../../src/domain/index.js';
import {
  STORAGE_ERROR_CODES,
  StorageError,
  createAcademicRepository,
  createMemoryStorageAdapter,
} from '../../src/storage/index.js';

describe('Reprodução de Bug — Concorrência entre duas instâncias no mesmo armazenamento', () => {
  it('deve preservar alterações persistidas por outra instância compartilhando o mesmo adaptador', () => {
    const sharedAdapter = createMemoryStorageAdapter();

    const instanceA = createAcademicRepository({ adapter: sharedAdapter });
    const instanceB = createAcademicRepository({ adapter: sharedAdapter });

    instanceA.createSubjectRecord({ id: 'sub-a', name: 'Disciplina A' });
    instanceB.createSubjectRecord({ id: 'sub-b', name: 'Disciplina B' });

    const freshInstance = createAcademicRepository({ adapter: sharedAdapter });
    const subjectIds = freshInstance.listSubjects().map((subject) => subject.id);

    expect(subjectIds).toContain('sub-a');
    expect(subjectIds).toContain('sub-b');
  });

  it('rejeita conflito de identificadores duplicados entre duas instâncias sem sobrescrever dados', () => {
    const sharedAdapter = createMemoryStorageAdapter();

    const instanceA = createAcademicRepository({ adapter: sharedAdapter });
    const instanceB = createAcademicRepository({ adapter: sharedAdapter });

    instanceA.createSubjectRecord({ id: 'sub-dup', name: 'Original A' });

    try {
      instanceB.createSubjectRecord({ id: 'sub-dup', name: 'Conflito B' });
      expect.fail('Deveria rejeitar ID duplicado já persistido por outra instância.');
    } catch (error) {
      expect(error).toBeInstanceOf(StorageError);
      expect(error.code).toBe(STORAGE_ERROR_CODES.DUPLICATE_ID);
    }

    const fresh = createAcademicRepository({ adapter: sharedAdapter });
    expect(fresh.getSubjectById('sub-dup').name).toBe('Original A');
  });

  it('permite atualização com estado desatualizado sem perder outras disciplinas e impede ressuscitar registro excluído', () => {
    const sharedAdapter = createMemoryStorageAdapter();

    const instanceA = createAcademicRepository({ adapter: sharedAdapter });
    instanceA.createSubjectRecord({ id: 'sub-1', name: 'Algoritmos' });

    const instanceB = createAcademicRepository({ adapter: sharedAdapter });

    // A cria sub-2; B ainda tinha apenas sub-1 em memória
    instanceA.createSubjectRecord({ id: 'sub-2', name: 'Redes' });
    instanceB.updateSubjectRecord('sub-1', { name: 'Algoritmos Avançados' });

    const checkAfterUpdate = createAcademicRepository({ adapter: sharedAdapter });
    expect(checkAfterUpdate.getSubjectById('sub-1').name).toBe('Algoritmos Avançados');
    expect(checkAfterUpdate.getSubjectById('sub-2')).not.toBeNull();

    // A exclui sub-1; B (com estado anterior) tenta atualizar ou excluir sub-1
    instanceA.deleteSubjectRecord('sub-1');

    try {
      instanceB.updateSubjectRecord('sub-1', { name: 'Tentativa Pós-Exclusão' });
      expect.fail('Deveria lançar RECORD_NOT_FOUND para registro excluído por outra instância.');
    } catch (error) {
      expect(error).toBeInstanceOf(StorageError);
      expect(error.code).toBe(STORAGE_ERROR_CODES.RECORD_NOT_FOUND);
    }

    const checkAfterDelete = createAcademicRepository({ adapter: sharedAdapter });
    expect(checkAfterDelete.getSubjectById('sub-1')).toBeNull();
    expect(checkAfterDelete.getSubjectById('sub-2')).not.toBeNull();
  });

  it('revalida limites de pontuação e exclusão em cascata usando avaliações criadas por outra instância', () => {
    const sharedAdapter = createMemoryStorageAdapter();

    const instanceA = createAcademicRepository({ adapter: sharedAdapter });
    instanceA.createSubjectRecord({
      id: 'sub-calc',
      name: 'Cálculo I',
      totalPoints: 100,
      minPassingPoints: 60,
    });

    const instanceB = createAcademicRepository({ adapter: sharedAdapter });

    // A cadastra avaliação de 60 pontos; B ainda não tinha avaliações em memória
    instanceA.createAssessmentRecord({
      id: 'av-a',
      subjectId: 'sub-calc',
      title: 'Prova 1',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-04-10',
      maxScore: 60,
      obtainedScore: 48,
    });

    // B tenta cadastrar avaliação de 50 pontos (60 + 50 > 100) -> rejeitado
    expect(() =>
      instanceB.createAssessmentRecord({
        id: 'av-b-overflow',
        subjectId: 'sub-calc',
        title: 'Prova 2',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-05-10',
        maxScore: 50,
      }),
    ).toThrow(DomainValidationError);

    // B tenta reduzir totalPoints abaixo dos 60 pontos já alocados por A -> rejeitado
    expect(() =>
      instanceB.updateSubjectRecord('sub-calc', { totalPoints: 50, minPassingPoints: 30 }),
    ).toThrow(DomainValidationError);

    // B tenta excluir disciplina sem cascade: true -> rejeitado por CASCADE_CONFIRMATION_REQUIRED
    try {
      instanceB.deleteSubjectRecord('sub-calc');
      expect.fail('Deveria exigir cascade: true considerando avaliação criada por outra instância.');
    } catch (error) {
      expect(error).toBeInstanceOf(StorageError);
      expect(error.code).toBe(STORAGE_ERROR_CODES.CASCADE_CONFIRMATION_REQUIRED);
    }

    // B cadastra avaliação válida de 40 pontos (60 + 40 = 100) e atualiza nota em av-a
    instanceB.createAssessmentRecord({
      id: 'av-b-ok',
      subjectId: 'sub-calc',
      title: 'Trabalho Final',
      type: ASSESSMENT_TYPES.ASSIGNMENT,
      date: '2026-06-10',
      maxScore: 40,
    });
    instanceB.recordAssessmentScore('av-a', 52);

    const fresh = createAcademicRepository({ adapter: sharedAdapter });
    expect(fresh.listAssessmentsBySubject('sub-calc')).toHaveLength(2);
    expect(fresh.getAssessmentById('av-a').obtainedScore).toBe(52);
    expect(fresh.getAssessmentById('av-b-ok').maxScore).toBe(40);
  });

  it('preserva integralmente os dados persistidos quando ocorre falha de gravação em instância concorrente', () => {
    let failWrites = false;
    const store = new Map();
    const sharedAdapter = {
      getItem(key) {
        return store.has(key) ? store.get(key) : null;
      },
      setItem(key, value) {
        if (failWrites) {
          throw new Error('QuotaExceededError');
        }
        store.set(key, value);
      },
    };

    const instanceA = createAcademicRepository({ adapter: sharedAdapter });
    const instanceB = createAcademicRepository({ adapter: sharedAdapter });

    instanceA.createSubjectRecord({ id: 'sub-a', name: 'Disciplina A' });

    failWrites = true;
    try {
      instanceB.createSubjectRecord({ id: 'sub-b', name: 'Disciplina B' });
      expect.fail('Deveria falhar na gravação.');
    } catch (error) {
      expect(error).toBeInstanceOf(StorageError);
      expect(error.code).toBe(STORAGE_ERROR_CODES.WRITE_ERROR);
    }

    failWrites = false;
    const fresh = createAcademicRepository({ adapter: sharedAdapter });
    expect(fresh.listSubjects().map((s) => s.id)).toEqual(['sub-a']);
  });
});
