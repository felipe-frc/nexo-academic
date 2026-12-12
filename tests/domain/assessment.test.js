import { describe, expect, it } from 'vitest';
import {
  ALLOWED_ASSESSMENT_TYPES,
  ASSESSMENT_TYPES,
  ASSESSMENT_TYPE_LABELS,
  DomainValidationError,
  createAssessment,
  createSubject,
  getAssessmentTypeLabel,
  isAssessmentCompleted,
  validateAssessment,
  validateAssessmentRelationship,
  validateAssessmentsTotalLimit,
  validateUniqueAssessmentIds,
} from '../../src/domain/index.js';

describe('Entidade Avaliação e Relacionamentos (assessment)', () => {
  const subject = createSubject({
    id: 'sub-calc',
    name: 'Cálculo I',
    totalPoints: 100,
    minPassingPoints: 60,
  });

  it('cria avaliação pendente com nota nula quando obtainedScore é omitido ou null', () => {
    const assessment = createAssessment({
      subjectId: subject.id,
      title: 'Prova 1',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-04-15',
      maxScore: 30,
    });

    expect(assessment.obtainedScore).toBeNull();
    expect(isAssessmentCompleted(assessment)).toBe(false);
    expect(Object.isFrozen(assessment)).toBe(true);
  });

  it('aceita todos os tipos acadêmicos padronizados e expõe rótulos em português brasileiro', () => {
    const expectedLabels = {
      prova: 'Prova',
      trabalho: 'Trabalho',
      exercicio: 'Exercício',
      seminario: 'Seminário',
      projeto: 'Projeto',
      atividade_pratica: 'Atividade prática',
      outros: 'Outros',
    };

    expect(ALLOWED_ASSESSMENT_TYPES).toHaveLength(7);

    for (const type of ALLOWED_ASSESSMENT_TYPES) {
      const assessment = createAssessment({
        subjectId: subject.id,
        title: `Avaliação ${type}`,
        type,
        date: '2026-04-15',
        maxScore: 10,
      });

      expect(assessment.type).toBe(type);
      expect(ASSESSMENT_TYPE_LABELS[type]).toBe(expectedLabels[type]);
      expect(getAssessmentTypeLabel(type)).toBe(expectedLabels[type]);
    }
  });

  it('rejeita tipos de avaliação inválidos', () => {
    const invalidTypes = ['atividade', 'quiz', 'prova_final', '', '   ', null, 123];

    for (const type of invalidTypes) {
      const result = validateAssessment({
        subjectId: subject.id,
        title: 'Avaliação Inválida',
        type,
        date: '2026-04-15',
        maxScore: 10,
      });

      expect(result.valid).toBe(false);
      expect(result.errors.some((message) => message.includes('Tipo de avaliação'))).toBe(true);
    }

    expect(getAssessmentTypeLabel('invalido')).toBeNull();
    expect(() =>
      createAssessment({
        subjectId: subject.id,
        title: 'Quiz',
        type: 'quiz',
        date: '2026-04-15',
        maxScore: 10,
      }),
    ).toThrow(DomainValidationError);
  });

  it('distingue avaliação concluída com nota zero de avaliação pendente com nota nula', () => {
    const completedWithZero = createAssessment({
      subjectId: subject.id,
      title: 'Prova 1',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-04-15',
      maxScore: 30,
      obtainedScore: 0,
    });

    const pending = createAssessment({
      subjectId: subject.id,
      title: 'Prova 2',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-05-15',
      maxScore: 30,
      obtainedScore: null,
    });

    expect(completedWithZero.obtainedScore).toBe(0);
    expect(isAssessmentCompleted(completedWithZero)).toBe(true);
    expect(pending.obtainedScore).toBeNull();
    expect(isAssessmentCompleted(pending)).toBe(false);
  });

  it('rejeita nota obtida negativa, superior à pontuação máxima ou com mais de duas casas decimais', () => {
    const base = {
      subjectId: subject.id,
      title: 'Trabalho 1',
      type: ASSESSMENT_TYPES.ASSIGNMENT,
      date: '2026-04-20',
      maxScore: 20,
    };

    expect(validateAssessment({ ...base, obtainedScore: -0.01 }).valid).toBe(false);
    expect(validateAssessment({ ...base, obtainedScore: 20.01 }).valid).toBe(false);
    expect(validateAssessment({ ...base, obtainedScore: 15.123 }).valid).toBe(false);
    expect(validateAssessment({ ...base, obtainedScore: Number.NaN }).valid).toBe(false);
    expect(() => createAssessment({ ...base, obtainedScore: 25 })).toThrow(DomainValidationError);
  });

  it('rejeita pontuação máxima zero, negativa, extrema ou data inexistente', () => {
    const invalidDateAndZero = validateAssessment({
      subjectId: subject.id,
      title: 'Seminário',
      type: ASSESSMENT_TYPES.SEMINAR,
      date: '2026-02-30',
      maxScore: 0,
    });

    expect(invalidDateAndZero.valid).toBe(false);
    expect(invalidDateAndZero.errors.length).toBeGreaterThanOrEqual(2);

    const extremeMaxScore = validateAssessment({
      subjectId: subject.id,
      title: 'Projeto',
      type: ASSESSMENT_TYPES.PROJECT,
      date: '2026-04-20',
      maxScore: Number.MAX_SAFE_INTEGER,
    });

    expect(extremeMaxScore.valid).toBe(false);
  });

  it('valida relacionamento entre avaliação e disciplina existente e rejeita disciplina corrompida', () => {
    const validAssessment = createAssessment({
      subjectId: subject.id,
      title: 'Prova 1',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-04-15',
      maxScore: 30,
      obtainedScore: 24,
    });

    const orphanAssessment = createAssessment({
      subjectId: 'sub-inexistente',
      title: 'Prova 1',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-04-15',
      maxScore: 30,
      obtainedScore: 24,
    });

    const corruptedSubject = { id: subject.id, name: '', totalPoints: -10, minPassingPoints: 60 };

    expect(validateAssessmentRelationship(validAssessment, [subject]).valid).toBe(true);
    expect(validateAssessmentRelationship(orphanAssessment, [subject]).valid).toBe(false);
    expect(validateAssessmentRelationship(validAssessment, [corruptedSubject]).valid).toBe(false);
  });

  it('rejeita avaliações com identificadores duplicados e evita contabilização duplicada', () => {
    const first = createAssessment({
      id: 'av-dup',
      subjectId: subject.id,
      title: 'Prova 1',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-04-10',
      maxScore: 40,
      obtainedScore: 30,
    });

    const duplicate = createAssessment({
      id: 'av-dup',
      subjectId: subject.id,
      title: 'Prova 1 (Cópia)',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-04-10',
      maxScore: 40,
      obtainedScore: 30,
    });

    const uniqueness = validateUniqueAssessmentIds([first, duplicate]);
    expect(uniqueness.valid).toBe(false);
    expect(uniqueness.duplicateIds).toEqual(['av-dup']);
    expect(uniqueness.errors[0]).toContain('av-dup');

    const limitResult = validateAssessmentsTotalLimit(subject, [first, duplicate]);
    expect(limitResult.valid).toBe(false);
    expect(limitResult.allocatedPoints).toBe(40);
    expect(limitResult.errors.some((message) => message.includes('duplicado'))).toBe(true);
  });

  it('valida limite de pontuação total das avaliações com precisão decimal', () => {
    const assessmentsWithinLimit = [
      createAssessment({
        subjectId: subject.id,
        title: 'Avaliação 1',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-04-01',
        maxScore: 33.33,
      }),
      createAssessment({
        subjectId: subject.id,
        title: 'Avaliação 2',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-05-01',
        maxScore: 33.33,
      }),
      createAssessment({
        subjectId: subject.id,
        title: 'Avaliação 3',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-06-01',
        maxScore: 33.34,
      }),
    ];

    const okResult = validateAssessmentsTotalLimit(subject, assessmentsWithinLimit);
    expect(okResult.valid).toBe(true);
    expect(okResult.allocatedPoints).toBe(100);
    expect(okResult.remainingAllocatablePoints).toBe(0);

    const exceeding = [
      ...assessmentsWithinLimit,
      createAssessment({
        subjectId: subject.id,
        title: 'Extra',
        type: ASSESSMENT_TYPES.PRACTICAL_ACTIVITY,
        date: '2026-06-15',
        maxScore: 0.01,
      }),
    ];

    const failResult = validateAssessmentsTotalLimit(subject, exceeding);
    expect(failResult.valid).toBe(false);
    expect(failResult.allocatedPoints).toBe(100.01);
  });
});
