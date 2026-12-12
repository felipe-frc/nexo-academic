import { ACADEMIC_STATUS } from './constants.js';
import {
  isAssessmentCompleted,
  validateAssessment,
  validateAssessmentsTotalLimit,
  validateUniqueAssessmentIds,
} from './assessment.js';
import { validateSubject } from './subject.js';
import {
  DomainValidationError,
  fromCents,
  roundToTwoDecimals,
  safeAddCents,
  toCents,
} from './validation.js';

function assertValidAssessments(assessments) {
  if (!Array.isArray(assessments)) {
    throw new DomainValidationError('A lista de avaliações deve ser um array.');
  }

  const uniqueness = validateUniqueAssessmentIds(assessments);
  if (!uniqueness.valid) {
    throw new DomainValidationError(
      `Coleção de avaliações inválida: ${uniqueness.errors.join(' ')}`,
      uniqueness.errors,
    );
  }

  for (const assessment of assessments) {
    const validation = validateAssessment(assessment);
    if (!validation.valid) {
      throw new DomainValidationError(
        `Avaliação inválida na coleção: ${validation.errors.join(' ')}`,
        validation.errors,
      );
    }
  }
}

function assertValidSubjectAndAssessments(subject, assessments) {
  const subjectValidation = validateSubject(subject);
  if (!subjectValidation.valid) {
    throw new DomainValidationError(
      `Disciplina inválida: ${subjectValidation.errors.join(' ')}`,
      subjectValidation.errors,
    );
  }

  const limitValidation = validateAssessmentsTotalLimit(subject, assessments);
  if (!limitValidation.valid) {
    throw new DomainValidationError(
      `Conjunto de avaliações inválido: ${limitValidation.errors.join(' ')}`,
      limitValidation.errors,
    );
  }
}

export function calculateAccumulatedPoints(assessments) {
  assertValidAssessments(assessments);

  const accumulatedCents = assessments
    .filter(isAssessmentCompleted)
    .reduce((sum, assessment) => safeAddCents(sum, toCents(assessment.obtainedScore)), 0);

  return fromCents(accumulatedCents);
}

export function calculateCompletedMaxPoints(assessments) {
  assertValidAssessments(assessments);

  const completedMaxCents = assessments
    .filter(isAssessmentCompleted)
    .reduce((sum, assessment) => safeAddCents(sum, toCents(assessment.maxScore)), 0);

  return fromCents(completedMaxCents);
}

export function calculateRemainingPoints(subject, assessments) {
  assertValidSubjectAndAssessments(subject, assessments);

  const totalCents = toCents(subject.totalPoints);
  const completedMaxCents = toCents(calculateCompletedMaxPoints(assessments));

  return fromCents(totalCents - completedMaxCents);
}

export function calculatePointsNeededForApproval(subject, assessments) {
  assertValidSubjectAndAssessments(subject, assessments);

  const minPassingCents = toCents(subject.minPassingPoints);
  const accumulatedCents = toCents(calculateAccumulatedPoints(assessments));

  return fromCents(Math.max(0, minPassingCents - accumulatedCents));
}

export function calculatePerformancePercentage(assessments) {
  assertValidAssessments(assessments);

  const completedMaxPoints = calculateCompletedMaxPoints(assessments);
  if (completedMaxPoints === 0) {
    return null;
  }

  const accumulatedPoints = calculateAccumulatedPoints(assessments);
  return roundToTwoDecimals((accumulatedPoints / completedMaxPoints) * 100);
}

export function calculateRequiredPercentageOnRemaining(subject, assessments) {
  assertValidSubjectAndAssessments(subject, assessments);

  const pointsNeeded = calculatePointsNeededForApproval(subject, assessments);
  if (pointsNeeded === 0) {
    return 0;
  }

  const remainingPoints = calculateRemainingPoints(subject, assessments);
  if (remainingPoints === 0) {
    return null;
  }

  return roundToTwoDecimals((pointsNeeded / remainingPoints) * 100);
}

export function classifyAcademicStatus(subject, assessments) {
  assertValidSubjectAndAssessments(subject, assessments);

  const accumulatedPoints = calculateAccumulatedPoints(assessments);
  const remainingPoints = calculateRemainingPoints(subject, assessments);
  const pointsNeeded = calculatePointsNeededForApproval(subject, assessments);

  if (toCents(accumulatedPoints) >= toCents(subject.minPassingPoints)) {
    return ACADEMIC_STATUS.APPROVED;
  }

  if (toCents(remainingPoints) === 0) {
    return ACADEMIC_STATUS.FAILED_BY_SCORE;
  }

  if (toCents(pointsNeeded) > toCents(remainingPoints)) {
    return ACADEMIC_STATUS.INFEASIBLE;
  }

  return ACADEMIC_STATUS.IN_PROGRESS;
}

export function calculateSubjectPerformance(subject, assessments) {
  assertValidSubjectAndAssessments(subject, assessments);

  const accumulatedPoints = calculateAccumulatedPoints(assessments);
  const completedMaxPoints = calculateCompletedMaxPoints(assessments);
  const remainingPoints = calculateRemainingPoints(subject, assessments);
  const pointsNeeded = calculatePointsNeededForApproval(subject, assessments);
  const performancePercentage = calculatePerformancePercentage(assessments);
  const requiredPercentageOnRemaining = calculateRequiredPercentageOnRemaining(
    subject,
    assessments,
  );
  const status = classifyAcademicStatus(subject, assessments);

  return Object.freeze({
    totalPoints: subject.totalPoints,
    minPassingPoints: subject.minPassingPoints,
    completedMaxPoints,
    accumulatedPoints,
    remainingPoints,
    pointsNeeded,
    performancePercentage,
    requiredPercentageOnRemaining,
    status,
  });
}
