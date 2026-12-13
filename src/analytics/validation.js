import {
  DomainValidationError,
  validateAssessment,
  validateAssessmentRelationship,
  validateAssessmentsTotalLimit,
  validateSubject,
  validateUniqueAssessmentIds,
} from '../domain/index.js';

const ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

// Utiliza getters civis locais (getFullYear/getMonth/getDate) em vez de toISOString() (UTC),
// prevenindo divergência de dia na virada de data em fusos negativos como America/Sao_Paulo (BUG-SOC-003).
export function formatLocalCalendarDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function normalizeReferenceDate(referenceDate) {
  if (referenceDate === undefined || referenceDate === null) {
    return formatLocalCalendarDate(new Date());
  }

  if (typeof referenceDate !== 'string') {
    throw new DomainValidationError(
      'A data de referência deve ser uma string no formato YYYY-MM-DD.',
    );
  }

  const trimmed = referenceDate.trim();
  const match = ISO_DATE_REGEX.exec(trimmed);
  if (!match) {
    throw new DomainValidationError(
      'A data de referência deve estar no formato YYYY-MM-DD.',
    );
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  const isRealDate =
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day;

  if (!isRealDate) {
    throw new DomainValidationError(
      'A data de referência deve representar uma data válida no calendário.',
    );
  }

  return trimmed;
}

export function assertValidDataset(subjects, assessments) {
  if (!Array.isArray(subjects)) {
    throw new DomainValidationError('A lista de disciplinas deve ser um array.');
  }

  if (!Array.isArray(assessments)) {
    throw new DomainValidationError('A lista de avaliações deve ser um array.');
  }

  const seenSubjectIds = new Set();
  for (const subject of subjects) {
    const validation = validateSubject(subject);
    if (!validation.valid) {
      throw new DomainValidationError(
        `Disciplina inválida na coleção: ${validation.errors.join(' ')}`,
        validation.errors,
      );
    }

    if (typeof subject.id !== 'string' || subject.id.trim().length === 0) {
      throw new DomainValidationError('Toda disciplina deve possuir um identificador válido.');
    }

    const normalizedId = subject.id.trim();
    if (seenSubjectIds.has(normalizedId)) {
      throw new DomainValidationError(
        `Identificador de disciplina duplicado encontrado: "${normalizedId}".`,
      );
    }
    seenSubjectIds.add(normalizedId);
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

    const relationship = validateAssessmentRelationship(assessment, subjects);
    if (!relationship.valid) {
      throw new DomainValidationError(
        `Relacionamento inválido na coleção: ${relationship.errors.join(' ')}`,
        relationship.errors,
      );
    }
  }

  for (const subject of subjects) {
    const linked = assessments.filter((assessment) => assessment.subjectId === subject.id);
    const limitValidation = validateAssessmentsTotalLimit(subject, linked);
    if (!limitValidation.valid) {
      throw new DomainValidationError(
        `Limite de pontuação inválido para a disciplina "${subject.name}": ${limitValidation.errors.join(' ')}`,
        limitValidation.errors,
      );
    }
  }
}
