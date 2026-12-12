import { describe, expect, it } from 'vitest';
import { ASSESSMENT_TYPES, createAssessment, createSubject } from '../../src/domain/index.js';
import { generateConsolidatedReport } from '../../src/analytics/index.js';
import {
  CHART_PALETTE,
  buildPerformanceBarChartConfig,
  buildPointsBySubjectChartConfig,
  buildStatusDoughnutChartConfig,
  createChartManager,
} from '../../src/ui/index.js';

describe('Configuração de Gráficos Chart.js e Preservação de Nulos (ui/charts)', () => {
  it('preserva null no dataset de desempenho para disciplinas sem avaliações concluídas e mantém 0 para nota zero', () => {
    const subWithScore = createSubject({ id: 'sub-1', name: 'Algoritmos', color: '#2563eb' });
    const subWithZero = createSubject({ id: 'sub-2', name: 'Redes', color: '#3b927b' });
    const subPendingOnly = createSubject({ id: 'sub-3', name: 'IA', color: '#d5a352' });

    const assessments = [
      createAssessment({
        id: 'av-1',
        subjectId: 'sub-1',
        title: 'P1',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-04-10',
        maxScore: 40,
        obtainedScore: 30,
      }),
      createAssessment({
        id: 'av-2',
        subjectId: 'sub-2',
        title: 'P1',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-04-11',
        maxScore: 20,
        obtainedScore: 0,
      }),
      createAssessment({
        id: 'av-3',
        subjectId: 'sub-3',
        title: 'P1',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-05-15',
        maxScore: 30,
        obtainedScore: null,
      }),
    ];

    const report = generateConsolidatedReport(
      [subWithScore, subWithZero, subPendingOnly],
      assessments,
      { referenceDate: '2026-05-01' },
    );

    const config = buildPerformanceBarChartConfig(
      report.summary.subjectBreakdown,
      report.charts.performanceBySubject,
    );

    expect(config.data.labels).toEqual(['Algoritmos', 'Redes', 'IA']);
    expect(config.data.datasets[0].data).toEqual([75, 0, null]);
    expect(config.data.datasets[0].backgroundColor).toEqual([
      '#2563eb',
      '#3b927b',
      CHART_PALETTE.muted,
    ]);

    const tooltipLabel = config.options.plugins.tooltip.callbacks.label;
    expect(tooltipLabel({ raw: null })).toContain('Sem avaliações concluídas');
    expect(tooltipLabel({ raw: 0 })).toBe('Aproveitamento: 0,00%');
    expect(tooltipLabel({ raw: 75 })).toBe('Aproveitamento: 75,00%');
  });

  it('gera configurações consistentes para distribuição de estados e pontuações por disciplina', () => {
    const sub = createSubject({ id: 'sub-1', name: 'Compiladores' });
    const report = generateConsolidatedReport([sub], [], { referenceDate: '2026-05-01' });

    const doughnut = buildStatusDoughnutChartConfig(report.charts.statusDistribution);
    expect(doughnut.type).toBe('doughnut');
    expect(doughnut.data.labels).toHaveLength(4);
    expect(doughnut.data.datasets[0].data).toEqual([0, 1, 0, 0]);

    const points = buildPointsBySubjectChartConfig(report.charts.pointsBySubject);
    expect(points.type).toBe('bar');
    expect(points.data.datasets).toHaveLength(3);
    expect(points.options.plugins.tooltip.callbacks.label({
      dataset: { label: 'Pontos restantes' },
      raw: 100,
    })).toBe('Pontos restantes: 100,00 pts');
  });

  it('gerencia ciclo de vida do chartManager sem erro quando canvas não está disponível', () => {
    const manager = createChartManager();
    expect(manager.mount('invalido', null, {})).toBeNull();
    expect(manager.getActiveCount()).toBe(0);
    manager.destroyAll();
    expect(manager.getActiveCount()).toBe(0);
  });
});
