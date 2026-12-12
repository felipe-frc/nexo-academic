import { describe, expect, it } from 'vitest';
import {
  ASSESSMENT_TYPES,
  DomainValidationError,
  MAX_SAFE_SCORE,
  createAssessment,
  createSubject,
} from '../../src/domain/index.js';
import { calculateAcademicIndicators } from '../../src/analytics/index.js';

describe('Reprodução de Bug (BUG-SOC-002) — Segurança numérica global em indicadores', () => {
  it('deve rejeitar ou impedir perda silenciosa de precisão quando a acumulação global entre disciplinas excede o limite seguro de centésimos', () => {
    const sub1 = createSubject({
      id: 'sub-max-1',
      name: 'Disciplina Extrema 1',
      totalPoints: MAX_SAFE_SCORE,
      minPassingPoints: 60,
    });
    const sub2 = createSubject({
      id: 'sub-max-2',
      name: 'Disciplina Extrema 2',
      totalPoints: MAX_SAFE_SCORE,
      minPassingPoints: 60,
    });
    const sub3 = createSubject({
      id: 'sub-small',
      name: 'Disciplina Pequena',
      totalPoints: 100,
      minPassingPoints: 60,
    });

    const assessments = [
      createAssessment({
        id: 'av-max-1',
        subjectId: sub1.id,
        title: 'Avaliação 1',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-04-01',
        maxScore: MAX_SAFE_SCORE,
        obtainedScore: MAX_SAFE_SCORE,
      }),
      createAssessment({
        id: 'av-max-2',
        subjectId: sub2.id,
        title: 'Avaliação 2',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-04-02',
        maxScore: MAX_SAFE_SCORE,
        obtainedScore: MAX_SAFE_SCORE,
      }),
      createAssessment({
        id: 'av-small',
        subjectId: sub3.id,
        title: 'Avaliação 3',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-04-03',
        maxScore: 0.01,
        obtainedScore: 0.01,
      }),
    ];

    expect(() =>
      calculateAcademicIndicators([sub1, sub2, sub3], assessments),
    ).toThrow(DomainValidationError);
  });

  it('rejeita estouro no denominador global (totalCompletedMaxCents) mesmo quando as notas obtidas são zero', () => {
    const sub1 = createSubject({
      id: 'sub-denom-1',
      name: 'Denominador 1',
      totalPoints: MAX_SAFE_SCORE,
      minPassingPoints: 60,
    });
    const sub2 = createSubject({
      id: 'sub-denom-2',
      name: 'Denominador 2',
      totalPoints: MAX_SAFE_SCORE,
      minPassingPoints: 60,
    });

    const assessments = [
      createAssessment({
        id: 'av-denom-1',
        subjectId: sub1.id,
        title: 'P1',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-04-01',
        maxScore: MAX_SAFE_SCORE,
        obtainedScore: 0,
      }),
      createAssessment({
        id: 'av-denom-2',
        subjectId: sub2.id,
        title: 'P2',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-04-02',
        maxScore: MAX_SAFE_SCORE,
        obtainedScore: 0,
      }),
    ];

    expect(() => calculateAcademicIndicators([sub1, sub2], assessments)).toThrow(
      DomainValidationError,
    );
  });

  it('calcula com precisão acumulação válida próxima aos limites seguros e pontuações decimais', () => {
    const halfSafe = 45000000000000;
    const sub1 = createSubject({
      id: 'sub-near-1',
      name: 'Próxima Limite 1',
      totalPoints: halfSafe + 0.5,
      minPassingPoints: 60,
    });
    const sub2 = createSubject({
      id: 'sub-near-2',
      name: 'Próxima Limite 2',
      totalPoints: halfSafe + 0.5,
      minPassingPoints: 60,
    });

    const nearLimitIndicators = calculateAcademicIndicators(
      [sub1, sub2],
      [
        createAssessment({
          id: 'av-near-1',
          subjectId: sub1.id,
          title: 'P1',
          type: ASSESSMENT_TYPES.EXAM,
          date: '2026-04-01',
          maxScore: halfSafe + 0.5,
          obtainedScore: halfSafe + 0.5,
        }),
        createAssessment({
          id: 'av-near-2',
          subjectId: sub2.id,
          title: 'P2',
          type: ASSESSMENT_TYPES.EXAM,
          date: '2026-04-02',
          maxScore: halfSafe + 0.5,
          obtainedScore: halfSafe + 0.5,
        }),
      ],
    );

    expect(nearLimitIndicators.totalAccumulatedPoints).toBe(90000000000001);
    expect(nearLimitIndicators.totalCompletedMaxPoints).toBe(90000000000001);
    expect(nearLimitIndicators.overallWeightedPerformance).toBe(100);

    // Precisão decimal clássica (0.1 + 0.2 = 0.3) e aproveitamento ponderado
    const subDec1 = createSubject({ id: 'sub-d1', name: 'Dec 1', totalPoints: 10, minPassingPoints: 6 });
    const subDec2 = createSubject({ id: 'sub-d2', name: 'Dec 2', totalPoints: 10, minPassingPoints: 6 });

    const decimalIndicators = calculateAcademicIndicators(
      [subDec1, subDec2],
      [
        createAssessment({
          id: 'av-d1',
          subjectId: subDec1.id,
          title: 'Ex 1',
          type: ASSESSMENT_TYPES.EXERCISE,
          date: '2026-04-01',
          maxScore: 0.4,
          obtainedScore: 0.1,
        }),
        createAssessment({
          id: 'av-d2',
          subjectId: subDec2.id,
          title: 'Ex 2',
          type: ASSESSMENT_TYPES.EXERCISE,
          date: '2026-04-02',
          maxScore: 0.6,
          obtainedScore: 0.2,
        }),
      ],
    );

    expect(decimalIndicators.totalAccumulatedPoints).toBe(0.3);
    expect(decimalIndicators.totalCompletedMaxPoints).toBe(1);
    expect(decimalIndicators.overallWeightedPerformance).toBe(30);
  });
});
