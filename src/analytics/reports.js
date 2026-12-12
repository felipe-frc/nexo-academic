import {
  ACADEMIC_STATUS,
  DomainValidationError,
  calculateSubjectPerformance,
  getAssessmentTypeLabel,
  isAssessmentCompleted,
  roundToTwoDecimals,
  validateAssessmentsTotalLimit,
} from '../domain/index.js';
import { calculateAcademicIndicators } from './indicators.js';
import { getPendingAssessments } from './upcoming.js';
import { assertValidDataset, normalizeReferenceDate } from './validation.js';

export const ACADEMIC_STATUS_ORDER = Object.freeze([
  ACADEMIC_STATUS.APPROVED,
  ACADEMIC_STATUS.IN_PROGRESS,
  ACADEMIC_STATUS.INFEASIBLE,
  ACADEMIC_STATUS.FAILED_BY_SCORE,
]);

export const ACADEMIC_STATUS_LABELS = Object.freeze({
  [ACADEMIC_STATUS.APPROVED]: 'Aprovado',
  [ACADEMIC_STATUS.IN_PROGRESS]: 'Em andamento',
  [ACADEMIC_STATUS.INFEASIBLE]: 'Aprovação inviável',
  [ACADEMIC_STATUS.FAILED_BY_SCORE]: 'Reprovado por pontuação',
});

export function generateSubjectReport(subject, assessments, { referenceDate } = {}) {
  assertValidDataset([subject], assessments);
  const normalizedReferenceDate = normalizeReferenceDate(referenceDate);

  const performance = calculateSubjectPerformance(subject, assessments);
  const allocation = validateAssessmentsTotalLimit(subject, assessments);
  const pending = getPendingAssessments([subject], assessments, {
    referenceDate: normalizedReferenceDate,
  });

  const completedAssessments = assessments
    .filter(isAssessmentCompleted)
    .sort((left, right) => left.date.localeCompare(right.date))
    .map((assessment) =>
      Object.freeze({
        id: assessment.id,
        title: assessment.title,
        type: assessment.type,
        typeLabel: getAssessmentTypeLabel(assessment.type),
        date: assessment.date,
        maxScore: assessment.maxScore,
        obtainedScore: assessment.obtainedScore,
        performancePercentage: roundToTwoDecimals(
          (assessment.obtainedScore / assessment.maxScore) * 100,
        ),
      }),
    );

  const chartData = Object.freeze({
    pointsBreakdown: Object.freeze({
      unit: 'points',
      labels: Object.freeze(['Pontos Obtidos', 'Pontos Perdidos', 'Pontos Restantes']),
      datasets: Object.freeze([
        Object.freeze({
          label: subject.name,
          data: Object.freeze([
            performance.accumulatedPoints,
            roundToTwoDecimals(performance.completedMaxPoints - performance.accumulatedPoints),
            performance.remainingPoints,
          ]),
        }),
      ]),
    }),
  });

  return Object.freeze({
    isHypothetical: false,
    referenceDate: normalizedReferenceDate,
    subject: Object.freeze({ ...subject }),
    performance: Object.freeze({
      ...performance,
      statusLabel: ACADEMIC_STATUS_LABELS[performance.status],
    }),
    allocation: Object.freeze({
      allocatedPoints: allocation.allocatedPoints,
      unallocatedPoints: allocation.remainingAllocatablePoints,
    }),
    completedAssessments: Object.freeze(completedAssessments),
    pendingAssessments: pending,
    chartData,
  });
}

export function generateConsolidatedReport(subjects, assessments, { referenceDate } = {}) {
  assertValidDataset(subjects, assessments);
  const normalizedReferenceDate = normalizeReferenceDate(referenceDate);

  const indicators = calculateAcademicIndicators(subjects, assessments);
  const pendingAssessments = getPendingAssessments(subjects, assessments, {
    referenceDate: normalizedReferenceDate,
  });

  const subjectReports = subjects.map((subject) => {
    const linked = assessments.filter((assessment) => assessment.subjectId === subject.id);
    return generateSubjectReport(subject, linked, { referenceDate: normalizedReferenceDate });
  });

  const charts = Object.freeze({
    statusDistribution: Object.freeze({
      unit: 'count',
      labels: Object.freeze(ACADEMIC_STATUS_ORDER.map((status) => ACADEMIC_STATUS_LABELS[status])),
      datasets: Object.freeze([
        Object.freeze({
          label: 'Disciplinas por situação acadêmica',
          data: Object.freeze(ACADEMIC_STATUS_ORDER.map((status) => indicators.statusCounts[status])),
        }),
      ]),
    }),
    pointsBySubject: Object.freeze({
      unit: 'points',
      labels: Object.freeze(indicators.subjectBreakdown.map((item) => item.subjectName)),
      datasets: Object.freeze([
        Object.freeze({
          label: 'Pontos obtidos',
          data: Object.freeze(indicators.subjectBreakdown.map((item) => item.accumulatedPoints)),
        }),
        Object.freeze({
          label: 'Pontos restantes',
          data: Object.freeze(indicators.subjectBreakdown.map((item) => item.remainingPoints)),
        }),
        Object.freeze({
          label: 'Pontos necessários para aprovação',
          data: Object.freeze(indicators.subjectBreakdown.map((item) => item.pointsNeeded)),
        }),
      ]),
    }),
    performanceBySubject: Object.freeze({
      unit: 'percentage',
      labels: Object.freeze(indicators.subjectBreakdown.map((item) => item.subjectName)),
      datasets: Object.freeze([
        Object.freeze({
          label: 'Aproveitamento (%)',
          data: Object.freeze(
            indicators.subjectBreakdown.map((item) => item.performancePercentage),
          ),
        }),
      ]),
    }),
  });

  return Object.freeze({
    isHypothetical: false,
    referenceDate: normalizedReferenceDate,
    summary: indicators,
    subjects: Object.freeze(subjectReports),
    pendingAssessments,
    charts,
  });
}

export function generateReportFromRepository(repository, options = {}) {
  if (!repository || typeof repository !== 'object' || typeof repository.getSnapshot !== 'function') {
    throw new DomainValidationError(
      'Repositório inválido: é obrigatório fornecer um objeto com o método getSnapshot().',
    );
  }

  const snapshot = repository.getSnapshot();
  if (
    !snapshot ||
    typeof snapshot !== 'object' ||
    Array.isArray(snapshot) ||
    !Array.isArray(snapshot.subjects) ||
    !Array.isArray(snapshot.assessments)
  ) {
    throw new DomainValidationError(
      'Snapshot inválido retornado pelo repositório: "subjects" e "assessments" devem ser arrays.',
    );
  }

  return generateConsolidatedReport(snapshot.subjects, snapshot.assessments, options);
}
