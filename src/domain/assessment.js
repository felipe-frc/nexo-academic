import { ASSESSMENT_TYPE_LABELS } from './constants.js';
import {
  DomainValidationError,
  fromCents,
  generateId,
  roundToTwoDecimals,
  safeAddCents,
  toCents,
  validateAssessmentType,
  validateIsoDate,
  validateRequiredString,
  validateScoreNumber,
} from './validation.js';
import { validateSubject } from './subject.js';

// Diferencia avaliação concluída (inclusive com nota 0) de pendente (obtainedScore === null).
export function isAssessmentCompleted(assessment) {
  return Boolean(assessment) && assessment.obtainedScore !== null;
}

export function getAssessmentTypeLabel(type) {
  if (typeof type !== 'string') {
    return null;
  }

  return ASSESSMENT_TYPE_LABELS[type.trim()] ?? null;
}

export function validateAssessment(data) {
  const errors = [];

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return {
      valid: false,
      errors: ['Os dados da avaliação devem ser um objeto válido.'],
    };
  }

  if (data.id !== undefined) {
    const idError = validateRequiredString(data.id, 'Identificador da avaliação');
    if (idError) {
      errors.push(idError);
    }
  }

  const subjectIdError = validateRequiredString(data.subjectId, 'Identificador da disciplina');
  if (subjectIdError) {
    errors.push(subjectIdError);
  }

  const titleError = validateRequiredString(data.title, 'Título da avaliação');
  if (titleError) {
    errors.push(titleError);
  }

  const typeError = validateAssessmentType(data.type, 'Tipo de avaliação');
  if (typeError) {
    errors.push(typeError);
  }

  const dateError = validateIsoDate(data.date, 'Data da avaliação');
  if (dateError) {
    errors.push(dateError);
  }

  const maxScoreError = validateScoreNumber(data.maxScore, 'Pontuação máxima', {
    allowZero: false,
  });
  if (maxScoreError) {
    errors.push(maxScoreError);
  }

  const obtainedScore = data.obtainedScore === undefined ? null : data.obtainedScore;
  if (obtainedScore !== null) {
    const obtainedScoreError = validateScoreNumber(obtainedScore, 'Nota obtida', {
      allowZero: true,
      max: maxScoreError ? Infinity : data.maxScore,
    });
    if (obtainedScoreError) {
      errors.push(obtainedScoreError);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function createAssessment(data) {
  const validation = validateAssessment(data);
  if (!validation.valid) {
    throw new DomainValidationError(
      `Avaliação inválida: ${validation.errors.join(' ')}`,
      validation.errors,
    );
  }

  const obtainedScore =
    data.obtainedScore === undefined || data.obtainedScore === null
      ? null
      : roundToTwoDecimals(data.obtainedScore);

  return Object.freeze({
    id: data.id !== undefined ? data.id.trim() : generateId(),
    subjectId: data.subjectId.trim(),
    title: data.title.trim(),
    type: data.type.trim(),
    date: data.date.trim(),
    maxScore: roundToTwoDecimals(data.maxScore),
    obtainedScore,
  });
}

// Garante que uma coleção não contenha IDs repetidos, evitando contagem duplicada de notas.
export function validateUniqueAssessmentIds(assessments) {
  if (!Array.isArray(assessments)) {
    return {
      valid: false,
      errors: ['A lista de avaliações deve ser um array.'],
      duplicateIds: [],
    };
  }

  const seenIds = new Set();
  const duplicateIds = new Set();
  const errors = [];

  for (const assessment of assessments) {
    if (!assessment || typeof assessment.id !== 'string' || assessment.id.trim().length === 0) {
      continue;
    }

    const normalizedId = assessment.id.trim();
    if (seenIds.has(normalizedId)) {
      if (!duplicateIds.has(normalizedId)) {
        duplicateIds.add(normalizedId);
        errors.push(`Identificador de avaliação duplicado encontrado: "${normalizedId}".`);
      }
    } else {
      seenIds.add(normalizedId);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    duplicateIds: [...duplicateIds],
  };
}

export function validateAssessmentRelationship(assessment, subjects) {
  const errors = [];
  const assessmentValidation = validateAssessment(assessment);

  if (!assessmentValidation.valid) {
    errors.push(...assessmentValidation.errors);
  }

  const subjectList = Array.isArray(subjects) ? subjects : subjects ? [subjects] : [];
  if (subjectList.length === 0) {
    errors.push('Nenhuma disciplina existente foi informada para validar o vínculo.');
    return { valid: false, errors };
  }

  const validSubjects = subjectList.filter(
    (subject) =>
      subject &&
      typeof subject.id === 'string' &&
      subject.id.trim().length > 0 &&
      validateSubject(subject).valid,
  );

  const exists = validSubjects.some(
    (subject) => subject.id.trim() === assessment?.subjectId?.trim(),
  );

  if (!exists) {
    errors.push('A avaliação deve estar vinculada a uma disciplina existente e válida.');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateAssessmentsTotalLimit(subject, assessments) {
  const errors = [];
  const subjectValidation = validateSubject(subject);

  if (!subjectValidation.valid) {
    errors.push(...subjectValidation.errors);
  }

  if (!Array.isArray(assessments)) {
    errors.push('A lista de avaliações deve ser um array.');
    return {
      valid: false,
      errors,
      allocatedPoints: 0,
      remainingAllocatablePoints: 0,
    };
  }

  const uniqueness = validateUniqueAssessmentIds(assessments);
  if (!uniqueness.valid) {
    errors.push(...uniqueness.errors);
  }

  const countedIds = new Set();
  let allocatedCents = 0;

  for (const assessment of assessments) {
    const relationship = validateAssessmentRelationship(assessment, subject);
    if (!relationship.valid) {
      errors.push(...relationship.errors);
      continue;
    }

    const normalizedId = typeof assessment.id === 'string' ? assessment.id.trim() : null;
    if (normalizedId) {
      if (countedIds.has(normalizedId)) {
        continue;
      }
      countedIds.add(normalizedId);
    }

    try {
      allocatedCents = safeAddCents(allocatedCents, toCents(assessment.maxScore));
    } catch (error) {
      errors.push(error.message);
    }
  }

  const totalCents = subjectValidation.valid ? toCents(subject.totalPoints) : 0;
  const allocatedPoints = fromCents(allocatedCents);
  const remainingAllocatablePoints = fromCents(Math.max(0, totalCents - allocatedCents));

  if (subjectValidation.valid && allocatedCents > totalCents) {
    errors.push(
      `A soma das pontuações máximas das avaliações (${allocatedPoints}) ultrapassa a pontuação total da disciplina (${subject.totalPoints}).`,
    );
  }

  return {
    valid: errors.length === 0,
    errors,
    allocatedPoints,
    remainingAllocatablePoints,
  };
}
