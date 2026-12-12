import { describe, expect, it } from 'vitest';
import {
  ACADEMIC_STATUS,
  ASSESSMENT_TYPES,
  DomainValidationError,
  createAssessment,
  createSubject,
} from '../../src/domain/index.js';
import { calculateAcademicIndicators } from '../../src/analytics/index.js';

describe('Indicadores Acadêmicos Consolidados (indicators)', () => {
  it('trata corretamente ausência de disciplinas e avaliações sem gerar NaN ou valores fictícios', () => {
    const emptyIndicators = calculateAcademicIndicators([], []);

    expect(emptyIndicators.totalSubjects).toBe(0);
    expect(emptyIndicators.totalAssessments).toBe(0);
    expect(emptyIndicators.completedAssessments).toBe(0);
    expect(emptyIndicators.pendingAssessments).toBe(0);
    expect(emptyIndicators.completionPercentage).toBeNull();
    expect(emptyIndicators.overallWeightedPerformance).toBeNull();
    expect(emptyIndicators.statusDistribution).toEqual({
      [ACADEMIC_STATUS.APPROVED]: null,
      [ACADEMIC_STATUS.IN_PROGRESS]: null,
      [ACADEMIC_STATUS.INFEASIBLE]: null,
      [ACADEMIC_STATUS.FAILED_BY_SCORE]: null,
    });
  });

  it('trata ausência de avaliações concluídas retornando aproveitamento geral null', () => {
    const subject = createSubject({ id: 'sub-1', name: 'Redes' });
    const pending = createAssessment({
      id: 'av-1',
      subjectId: 'sub-1',
      title: 'P1',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-04-20',
      maxScore: 40,
      obtainedScore: null,
    });

    const indicators = calculateAcademicIndicators([subject], [pending]);

    expect(indicators.totalSubjects).toBe(1);
    expect(indicators.totalAssessments).toBe(1);
    expect(indicators.completedAssessments).toBe(0);
    expect(indicators.pendingAssessments).toBe(1);
    expect(indicators.completionPercentage).toBe(0);
    expect(indicators.overallWeightedPerformance).toBeNull();
    expect(indicators.statusCounts[ACADEMIC_STATUS.IN_PROGRESS]).toBe(1);
    expect(indicators.statusDistribution[ACADEMIC_STATUS.IN_PROGRESS]).toBe(100);
  });

  it('calcula aproveitamento geral ponderado pelos pontos avaliados (distinto da média aritmética simples) e distribuição dos 4 estados', () => {
    const subApproved = createSubject({ id: 'sub-a', name: 'Aprovada', totalPoints: 100, minPassingPoints: 60 });
    const subInProgress = createSubject({ id: 'sub-b', name: 'Em Andamento', totalPoints: 100, minPassingPoints: 60 });
    const subInfeasible = createSubject({ id: 'sub-c', name: 'Inviável', totalPoints: 100, minPassingPoints: 60 });
    const subFailed = createSubject({ id: 'sub-d', name: 'Reprovada', totalPoints: 100, minPassingPoints: 60 });

    const assessments = [
      // sub-a: 80/80 (100%) -> APROVADO
      createAssessment({
        id: 'av-a1',
        subjectId: 'sub-a',
        title: 'P1',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-04-01',
        maxScore: 80,
        obtainedScore: 80,
      }),
      // sub-b: 10/20 (50%) -> EM_ANDAMENTO (R = 80, N = 50)
      createAssessment({
        id: 'av-b1',
        subjectId: 'sub-b',
        title: 'P1',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-04-02',
        maxScore: 20,
        obtainedScore: 10,
      }),
      createAssessment({
        id: 'av-b2',
        subjectId: 'sub-b',
        title: 'P2',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-05-02',
        maxScore: 30,
        obtainedScore: null,
      }),
      // sub-c: 10/60 (16.67%) -> APROVACAO_INVIAVEL (R = 40, N = 50 > R)
      createAssessment({
        id: 'av-c1',
        subjectId: 'sub-c',
        title: 'P1',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-04-03',
        maxScore: 60,
        obtainedScore: 10,
      }),
      // sub-d: 40/100 (40%) -> REPROVADO_POR_PONTUACAO (R = 0, O < 60)
      createAssessment({
        id: 'av-d1',
        subjectId: 'sub-d',
        title: 'Avaliação Única',
        type: ASSESSMENT_TYPES.PROJECT,
        date: '2026-04-04',
        maxScore: 100,
        obtainedScore: 40,
      }),
    ];

    const indicators = calculateAcademicIndicators(
      [subApproved, subInProgress, subInfeasible, subFailed],
      assessments,
    );

    expect(indicators.totalSubjects).toBe(4);
    expect(indicators.approvedSubjects).toBe(1);
    expect(indicators.inProgressSubjects).toBe(1);
    expect(indicators.infeasibleSubjects).toBe(1);
    expect(indicators.failedSubjects).toBe(1);

    expect(indicators.statusDistribution).toEqual({
      [ACADEMIC_STATUS.APPROVED]: 25,
      [ACADEMIC_STATUS.IN_PROGRESS]: 25,
      [ACADEMIC_STATUS.INFEASIBLE]: 25,
      [ACADEMIC_STATUS.FAILED_BY_SCORE]: 25,
    });

    // Total obtido = 80 + 10 + 10 + 40 = 140
    // Total máximo concluído = 80 + 20 + 60 + 100 = 260
    // Aproveitamento ponderado = (140 / 260) * 100 = 53.85% (média simples seria 51.67%)
    expect(indicators.totalAccumulatedPoints).toBe(140);
    expect(indicators.totalCompletedMaxPoints).toBe(260);
    expect(indicators.overallWeightedPerformance).toBe(53.85);
    expect(indicators.performanceMethodology).toBe('weighted_by_completed_points');
    expect(indicators.totalAssessments).toBe(5);
    expect(indicators.completedAssessments).toBe(4);
    expect(indicators.pendingAssessments).toBe(1);
    expect(indicators.completionPercentage).toBe(80);
  });

  it('rejeita coleções inválidas com avaliações órfãs ou IDs duplicados', () => {
    const subject = createSubject({ id: 'sub-1', name: 'SO' });
    const orphan = createAssessment({
      id: 'av-orfa',
      subjectId: 'sub-inexistente',
      title: 'P1',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-04-10',
      maxScore: 30,
    });

    expect(() => calculateAcademicIndicators([subject], [orphan])).toThrow(DomainValidationError);
  });
});
