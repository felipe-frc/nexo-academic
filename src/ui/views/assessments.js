import {
  ALLOWED_ASSESSMENT_TYPES,
  ASSESSMENT_TYPE_LABELS,
  getAssessmentTypeLabel,
  isAssessmentCompleted,
} from '../../domain/index.js';
import {
  TIMELINE_CATEGORY,
  formatLocalCalendarDate,
  getPendingAssessments,
} from '../../analytics/index.js';
import {
  clearElement,
  createColorDot,
  createElement,
  formatDateBr,
  formatPoints,
  getTimelineMeta,
  parseOptionalNumber,
} from '../dom.js';

export function renderAssessmentsView(container, { repository, feedback, viewState, onRefresh, onNavigate }) {
  clearElement(container);

  const subjects = repository.listSubjects();
  const assessments = repository.listAssessments();

  if (subjects.length === 0) {
    container.appendChild(
      createElement(
        'section',
        { className: 'empty-state' },
        createElement('h3', { text: 'Cadastre uma disciplina antes de criar avaliações' }),
        createElement('p', {
          text: 'Toda avaliação precisa estar vinculada a uma disciplina existente.',
        }),
        createElement('button', {
          className: 'btn btn-primary',
          text: 'Ir para Disciplinas',
          attrs: { type: 'button' },
          on: { click: () => onNavigate('subjects') },
        }),
      ),
    );
    return;
  }

  const subjectMap = new Map(subjects.map((subject) => [subject.id, subject]));
  const pendingInfo = getPendingAssessments(subjects, assessments);
  const pendingById = new Map(pendingInfo.items.map((item) => [item.id, item]));

  const editingAssessment = viewState.editingAssessmentId
    ? repository.getAssessmentById(viewState.editingAssessmentId)
    : null;

  // Formulário de cadastro / edição
  const formCard = createElement('section', { className: 'card' });
  formCard.append(
    createElement(
      'div',
      { className: 'card-header' },
      createElement('h2', {
        className: 'card-title text-clamp',
        text: editingAssessment
          ? `Editar avaliação: ${editingAssessment.title}`
          : 'Cadastrar avaliação',
        attrs: editingAssessment ? { title: `Editar avaliação: ${editingAssessment.title}` } : undefined,
      }),
    ),
  );

  const form = createElement('form', { attrs: { novalidate: true } });

  const subjectSelect = createElement('select', {
    attrs: { id: 'assessment-subject', name: 'subjectId', required: true },
  });
  for (const subject of subjects) {
    const option = createElement('option', {
      text: subject.name,
      attrs: { value: subject.id },
    });
    if (editingAssessment && editingAssessment.subjectId === subject.id) {
      option.selected = true;
    }
    subjectSelect.appendChild(option);
  }

  const titleInput = createElement('input', {
    attrs: {
      id: 'assessment-title',
      name: 'title',
      type: 'text',
      required: true,
      placeholder: 'Ex.: Prova 1',
      value: editingAssessment?.title ?? '',
    },
  });

  const typeSelect = createElement('select', {
    attrs: { id: 'assessment-type', name: 'type', required: true },
  });
  for (const type of ALLOWED_ASSESSMENT_TYPES) {
    const option = createElement('option', {
      text: ASSESSMENT_TYPE_LABELS[type],
      attrs: { value: type },
    });
    if (editingAssessment && editingAssessment.type === type) {
      option.selected = true;
    }
    typeSelect.appendChild(option);
  }

  const dateInput = createElement('input', {
    attrs: {
      id: 'assessment-date',
      name: 'date',
      type: 'date',
      required: true,
      value: editingAssessment?.date ?? formatLocalCalendarDate(),
    },
  });

  const maxScoreInput = createElement('input', {
    attrs: {
      id: 'assessment-max',
      name: 'maxScore',
      type: 'number',
      step: '0.01',
      min: '0.01',
      required: true,
      placeholder: 'Ex.: 30',
      value: editingAssessment ? String(editingAssessment.maxScore) : '',
    },
  });

  const obtainedScoreInput = createElement('input', {
    attrs: {
      id: 'assessment-obtained',
      name: 'obtainedScore',
      type: 'number',
      step: '0.01',
      min: '0',
      placeholder: 'Vazio = pendente (0 = nota zero)',
      value:
        editingAssessment && editingAssessment.obtainedScore !== null
          ? String(editingAssessment.obtainedScore)
          : '',
    },
  });

  const formGrid = createElement(
    'div',
    { className: 'form-grid' },
    createElement(
      'div',
      { className: 'form-field' },
      createElement('label', { text: 'Disciplina *', attrs: { for: 'assessment-subject' } }),
      subjectSelect,
    ),
    createElement(
      'div',
      { className: 'form-field' },
      createElement('label', { text: 'Título *', attrs: { for: 'assessment-title' } }),
      titleInput,
    ),
    createElement(
      'div',
      { className: 'form-field' },
      createElement('label', { text: 'Tipo acadêmico *', attrs: { for: 'assessment-type' } }),
      typeSelect,
    ),
    createElement(
      'div',
      { className: 'form-field' },
      createElement('label', { text: 'Data *', attrs: { for: 'assessment-date' } }),
      dateInput,
    ),
    createElement(
      'div',
      { className: 'form-field' },
      createElement('label', { text: 'Pontuação máxima *', attrs: { for: 'assessment-max' } }),
      maxScoreInput,
    ),
    createElement(
      'div',
      { className: 'form-field' },
      createElement('label', { text: 'Nota obtida (opcional)', attrs: { for: 'assessment-obtained' } }),
      obtainedScoreInput,
      createElement('span', {
        className: 'form-help',
        text: 'Deixe em branco para pendente. Informe 0 para avaliação concluída com nota zero.',
      }),
    ),
  );

  const actions = createElement(
    'div',
    { className: 'form-actions' },
    createElement('button', {
      className: 'btn btn-primary',
      text: editingAssessment ? 'Salvar alterações' : 'Cadastrar avaliação',
      attrs: { type: 'submit' },
    }),
  );

  if (editingAssessment) {
    actions.appendChild(
      createElement('button', {
        className: 'btn btn-secondary',
        text: 'Cancelar edição',
        attrs: { type: 'button' },
        on: {
          click: () => {
            viewState.editingAssessmentId = null;
            onRefresh();
          },
        },
      }),
    );
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const payload = {
      subjectId: subjectSelect.value,
      title: titleInput.value,
      type: typeSelect.value,
      date: dateInput.value,
      maxScore: parseOptionalNumber(maxScoreInput.value),
      obtainedScore: parseOptionalNumber(obtainedScoreInput.value),
    };

    try {
      if (editingAssessment) {
        repository.updateAssessmentRecord(editingAssessment.id, payload);
        viewState.editingAssessmentId = null;
        feedback.showSuccess(`Avaliação "${payload.title.trim()}" atualizada com sucesso.`);
      } else {
        const created = repository.createAssessmentRecord(payload);
        feedback.showSuccess(`Avaliação "${created.title}" cadastrada com sucesso.`);
      }
      onRefresh();
    } catch (error) {
      feedback.showError(error.message);
    }
  });

  form.append(formGrid, actions);
  formCard.appendChild(form);
  container.appendChild(formCard);

  // Filtros e listagem
  const listCard = createElement('section', { className: 'card' });
  listCard.append(
    createElement(
      'div',
      { className: 'card-header' },
      createElement('h2', { className: 'card-title', text: 'Avaliações registradas' }),
      createElement('span', {
        className: 'card-subtitle',
        text: `${assessments.length} registro(s) no total`,
      }),
    ),
  );

  const filterSubjectSelect = createElement('select', {
    attrs: { id: 'filter-assessment-subject' },
    on: {
      change: (event) => {
        viewState.assessmentSubjectFilter = event.target.value;
        onRefresh();
      },
    },
  });
  filterSubjectSelect.appendChild(
    createElement('option', { text: 'Todas as disciplinas', attrs: { value: 'ALL' } }),
  );
  for (const subject of subjects) {
    const opt = createElement('option', { text: subject.name, attrs: { value: subject.id } });
    if (viewState.assessmentSubjectFilter === subject.id) {
      opt.selected = true;
    }
    filterSubjectSelect.appendChild(opt);
  }

  const filterStatusSelect = createElement('select', {
    attrs: { id: 'filter-assessment-status' },
    on: {
      change: (event) => {
        viewState.assessmentStatusFilter = event.target.value;
        onRefresh();
      },
    },
  });
  const statusOptions = [
    ['ALL', 'Todas as situações'],
    ['COMPLETED', 'Concluídas'],
    ['PENDING', 'Todas pendentes'],
    [TIMELINE_CATEGORY.PAST_PENDING, 'Pendentes com data passada'],
    [TIMELINE_CATEGORY.TODAY, 'Previstas para hoje'],
    [TIMELINE_CATEGORY.UPCOMING, 'Futuras'],
  ];
  for (const [val, label] of statusOptions) {
    const opt = createElement('option', { text: label, attrs: { value: val } });
    if (viewState.assessmentStatusFilter === val) {
      opt.selected = true;
    }
    filterStatusSelect.appendChild(opt);
  }

  const filterBar = createElement(
    'div',
    { className: 'filter-bar' },
    createElement(
      'div',
      { className: 'form-field' },
      createElement('label', { text: 'Filtrar por disciplina', attrs: { for: 'filter-assessment-subject' } }),
      filterSubjectSelect,
    ),
    createElement(
      'div',
      { className: 'form-field' },
      createElement('label', { text: 'Filtrar por situação', attrs: { for: 'filter-assessment-status' } }),
      filterStatusSelect,
    ),
  );
  listCard.appendChild(filterBar);

  const filtered = assessments
    .filter((item) => {
      if (
        viewState.assessmentSubjectFilter !== 'ALL' &&
        item.subjectId !== viewState.assessmentSubjectFilter
      ) {
        return false;
      }

      const completed = isAssessmentCompleted(item);
      if (viewState.assessmentStatusFilter === 'COMPLETED') {
        return completed;
      }
      if (viewState.assessmentStatusFilter === 'PENDING') {
        return !completed;
      }
      if (
        viewState.assessmentStatusFilter === TIMELINE_CATEGORY.PAST_PENDING ||
        viewState.assessmentStatusFilter === TIMELINE_CATEGORY.TODAY ||
        viewState.assessmentStatusFilter === TIMELINE_CATEGORY.UPCOMING
      ) {
        return pendingById.get(item.id)?.timelineCategory === viewState.assessmentStatusFilter;
      }

      return true;
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  if (filtered.length === 0) {
    listCard.appendChild(
      createElement(
        'div',
        { className: 'empty-state' },
        createElement('p', { text: 'Nenhuma avaliação encontrada para os filtros selecionados.' }),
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
          createElement('th', { text: 'Tipo' }),
          createElement('th', { text: 'Data' }),
          createElement('th', { text: 'Nota / Máximo' }),
          createElement('th', { text: 'Situação' }),
          createElement('th', { text: 'Ações' }),
        ),
      ),
    );

    const tbody = createElement('tbody');
    for (const assessment of filtered) {
      const subject = subjectMap.get(assessment.subjectId);
      const completed = isAssessmentCompleted(assessment);
      const pendingMeta = pendingById.get(assessment.id);

      let statusBadge;
      if (completed) {
        statusBadge = createElement('span', {
          className: assessment.obtainedScore === 0 ? 'badge badge-danger' : 'badge badge-success',
          text:
            assessment.obtainedScore === 0
              ? '✓ Concluída (Nota zero)'
              : '✓ Concluída',
        });
      } else {
        const meta = getTimelineMeta(pendingMeta?.timelineCategory);
        statusBadge = createElement('span', {
          className: `badge ${meta.badgeClass}`,
          text: `${meta.symbol} ${pendingMeta?.timelineLabel ?? 'Pendente'}`,
        });
      }

      // Formulário inline para registrar/atualizar nota
      const quickScoreInput = createElement('input', {
        className: 'inline-score-input',
        attrs: {
          type: 'number',
          step: '0.01',
          min: '0',
          max: String(assessment.maxScore),
          placeholder: 'Nota',
          'aria-label': `Nota para ${assessment.title}`,
          value: completed ? String(assessment.obtainedScore) : '',
        },
      });

      const quickScoreForm = createElement(
        'form',
        {
          className: 'inline-score-form',
          on: {
            submit: (event) => {
              event.preventDefault();
              try {
                const parsed = parseOptionalNumber(quickScoreInput.value);
                repository.recordAssessmentScore(assessment.id, parsed);
                feedback.showSuccess(`Nota de "${assessment.title}" salva com sucesso.`);
                onRefresh();
              } catch (error) {
                feedback.showError(error.message);
              }
            },
          },
        },
        quickScoreInput,
        createElement('button', {
          className: 'btn btn-primary btn-sm',
          text: 'Salvar nota',
          attrs: { type: 'submit' },
        }),
      );

      const actionButtons = createElement('div', { className: 'row-actions' }, quickScoreForm);

      if (completed) {
        actionButtons.appendChild(
          createElement('button', {
            className: 'btn btn-secondary btn-sm',
            text: 'Marcar pendente',
            attrs: { type: 'button' },
            on: {
              click: () => {
                try {
                  repository.markAssessmentAsPending(assessment.id);
                  feedback.showSuccess(`Avaliação "${assessment.title}" alterada para pendente.`);
                  onRefresh();
                } catch (error) {
                  feedback.showError(error.message);
                }
              },
            },
          }),
        );
      }

      actionButtons.append(
        createElement('button', {
          className: 'btn btn-secondary btn-sm',
          text: 'Editar',
          attrs: { type: 'button' },
          on: {
            click: () => {
              viewState.editingAssessmentId = assessment.id;
              viewState.nextFocusSelector = '#assessment-title';
              onRefresh();
            },
          },
        }),
        createElement('button', {
          className: 'btn btn-danger btn-sm',
          text: 'Excluir',
          attrs: { type: 'button' },
          on: {
            click: () => {
              try {
                repository.deleteAssessmentRecord(assessment.id);
                if (viewState.editingAssessmentId === assessment.id) {
                  viewState.editingAssessmentId = null;
                }
                feedback.showSuccess(`Avaliação "${assessment.title}" excluída.`);
                onRefresh();
              } catch (error) {
                feedback.showError(error.message);
              }
            },
          },
        }),
      );

      tbody.appendChild(
        createElement(
          'tr',
          {},
          createElement('td', {}, createElement('strong', { text: assessment.title })),
          createElement(
            'td',
            {},
            subject ? createColorDot(subject.color) : null,
            subject?.name ?? assessment.subjectId,
          ),
          createElement('td', { text: getAssessmentTypeLabel(assessment.type) ?? assessment.type }),
          createElement('td', { text: formatDateBr(assessment.date) }),
          createElement('td', {
            text: completed
              ? `${formatPoints(assessment.obtainedScore)} / ${formatPoints(assessment.maxScore)}`
              : `Pendente / ${formatPoints(assessment.maxScore)}`,
          }),
          createElement('td', {}, statusBadge),
          createElement('td', {}, actionButtons),
        ),
      );
    }

    table.appendChild(tbody);
    listCard.appendChild(createElement('div', { className: 'table-wrapper' }, table));
  }

  container.appendChild(listCard);
}
