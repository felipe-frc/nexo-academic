import { clearElement, createColorDot, createElement, formatPoints } from './dom.js';

export function renderAnalyticsErrorFallback(container, { error, repository, onNavigate }) {
  clearElement(container);

  const subjects = repository.listSubjects();

  const card = createElement('section', {
    className: 'card',
    attrs: { role: 'alert', id: 'analytics-error-panel', tabindex: '-1' },
  });

  card.append(
    createElement(
      'div',
      { className: 'card-header' },
      createElement('h2', {
        className: 'card-title',
        text: 'Não foi possível consolidar os indicadores acadêmicos',
      }),
    ),
    createElement(
      'div',
      { className: 'notice-box danger' },
      createElement('strong', { text: 'Proteção de integridade matemática ativa: ' }),
      error?.message ?? 'A consolidação dos dados excedeu os limites seguros de cálculo.',
    ),
    createElement('p', {
      className: 'card-subtitle',
      text: 'Seus dados armazenados foram integralmente preservados e nenhum reset automático foi executado. Edite ou remova os registros com pontuações extremas para restabelecer os indicadores consolidados.',
    }),
    createElement(
      'div',
      { className: 'form-actions' },
      createElement('button', {
        className: 'btn btn-primary',
        text: 'Ir para Disciplinas',
        attrs: { type: 'button' },
        on: { click: () => onNavigate('subjects') },
      }),
      createElement('button', {
        className: 'btn btn-secondary',
        text: 'Ir para Avaliações',
        attrs: { type: 'button' },
        on: { click: () => onNavigate('assessments') },
      }),
    ),
  );

  if (subjects.length > 0) {
    const listTitle = createElement('h3', {
      className: 'card-title',
      text: `Disciplinas armazenadas (${subjects.length})`,
    });
    const list = createElement('ul', { className: 'metric-list' });
    for (const subject of subjects) {
      list.appendChild(
        createElement(
          'li',
          { className: 'metric-row' },
          createElement(
            'span',
            { className: 'text-clamp', attrs: { title: subject.name } },
            createColorDot(subject.color),
            subject.name,
          ),
          createElement('strong', {
            text: `Total: ${formatPoints(subject.totalPoints)}`,
          }),
        ),
      );
    }
    card.append(listTitle, list);
  }

  container.appendChild(card);
}
