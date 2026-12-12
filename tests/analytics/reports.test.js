import { describe, expect, it } from 'vitest';
import {
  ACADEMIC_STATUS,
  ASSESSMENT_TYPES,
  DomainValidationError,
  createAssessment,
  createSubject,
} from '../../src/domain/index.js';
import {
  createAcademicRepository,
  createMemoryStorageAdapter,
} from '../../src/storage/index.js';
import {
  ACADEMIC_STATUS_LABELS,
  ACADEMIC_STATUS_ORDER,
  generateConsolidatedReport,
  generateReportFromRepository,
  generateSubjectReport,
} from '../../src/analytics/index.js';

describe('Relatórios Acadêmicos Individuais e Consolidados (reports)', () => {
  it('gera relatório individual com aproveitamento por avaliação concluída, pendentes e dados para gráficos', () => {
    const subject = createSubject({
      id: 'sub-es',
      name: 'Engenharia de Software',
      totalPoints: 100,
      minPassingPoints: 60,
    });
    const assessments = [
      createAssessment({
        id: 'av-1',
        subjectId: subject.id,
        title: 'Prova 1',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-04-10',
        maxScore: 40,
        obtainedScore: 30,
      }),
      createAssessment({
        id: 'av-2',
        subjectId: subject.id,
        title: 'Projeto Final',
        type: ASSESSMENT_TYPES.PROJECT,
        date: '2026-06-01',
        maxScore: 40,
        obtainedScore: null,
      }),
    ];

    const report = generateSubjectReport(subject, assessments, { referenceDate: '2026-05-01' });

    expect(report.performance.status).toBe(ACADEMIC_STATUS.IN_PROGRESS);
    expect(report.performance.statusLabel).toBe('Em andamento');
    expect(report.allocation).toEqual({ allocatedPoints: 80, unallocatedPoints: 20 });
    expect(report.completedAssessments).toHaveLength(1);
    expect(report.completedAssessments[0].performancePercentage).toBe(75);
    expect(report.pendingAssessments.totalPending).toBe(1);
    expect(report.chartData.pointsBreakdown.labels).toEqual([
      'Pontos Obtidos',
      'Pontos Perdidos',
      'Pontos Restantes',
    ]);
    expect(report.chartData.pointsBreakdown.datasets[0].data).toEqual([30, 10, 60]);
  });

  it('gera relatório consolidado diretamente do repositório com estruturas compatíveis com Chart.js', () => {
    const adapter = createMemoryStorageAdapter();
    const repo = createAcademicRepository({ adapter });

    repo.createSubjectRecord({ id: 'sub-1', name: 'IA', totalPoints: 100, minPassingPoints: 60 });
    repo.createSubjectRecord({ id: 'sub-2', name: 'Redes', totalPoints: 100, minPassingPoints: 60 });

    repo.createAssessmentRecord({
      id: 'av-1',
      subjectId: 'sub-1',
      title: 'P1',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-04-10',
      maxScore: 70,
      obtainedScore: 63,
    });
    repo.createAssessmentRecord({
      id: 'av-2',
      subjectId: 'sub-2',
      title: 'P1',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-05-20',
      maxScore: 50,
      obtainedScore: null,
    });

    const report = generateReportFromRepository(repo, { referenceDate: '2026-05-01' });
    const directReport = generateConsolidatedReport(repo.listSubjects(), repo.listAssessments(), {
      referenceDate: '2026-05-01',
    });

    expect(report).toEqual(directReport);
    expect(report.summary.totalSubjects).toBe(2);
    expect(report.summary.approvedSubjects).toBe(1);
    expect(report.summary.inProgressSubjects).toBe(1);
    expect(report.subjects).toHaveLength(2);
    expect(report.pendingAssessments.totalPending).toBe(1);

    expect(report.charts.statusDistribution.labels).toHaveLength(4);
    expect(report.charts.statusDistribution.datasets[0].data).toEqual([1, 1, 0, 0]);
    expect(report.charts.pointsBySubject.labels).toEqual(['IA', 'Redes']);
    expect(report.charts.pointsBySubject.datasets[0].data).toEqual([63, 0]);
    expect(report.charts.performanceBySubject.datasets[0].data).toEqual([90, null]);
  });

  it('valida estritamente o contrato de generateReportFromRepository e a estrutura dos relatórios', () => {
    expect(() => generateReportFromRepository(null)).toThrow(DomainValidationError);
    expect(() => generateReportFromRepository({})).toThrow(DomainValidationError);
    expect(() =>
      generateReportFromRepository({ getSnapshot: () => null }),
    ).toThrow(DomainValidationError);
    expect(() =>
      generateReportFromRepository({ getSnapshot: () => ({ subjects: 'invalido', assessments: [] }) }),
    ).toThrow(DomainValidationError);

    const emptyReport = generateConsolidatedReport([], [], { referenceDate: '2026-05-01' });
    expect(emptyReport.isHypothetical).toBe(false);
    expect(emptyReport.charts.statusDistribution.unit).toBe('count');
    expect(emptyReport.charts.pointsBySubject.unit).toBe('points');
    expect(emptyReport.charts.performanceBySubject.unit).toBe('percentage');
    expect(emptyReport.charts.statusDistribution.labels).toEqual(
      ACADEMIC_STATUS_ORDER.map((status) => ACADEMIC_STATUS_LABELS[status]),
    );
    expect(emptyReport.summary.overallWeightedPerformance).toBeNull();
    expect(Object.isFrozen(emptyReport.charts)).toBe(true);
  });
});
