import {
  DEFAULT_MIN_PASSING_POINTS,
  DEFAULT_SUBJECT_COLOR,
  DEFAULT_TOTAL_POINTS,
} from './constants.js';
import {
  DomainValidationError,
  generateId,
  roundToTwoDecimals,
  validateHexColor,
  validateOptionalString,
  validateRequiredString,
  validateScoreNumber,
} from './validation.js';

export function validateSubject(data) {
  const errors = [];

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return {
      valid: false,
      errors: ['Os dados da disciplina devem ser um objeto válido.'],
    };
  }

  if (data.id !== undefined) {
    const idError = validateRequiredString(data.id, 'Identificador da disciplina');
    if (idError) {
      errors.push(idError);
    }
  }

  const nameError = validateRequiredString(data.name, 'Nome da disciplina');
  if (nameError) {
    errors.push(nameError);
  }

  const professorError = validateOptionalString(data.professor, 'Professor');
  if (professorError) {
    errors.push(professorError);
  }

  const color = data.color === undefined ? DEFAULT_SUBJECT_COLOR : data.color;
  const colorError = validateHexColor(color, 'Cor de identificação');
  if (colorError) {
    errors.push(colorError);
  }

  const totalPoints = data.totalPoints === undefined ? DEFAULT_TOTAL_POINTS : data.totalPoints;
  const totalPointsError = validateScoreNumber(totalPoints, 'Pontuação total', {
    allowZero: false,
  });
  if (totalPointsError) {
    errors.push(totalPointsError);
  }

  const minPassingPoints =
    data.minPassingPoints === undefined ? DEFAULT_MIN_PASSING_POINTS : data.minPassingPoints;
  const minPointsError = validateScoreNumber(minPassingPoints, 'Pontuação mínima para aprovação', {
    allowZero: false,
  });
  if (minPointsError) {
    errors.push(minPointsError);
  }

  if (!totalPointsError && !minPointsError && minPassingPoints > totalPoints) {
    errors.push('Pontuação mínima para aprovação não pode ultrapassar a pontuação total.');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function createSubject(data) {
  const validation = validateSubject(data);
  if (!validation.valid) {
    throw new DomainValidationError(
      `Disciplina inválida: ${validation.errors.join(' ')}`,
      validation.errors,
    );
  }

  const normalizedProfessor =
    typeof data.professor === 'string' && data.professor.trim().length > 0
      ? data.professor.trim()
      : null;

  const totalPoints =
    data.totalPoints === undefined ? DEFAULT_TOTAL_POINTS : roundToTwoDecimals(data.totalPoints);
  const minPassingPoints =
    data.minPassingPoints === undefined
      ? DEFAULT_MIN_PASSING_POINTS
      : roundToTwoDecimals(data.minPassingPoints);

  return Object.freeze({
    id: data.id !== undefined ? data.id.trim() : generateId(),
    name: data.name.trim(),
    professor: normalizedProfessor,
    color: (data.color === undefined ? DEFAULT_SUBJECT_COLOR : data.color).trim(),
    totalPoints,
    minPassingPoints,
  });
}
