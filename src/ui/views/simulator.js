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

// Gera uma assinatura determinística do estado real da disciplina e suas avaliações
// para detectar mudanças desde a última simulação (QA-FIND-002).
export function computeSubjectSimulationSignature(subject, assessments) {
  if (!subject) {
    return null;
  }

  const sortedAssessments = [...assessments]
    .map((item) => ({
      id: item.id,
      subjectId: item.subjectId,
      maxScore: item.maxScore,
      obtainedScore: item.obtainedScore,
      title: item.title,
      date: item.date,
    }))
    .sort((left, right) => left.id.localeCompare(right.id));

  return JSON.stringify({
    subject: {
      id: subject.id,
      totalPoints: subject.totalPoints,
      minPassingPoints: subject.minPassingPoints,
    },
    assessments: sortedAssessments,
  });
}

// Reconcilia resultados hipotéticos quando os dados reais mudam: recalcula automaticamente
// se os inputs continuarem válidos ou invalida a simulação caso contrário, sem alterar o LocalStorage.
export function reconcileSimulationState(simulationRecord, subject, assessments) {
  if (!simulationRecord || !subject || simulationRecord.subjectId !== subject.id) {
    return { record: null, status: 'none', notice: null };
  }

  const currentSignature = computeSubjectSimulationSignature(subject, assessments);
  if (simulationRecord.sourceSignature === currentSignature) {
    return { record: simulationRecord, status: 'fresh', notice: null };
  }

  // Dados reais foram alterados desde a última simulação: tenta recalcular com os mesmos inputs
  try {
    const recalculated = simulateSubjectApproval(subject, assessments, {
      pendingScores: simulationRecord.result.appliedInputs.pendingScores,
      unallocatedMaxScore: simulationRecord.result.appliedInputs.unallocatedMaxScore,
      unallocatedScore: simulationRecord.result.appliedInputs.unallocatedScore,
    });

    return {
      record: Object.freeze({
        subjectId: subject.id,
        sourceSignature: currentSignature,
        result: recalculated,
      }),
      status: 'recalculated',
      notice:
        'Os dados reais desta disciplina foram atualizados. O cenário hipotético foi recalculado automaticamente com base no estado atual.',
    };
  } catch {
    return {
      record: null,
      status: 'invalidated',
      notice:
        'Os dados reais desta disciplina mudaram e o cenário simulado anterior não é mais compatível. Informe novos valores para simular novamente.',
    };
  }
}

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
    viewState.lastSimulation = null;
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

  // Reconcilia simulação armazenada em memória contra o estado real mais recente
  const reconciliation = reconcileSimulationState(
    viewState.lastSimulation,
    selectedSubject,
    subjectAssessments,
  );
  viewState.lastSimulation = reconciliation.record;

  // Aviso explícito de simulação hipotética
  container.appendChild(
    createElement(
      'div',
      { className: 'notice-box warning', attrs: { role: 'note' } },
      createElement('strong', { text: 'Modo Simulação Hipotética: ' }),
      'os valores inseridos abaixo servem apenas para projeção matemática e NÃO alteram suas notas reais nem o armazenamento local.',
    ),
  );

  if (reconciliation.notice) {
    container.appendChild(
      createElement(
        'div',
        {
          className: 'notice-box',
          attrs: { role: 'status', id: 'simulation-sync-notice' },
        },
        createElement('strong', {
          text:
            reconciliation.status === 'recalculated'
              ? 'Simulação atualizada: '
              : 'Simulação invalidada: ',
        }),
        reconciliation.notice,
      ),
    );
  }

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
  const activeSimResult = viewState.lastSimulation?.result ?? null;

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
      const savedVal = activeSimResult?.appliedInputs?.pendingScores?.[assessment.id];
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
          activeSimResult?.appliedInputs?.unallocatedMaxScore !== null &&
          activeSimResult?.appliedInputs?.unallocatedMaxScore !== undefined
            ? String(activeSimResult.appliedInputs.unallocatedMaxScore)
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
          activeSimResult?.appliedInputs?.unallocatedScore !== null &&
          activeSimResult?.appliedInputs?.unallocatedScore !== undefined
            ? String(activeSimResult.appliedInputs.unallocatedScore)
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
      viewState.lastSimulation = Object.freeze({
        subjectId: selectedSubject.id,
        sourceSignature: computeSubjectSimulationSignature(selectedSubject, subjectAssessments),
        result,
      });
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

  if (activeSimResult && activeSimResult.subjectId === selectedSubject.id) {
    simCard.append(
      createElement(
        'div',
        { className: 'card-header' },
        createElement('h2', { className: 'card-title', text: 'Cenário Simulado (Hipotético)' }),
        createStatusBadge(activeSimResult.simulated.status),
      ),
      createMetricList([
        [
          'Pontos obtidos (simulado)',
          `${formatPoints(activeSimResult.simulated.accumulatedPoints)} (${activeSimResult.comparison.accumulatedPointsDelta >= 0 ? '+' : ''}${formatPoints(activeSimResult.comparison.accumulatedPointsDelta)})`,
        ],
        ['Pontos restantes (simulado)', formatPoints(activeSimResult.simulated.remainingPoints)],
        ['Pontos não distribuídos restantes', formatPoints(activeSimResult.remainingUnallocatedPoints)],
        ['Pontos necessários (simulado)', formatPoints(activeSimResult.simulated.pointsNeeded)],
        [
          'Percentual necessário nos restantes',
          formatPercentage(activeSimResult.simulated.requiredPercentageOnRemaining),
        ],
        [
          'Aprovação matematicamente possível?',
          activeSimResult.simulated.isApprovalPossible ? 'Sim' : 'Não',
        ],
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
