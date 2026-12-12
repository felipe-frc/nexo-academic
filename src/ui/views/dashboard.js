import { ACADEMIC_STATUS } from '../../domain/index.js';
import { generateReportFromRepository } from '../../analytics/index.js';
import {
  buildPerformanceBarChartConfig,
  buildStatusDoughnutChartConfig,
} from '../charts.js';
import { renderAnalyticsErrorFallback } from '../analyticsFallback.js';
import {
  clearElement,
  createColorDot,
  createElement,
  createStatusBadge,
  formatDateBr,
  formatPercentage,
  formatPoints,
  getTimelineMeta,
} from '../dom.js';

function createKpiCard(label, value, meta) {
  return createElement(
    'article',
    { className: 'kpi-card' },
    createElement('span', { className: 'kpi-label', text: label }),
    createElement('strong', { className: 'kpi-value', text: value }),
    createElement('span', { className: 'kpi-meta', text: meta }),
  );
}

export function renderDashboardView(container, { repository, chartManager, onNavigate, feedback }) {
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

  // KPI Grid
  const kpiGrid = createElement(
    'section',
    { className: 'kpi-grid', attrs: { 'aria-label': 'Indicadores principais' } },
    createKpiCard(
      'Total de disciplinas',
      String(summary.totalSubjects),
      summary.totalSubjects === 0
        ? 'Cadastre sua primeira disciplina'
        : `${summary.inProgressSubjects} em andamento`,
    ),
    createKpiCard(
      'Aproveitamento geral ponderado',
      formatPercentage(summary.overallWeightedPerformance),
      summary.totalCompletedMaxPoints > 0
        ? `${formatPoints(summary.totalAccumulatedPoints)} de ${formatPoints(summary.totalCompletedMaxPoints)}`
        : 'Sem avaliações concluídas',
    ),
    createKpiCard(
      'Aprovadas por pontuação',
      String(summary.approvedSubjects),
      summary.statusDistribution[ACADEMIC_STATUS.APPROVED] !== null
        ? `${formatPercentage(summary.statusDistribution[ACADEMIC_STATUS.APPROVED])} das disciplinas`
        : 'Sem disciplinas cadastradas',
    ),
    createKpiCard(
      'Avaliações pendentes',
      String(summary.pendingAssessments),
      summary.totalAssessments > 0
        ? `${summary.completedAssessments} de ${summary.totalAssessments} concluídas`
        : 'Nenhuma avaliação cadastrada',
    ),
  );

  container.appendChild(kpiGrid);

  // Estado vazio orientativo (sem dados fictícios!)
  if (summary.totalSubjects === 0) {
    const emptyCard = createElement(
      'section',
      { className: 'empty-state' },
      createElement('h3', { text: 'Seu painel acadêmico está pronto para começar' }),
      createElement('p', {
        text: 'Nenhuma disciplina foi cadastrada ainda. Cadastre suas disciplinas e avaliações para acompanhar o aproveitamento ponderado, prazos e simulações de aprovação com dados reais.',
      }),
      createElement(
        'div',
        { className: 'form-actions' },
        createElement('button', {
          className: 'btn btn-primary',
          text: '+ Cadastrar primeira disciplina',
          attrs: { type: 'button' },
          on: { click: () => onNavigate('subjects') },
        }),
      ),
    );
    container.appendChild(emptyCard);
    return;
  }

  // Gráficos Chart.js
  const chartsGrid = createElement('section', { className: 'grid-2' });

  const perfCard = createElement('article', { className: 'card' });
  perfCard.append(
    createElement(
      'div',
      { className: 'card-header' },
      createElement('h2', { className: 'card-title', text: 'Desempenho por disciplina (%)' }),
      createElement('span', { className: 'card-subtitle', text: 'Somente avaliações concluídas' }),
    ),
  );

  const hasCompletedAny = summary.completedAssessments > 0;
  const subjectsWithoutCompleted = summary.subjectBreakdown.filter(
    (item) => item.performancePercentage === null,
  );

  if (hasCompletedAny) {
    const perfCanvas = createElement('canvas', {
      attrs: { 'aria-label': 'Gráfico de desempenho por disciplina', role: 'img' },
    });
    perfCard.appendChild(createElement('div', { className: 'chart-container' }, perfCanvas));

    if (subjectsWithoutCompleted.length > 0) {
      perfCard.appendChild(
        createElement('p', {
          className: 'form-help chart-footnote',
          text: `Disciplinas sem avaliações concluídas (${subjectsWithoutCompleted.map((item) => item.subjectName).join(', ')}) aparecem sem barra (dados indisponíveis, não 0%).`,
        }),
      );
    }

    chartManager.mount(
      'dashboard-performance',
      perfCanvas,
      buildPerformanceBarChartConfig(summary.subjectBreakdown, charts.performanceBySubject),
    );
  } else {
    perfCard.appendChild(
      createElement(
        'div',
        { className: 'empty-state' },
        createElement('p', {
          text: 'Registre notas em avaliações para visualizar o gráfico de aproveitamento por disciplina.',
        }),
      ),
    );
  }

  const statusCard = createElement('article', { className: 'card' });
  statusCard.append(
    createElement(
      'div',
      { className: 'card-header' },
      createElement('h2', { className: 'card-title', text: 'Distribuição das situações acadêmicas' }),
      createElement('span', { className: 'card-subtitle', text: `${summary.totalSubjects} disciplina(s)` }),
    ),
  );

  const statusCanvas = createElement('canvas', {
    attrs: { 'aria-label': 'Gráfico de distribuição das situações acadêmicas', role: 'img' },
  });
  statusCard.appendChild(createElement('div', { className: 'chart-container' }, statusCanvas));

  chartManager.mount(
    'dashboard-status',
    statusCanvas,
    buildStatusDoughnutChartConfig(charts.statusDistribution),
  );

  chartsGrid.append(perfCard, statusCard);
  container.appendChild(chartsGrid);

  // Linha inferior: Próximas avaliações + Disciplinas que exigem atenção
  const bottomGrid = createElement('section', { className: 'grid-2' });

  // Próximas avaliações
  const upcomingCard = createElement('article', { className: 'card' });
  upcomingCard.append(
    createElement(
      'div',
      { className: 'card-header' },
      createElement('h2', { className: 'card-title', text: 'Próximas avaliações' }),
      createElement('button', {
        className: 'btn btn-secondary btn-sm',
        text: 'Gerenciar avaliações',
        attrs: { type: 'button' },
        on: { click: () => onNavigate('assessments') },
      }),
    ),
  );

  if (pendingAssessments.totalPending === 0) {
    upcomingCard.appendChild(
      createElement(
        'div',
        { className: 'empty-state' },
        createElement('p', { text: 'Nenhuma avaliação pendente cadastrada no momento.' }),
      ),
    );
  } else {
    const table = createElement('table', { className: 'data-table' });
    table.appendChild(
      createElement(
        'thead',
        {},
        createElement(
          'tr',
          {},
          createElement('th', { text: 'Avaliação' }),
          createElement('th', { text: 'Disciplina' }),
          createElement('th', { text: 'Data' }),
          createElement('th', { text: 'Prazo' }),
        ),
      ),
    );

    const tbody = createElement('tbody');
    for (const item of pendingAssessments.items.slice(0, 6)) {
      const timelineMeta = getTimelineMeta(item.timelineCategory);
      tbody.appendChild(
        createElement(
          'tr',
          {},
          createElement('td', { text: item.title }),
          createElement('td', {}, createColorDot(item.subjectColor), item.subjectName),
          createElement('td', { text: formatDateBr(item.date) }),
          createElement(
            'td',
            {},
            createElement('span', {
              className: `badge ${timelineMeta.badgeClass}`,
              text: `${timelineMeta.symbol} ${item.timelineLabel}`,
            }),
          ),
        ),
      );
    }
    table.appendChild(tbody);
    upcomingCard.appendChild(createElement('div', { className: 'table-wrapper' }, table));
  }

  // Disciplinas que exigem atenção
  const attentionSubjects = summary.subjectBreakdown.filter(
    (item) =>
      item.status === ACADEMIC_STATUS.INFEASIBLE ||
      item.status === ACADEMIC_STATUS.FAILED_BY_SCORE ||
      (item.status === ACADEMIC_STATUS.IN_PROGRESS &&
        item.requiredPercentageOnRemaining !== null &&
        item.requiredPercentageOnRemaining >= 70),
  );

  const attentionCard = createElement('article', { className: 'card' });
  attentionCard.append(
    createElement(
      'div',
      { className: 'card-header' },
      createElement('h2', { className: 'card-title', text: 'Disciplinas que exigem atenção' }),
      createElement('button', {
        className: 'btn btn-secondary btn-sm',
        text: 'Abrir simulador',
        attrs: { type: 'button' },
        on: { click: () => onNavigate('simulator') },
      }),
    ),
  );

  if (attentionSubjects.length === 0) {
    attentionCard.appendChild(
      createElement(
        'div',
        { className: 'empty-state' },
        createElement('p', {
          text: 'Nenhuma disciplina em situação crítica ou exigindo 70% ou mais dos pontos restantes.',
        }),
      ),
    );
  } else {
    const list = createElement('ul', { className: 'metric-list' });
    for (const item of attentionSubjects) {
      list.appendChild(
        createElement(
          'li',
          { className: 'metric-row' },
          createElement('span', {}, createColorDot(item.color), item.subjectName),
          createElement(
            'span',
            {},
            createStatusBadge(item.status),
            ' ',
            createElement('small', {
              className: 'card-subtitle',
              text:
                item.requiredPercentageOnRemaining !== null
                  ? `Nec.: ${formatPercentage(item.requiredPercentageOnRemaining)}`
                  : `Faltam ${formatPoints(item.pointsNeeded)}`,
            }),
          ),
        ),
      );
    }
    attentionCard.appendChild(list);
  }

  bottomGrid.append(upcomingCard, attentionCard);
  container.appendChild(bottomGrid);
}
