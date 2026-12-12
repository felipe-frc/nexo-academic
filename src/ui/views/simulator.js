import {
  getSubjectSimulationContext,
  simulateSubjectApproval,
} from '../../analytics/index.js';
import {
  clearElement,
  createElement,
  createStatusBadge,
  formatPercentage,
  formatPoints,
  parseOptionalNumber,
} from '../dom.js';

function createMetricList(entries) {
  const ul = createElement('ul', { className: 'metric-list' });
  for (const [label, value] of entries) {
    ul.appendChild(
      createElement(
        'li',
        { className: 'metric-row' },
        createElement('span', { className: 'card-subtitle', text: label }),
        typeof value === 'string' ? createElement('strong', { text: value }) : value,
      ),
    );
  }
  return ul;
}

export function renderSimulatorView(container, { repository, feedback, viewState, onRefresh, onNavigate }) {
  clearElement(container);

  const subjects = repository.listSubjects();

  if (subjects.length === 0) {
    container.appendChild(
      createElement(
        'section',
        { className: 'empty-state' },
        createElement('h3', { text: 'Nenhuma disciplina disponível para simulação' }),
        createElement('p', {
          text: 'Cadastre pelo menos uma disciplina para simular cenários hipotéticos de aprovação.',
        }),
        createElement('button', {
          className: 'btn btn-primary',
          text: 'Cadastrar disciplina',
          attrs: { type: 'button' },
          on: { click: () => onNavigate('subjects') },
        }),
      ),
    );
    return;
  }

  if (!viewState.simulatorSubjectId || !repository.getSubjectById(viewState.simulatorSubjectId)) {
    viewState.simulatorSubjectId = subjects[0].id;
    viewState.lastSimulation = null;
  }

  const selectedSubject = repository.getSubjectById(viewState.simulatorSubjectId);
  const subjectAssessments = repository.listAssessmentsBySubject(selectedSubject.id);
  const context = getSubjectSimulationContext(selectedSubject, subjectAssessments);

  // Aviso explícito de simulação hipotética
  container.appendChild(
    createElement(
      'div',
      { className: 'notice-box warning', attrs: { role: 'note' } },
      createElement('strong', { text: 'Modo Simulação Hipotética: ' }),
      'os valores inseridos abaixo servem apenas para projeção matemática e NÃO alteram suas notas reais nem o armazenamento local.',
    ),
  );

  // Seletor de disciplina + formulário de simulação
  const formCard = createElement('section', { className: 'card' });
  const select = createElement('select', {
    attrs: { id: 'sim-subject-select' },
    on: {
      change: (event) => {
        viewState.simulatorSubjectId = event.target.value;
        viewState.lastSimulation = null;
        onRefresh();
      },
    },
  });

  for (const subject of subjects) {
    const opt = createElement('option', { text: subject.name, attrs: { value: subject.id } });
    if (subject.id === selectedSubject.id) {
      opt.selected = true;
    }
    select.appendChild(opt);
  }

  formCard.append(
    createElement(
      'div',
      { className: 'form-field' },
      createElement('label', { text: 'Selecionar disciplina', attrs: { for: 'sim-subject-select' } }),
      select,
    ),
  );

  const form = createElement('form', { attrs: { novalidate: true } });
  const pendingInputs = new Map();

  if (context.pendingAssessments.length > 0) {
    form.appendChild(
      createElement('h3', {
        className: 'card-title',
        text: 'Notas hipotéticas em avaliações pendentes',
      }),
    );

    const pendingGrid = createElement('div', { className: 'form-grid' });
    for (const assessment of context.pendingAssessments) {
      const inputId = `sim-pending-${assessment.id}`;
      const savedVal = viewState.lastSimulation?.appliedInputs?.pendingScores?.[assessment.id];
      const input = createElement('input', {
        attrs: {
          id: inputId,
          type: 'number',
          step: '0.01',
          min: '0',
          max: String(assessment.maxScore),
          placeholder: `0 a ${assessment.maxScore}`,
          value: savedVal !== undefined ? String(savedVal) : '',
        },
      });
      pendingInputs.set(assessment.id, input);

      pendingGrid.appendChild(
        createElement(
          'div',
          { className: 'form-field' },
          createElement('label', {
            text: `${assessment.title} (máx. ${formatPoints(assessment.maxScore)})`,
            attrs: { for: inputId },
          }),
          input,
        ),
      );
    }
    form.appendChild(pendingGrid);
  } else {
    form.appendChild(
      createElement('p', {
        className: 'form-help',
        text: 'Esta disciplina não possui avaliações pendentes cadastradas.',
      }),
    );
  }

  // Pontos ainda não distribuídos
  let unallocatedMaxInput = null;
  let unallocatedScoreInput = null;

  if (context.unallocatedPoints > 0) {
    form.appendChild(
      createElement('h3', {
        className: 'card-title',
        text: `Pontos ainda não distribuídos (${formatPoints(context.unallocatedPoints)} disponíveis)`,
      }),
    );

    unallocatedMaxInput = createElement('input', {
      attrs: {
        id: 'sim-unallocated-max',
        type: 'number',
        step: '0.01',
        min: '0.01',
        max: String(context.unallocatedPoints),
        placeholder: `Opcional (padrão: ${context.unallocatedPoints})`,
        value:
          viewState.lastSimulation?.appliedInputs?.unallocatedMaxScore !== null &&
          viewState.lastSimulation?.appliedInputs?.unallocatedMaxScore !== undefined
            ? String(viewState.lastSimulation.appliedInputs.unallocatedMaxScore)
            : '',
      },
    });

    unallocatedScoreInput = createElement('input', {
      attrs: {
        id: 'sim-unallocated-score',
        type: 'number',
        step: '0.01',
        min: '0',
        max: String(context.unallocatedPoints),
        placeholder: `Nota hipotética (0 a ${context.unallocatedPoints})`,
        value:
          viewState.lastSimulation?.appliedInputs?.unallocatedScore !== null &&
          viewState.lastSimulation?.appliedInputs?.unallocatedScore !== undefined
            ? String(viewState.lastSimulation.appliedInputs.unallocatedScore)
            : '',
      },
    });

    form.appendChild(
      createElement(
        'div',
        { className: 'form-grid' },
        createElement(
          'div',
          { className: 'form-field' },
          createElement('label', {
            text: 'Pontuação máxima hipotética da nova avaliação',
            attrs: { for: 'sim-unallocated-max' },
          }),
          unallocatedMaxInput,
        ),
        createElement(
          'div',
          { className: 'form-field' },
          createElement('label', {
            text: 'Nota hipotética obtida',
            attrs: { for: 'sim-unallocated-score' },
          }),
          unallocatedScoreInput,
        ),
      ),
    );
  }

  const formActions = createElement(
    'div',
    { className: 'form-actions' },
    createElement('button', {
      className: 'btn btn-primary',
      text: 'Simular cenário',
      attrs: { type: 'submit' },
    }),
    createElement('button', {
      className: 'btn btn-secondary',
      text: 'Restaurar simulação',
      attrs: { type: 'button' },
      on: {
        click: () => {
          viewState.lastSimulation = null;
          feedback.clear();
          onRefresh();
        },
      },
    }),
  );

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const pendingScores = {};
    for (const [assessmentId, input] of pendingInputs.entries()) {
      const parsed = parseOptionalNumber(input.value);
      if (parsed !== null) {
        pendingScores[assessmentId] = parsed;
      }
    }

    const unallocatedMaxScore = unallocatedMaxInput
      ? parseOptionalNumber(unallocatedMaxInput.value)
      : null;
    const unallocatedScore = unallocatedScoreInput
      ? parseOptionalNumber(unallocatedScoreInput.value)
      : null;

    try {
      const result = simulateSubjectApproval(selectedSubject, subjectAssessments, {
        pendingScores,
        unallocatedMaxScore,
        unallocatedScore,
      });
      viewState.lastSimulation = result;
      viewState.nextFocusSelector = '#simulation-results';
      feedback.showSuccess('Cenário hipotético calculado. Nenhum dado real foi alterado.');
      onRefresh();
    } catch (error) {
      feedback.showError(error.message);
    }
  });

  form.appendChild(formActions);
  formCard.appendChild(form);
  container.appendChild(formCard);

  // Comparativo Real vs. Simulado
  const comparisonGrid = createElement('section', { className: 'comparison-grid' });

  const realCard = createElement(
    'article',
    { className: 'card' },
    createElement(
      'div',
      { className: 'card-header' },
      createElement('h2', { className: 'card-title', text: 'Situação Real (Persistida)' }),
      createStatusBadge(context.current.status),
    ),
    createMetricList([
      ['Pontos obtidos', formatPoints(context.current.accumulatedPoints)],
      ['Pontos restantes', formatPoints(context.current.remainingPoints)],
      ['Pontos ainda não distribuídos', formatPoints(context.unallocatedPoints)],
      ['Pontos necessários para aprovação', formatPoints(context.current.pointsNeeded)],
      ['Percentual necessário nos restantes', formatPercentage(context.current.requiredPercentageOnRemaining)],
      ['Aprovação matematicamente possível?', context.current.isApprovalPossible ? 'Sim' : 'Não'],
    ]),
  );

  const simCard = createElement('article', {
    className: 'card',
    attrs: { id: 'simulation-results', tabindex: '-1' },
  });
  const sim = viewState.lastSimulation;

  if (sim && sim.subjectId === selectedSubject.id) {
    simCard.append(
      createElement(
        'div',
        { className: 'card-header' },
        createElement('h2', { className: 'card-title', text: 'Cenário Simulado (Hipotético)' }),
        createStatusBadge(sim.simulated.status),
      ),
      createMetricList([
        [
          'Pontos obtidos (simulado)',
          `${formatPoints(sim.simulated.accumulatedPoints)} (${sim.comparison.accumulatedPointsDelta >= 0 ? '+' : ''}${formatPoints(sim.comparison.accumulatedPointsDelta)})`,
        ],
        ['Pontos restantes (simulado)', formatPoints(sim.simulated.remainingPoints)],
        ['Pontos não distribuídos restantes', formatPoints(sim.remainingUnallocatedPoints)],
        ['Pontos necessários (simulado)', formatPoints(sim.simulated.pointsNeeded)],
        [
          'Percentual necessário nos restantes',
          formatPercentage(sim.simulated.requiredPercentageOnRemaining),
        ],
        ['Aprovação matematicamente possível?', sim.simulated.isApprovalPossible ? 'Sim' : 'Não'],
      ]),
    );
  } else {
    simCard.append(
      createElement(
        'div',
        { className: 'card-header' },
        createElement('h2', { className: 'card-title', text: 'Cenário Simulado (Hipotético)' }),
      ),
      createElement(
        'div',
        { className: 'empty-state' },
        createElement('p', {
          text: 'Informe notas hipotéticas acima e clique em "Simular cenário" para comparar com sua situação real.',
        }),
      ),
    );
  }

  comparisonGrid.append(realCard, simCard);
  container.appendChild(comparisonGrid);
}
