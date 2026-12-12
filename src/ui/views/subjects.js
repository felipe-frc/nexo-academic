import {
  DEFAULT_MIN_PASSING_POINTS,
  DEFAULT_SUBJECT_COLOR,
  DEFAULT_TOTAL_POINTS,
  calculateSubjectPerformance,
} from '../../domain/index.js';
import { STORAGE_ERROR_CODES, StorageError } from '../../storage/index.js';
import {
  clearElement,
  createColorDot,
  createElement,
  createStatusBadge,
  formatPercentage,
  formatPoints,
  parseOptionalNumber,
} from '../dom.js';

export function renderSubjectsView(container, { repository, feedback, viewState, onRefresh }) {
  clearElement(container);

  const subjects = repository.listSubjects();
  const editingSubject = viewState.editingSubjectId
    ? repository.getSubjectById(viewState.editingSubjectId)
    : null;

  // Formulário de cadastro / edição
  const formCard = createElement('section', { className: 'card' });
  formCard.append(
    createElement(
      'div',
      { className: 'card-header' },
      createElement('h2', {
        className: 'card-title text-clamp',
        text: editingSubject ? `Editar disciplina: ${editingSubject.name}` : 'Cadastrar disciplina',
        attrs: editingSubject ? { title: `Editar disciplina: ${editingSubject.name}` } : undefined,
      }),
    ),
  );

  const form = createElement('form', { attrs: { novalidate: true } });

  const nameInput = createElement('input', {
    attrs: {
      id: 'subject-name',
      name: 'name',
      type: 'text',
      required: true,
      placeholder: 'Ex.: Estruturas de Dados',
      value: editingSubject?.name ?? '',
    },
  });

  const professorInput = createElement('input', {
    attrs: {
      id: 'subject-professor',
      name: 'professor',
      type: 'text',
      placeholder: 'Opcional',
      value: editingSubject?.professor ?? '',
    },
  });

  const colorInput = createElement('input', {
    attrs: {
      id: 'subject-color',
      name: 'color',
      type: 'color',
      value: editingSubject?.color ?? DEFAULT_SUBJECT_COLOR,
    },
  });

  const totalInput = createElement('input', {
    attrs: {
      id: 'subject-total',
      name: 'totalPoints',
      type: 'number',
      step: '0.01',
      min: '0.01',
      required: true,
      value: String(editingSubject?.totalPoints ?? DEFAULT_TOTAL_POINTS),
    },
  });

  const minInput = createElement('input', {
    attrs: {
      id: 'subject-min',
      name: 'minPassingPoints',
      type: 'number',
      step: '0.01',
      min: '0.01',
      required: true,
      value: String(editingSubject?.minPassingPoints ?? DEFAULT_MIN_PASSING_POINTS),
    },
  });

  const formGrid = createElement(
    'div',
    { className: 'form-grid' },
    createElement(
      'div',
      { className: 'form-field' },
      createElement('label', { text: 'Nome da disciplina *', attrs: { for: 'subject-name' } }),
      nameInput,
    ),
    createElement(
      'div',
      { className: 'form-field' },
      createElement('label', { text: 'Professor (opcional)', attrs: { for: 'subject-professor' } }),
      professorInput,
    ),
    createElement(
      'div',
      { className: 'form-field' },
      createElement('label', { text: 'Cor de identificação', attrs: { for: 'subject-color' } }),
      colorInput,
    ),
    createElement(
      'div',
      { className: 'form-field' },
      createElement('label', { text: 'Pontuação total *', attrs: { for: 'subject-total' } }),
      totalInput,
    ),
    createElement(
      'div',
      { className: 'form-field' },
      createElement('label', { text: 'Pontuação mínima *', attrs: { for: 'subject-min' } }),
      minInput,
    ),
  );

  const actions = createElement(
    'div',
    { className: 'form-actions' },
    createElement('button', {
      className: 'btn btn-primary',
      text: editingSubject ? 'Salvar alterações' : 'Cadastrar disciplina',
      attrs: { type: 'submit' },
    }),
  );

  if (editingSubject) {
    actions.appendChild(
      createElement('button', {
        className: 'btn btn-secondary',
        text: 'Cancelar edição',
        attrs: { type: 'button' },
        on: {
          click: () => {
            viewState.editingSubjectId = null;
            onRefresh();
          },
        },
      }),
    );
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const payload = {
      name: nameInput.value,
      professor: professorInput.value,
      color: colorInput.value,
      totalPoints: parseOptionalNumber(totalInput.value),
      minPassingPoints: parseOptionalNumber(minInput.value),
    };

    try {
      if (editingSubject) {
        repository.updateSubjectRecord(editingSubject.id, payload);
        viewState.editingSubjectId = null;
        feedback.showSuccess(`Disciplina "${payload.name.trim()}" atualizada com sucesso.`);
      } else {
        const created = repository.createSubjectRecord(payload);
        feedback.showSuccess(`Disciplina "${created.name}" cadastrada com sucesso.`);
      }
      viewState.pendingCascadeDelete = null;
      onRefresh();
    } catch (error) {
      feedback.showError(error.message);
    }
  });

  form.append(formGrid, actions);
  formCard.appendChild(form);
  container.appendChild(formCard);

  // Painel de confirmação explícita de exclusão em cascata
  if (viewState.pendingCascadeDelete) {
    const { subjectId, subjectName, count } = viewState.pendingCascadeDelete;
    const confirmBox = createElement(
      'section',
      {
        className: 'confirm-box',
        attrs: {
          id: 'cascade-confirm-box',
          tabindex: '-1',
          role: 'alertdialog',
          'aria-label': 'Confirmação de exclusão em cascata',
        },
      },
      createElement('strong', {
        text: `Confirmar exclusão em cascata de "${subjectName}"`,
      }),
      createElement('p', {
        text: `Esta disciplina possui ${count} avaliação(ões) vinculada(s). Excluir a disciplina removerá permanentemente todas essas avaliações.`,
      }),
      createElement(
        'div',
        { className: 'form-actions' },
        createElement('button', {
          className: 'btn btn-danger',
          text: 'Confirmar exclusão da disciplina e avaliações',
          attrs: { type: 'button' },
          on: {
            click: () => {
              try {
                const res = repository.deleteSubjectRecord(subjectId, { cascade: true });
                viewState.pendingCascadeDelete = null;
                if (viewState.editingSubjectId === subjectId) {
                  viewState.editingSubjectId = null;
                }
                feedback.showSuccess(
                  `Disciplina "${res.deletedSubject.name}" e ${res.deletedAssessmentsCount} avaliação(ões) removidas.`,
                );
                onRefresh();
              } catch (error) {
                feedback.showError(error.message);
              }
            },
          },
        }),
        createElement('button', {
          className: 'btn btn-secondary',
          text: 'Cancelar',
          attrs: { type: 'button' },
          on: {
            click: () => {
              viewState.pendingCascadeDelete = null;
              onRefresh();
            },
          },
        }),
      ),
    );
    container.appendChild(confirmBox);
  }

  // Listagem de disciplinas
  const listCard = createElement('section', { className: 'card' });
  listCard.append(
    createElement(
      'div',
      { className: 'card-header' },
      createElement('h2', { className: 'card-title', text: 'Disciplinas cadastradas' }),
      createElement('span', { className: 'card-subtitle', text: `${subjects.length} registro(s)` }),
    ),
  );

  if (subjects.length === 0) {
    listCard.appendChild(
      createElement(
        'div',
        { className: 'empty-state' },
        createElement('p', { text: 'Nenhuma disciplina cadastrada. Utilize o formulário acima para adicionar.' }),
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
          createElement('th', { text: 'Disciplina' }),
          createElement('th', { text: 'Professor' }),
          createElement('th', { text: 'Critério (Mín / Total)' }),
          createElement('th', { text: 'Acumulado' }),
          createElement('th', { text: 'Aproveitamento' }),
          createElement('th', { text: 'Situação' }),
          createElement('th', { text: 'Ações' }),
        ),
      ),
    );

    const tbody = createElement('tbody');
    for (const subject of subjects) {
      const linked = repository.listAssessmentsBySubject(subject.id);
      const perf = calculateSubjectPerformance(subject, linked);

      tbody.appendChild(
        createElement(
          'tr',
          {},
          createElement(
            'td',
            { className: 'cell-text-wrap', attrs: { title: subject.name } },
            createColorDot(subject.color),
            createElement('strong', { className: 'text-clamp', text: subject.name }),
          ),
          createElement('td', {
            className: 'cell-text-wrap',
            text: subject.professor ?? 'Não informado',
            attrs: subject.professor ? { title: subject.professor } : undefined,
          }),
          createElement('td', {
            text: `${formatPoints(subject.minPassingPoints)} / ${formatPoints(subject.totalPoints)}`,
          }),
          createElement('td', { text: formatPoints(perf.accumulatedPoints) }),
          createElement('td', { text: formatPercentage(perf.performancePercentage) }),
          createElement('td', {}, createStatusBadge(perf.status)),
          createElement(
            'td',
            {},
            createElement(
              'div',
              { className: 'row-actions' },
              createElement('button', {
                className: 'btn btn-secondary btn-sm',
                text: 'Editar',
                attrs: { type: 'button' },
                on: {
                  click: () => {
                    viewState.editingSubjectId = subject.id;
                    viewState.pendingCascadeDelete = null;
                    viewState.nextFocusSelector = '#subject-name';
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
                      const res = repository.deleteSubjectRecord(subject.id);
                      if (viewState.editingSubjectId === subject.id) {
                        viewState.editingSubjectId = null;
                      }
                      feedback.showSuccess(`Disciplina "${res.deletedSubject.name}" excluída.`);
                      onRefresh();
                    } catch (error) {
                      if (
                        error instanceof StorageError &&
                        error.code === STORAGE_ERROR_CODES.CASCADE_CONFIRMATION_REQUIRED
                      ) {
                        viewState.pendingCascadeDelete = {
                          subjectId: subject.id,
                          subjectName: subject.name,
                          count: error.details?.linkedAssessmentsCount ?? linked.length,
                        };
                        viewState.nextFocusSelector = '#cascade-confirm-box';
                        feedback.showWarning(error.message);
                        onRefresh();
                      } else {
                        feedback.showError(error.message);
                      }
                    }
                  },
                },
              }),
            ),
          ),
        ),
      );
    }

    table.appendChild(tbody);
    listCard.appendChild(createElement('div', { className: 'table-wrapper' }, table));
  }

  container.appendChild(listCard);
}
