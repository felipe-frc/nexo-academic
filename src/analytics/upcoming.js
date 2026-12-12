import {
  DomainValidationError,
  getAssessmentTypeLabel,
  isAssessmentCompleted,
} from '../domain/index.js';
import { assertValidDataset, normalizeReferenceDate } from './validation.js';

export const TIMELINE_CATEGORY = Object.freeze({
  PAST_PENDING: 'PENDENTE_DATA_PASSADA',
  TODAY: 'PREVISTA_HOJE',
  UPCOMING: 'FUTURA',
});

export const TIMELINE_CATEGORY_LABELS = Object.freeze({
  [TIMELINE_CATEGORY.PAST_PENDING]: 'Pendente com data passada',
  [TIMELINE_CATEGORY.TODAY]: 'Prevista para a data de referência',
  [TIMELINE_CATEGORY.UPCOMING]: 'Futura',
});

function classifyAssessmentTimeline(assessmentDate, referenceDate) {
  if (assessmentDate < referenceDate) {
    return TIMELINE_CATEGORY.PAST_PENDING;
  }

  if (assessmentDate === referenceDate) {
    return TIMELINE_CATEGORY.TODAY;
  }

  return TIMELINE_CATEGORY.UPCOMING;
}

export function getPendingAssessments(
  subjects,
  assessments,
  { referenceDate, subjectId } = {},
) {
  assertValidDataset(subjects, assessments);
  const normalizedReferenceDate = normalizeReferenceDate(referenceDate);

  const subjectMap = new Map(subjects.map((subject) => [subject.id, subject]));

  let normalizedSubjectId = null;
  if (subjectId !== undefined && subjectId !== null) {
    if (typeof subjectId !== 'string' || subjectId.trim().length === 0) {
      throw new DomainValidationError('O identificador da disciplina para filtro deve ser válido.');
    }

    normalizedSubjectId = subjectId.trim();
    if (!subjectMap.has(normalizedSubjectId)) {
      throw new DomainValidationError(
        `Disciplina com identificador "${normalizedSubjectId}" não encontrada para filtro.`,
      );
    }
  }

  const pendingItems = assessments
    .filter((assessment) => !isAssessmentCompleted(assessment))
    .filter(
      (assessment) => normalizedSubjectId === null || assessment.subjectId === normalizedSubjectId,
    )
    .sort((left, right) => {
      if (left.date !== right.date) {
        return left.date.localeCompare(right.date);
      }

      if (left.title !== right.title) {
        return left.title.localeCompare(right.title);
      }

      return left.id.localeCompare(right.id);
    })
    .map((assessment) => {
      const subject = subjectMap.get(assessment.subjectId);
      const timelineCategory = classifyAssessmentTimeline(assessment.date, normalizedReferenceDate);

      return Object.freeze({
        id: assessment.id,
        subjectId: assessment.subjectId,
        subjectName: subject.name,
        subjectColor: subject.color,
        title: assessment.title,
        type: assessment.type,
        typeLabel: getAssessmentTypeLabel(assessment.type),
        date: assessment.date,
        maxScore: assessment.maxScore,
        obtainedScore: assessment.obtainedScore,
        timelineCategory,
        timelineLabel: TIMELINE_CATEGORY_LABELS[timelineCategory],
      });
    });

  const pastPending = pendingItems.filter(
    (item) => item.timelineCategory === TIMELINE_CATEGORY.PAST_PENDING,
  );
  const today = pendingItems.filter((item) => item.timelineCategory === TIMELINE_CATEGORY.TODAY);
  const upcoming = pendingItems.filter(
    (item) => item.timelineCategory === TIMELINE_CATEGORY.UPCOMING,
  );

  return Object.freeze({
    referenceDate: normalizedReferenceDate,
    subjectId: normalizedSubjectId,
    totalPending: pendingItems.length,
    items: Object.freeze(pendingItems),
    grouped: Object.freeze({
      pastPending: Object.freeze(pastPending),
      today: Object.freeze(today),
      upcoming: Object.freeze(upcoming),
    }),
  });
}
