import {
  ACADEMIC_STATUS,
  calculateSubjectPerformance,
  fromCents,
  isAssessmentCompleted,
  roundToTwoDecimals,
  safeAddCents,
  toCents,
  validateAssessmentsTotalLimit,
} from '../domain/index.js';
import { assertValidDataset } from './validation.js';

/**
 * Calcula os indicadores acadêmicos consolidados a partir dos dados reais.
 *
 * Nota metodológica: `overallWeightedPerformance` representa o aproveitamento
 * acadêmico geral ponderado pelos pontos avaliados:
 *   (soma global das notas obtidas / soma global das pontuações máximas concluídas) × 100
 * Não corresponde à média aritmética simples das médias individuais por disciplina.
 */
export function calculateAcademicIndicators(subjects, assessments) {
  assertValidDataset(subjects, assessments);

  const statusCounts = {
    [ACADEMIC_STATUS.APPROVED]: 0,
    [ACADEMIC_STATUS.IN_PROGRESS]: 0,
    [ACADEMIC_STATUS.INFEASIBLE]: 0,
    [ACADEMIC_STATUS.FAILED_BY_SCORE]: 0,
  };

  let totalObtainedCents = 0;
  let totalCompletedMaxCents = 0;

  const subjectBreakdown = subjects.map((subject) => {
    const linkedAssessments = assessments.filter(
      (assessment) => assessment.subjectId === subject.id,
    );
    const performance = calculateSubjectPerformance(subject, linkedAssessments);
    const allocation = validateAssessmentsTotalLimit(subject, linkedAssessments);

    // Acumulação global protegida por safeAddCents/toCents (BUG-SOC-002):
    // impede overflow silencioso acima de Number.MAX_SAFE_INTEGER ao somar múltiplas disciplinas.
    statusCounts[performance.status] += 1;
    totalObtainedCents = safeAddCents(totalObtainedCents, toCents(performance.accumulatedPoints));
    totalCompletedMaxCents = safeAddCents(
      totalCompletedMaxCents,
      toCents(performance.completedMaxPoints),
    );

    return Object.freeze({
      subjectId: subject.id,
      subjectName: subject.name,
      color: subject.color,
      totalPoints: subject.totalPoints,
      minPassingPoints: subject.minPassingPoints,
      allocatedPoints: allocation.allocatedPoints,
      unallocatedPoints: allocation.remainingAllocatablePoints,
      accumulatedPoints: performance.accumulatedPoints,
      completedMaxPoints: performance.completedMaxPoints,
      remainingPoints: performance.remainingPoints,
      pointsNeeded: performance.pointsNeeded,
      performancePercentage: performance.performancePercentage,
      requiredPercentageOnRemaining: performance.requiredPercentageOnRemaining,
      status: performance.status,
    });
  });

  const totalSubjects = subjects.length;
  const totalAssessments = assessments.length;
  const completedAssessments = assessments.filter(isAssessmentCompleted).length;
  const pendingAssessments = totalAssessments - completedAssessments;

  const completionPercentage =
    totalAssessments > 0 ? roundToTwoDecimals((completedAssessments / totalAssessments) * 100) : null;

  const overallWeightedPerformance =
    totalCompletedMaxCents > 0
      ? roundToTwoDecimals((totalObtainedCents / totalCompletedMaxCents) * 100)
      : null;

  const statusDistribution = Object.freeze({
    [ACADEMIC_STATUS.APPROVED]:
      totalSubjects > 0
        ? roundToTwoDecimals((statusCounts[ACADEMIC_STATUS.APPROVED] / totalSubjects) * 100)
        : null,
    [ACADEMIC_STATUS.IN_PROGRESS]:
      totalSubjects > 0
        ? roundToTwoDecimals((statusCounts[ACADEMIC_STATUS.IN_PROGRESS] / totalSubjects) * 100)
        : null,
    [ACADEMIC_STATUS.INFEASIBLE]:
      totalSubjects > 0
        ? roundToTwoDecimals((statusCounts[ACADEMIC_STATUS.INFEASIBLE] / totalSubjects) * 100)
        : null,
    [ACADEMIC_STATUS.FAILED_BY_SCORE]:
      totalSubjects > 0
        ? roundToTwoDecimals((statusCounts[ACADEMIC_STATUS.FAILED_BY_SCORE] / totalSubjects) * 100)
        : null,
  });

  return Object.freeze({
    totalSubjects,
    approvedSubjects: statusCounts[ACADEMIC_STATUS.APPROVED],
    inProgressSubjects: statusCounts[ACADEMIC_STATUS.IN_PROGRESS],
    infeasibleSubjects: statusCounts[ACADEMIC_STATUS.INFEASIBLE],
    failedSubjects: statusCounts[ACADEMIC_STATUS.FAILED_BY_SCORE],
    statusCounts: Object.freeze(statusCounts),
    statusDistribution,
    totalAssessments,
    completedAssessments,
    pendingAssessments,
    completionPercentage,
    overallWeightedPerformance,
    performanceMethodology: 'weighted_by_completed_points',
    totalAccumulatedPoints: fromCents(totalObtainedCents),
    totalCompletedMaxPoints: fromCents(totalCompletedMaxCents),
    subjectBreakdown: Object.freeze(subjectBreakdown),
  });
}
