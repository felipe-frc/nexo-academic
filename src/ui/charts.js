import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  DoughnutController,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { formatPercentage, formatPoints } from './dom.js';

Chart.register(
  BarController,
  BarElement,
  DoughnutController,
  ArcElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
);

export const CHART_PALETTE = Object.freeze({
  navy: '#14243B',
  primary: '#2563EB',
  success: '#3B927B',
  warning: '#D5A352',
  danger: '#B94B50',
  muted: '#94A3B8',
});

export function buildPerformanceBarChartConfig(subjectBreakdown, performanceChartData) {
  const dataValues = [...performanceChartData.datasets[0].data];

  return {
    type: 'bar',
    data: {
      labels: [...performanceChartData.labels],
      datasets: [
        {
          label: 'Aproveitamento (%)',
          data: dataValues,
          backgroundColor: subjectBreakdown.map((item) =>
            item.performancePercentage === null ? CHART_PALETTE.muted : item.color,
          ),
          borderRadius: 6,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { beginAtZero: true, max: 100, ticks: { callback: (v) => `${v}%` } },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label(context) {
              const raw = context.raw;
              if (raw === null || raw === undefined) {
                return 'Sem avaliações concluídas (indisponível)';
              }
              return `Aproveitamento: ${formatPercentage(raw)}`;
            },
          },
        },
      },
    },
  };
}

export function buildStatusDoughnutChartConfig(statusChartData) {
  return {
    type: 'doughnut',
    data: {
      labels: [...statusChartData.labels],
      datasets: [
        {
          data: [...statusChartData.datasets[0].data],
          backgroundColor: [
            CHART_PALETTE.success,
            CHART_PALETTE.primary,
            CHART_PALETTE.warning,
            CHART_PALETTE.danger,
          ],
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom' },
      },
    },
  };
}

export function buildPointsBySubjectChartConfig(pointsChartData) {
  return {
    type: 'bar',
    data: {
      labels: [...pointsChartData.labels],
      datasets: [
        {
          label: 'Pontos obtidos',
          data: [...pointsChartData.datasets[0].data],
          backgroundColor: CHART_PALETTE.success,
          borderRadius: 4,
        },
        {
          label: 'Pontos restantes',
          data: [...pointsChartData.datasets[1].data],
          backgroundColor: CHART_PALETTE.primary,
          borderRadius: 4,
        },
        {
          label: 'Necessários para aprovação',
          data: [...pointsChartData.datasets[2].data],
          backgroundColor: CHART_PALETTE.warning,
          borderRadius: 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: { y: { beginAtZero: true } },
      plugins: {
        tooltip: {
          callbacks: {
            label(context) {
              return `${context.dataset.label}: ${formatPoints(context.raw)}`;
            },
          },
        },
      },
    },
  };
}

export function createChartManager() {
  const instances = new Map();

  function destroyChart(id) {
    const existing = instances.get(id);
    if (existing) {
      existing.destroy();
      instances.delete(id);
    }
  }

  function destroyAll() {
    for (const instance of instances.values()) {
      instance.destroy();
    }
    instances.clear();
  }

  function mount(id, canvas, config) {
    destroyChart(id);
    if (!canvas || typeof canvas.getContext !== 'function') {
      return null;
    }

    const chart = new Chart(canvas, config);
    instances.set(id, chart);
    return chart;
  }

  return {
    mount,
    destroyChart,
    destroyAll,
    getActiveCount: () => instances.size,
  };
}
