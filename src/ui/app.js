import {
  STORAGE_KEY,
  createAcademicRepository,
  createBrowserStorageAdapter,
  inspectStoredData,
} from '../storage/index.js';
import { createChartManager } from './charts.js';
import { clearElement, createElement } from './dom.js';
import { createFeedbackController } from './feedback.js';
import { renderRecoveryView } from './recovery.js';
import { renderAssessmentsView } from './views/assessments.js';
import { renderDashboardView } from './views/dashboard.js';
import { renderReportsView } from './views/reports.js';
import { renderSimulatorView } from './views/simulator.js';
import { renderSubjectsView } from './views/subjects.js';

export const NAVIGATION_ITEMS = Object.freeze([
  { id: 'dashboard', label: 'Visão Geral', icon: '▦', description: 'Indicadores consolidados e gráficos de desempenho' },
  { id: 'subjects', label: 'Disciplinas', icon: '◫', description: 'Cadastro, edição, critérios de aprovação e exclusão' },
  { id: 'assessments', label: 'Avaliações', icon: '✎', description: 'Registro de notas, prazos e tipos acadêmicos' },
  { id: 'simulator', label: 'Simulador', icon: '◎', description: 'Projeções hipotéticas de aprovação sem alterar dados reais' },
  { id: 'reports', label: 'Relatórios', icon: '▤', description: 'Resumo consolidado, metodologia ponderada e exportação' },
]);

export function createNexoApp(rootElement, { adapter, storageKey = STORAGE_KEY } = {}) {
  const storageAdapter = adapter ?? createBrowserStorageAdapter();
  const chartManager = createChartManager();

  let repository = null;
  let activeRoute = 'dashboard';
  let isMobileNavOpen = false;

  const viewState = {
    editingSubjectId: null,
    pendingCascadeDelete: null,
    editingAssessmentId: null,
    assessmentSubjectFilter: 'ALL',
    assessmentStatusFilter: 'ALL',
    simulatorSubjectId: null,
    lastSimulation: null,
    nextFocusSelector: null,
  };

  // Monta estrutura fixa da aplicação
  clearElement(rootElement);

  const backdrop = createElement('div', {
    className: 'sidebar-backdrop',
    on: {
      click: () => {
        isMobileNavOpen = false;
        updateMobileNav();
      },
    },
  });

  const sidebar = createElement('aside', {
    className: 'sidebar',
    attrs: { 'aria-label': 'Navegação principal' },
  });

  const brand = createElement(
    'div',
    { className: 'brand' },
    createElement('div', { className: 'brand-mark', text: 'NX', attrs: { 'aria-hidden': 'true' } }),
    createElement(
      'div',
      {},
      createElement('div', { className: 'brand-title', text: 'Nexo Academic' }),
      createElement('div', { className: 'brand-subtitle', text: 'Gestão de Desempenho' }),
    ),
  );

  const navList = createElement('ul', { className: 'nav-list' });
  const navButtons = new Map();

  for (const item of NAVIGATION_ITEMS) {
    const button = createElement(
      'button',
      {
        className: 'nav-button',
        attrs: { type: 'button', 'data-route': item.id },
        on: {
          click: () => navigate(item.id),
        },
      },
      createElement('span', { className: 'nav-icon', text: item.icon, attrs: { 'aria-hidden': 'true' } }),
      createElement('span', { text: item.label }),
    );
    navButtons.set(item.id, button);
    navList.appendChild(createElement('li', {}, button));
  }

  const sidebarFooter = createElement('div', {
    className: 'sidebar-footer',
    text: 'Persistência local · Dados exclusivamente reais',
  });

  sidebar.append(brand, navList, sidebarFooter);

  const mainArea = createElement('div', { className: 'main-area' });
  const pageTitleEl = createElement('h1', { className: 'page-title', text: 'Visão Geral' });
  const pageDescEl = createElement('p', { className: 'page-description', text: '' });

  const menuToggleBtn = createElement('button', {
    className: 'menu-toggle',
    text: '☰',
    attrs: { type: 'button', 'aria-label': 'Abrir menu de navegação', 'aria-expanded': 'false' },
    on: {
      click: () => {
        isMobileNavOpen = !isMobileNavOpen;
        updateMobileNav();
      },
    },
  });

  const topbarActions = createElement(
    'div',
    { className: 'topbar-actions' },
    createElement('button', {
      className: 'btn btn-secondary btn-sm',
      text: '+ Disciplina',
      attrs: { type: 'button' },
      on: { click: () => navigate('subjects') },
    }),
    createElement('button', {
      className: 'btn btn-primary btn-sm',
      text: '+ Avaliação',
      attrs: { type: 'button' },
      on: { click: () => navigate('assessments') },
    }),
  );

  const topbar = createElement(
    'header',
    { className: 'topbar' },
    createElement(
      'div',
      { className: 'topbar-left' },
      menuToggleBtn,
      createElement('div', {}, pageTitleEl, pageDescEl),
    ),
    topbarActions,
  );

  const feedbackRegion = createElement('div', { className: 'feedback-region' });
  const feedback = createFeedbackController(feedbackRegion);
  const viewContainer = createElement('main', {
    className: 'content-container',
    attrs: { id: 'main-content', tabindex: '-1' },
  });

  const contentWrapper = createElement('div', { className: 'content-container' });
  contentWrapper.append(feedbackRegion);

  mainArea.append(topbar, contentWrapper, viewContainer);
  rootElement.append(backdrop, sidebar, mainArea);

  function updateMobileNav() {
    sidebar.classList.toggle('is-open', isMobileNavOpen);
    backdrop.classList.toggle('is-open', isMobileNavOpen);
    menuToggleBtn.setAttribute('aria-expanded', String(isMobileNavOpen));
  }

  function updateNavigationHighlight() {
    for (const item of NAVIGATION_ITEMS) {
      const btn = navButtons.get(item.id);
      if (item.id === activeRoute) {
        btn.setAttribute('aria-current', 'page');
        pageTitleEl.textContent = item.label;
        pageDescEl.textContent = item.description;
      } else {
        btn.removeAttribute('aria-current');
      }
    }
  }

  function navigate(routeId) {
    activeRoute = routeId;
    isMobileNavOpen = false;
    viewState.nextFocusSelector = '#main-content';
    updateMobileNav();
    render();
  }

  function applyPendingFocus() {
    if (!viewState.nextFocusSelector) {
      return;
    }

    const selector = viewState.nextFocusSelector;
    viewState.nextFocusSelector = null;

    const target = rootElement.querySelector(selector);
    if (target && typeof target.focus === 'function') {
      target.focus();
    }
  }

  function ensureRepository() {
    const inspection = inspectStoredData(storageAdapter, storageKey);
    if (!inspection.valid) {
      repository = null;
      return { ok: false, inspection };
    }

    if (!repository) {
      repository = createAcademicRepository({ adapter: storageAdapter, storageKey });
    } else {
      repository.reload();
    }

    return { ok: true, inspection };
  }

  function render() {
    chartManager.destroyAll();
    updateNavigationHighlight();

    const check = ensureRepository();
    if (!check.ok) {
      pageTitleEl.textContent = 'Recuperação de Dados';
      pageDescEl.textContent = 'Proteção ativa contra sobrescrita de dados corrompidos';
      renderRecoveryView(viewContainer, {
        adapter: storageAdapter,
        storageKey,
        inspection: check.inspection,
        feedback,
        onRecovered: () => {
          repository = createAcademicRepository({ adapter: storageAdapter, storageKey });
          render();
        },
      });
      return;
    }

    const commonProps = {
      repository,
      chartManager,
      feedback,
      viewState,
      onRefresh: render,
      onNavigate: navigate,
    };

    switch (activeRoute) {
      case 'subjects':
        renderSubjectsView(viewContainer, commonProps);
        break;
      case 'assessments':
        renderAssessmentsView(viewContainer, commonProps);
        break;
      case 'simulator':
        renderSimulatorView(viewContainer, commonProps);
        break;
      case 'reports':
        renderReportsView(viewContainer, commonProps);
        break;
      case 'dashboard':
      default:
        renderDashboardView(viewContainer, commonProps);
        break;
    }

    applyPendingFocus();
  }

  function handleStorageEvent(event) {
    if (event.key === storageKey || event.key === null) {
      feedback.showWarning('Os dados foram atualizados em outra aba. Visualização sincronizada.');
      render();
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape' && isMobileNavOpen) {
      isMobileNavOpen = false;
      updateMobileNav();
    }
  }

  if (typeof globalThis.addEventListener === 'function') {
    globalThis.addEventListener('storage', handleStorageEvent);
    globalThis.addEventListener('keydown', handleKeyDown);
  }

  render();

  return {
    navigate,
    render,
    destroy() {
      chartManager.destroyAll();
      if (typeof globalThis.removeEventListener === 'function') {
        globalThis.removeEventListener('storage', handleStorageEvent);
        globalThis.removeEventListener('keydown', handleKeyDown);
      }
    },
  };
}
