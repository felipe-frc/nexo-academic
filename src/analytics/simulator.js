import {
  ACADEMIC_STATUS,
  ASSESSMENT_TYPES,
  DomainValidationError,
  calculateSubjectPerformance,
  createAssessment,
  hasAtMostTwoDecimals,
  isAssessmentCompleted,
  isValidFiniteNumber,
  isWithinSafeScoreRange,
  roundToTwoDecimals,
  validateAssessmentsTotalLimit,
} from '../domain/index.js';

function isApprovalMathematicallyPossible(status) {
  return status === ACADEMIC_STATUS.APPROVED || status === ACADEMIC_STATUS.IN_PROGRESS;
}

function validateSimulatedScore(score, maxAllowed, label, { allowZero = true } = {}) {
  if (!isValidFiniteNumber(score)) {
    throw new DomainValidationError(`${label} deve ser um número válido.`);
  }

  if (!isWithinSafeScoreRange(score)) {
    throw new DomainValidationError(`${label} excede o limite numérico seguro permitido.`);
  }

  if (!hasAtMostTwoDecimals(score)) {
    throw new DomainValidationError(`${label} deve ter no máximo duas casas decimais.`);
  }

  if (allowZero ? score < 0 : score <= 0) {
    throw new DomainValidationError(
      allowZero ? `${label} não pode ser negativa.` : `${label} deve ser maior que zero.`,
    );
  }

  if (score > maxAllowed) {
    throw new DomainValidationError(
      `${label} (${score}) não pode ultrapassar o limite disponível (${maxAllowed}).`,
    );
  }

  return roundToTwoDecimals(score);
}

export function getSubjectSimulationContext(subject, assessments) {
  const current = calculateSubjectPerformance(subject, assessments);
  const allocation = validateAssessmentsTotalLimit(subject, assessments);
  const pendingAssessments = assessments.filter((assessment) => !isAssessmentCompleted(assessment));

  return Object.freeze({
    subject: Object.freeze({ ...subject }),
    current: Object.freeze({
      ...current,
      isApprovalPossible: isApprovalMathematicallyPossible(current.status),
    }),
    allocatedPoints: allocation.allocatedPoints,
    unallocatedPoints: allocation.remainingAllocatablePoints,
    pendingAssessments: Object.freeze(pendingAssessments.map((item) => Object.freeze({ ...item }))),
  });
}

/**
 * Simula cenários hipotéticos de aprovação sem alterar notas reais ou persistência.
 *
 * Contrato de `options`:
 * - `pendingScores`: mapa `{ [assessmentId]: notaHipotetica }` para avaliações pendentes.
 * - `unallocatedMaxScore`: pontuação máxima hipotética de uma parcela dos pontos ainda
 *   não distribuídos (opcional; quando omitido com `unallocatedScore`, assume o total de
 *   `unallocatedPoints`).
 * - `unallocatedScore`: nota hipotética obtida sobre `unallocatedMaxScore` (ou sobre todo
 *   `unallocatedPoints` quando `unallocatedMaxScore` não for informado).
 */
export function simulateSubjectApproval(
  subject,
  assessments,
  { pendingScores = {}, unallocatedScore = null, unallocatedMaxScore = null } = {},
) {
  if (!pendingScores || typeof pendingScores !== 'object' || Array.isArray(pendingScores)) {
    throw new DomainValidationError(
      'O mapa de notas simuladas (pendingScores) deve ser um objeto válido.',
    );
  }

  const context = getSubjectSimulationContext(subject, assessments);
  const pendingMap = new Map(
    context.pendingAssessments.map((assessment) => [assessment.id, assessment]),
  );

  const normalizedPendingScores = {};
  for (const [assessmentId, score] of Object.entries(pendingScores)) {
    const targetAssessment = pendingMap.get(assessmentId);
    if (!targetAssessment) {
      const existsInSubject = assessments.some((item) => item.id === assessmentId);
      if (existsInSubject) {
        throw new DomainValidationError(
          `A avaliação "${assessmentId}" já está concluída e não pode receber nota simulada.`,
        );
      }

      throw new DomainValidationError(
        `A avaliação "${assessmentId}" não pertence a esta disciplina ou não existe.`,
      );
    }

    normalizedPendingScores[assessmentId] = validateSimulatedScore(
      score,
      targetAssessment.maxScore,
      `Nota simulada para "${targetAssessment.title}"`,
      { allowZero: true },
    );
  }

  const hasUnallocatedMax = unallocatedMaxScore !== null && unallocatedMaxScore !== undefined;
  const hasUnallocatedScore = unallocatedScore !== null && unallocatedScore !== undefined;

  if (hasUnallocatedMax && !hasUnallocatedScore) {
    throw new DomainValidationError(
      'Ao informar a pontuação máxima hipotética (unallocatedMaxScore), informe também a nota hipotética obtida (unallocatedScore).',
    );
  }

  let normalizedUnallocatedMaxScore = null;
  let normalizedUnallocatedScore = null;

  if (hasUnallocatedScore) {
    if (context.unallocatedPoints <= 0) {
      throw new DomainValidationError(
        'Não há pontos ainda não distribuídos disponíveis para simulação nesta disciplina.',
      );
    }

    normalizedUnallocatedMaxScore = hasUnallocatedMax
      ? validateSimulatedScore(
          unallocatedMaxScore,
          context.unallocatedPoints,
          'Pontuação máxima hipotética para pontos não distribuídos',
          { allowZero: false },
        )
      : context.unallocatedPoints;

    normalizedUnallocatedScore = validateSimulatedScore(
      unallocatedScore,
      normalizedUnallocatedMaxScore,
      'Nota simulada para pontos ainda não distribuídos',
      { allowZero: true },
    );
  }

  // Opera sobre uma cópia isolada das avaliações: nunca modifica notas reais nem o LocalStorage.
  const simulatedAssessments = assessments.map((assessment) => {
    if (Object.hasOwn(normalizedPendingScores, assessment.id)) {
      return createAssessment({
        ...assessment,
        obtainedScore: normalizedPendingScores[assessment.id],
      });
    }

    return assessment;
  });

  if (normalizedUnallocatedScore !== null) {
    const existingIds = new Set(simulatedAssessments.map((item) => item.id));
    let virtualId = '__simulated_unallocated__';
    while (existingIds.has(virtualId)) {
      virtualId = `${virtualId}_v`;
    }

    simulatedAssessments.push(
      createAssessment({
        id: virtualId,
        subjectId: subject.id,
        title: 'Cenário Hipotético (Pontos Não Distribuídos)',
        type: ASSESSMENT_TYPES.OTHER,
        date: '2099-12-31',
        maxScore: normalizedUnallocatedMaxScore,
        obtainedScore: normalizedUnallocatedScore,
      }),
    );
  }

  const simulatedPerformance = calculateSubjectPerformance(subject, simulatedAssessments);
  const simulated = Object.freeze({
    ...simulatedPerformance,
    isApprovalPossible: isApprovalMathematicallyPossible(simulatedPerformance.status),
  });

  const real = context.current;
  const remainingUnallocatedPoints =
    normalizedUnallocatedMaxScore !== null
      ? roundToTwoDecimals(context.unallocatedPoints - normalizedUnallocatedMaxScore)
      : context.unallocatedPoints;

  return Object.freeze({
    isHypothetical: true,
    subjectId: subject.id,
    subjectName: subject.name,
    allocatedPoints: context.allocatedPoints,
    unallocatedPoints: context.unallocatedPoints,
    remainingUnallocatedPoints,
    real,
    simulated,
    comparison: Object.freeze({
      accumulatedPointsDelta: roundToTwoDecimals(
        simulated.accumulatedPoints - real.accumulatedPoints,
      ),
      remainingPointsDelta: roundToTwoDecimals(simulated.remainingPoints - real.remainingPoints),
      pointsNeededDelta: roundToTwoDecimals(simulated.pointsNeeded - real.pointsNeeded),
      statusChanged: simulated.status !== real.status,
      becomesApproved:
        real.status !== ACADEMIC_STATUS.APPROVED && simulated.status === ACADEMIC_STATUS.APPROVED,
      becomesInfeasible:
        real.status !== ACADEMIC_STATUS.INFEASIBLE &&
        simulated.status === ACADEMIC_STATUS.INFEASIBLE,
    }),
    appliedInputs: Object.freeze({
      pendingScores: Object.freeze(normalizedPendingScores),
      unallocatedMaxScore: normalizedUnallocatedMaxScore,
      unallocatedScore: normalizedUnallocatedScore,
    }),
  });
}
