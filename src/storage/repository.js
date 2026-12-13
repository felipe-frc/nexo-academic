import {
  DomainValidationError,
  createAssessment,
  createSubject,
  validateAssessmentRelationship,
  validateAssessmentsTotalLimit,
  validateUniqueAssessmentIds,
} from '../domain/index.js';
import { createBrowserStorageAdapter, validateStorageAdapter } from './adapters.js';
import { SCHEMA_VERSION, STORAGE_ERROR_CODES, STORAGE_KEY } from './constants.js';
import { StorageError } from './errors.js';
import { exportRawStoredData, loadState, resetStoredData, saveState } from './persistence.js';

function assertPlainObject(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new DomainValidationError(`${label} deve ser um objeto válido.`);
  }
}

function normalizeIdParam(id, label) {
  if (typeof id !== 'string' || id.trim().length === 0) {
    throw new DomainValidationError(`${label} é obrigatório e deve ser um texto não vazio.`);
  }

  return id.trim();
}

export function createAcademicRepository({ adapter, storageKey = STORAGE_KEY } = {}) {
  const storageAdapter = adapter ?? createBrowserStorageAdapter();
  validateStorageAdapter(storageAdapter);

  let currentState = loadState(storageAdapter, storageKey);

  // Prevenção de Lost Update (BUG-SOC-001): lê o estado persistido mais recente antes
  // de cada operação mutável para evitar que uma instância desatualizada sobrescreva dados.
  function readLatestState() {
    return loadState(storageAdapter, storageKey);
  }

  // Gravação consistente: valida e persiste primeiro; currentState só é atualizado se saveState obtiver êxito.
  function commit(nextSubjects, nextAssessments) {
    const candidateState = {
      schemaVersion: SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
      subjects: nextSubjects,
      assessments: nextAssessments,
    };

    const persistedState = saveState(storageAdapter, candidateState, storageKey);
    currentState = persistedState;
    return currentState;
  }

  function reload() {
    currentState = readLatestState();
    return currentState;
  }

  function exportRawData() {
    return exportRawStoredData(storageAdapter, storageKey);
  }

  function resetStorage({ confirm = false } = {}) {
    const result = resetStoredData(storageAdapter, { confirm, storageKey });
    currentState = result.state;
    return result;
  }

  function getSnapshot() {
    return Object.freeze({
      schemaVersion: currentState.schemaVersion,
      updatedAt: currentState.updatedAt,
      subjects: Object.freeze([...currentState.subjects]),
      assessments: Object.freeze([...currentState.assessments]),
    });
  }

  function getSubjectById(subjectId) {
    const normalizedId = normalizeIdParam(subjectId, 'Identificador da disciplina');
    return currentState.subjects.find((subject) => subject.id === normalizedId) ?? null;
  }

  function listSubjects() {
    return Object.freeze([...currentState.subjects]);
  }

  function createSubjectRecord(data) {
    const newSubject = createSubject(data);
    const latestState = readLatestState();

    const alreadyExists = latestState.subjects.some((subject) => subject.id === newSubject.id);
    if (alreadyExists) {
      throw new StorageError(
        `Já existe uma disciplina cadastrada com o identificador "${newSubject.id}".`,
        STORAGE_ERROR_CODES.DUPLICATE_ID,
      );
    }

    commit([...latestState.subjects, newSubject], [...latestState.assessments]);
    return newSubject;
  }

  function updateSubjectRecord(subjectId, updates) {
    const normalizedId = normalizeIdParam(subjectId, 'Identificador da disciplina');
    assertPlainObject(updates, 'Os dados de atualização da disciplina');

    const latestState = readLatestState();
    const existingIndex = latestState.subjects.findIndex((subject) => subject.id === normalizedId);
    if (existingIndex === -1) {
      throw new StorageError(
        `Disciplina com identificador "${normalizedId}" não encontrada.`,
        STORAGE_ERROR_CODES.RECORD_NOT_FOUND,
      );
    }

    const existing = latestState.subjects[existingIndex];
    if (updates.id !== undefined && String(updates.id).trim() !== existing.id) {
      throw new DomainValidationError(
        'Não é permitido alterar o identificador de uma disciplina existente.',
      );
    }

    const updatedSubject = createSubject({
      ...existing,
      ...updates,
      id: existing.id,
    });

    const linkedAssessments = latestState.assessments.filter(
      (assessment) => assessment.subjectId === existing.id,
    );
    const limitValidation = validateAssessmentsTotalLimit(updatedSubject, linkedAssessments);
    if (!limitValidation.valid) {
      throw new DomainValidationError(
        `Alteração da disciplina rejeitada: ${limitValidation.errors.join(' ')}`,
        limitValidation.errors,
      );
    }

    const nextSubjects = latestState.subjects.map((subject, index) =>
      index === existingIndex ? updatedSubject : subject,
    );

    commit(nextSubjects, [...latestState.assessments]);
    return updatedSubject;
  }

  function deleteSubjectRecord(subjectId, { cascade = false } = {}) {
    const normalizedId = normalizeIdParam(subjectId, 'Identificador da disciplina');
    const latestState = readLatestState();

    const existing = latestState.subjects.find((subject) => subject.id === normalizedId);
    if (!existing) {
      throw new StorageError(
        `Disciplina com identificador "${normalizedId}" não encontrada.`,
        STORAGE_ERROR_CODES.RECORD_NOT_FOUND,
      );
    }

    const linkedAssessments = latestState.assessments.filter(
      (assessment) => assessment.subjectId === normalizedId,
    );

    if (linkedAssessments.length > 0 && cascade !== true) {
      throw new StorageError(
        `A disciplina "${existing.name}" possui ${linkedAssessments.length} avaliação(ões) vinculada(s). Confirme explicitamente a exclusão em cascata ({ cascade: true }).`,
        STORAGE_ERROR_CODES.CASCADE_CONFIRMATION_REQUIRED,
        { details: { subjectId: normalizedId, linkedAssessmentsCount: linkedAssessments.length } },
      );
    }

    const nextSubjects = latestState.subjects.filter((subject) => subject.id !== normalizedId);
    const nextAssessments = latestState.assessments.filter(
      (assessment) => assessment.subjectId !== normalizedId,
    );

    commit(nextSubjects, nextAssessments);

    return Object.freeze({
      deletedSubject: existing,
      deletedAssessmentsCount: linkedAssessments.length,
    });
  }

  function getAssessmentById(assessmentId) {
    const normalizedId = normalizeIdParam(assessmentId, 'Identificador da avaliação');
    return currentState.assessments.find((assessment) => assessment.id === normalizedId) ?? null;
  }

  function listAssessments() {
    return Object.freeze([...currentState.assessments]);
  }

  function listAssessmentsBySubject(subjectId) {
    const normalizedId = normalizeIdParam(subjectId, 'Identificador da disciplina');
    return Object.freeze(
      currentState.assessments.filter((assessment) => assessment.subjectId === normalizedId),
    );
  }

  function createAssessmentRecord(data) {
    const newAssessment = createAssessment(data);
    const latestState = readLatestState();

    const uniqueness = validateUniqueAssessmentIds([...latestState.assessments, newAssessment]);
    if (!uniqueness.valid) {
      throw new StorageError(
        `Já existe uma avaliação cadastrada com o identificador "${newAssessment.id}".`,
        STORAGE_ERROR_CODES.DUPLICATE_ID,
      );
    }

    const relationship = validateAssessmentRelationship(newAssessment, latestState.subjects);
    if (!relationship.valid) {
      throw new DomainValidationError(
        `Avaliação inválida: ${relationship.errors.join(' ')}`,
        relationship.errors,
      );
    }

    const targetSubject = latestState.subjects.find(
      (subject) => subject.id === newAssessment.subjectId,
    );
    const nextSubjectAssessments = [
      ...latestState.assessments.filter((a) => a.subjectId === targetSubject.id),
      newAssessment,
    ];

    const limitValidation = validateAssessmentsTotalLimit(targetSubject, nextSubjectAssessments);
    if (!limitValidation.valid) {
      throw new DomainValidationError(
        `Cadastro de avaliação rejeitado: ${limitValidation.errors.join(' ')}`,
        limitValidation.errors,
      );
    }

    commit([...latestState.subjects], [...latestState.assessments, newAssessment]);
    return newAssessment;
  }

  function updateAssessmentRecord(assessmentId, updates) {
    const normalizedId = normalizeIdParam(assessmentId, 'Identificador da avaliação');
    assertPlainObject(updates, 'Os dados de atualização da avaliação');

    const latestState = readLatestState();
    const existingIndex = latestState.assessments.findIndex(
      (assessment) => assessment.id === normalizedId,
    );
    if (existingIndex === -1) {
      throw new StorageError(
        `Avaliação com identificador "${normalizedId}" não encontrada.`,
        STORAGE_ERROR_CODES.RECORD_NOT_FOUND,
      );
    }

    const existing = latestState.assessments[existingIndex];
    if (updates.id !== undefined && String(updates.id).trim() !== existing.id) {
      throw new DomainValidationError(
        'Não é permitido alterar o identificador de uma avaliação existente.',
      );
    }

    const updatedAssessment = createAssessment({
      ...existing,
      ...updates,
      id: existing.id,
    });

    const relationship = validateAssessmentRelationship(updatedAssessment, latestState.subjects);
    if (!relationship.valid) {
      throw new DomainValidationError(
        `Atualização da avaliação rejeitada: ${relationship.errors.join(' ')}`,
        relationship.errors,
      );
    }

    const targetSubject = latestState.subjects.find(
      (subject) => subject.id === updatedAssessment.subjectId,
    );
    const nextAssessments = latestState.assessments.map((assessment, index) =>
      index === existingIndex ? updatedAssessment : assessment,
    );
    const nextTargetAssessments = nextAssessments.filter(
      (assessment) => assessment.subjectId === targetSubject.id,
    );

    const limitValidation = validateAssessmentsTotalLimit(targetSubject, nextTargetAssessments);
    if (!limitValidation.valid) {
      throw new DomainValidationError(
        `Atualização da avaliação rejeitada: ${limitValidation.errors.join(' ')}`,
        limitValidation.errors,
      );
    }

    commit([...latestState.subjects], nextAssessments);
    return updatedAssessment;
  }

  function deleteAssessmentRecord(assessmentId) {
    const normalizedId = normalizeIdParam(assessmentId, 'Identificador da avaliação');
    const latestState = readLatestState();

    const existing = latestState.assessments.find((assessment) => assessment.id === normalizedId);
    if (!existing) {
      throw new StorageError(
        `Avaliação com identificador "${normalizedId}" não encontrada.`,
        STORAGE_ERROR_CODES.RECORD_NOT_FOUND,
      );
    }

    const nextAssessments = latestState.assessments.filter(
      (assessment) => assessment.id !== normalizedId,
    );

    commit([...latestState.subjects], nextAssessments);
    return existing;
  }

  function recordAssessmentScore(assessmentId, obtainedScore) {
    if (obtainedScore === null || obtainedScore === undefined) {
      throw new DomainValidationError(
        'A nota obtida deve ser um número válido. Para definir como pendente, utilize markAssessmentAsPending.',
      );
    }

    return updateAssessmentRecord(assessmentId, { obtainedScore });
  }

  function markAssessmentAsPending(assessmentId) {
    return updateAssessmentRecord(assessmentId, { obtainedScore: null });
  }

  return Object.freeze({
    reload,
    getSnapshot,
    exportRawData,
    resetStorage,
    createSubjectRecord,
    getSubjectById,
    listSubjects,
    updateSubjectRecord,
    deleteSubjectRecord,
    createAssessmentRecord,
    getAssessmentById,
    listAssessments,
    listAssessmentsBySubject,
    updateAssessmentRecord,
    deleteAssessmentRecord,
    recordAssessmentScore,
    markAssessmentAsPending,
  });
}
