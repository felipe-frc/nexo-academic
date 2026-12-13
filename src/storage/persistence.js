import {
  createAssessment,
  createSubject,
  validateAssessmentRelationship,
  validateAssessmentsTotalLimit,
  validateUniqueAssessmentIds,
} from '../domain/index.js';
import {
  SCHEMA_VERSION,
  STORAGE_ERROR_CODES,
  STORAGE_INSPECTION_STATUS,
  STORAGE_KEY,
} from './constants.js';
import { StorageError } from './errors.js';
import { validateStorageAdapter } from './adapters.js';

const ISO_TIMESTAMP_REGEX =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?(Z|([+-])(\d{2}):(\d{2}))$/;

export function isValidIsoTimestamp(value) {
  if (typeof value !== 'string') {
    return false;
  }

  const match = ISO_TIMESTAMP_REGEX.exec(value);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);

  if (month < 1 || month > 12 || hour > 23 || minute > 59 || second > 59) {
    return false;
  }

  if (match[8] !== 'Z') {
    const offsetHour = Number(match[10]);
    const offsetMinute = Number(match[11]);
    if (offsetHour > 23 || offsetMinute > 59) {
      return false;
    }
  }

  const calendarCheck = new Date(Date.UTC(year, month - 1, day));
  const isRealCalendarDate =
    calendarCheck.getUTCFullYear() === year &&
    calendarCheck.getUTCMonth() === month - 1 &&
    calendarCheck.getUTCDate() === day;

  if (!isRealCalendarDate) {
    return false;
  }

  return Number.isFinite(Date.parse(value));
}

export function createEmptyState() {
  return Object.freeze({
    schemaVersion: SCHEMA_VERSION,
    updatedAt: null,
    subjects: Object.freeze([]),
    assessments: Object.freeze([]),
  });
}

export function validatePersistedState(rawData) {
  if (!rawData || typeof rawData !== 'object' || Array.isArray(rawData)) {
    throw new StorageError(
      'Estrutura de dados armazenada inválida: esperado um objeto JSON.',
      STORAGE_ERROR_CODES.CORRUPTED_DATA,
    );
  }

  if (rawData.schemaVersion !== SCHEMA_VERSION) {
    throw new StorageError(
      `Versão de esquema incompatível: esperado ${SCHEMA_VERSION}, recebido ${String(rawData.schemaVersion)}.`,
      STORAGE_ERROR_CODES.SCHEMA_MISMATCH,
    );
  }

  if (!Array.isArray(rawData.subjects) || !Array.isArray(rawData.assessments)) {
    throw new StorageError(
      'Estrutura de dados armazenada inválida: "subjects" e "assessments" devem ser arrays.',
      STORAGE_ERROR_CODES.CORRUPTED_DATA,
    );
  }

  if (
    rawData.updatedAt !== null &&
    rawData.updatedAt !== undefined &&
    !isValidIsoTimestamp(rawData.updatedAt)
  ) {
    throw new StorageError(
      'Estrutura de dados armazenada inválida: "updatedAt" deve ser um timestamp ISO-8601 válido ou null.',
      STORAGE_ERROR_CODES.CORRUPTED_DATA,
    );
  }

  const subjects = [];
  const seenSubjectIds = new Set();

  for (const rawSubject of rawData.subjects) {
    let subject;
    try {
      subject = createSubject(rawSubject);
    } catch (error) {
      throw new StorageError(
        `Disciplina inválida encontrada nos dados armazenados: ${error.message}`,
        STORAGE_ERROR_CODES.CORRUPTED_DATA,
        { cause: error },
      );
    }

    if (seenSubjectIds.has(subject.id)) {
      throw new StorageError(
        `Identificador de disciplina duplicado nos dados armazenados: "${subject.id}".`,
        STORAGE_ERROR_CODES.CORRUPTED_DATA,
      );
    }

    seenSubjectIds.add(subject.id);
    subjects.push(subject);
  }

  const assessments = [];
  for (const rawAssessment of rawData.assessments) {
    let assessment;
    try {
      assessment = createAssessment(rawAssessment);
    } catch (error) {
      throw new StorageError(
        `Avaliação inválida encontrada nos dados armazenados: ${error.message}`,
        STORAGE_ERROR_CODES.CORRUPTED_DATA,
        { cause: error },
      );
    }

    const relationship = validateAssessmentRelationship(assessment, subjects);
    if (!relationship.valid) {
      throw new StorageError(
        `Avaliação inconsistente nos dados armazenados: ${relationship.errors.join(' ')}`,
        STORAGE_ERROR_CODES.CORRUPTED_DATA,
      );
    }

    assessments.push(assessment);
  }

  const uniqueness = validateUniqueAssessmentIds(assessments);
  if (!uniqueness.valid) {
    throw new StorageError(
      `Identificadores de avaliação duplicados nos dados armazenados: ${uniqueness.errors.join(' ')}`,
      STORAGE_ERROR_CODES.CORRUPTED_DATA,
    );
  }

  for (const subject of subjects) {
    const linked = assessments.filter((assessment) => assessment.subjectId === subject.id);
    const limitValidation = validateAssessmentsTotalLimit(subject, linked);
    if (!limitValidation.valid) {
      throw new StorageError(
        `Limite de pontuação violado nos dados armazenados para a disciplina "${subject.name}": ${limitValidation.errors.join(' ')}`,
        STORAGE_ERROR_CODES.CORRUPTED_DATA,
      );
    }
  }

  return Object.freeze({
    schemaVersion: SCHEMA_VERSION,
    updatedAt: rawData.updatedAt ?? null,
    subjects: Object.freeze(subjects),
    assessments: Object.freeze(assessments),
  });
}

function readRawItem(adapter, storageKey) {
  validateStorageAdapter(adapter);

  try {
    return adapter.getItem(storageKey);
  } catch (error) {
    if (error instanceof StorageError) {
      throw error;
    }

    throw new StorageError(
      `Falha ao ler dados armazenados para a chave "${storageKey}".`,
      STORAGE_ERROR_CODES.READ_ERROR,
      { cause: error },
    );
  }
}

export function exportRawStoredData(adapter, storageKey = STORAGE_KEY) {
  const rawContent = readRawItem(adapter, storageKey);

  return Object.freeze({
    storageKey,
    rawContent: rawContent ?? null,
    exportedAt: new Date().toISOString(),
  });
}

// Inspeciona o conteúdo bruto sem nunca apagar ou sobrescrever dados corrompidos,
// diferenciando armazenamento vazio, JSON inválido, versão incompatível e erro de integridade.
export function inspectStoredData(adapter, storageKey = STORAGE_KEY) {
  validateStorageAdapter(adapter);

  let rawContent;
  try {
    rawContent = readRawItem(adapter, storageKey);
  } catch (error) {
    return Object.freeze({
      status: STORAGE_INSPECTION_STATUS.READ_ERROR,
      valid: false,
      rawContent: null,
      state: null,
      error,
    });
  }

  if (rawContent === null || rawContent === undefined) {
    return Object.freeze({
      status: STORAGE_INSPECTION_STATUS.EMPTY,
      valid: true,
      rawContent: null,
      state: createEmptyState(),
      error: null,
    });
  }

  if (typeof rawContent !== 'string' || rawContent.trim().length === 0) {
    return Object.freeze({
      status: STORAGE_INSPECTION_STATUS.INVALID_JSON,
      valid: false,
      rawContent,
      state: null,
      error: new StorageError(
        'Dados armazenados estão vazios ou em formato inválido.',
        STORAGE_ERROR_CODES.CORRUPTED_DATA,
      ),
    });
  }

  let parsed;
  try {
    parsed = JSON.parse(rawContent);
  } catch (error) {
    return Object.freeze({
      status: STORAGE_INSPECTION_STATUS.INVALID_JSON,
      valid: false,
      rawContent,
      state: null,
      error: new StorageError(
        'Falha ao desserializar os dados armazenados em JSON.',
        STORAGE_ERROR_CODES.CORRUPTED_DATA,
        { cause: error },
      ),
    });
  }

  try {
    const state = validatePersistedState(parsed);
    return Object.freeze({
      status: STORAGE_INSPECTION_STATUS.VALID,
      valid: true,
      rawContent,
      state,
      error: null,
    });
  } catch (error) {
    const status =
      error instanceof StorageError && error.code === STORAGE_ERROR_CODES.SCHEMA_MISMATCH
        ? STORAGE_INSPECTION_STATUS.SCHEMA_MISMATCH
        : STORAGE_INSPECTION_STATUS.CORRUPTED_DATA;

    return Object.freeze({
      status,
      valid: false,
      rawContent,
      state: null,
      error,
    });
  }
}

export function loadState(adapter, storageKey = STORAGE_KEY) {
  const inspection = inspectStoredData(adapter, storageKey);

  if (!inspection.valid) {
    throw inspection.error;
  }

  return inspection.state;
}

// Valida integralmente o estado antes de serializar e gravar, impedindo que
// operações inválidas sobrescrevam dados previamente íntegros no LocalStorage.
export function saveState(adapter, state, storageKey = STORAGE_KEY) {
  validateStorageAdapter(adapter);

  const validatedState = validatePersistedState(state);

  let serialized;
  try {
    serialized = JSON.stringify({
      schemaVersion: validatedState.schemaVersion,
      updatedAt: validatedState.updatedAt,
      subjects: validatedState.subjects,
      assessments: validatedState.assessments,
    });
  } catch (error) {
    throw new StorageError(
      'Falha ao serializar os dados acadêmicos para JSON.',
      STORAGE_ERROR_CODES.WRITE_ERROR,
      { cause: error },
    );
  }

  try {
    adapter.setItem(storageKey, serialized);
  } catch (error) {
    if (error instanceof StorageError) {
      throw error;
    }

    throw new StorageError(
      `Falha ao gravar dados armazenados para a chave "${storageKey}".`,
      STORAGE_ERROR_CODES.WRITE_ERROR,
      { cause: error },
    );
  }

  return validatedState;
}

// Reset controlado: exige confirmação explícita ({ confirm: true }) e preserva
// o conteúdo bruto anterior no retorno para inspeção ou backup.
export function resetStoredData(adapter, { confirm = false, storageKey = STORAGE_KEY } = {}) {
  validateStorageAdapter(adapter);

  if (confirm !== true) {
    throw new StorageError(
      'O reset do armazenamento exige confirmação explícita ({ confirm: true }). Os dados existentes foram preservados.',
      STORAGE_ERROR_CODES.RESET_CONFIRMATION_REQUIRED,
    );
  }

  let previousRawContent;
  try {
    previousRawContent = readRawItem(adapter, storageKey) ?? null;
  } catch {
    previousRawContent = null;
  }

  const emptyState = createEmptyState();
  const persistedState = saveState(adapter, emptyState, storageKey);

  return Object.freeze({
    reset: true,
    previousRawContent,
    state: persistedState,
  });
}
