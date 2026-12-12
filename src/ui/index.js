export { NAVIGATION_ITEMS, createNexoApp } from './app.js';
export {
  CHART_PALETTE,
  buildPerformanceBarChartConfig,
  buildPointsBySubjectChartConfig,
  buildStatusDoughnutChartConfig,
  createChartManager,
} from './charts.js';
export {
  clearElement,
  createColorDot,
  createElement,
  createStatusBadge,
  formatDateBr,
  formatNumberPtBr,
  formatPercentage,
  formatPoints,
  getStatusMeta,
  getTimelineMeta,
  parseOptionalNumber,
} from './dom.js';
export { createFeedbackController } from './feedback.js';
export { renderRecoveryView } from './recovery.js';
export { renderAnalyticsErrorFallback } from './analyticsFallback.js';
export {
  computeSubjectSimulationSignature,
  reconcileSimulationState,
} from './views/simulator.js';
