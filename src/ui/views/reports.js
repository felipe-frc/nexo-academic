import { ACADEMIC_STATUS } from '../../domain/index.js';
import { ACADEMIC_STATUS_LABELS, generateReportFromRepository } from '../../analytics/index.js';
import { buildPointsBySubjectChartConfig } from '../charts.js';
import { renderAnalyticsErrorFallback } from '../analyticsFallback.js';
import {
  clearElement,
  createColorDot,
  createElement,
  createStatusBadge,
  formatDateBr,
  formatPercentage,
  formatPoints,
} from '../dom.js';

export function renderReportsView(container, { repository, chartManager, feedback, onNavigate }) {
  clearElement(container);

  let report;
  try {
    report = generateReportFromRepository(repository);
  } catch (error) {
    if (feedback) {
      feedback.showError(error.message);
    }
    renderAnalyticsErrorFallback(container, { error, repository, onNavigate });
    return;
  }

  const { summary, pendingAssessments, charts } = report;

  // Nota metodológica sobre aproveitamento ponderado
  container.appendChild(
    createElement(
      'div',
      { className: 'notice-box', attrs: { role: 'note' } },
      createElement('strong', { text: 'Metodologia do Aproveitamento Geral Ponderado: ' }),
      'calculado como (soma global das notas obtidas ÷ soma global das pontuações máximas das avaliações concluídas) × 100. Essa métrica pondera pelo peso real dos pontos já avaliados, e não pela média aritmética simples entre disciplinas.',
    ),
  );

  // Resumo consolidado
  const kpiGrid = createElement(
    'section',
    { className: 'kpi-grid' },
    createElement(
      'article',
      { className: 'kpi-card' },
      createElement('span', { className: 'kpi-label', text: 'Aproveitamento ponderado' }),
      createElement('strong', {
        className: 'kpi-value',
        text: formatPercentage(summary.overallWeightedPerformance),
      }),
      createElement('span', {
        className: 'kpi-meta',
        text: `${formatPoints(summary.totalAccumulatedPoints)} / ${formatPoints(summary.totalCompletedMaxPoints)}`,
      }),
    ),
    createElement(
      'article',
      { className: 'kpi-card' },
      createElement('span', { className: 'kpi-label', text: 'Conclusão de avaliações' }),
      createElement('strong', {
        className: 'kpi-value',
        text: formatPercentage(summary.completionPercentage),
      }),
      createElement('span', {
        className: 'kpi-meta',
        text: `${summary.completedAssessments} concluídas · ${summary.pendingAssessments} pendentes`,
      }),
    ),
    createElement(
      'article',
      { className: 'kpi-card' },
      createElement('span', { className: 'kpi-label', text: 'Aprovadas / Em andamento' }),
      createElement('strong', {
        className: 'kpi-value',
        text: `${summary.approvedSubjects} / ${summary.inProgressSubjects}`,
      }),
      createElement('span', {
        className: 'kpi-meta',
        text: `${summary.totalSubjects} disciplina(s) no total`,
      }),
    ),
    createElement(
      'article',
      { className: 'kpi-card' },
      createElement('span', { className: 'kpi-label', text: 'Inviáveis / Reprovadas' }),
      createElement('strong', {
        className: 'kpi-value',
        text: `${summary.infeasibleSubjects} / ${summary.failedSubjects}`,
      }),
      createElement('span', {
        className: 'kpi-meta',
        text: 'Exclusivamente por critério de pontuação',
      }),
    ),
  );
  container.appendChild(kpiGrid);

  if (summary.totalSubjects === 0) {
    container.appendChild(
      createElement(
        'section',
        { className: 'empty-state' },
        createElement('h3', { text: 'Relatório vazio' }),
        createElement('p', {
          text: 'Cadastre disciplinas e avaliações reais para gerar relatórios consolidados e gráficos.',
        }),
      ),
    );
    return;
  }

  // Gráfico consolidado de pontuações por disciplina
  const pointsChartCard = createElement('section', { className: 'card' });
  pointsChartCard.append(
    createElement(
      'div',
      { className: 'card-header' },
      createElement('h2', {
        className: 'card-title',
        text: 'Pontuação obtida, restante e necessária por disciplina',
      }),
      createElement('span', { className: 'card-subtitle', text: 'Valores em pontos' }),
    ),
  );

  const pointsCanvas = createElement('canvas', {
    attrs: { 'aria-label': 'Gráfico de pontuações por disciplina', role: 'img' },
  });
  pointsChartCard.appendChild(createElement('div', { className: 'chart-container' }, pointsCanvas));

  chartManager.mount(
    'reports-points',
    pointsCanvas,
    buildPointsBySubjectChartConfig(charts.pointsBySubject),
  );
  container.appendChild(pointsChartCard);

  // Tabela detalhada por disciplina
  const tableCard = createElement('section', { className: 'card' });
  tableCard.append(
    createElement(
      'div',
      { className: 'card-header' },
      createElement('h2', { className: 'card-title', text: 'Desempenho individual por disciplina' }),
      createElement('button', {
        className: 'btn btn-secondary btn-sm',
        text: 'Exportar JSON bruto',
        attrs: { type: 'button' },
        on: {
          click: () => {
            try {
              const exported = repository.exportRawData();
              const blob = new Blob([exported.rawContent ?? '{}'], {
                type: 'application/json;charset=utf-8',
              });
              const url = URL.createObjectURL(blob);
              const link = createElement('a', {
                attrs: { href: url, download: 'nexo-academic-dados.json' },
              });
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              URL.revokeObjectURL(url);
              feedback.showSuccess('Arquivo JSON exportado com sucesso.');
            } catch (error) {
              feedback.showError(error.message);
            }
          },
        },
      }),
    ),
  );

  const table = createElement('table', { className: 'data-table' });
  table.appendChild(
    createElement(
      'thead',
      {},
      createElement(
        'tr',
        {},
        createElement('th', { text: 'Disciplina' }),
        createElement('th', { text: 'Acumulado' }),
        createElement('th', { text: 'Restante' }),
        createElement('th', { text: 'Necessário' }),
        createElement('th', { text: 'Aproveitamento' }),
        createElement('th', { text: 'Situação' }),
      ),
    ),
  );

  const tbody = createElement('tbody');
  for (const item of summary.subjectBreakdown) {
    tbody.appendChild(
      createElement(
        'tr',
        {},
        createElement('td', {}, createColorDot(item.color), item.subjectName),
        createElement('td', { text: formatPoints(item.accumulatedPoints) }),
        createElement('td', { text: formatPoints(item.remainingPoints) }),
        createElement('td', { text: formatPoints(item.pointsNeeded) }),
        createElement('td', { text: formatPercentage(item.performancePercentage) }),
        createElement('td', {}, createStatusBadge(item.status)),
      ),
    );
  }
  table.appendChild(tbody);
  tableCard.appendChild(createElement('div', { className: 'table-wrapper' }, table));
  container.appendChild(tableCard);

  // Distribuição percentual dos estados + Avaliações pendentes
  const bottomGrid = createElement('section', { className: 'grid-2' });

  const distCard = createElement('article', { className: 'card' });
  distCard.appendChild(
    createElement('h2', { className: 'card-title', text: 'Distribuição percentual dos estados' }),
  );
  const distList = createElement('ul', { className: 'metric-list' });
  for (const status of [
    ACADEMIC_STATUS.APPROVED,
    ACADEMIC_STATUS.IN_PROGRESS,
    ACADEMIC_STATUS.INFEASIBLE,
    ACADEMIC_STATUS.FAILED_BY_SCORE,
  ]) {
    distList.appendChild(
      createElement(
        'li',
        { className: 'metric-row' },
        createElement('span', { text: ACADEMIC_STATUS_LABELS[status] }),
        createElement('strong', {
          text: `${summary.statusCounts[status]} (${formatPercentage(summary.statusDistribution[status])})`,
        }),
      ),
    );
  }
  distCard.appendChild(distList);

  const pendCard = createElement('article', { className: 'card' });
  pendCard.appendChild(
    createElement('h2', {
      className: 'card-title',
      text: `Avaliações pendentes (${pendingAssessments.totalPending})`,
    }),
  );

  if (pendingAssessments.totalPending === 0) {
    pendCard.appendChild(
      createElement('p', { className: 'card-subtitle', text: 'Nenhuma avaliação pendente.' }),
    );
  } else {
    const pList = createElement('ul', { className: 'metric-list' });
    for (const item of pendingAssessments.items) {
      pList.appendChild(
        createElement(
          'li',
          { className: 'metric-row' },
          createElement('span', {}, createColorDot(item.subjectColor), `${item.title} (${item.subjectName})`),
          createElement('span', {
            className: 'card-subtitle',
            text: `${formatDateBr(item.date)} · ${item.timelineLabel}`,
          }),
        ),
      );
    }
    pendCard.appendChild(pList);
  }

  bottomGrid.append(distCard, pendCard);
  container.appendChild(bottomGrid);
}
