import { describe, expect, it } from 'vitest';
import {
  ACADEMIC_STATUS,
  ASSESSMENT_TYPES,
  DomainValidationError,
  MAX_SAFE_SCORE,
  createAssessment,
  createSubject,
} from '../../src/domain/index.js';
import {
  STORAGE_ERROR_CODES,
  StorageError,
  createAcademicRepository,
  createMemoryStorageAdapter,
} from '../../src/storage/index.js';
import {
  generateReportFromRepository,
  simulateSubjectApproval,
} from '../../src/analytics/index.js';
import {
  computeSubjectSimulationSignature,
  reconcileSimulationState,
} from '../../src/ui/index.js';

describe('Testes de Regressão — QA Adversarial (QA-FIND-001, QA-FIND-002, QA-ADV-002)', () => {
  it('QA-FIND-002: recalcula simulação desatualizada após alteração de nota real (20 -> 0 resulta em 40 pts, não 60)', () => {
    const subject = createSubject({
      id: 'sub-qa',
      name: 'Algoritmos',
      totalPoints: 100,
      minPassingPoints: 60,
    });

    const initialAssessments = [
      createAssessment({
        id: 'av-done',
        subjectId: 'sub-qa',
        title: 'Prova 1',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-04-10',
        maxScore: 40,
        obtainedScore: 20,
      }),
      createAssessment({
        id: 'av-pend',
        subjectId: 'sub-qa',
        title: 'Prova 2',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-05-10',
        maxScore: 60,
        obtainedScore: null,
      }),
    ];

    const initialSim = simulateSubjectApproval(subject, initialAssessments, {
      pendingScores: { 'av-pend': 40 },
    });
    expect(initialSim.simulated.accumulatedPoints).toBe(60);
    expect(initialSim.simulated.status).toBe(ACADEMIC_STATUS.APPROVED);

    const record = {
      subjectId: subject.id,
      sourceSignature: computeSubjectSimulationSignature(subject, initialAssessments),
      result: initialSim,
    };

    // Nota real da Prova 1 alterada de 20 para 0
    const updatedAssessments = [
      createAssessment({
        ...initialAssessments[0],
        obtainedScore: 0,
      }),
      initialAssessments[1],
    ];

    const reconciled = reconcileSimulationState(record, subject, updatedAssessments);
    expect(reconciled.status).toBe('recalculated');
    expect(reconciled.record.result.simulated.accumulatedPoints).toBe(40);
    expect(reconciled.record.result.simulated.status).toBe(ACADEMIC_STATUS.FAILED_BY_SCORE);
    expect(reconciled.record.result.real.accumulatedPoints).toBe(0);
    expect(reconciled.notice).toContain('recalculado');

    // Quando a avaliação pendente deixa de ser pendente (concluída), a simulação é invalidada
    const completedBoth = [
      updatedAssessments[0],
      createAssessment({
        ...initialAssessments[1],
        obtainedScore: 50,
      }),
    ];
    const invalidated = reconcileSimulationState(reconciled.record, subject, completedBoth);
    expect(invalidated.status).toBe('invalidated');
    expect(invalidated.record).toBeNull();
  });

  it('QA-ADV-001 / QA-FIND-001: mantém rejeição matemática para consolidação insegura preservando dados no repositório', () => {
    const adapter = createMemoryStorageAdapter();
    const repo = createAcademicRepository({ adapter });

    repo.createSubjectRecord({
      id: 'sub-ext-1',
      name: 'Extrema 1',
      totalPoints: MAX_SAFE_SCORE,
      minPassingPoints: 60,
    });
    repo.createSubjectRecord({
      id: 'sub-ext-2',
      name: 'Extrema 2',
      totalPoints: MAX_SAFE_SCORE,
      minPassingPoints: 60,
    });
    repo.createAssessmentRecord({
      id: 'av-ext-1',
      subjectId: 'sub-ext-1',
      title: 'P1',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-04-01',
      maxScore: MAX_SAFE_SCORE,
      obtainedScore: MAX_SAFE_SCORE,
    });
    repo.createAssessmentRecord({
      id: 'av-ext-2',
      subjectId: 'sub-ext-2',
      title: 'P2',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-04-02',
      maxScore: MAX_SAFE_SCORE,
      obtainedScore: MAX_SAFE_SCORE,
    });

    expect(() => generateReportFromRepository(repo)).toThrow(DomainValidationError);
    expect(repo.listSubjects()).toHaveLength(2);
    expect(repo.listAssessments()).toHaveLength(2);
  });

  it('QA-ADV-002: preserva nota 20 após STORAGE_WRITE_ERROR ao tentar atualizar para 39 e recupera 20 após reload', () => {
    let failWrites = false;
    const store = new Map();
    const adapter = {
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

    const repo = createAcademicRepository({ adapter });
    repo.createSubjectRecord({ id: 'sub-p', name: 'Persistência', totalPoints: 100, minPassingPoints: 60 });
    repo.createAssessmentRecord({
      id: 'av-p',
      subjectId: 'sub-p',
      title: 'Prova 1',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-04-10',
      maxScore: 40,
      obtainedScore: 20,
    });

    const jsonBefore = repo.exportRawData().rawContent;
    failWrites = true;

    try {
      repo.recordAssessmentScore('av-p', 39);
      expect.fail('Deveria lançar STORAGE_WRITE_ERROR.');
    } catch (error) {
      expect(error).toBeInstanceOf(StorageError);
      expect(error.code).toBe(STORAGE_ERROR_CODES.WRITE_ERROR);
    }

    expect(repo.getAssessmentById('av-p').obtainedScore).toBe(20);
    expect(repo.exportRawData().rawContent).toBe(jsonBefore);

    failWrites = false;
    const reloaded = createAcademicRepository({ adapter });
    expect(reloaded.getAssessmentById('av-p').obtainedScore).toBe(20);
  });
});
