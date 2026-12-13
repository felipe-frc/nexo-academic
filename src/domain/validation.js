import { ALLOWED_ASSESSMENT_TYPES, MAX_SAFE_SCORE } from './constants.js';

const HEX_COLOR_REGEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export class DomainValidationError extends Error {
  constructor(message, errors = []) {
    super(message);
    this.name = 'DomainValidationError';
    this.errors = Object.freeze([...errors]);
  }
}

export function roundToTwoDecimals(value) {
  if (!isValidFiniteNumber(value)) {
    throw new DomainValidationError('Não é possível arredondar um valor numérico inválido.');
  }

  const rounded = Math.round((value + Number.EPSILON) * 100) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function isValidFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

export function isWithinSafeScoreRange(value) {
  return isValidFiniteNumber(value) && Math.abs(value) <= MAX_SAFE_SCORE;
}

// Converte pontuações para inteiros em centésimos dentro de Number.MAX_SAFE_INTEGER,
// evitando desvios de ponto flutuante IEEE 754 em somas e comparações de fronteira.
export function toCents(value) {
  if (!isWithinSafeScoreRange(value)) {
    throw new DomainValidationError(
      `Valor numérico fora do limite seguro de precisão (${MAX_SAFE_SCORE}).`,
    );
  }

  const cents = Math.round(value * 100);
  if (!Number.isSafeInteger(cents)) {
    throw new DomainValidationError('Conversão para centésimos excedeu o limite seguro de inteiros.');
  }

  return Object.is(cents, -0) ? 0 : cents;
}

// Soma segura em centésimos: rejeita overflow acima de Number.MAX_SAFE_INTEGER
// para impedir perda silenciosa de precisão em acumulações grandes.
export function safeAddCents(leftCents, rightCents) {
  if (!Number.isSafeInteger(leftCents) || !Number.isSafeInteger(rightCents)) {
    throw new DomainValidationError('Operandos em centésimos fora do limite seguro de inteiros.');
  }

  const sum = leftCents + rightCents;
  if (!Number.isSafeInteger(sum)) {
    throw new DomainValidationError('Soma de pontuações excedeu o limite seguro de inteiros.');
  }

  return sum;
}

export function fromCents(cents) {
  if (!Number.isSafeInteger(cents)) {
    throw new DomainValidationError('Valor em centésimos fora do limite seguro de inteiros.');
  }

  const value = cents / 100;
  return Object.is(value, -0) ? 0 : value;
}

export function hasAtMostTwoDecimals(value) {
  if (!isWithinSafeScoreRange(value)) {
    return false;
  }

  return Math.abs(value * 100 - Math.round(value * 100)) < 1e-9;
}

export function validateRequiredString(value, fieldLabel) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return `${fieldLabel} é obrigatório e deve ser um texto não vazio.`;
  }

  return null;
}

export function validateOptionalString(value, fieldLabel) {
  if (value === undefined || value === null) {
    return null;
  }

  if (typeof value !== 'string') {
    return `${fieldLabel} deve ser um texto válido quando informado.`;
  }

  return null;
}

export function validateAssessmentType(value, fieldLabel = 'Tipo de avaliação') {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return `${fieldLabel} é obrigatório e deve ser um dos tipos permitidos: ${ALLOWED_ASSESSMENT_TYPES.join(', ')}.`;
  }

  const normalized = value.trim();
  if (!ALLOWED_ASSESSMENT_TYPES.includes(normalized)) {
    return `${fieldLabel} inválido ("${normalized}"). Tipos permitidos: ${ALLOWED_ASSESSMENT_TYPES.join(', ')}.`;
  }

  return null;
}

export function validateHexColor(value, fieldLabel = 'Cor de identificação') {
  if (typeof value !== 'string' || !HEX_COLOR_REGEX.test(value.trim())) {
    return `${fieldLabel} deve estar no formato hexadecimal (#RGB ou #RRGGBB).`;
  }

  return null;
}

export function validateIsoDate(value, fieldLabel = 'Data') {
  if (typeof value !== 'string') {
    return `${fieldLabel} é obrigatória e deve estar no formato YYYY-MM-DD.`;
  }

  const match = ISO_DATE_REGEX.exec(value.trim());
  if (!match) {
    return `${fieldLabel} deve estar no formato YYYY-MM-DD.`;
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
    return `${fieldLabel} deve representar uma data válida no calendário.`;
  }

  return null;
}

export function validateScoreNumber(value, fieldLabel, { allowZero = false, max = Infinity } = {}) {
  if (!isValidFiniteNumber(value)) {
    return `${fieldLabel} deve ser um número válido.`;
  }

  if (!isWithinSafeScoreRange(value)) {
    return `${fieldLabel} excede o limite numérico seguro permitido (${MAX_SAFE_SCORE}).`;
  }

  if (!hasAtMostTwoDecimals(value)) {
    return `${fieldLabel} deve ter no máximo duas casas decimais.`;
  }

  if (allowZero ? value < 0 : value <= 0) {
    return allowZero
      ? `${fieldLabel} não pode ser negativa.`
      : `${fieldLabel} deve ser maior que zero.`;
  }

  if (value > max) {
    return `${fieldLabel} não pode ultrapassar ${max}.`;
  }

  return null;
}

export function generateId() {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }

  return `id-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}
