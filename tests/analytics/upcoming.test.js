import { describe, expect, it } from 'vitest';
import {
  ASSESSMENT_TYPES,
  DomainValidationError,
  createAssessment,
  createSubject,
} from '../../src/domain/index.js';
import { TIMELINE_CATEGORY, getPendingAssessments } from '../../src/analytics/index.js';

describe('Próximas Avaliações e Ordenação Cronológica (upcoming)', () => {
  const subA = createSubject({ id: 'sub-a', name: 'Estruturas de Dados' });
  const subB = createSubject({ id: 'sub-b', name: 'Compiladores' });

  const assessments = [
    createAssessment({
      id: 'av-future',
      subjectId: 'sub-a',
      title: 'Prova Final',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-05-20',
      maxScore: 40,
      obtainedScore: null,
    }),
    createAssessment({
      id: 'av-past-pending',
      subjectId: 'sub-b',
      title: 'Seminário 1',
      type: ASSESSMENT_TYPES.SEMINAR,
      date: '2026-04-10',
      maxScore: 20,
      obtainedScore: null,
    }),
    createAssessment({
      id: 'av-today',
      subjectId: 'sub-a',
      title: 'Exercício Avaliativo',
      type: ASSESSMENT_TYPES.EXERCISE,
      date: '2026-04-15',
      maxScore: 15,
      obtainedScore: null,
    }),
    createAssessment({
      id: 'av-zero-completed',
      subjectId: 'sub-a',
      title: 'Atividade Prática (Nota Zero)',
      type: ASSESSMENT_TYPES.PRACTICAL_ACTIVITY,
      date: '2026-04-12',
      maxScore: 10,
      obtainedScore: 0,
    }),
  ];

  it('ordena avaliações pendentes cronologicamente, classifica data passada/hoje/futura e exclui concluídas com nota zero', () => {
    const result = getPendingAssessments([subA, subB], assessments, {
      referenceDate: '2026-04-15',
    });

    expect(result.totalPending).toBe(3);
    expect(result.items.map((item) => item.id)).toEqual([
      'av-past-pending',
      'av-today',
      'av-future',
    ]);

    expect(result.grouped.pastPending).toHaveLength(1);
    expect(result.grouped.pastPending[0].timelineCategory).toBe(TIMELINE_CATEGORY.PAST_PENDING);
    expect(result.grouped.pastPending[0].timelineLabel).toBe('Pendente com data passada');

    expect(result.grouped.today).toHaveLength(1);
    expect(result.grouped.today[0].id).toBe('av-today');
    expect(result.grouped.today[0].timelineCategory).toBe(TIMELINE_CATEGORY.TODAY);

    expect(result.grouped.upcoming).toHaveLength(1);
    expect(result.grouped.upcoming[0].id).toBe('av-future');
    expect(result.grouped.upcoming[0].timelineCategory).toBe(TIMELINE_CATEGORY.UPCOMING);

    // Avaliação concluída com nota zero NÃO entra como pendente
    expect(result.items.some((item) => item.id === 'av-zero-completed')).toBe(false);
  });

  it('filtra avaliações pendentes por disciplina e rejeita disciplina ou data de referência inválidas', () => {
    const filtered = getPendingAssessments([subA, subB], assessments, {
      referenceDate: '2026-04-15',
      subjectId: 'sub-a',
    });

    expect(filtered.totalPending).toBe(2);
    expect(filtered.items.every((item) => item.subjectId === 'sub-a')).toBe(true);

    expect(() =>
      getPendingAssessments([subA, subB], assessments, {
        referenceDate: '2026-04-15',
        subjectId: 'sub-inexistente',
      }),
    ).toThrow(DomainValidationError);

    expect(() =>
      getPendingAssessments([subA, subB], assessments, {
        referenceDate: '2026-02-30',
      }),
    ).toThrow(DomainValidationError);
  });
});
