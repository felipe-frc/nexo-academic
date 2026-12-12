import { describe, expect, it } from 'vitest';
import {
  ASSESSMENT_TYPES,
  DomainValidationError,
  isAssessmentCompleted,
} from '../../src/domain/index.js';
import {
  STORAGE_ERROR_CODES,
  StorageError,
  createAcademicRepository,
  createMemoryStorageAdapter,
} from '../../src/storage/index.js';

describe('Repositório Acadêmico — CRUD e Integridade (repository)', () => {
  it('executa CRUD completo de disciplinas e persiste entre reinicializações', () => {
    const adapter = createMemoryStorageAdapter();
    const repo = createAcademicRepository({ adapter });

    const created = repo.createSubjectRecord({
      id: 'sub-ed',
      name: 'Estruturas de Dados',
      professor: 'Prof. Carlos',
      totalPoints: 100,
      minPassingPoints: 60,
    });

    expect(repo.getSubjectById('sub-ed')).toEqual(created);
    expect(repo.listSubjects()).toHaveLength(1);

    const updated = repo.updateSubjectRecord('sub-ed', {
      name: 'Estruturas de Dados II',
      minPassingPoints: 70,
    });

    expect(updated.name).toBe('Estruturas de Dados II');
    expect(updated.minPassingPoints).toBe(70);

    const reloadedRepo = createAcademicRepository({ adapter });
    expect(reloadedRepo.getSubjectById('sub-ed')).toEqual(updated);

    const deletion = reloadedRepo.deleteSubjectRecord('sub-ed');
    expect(deletion.deletedSubject).toEqual(updated);
    expect(deletion.deletedAssessmentsCount).toBe(0);
    expect(reloadedRepo.listSubjects()).toHaveLength(0);
  });

  it('impede cadastro de disciplinas com identificadores duplicados', () => {
    const adapter = createMemoryStorageAdapter();
    const repo = createAcademicRepository({ adapter });

    repo.createSubjectRecord({ id: 'sub-dup', name: 'Redes' });

    try {
      repo.createSubjectRecord({ id: 'sub-dup', name: 'Sistemas Operacionais' });
      expect.fail('Deveria rejeitar ID duplicado de disciplina.');
    } catch (error) {
      expect(error).toBeInstanceOf(StorageError);
      expect(error.code).toBe(STORAGE_ERROR_CODES.DUPLICATE_ID);
    }

    expect(repo.listSubjects()).toHaveLength(1);
  });

  it('executa CRUD completo de avaliações, registro de nota zero e retorno para pendente', () => {
    const adapter = createMemoryStorageAdapter();
    const repo = createAcademicRepository({ adapter });

    const subject = repo.createSubjectRecord({ id: 'sub-bd', name: 'Banco de Dados' });

    const assessment = repo.createAssessmentRecord({
      id: 'av-1',
      subjectId: subject.id,
      title: 'Prova 1',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-04-20',
      maxScore: 30,
    });

    expect(assessment.obtainedScore).toBeNull();
    expect(isAssessmentCompleted(assessment)).toBe(false);
    expect(repo.getAssessmentById('av-1')).toEqual(assessment);
    expect(repo.listAssessments()).toHaveLength(1);
    expect(repo.listAssessmentsBySubject(subject.id)).toHaveLength(1);

    const withZero = repo.recordAssessmentScore('av-1', 0);
    expect(withZero.obtainedScore).toBe(0);
    expect(isAssessmentCompleted(withZero)).toBe(true);

    const updatedScore = repo.recordAssessmentScore('av-1', 25.5);
    expect(updatedScore.obtainedScore).toBe(25.5);

    const pendingAgain = repo.markAssessmentAsPending('av-1');
    expect(pendingAgain.obtainedScore).toBeNull();
    expect(isAssessmentCompleted(pendingAgain)).toBe(false);

    const edited = repo.updateAssessmentRecord('av-1', {
      title: 'Prova 1 (Substitutiva)',
      maxScore: 35,
    });
    expect(edited.title).toBe('Prova 1 (Substitutiva)');
    expect(edited.maxScore).toBe(35);

    const removed = repo.deleteAssessmentRecord('av-1');
    expect(removed).toEqual(edited);
    expect(repo.listAssessments()).toHaveLength(0);
  });

  it('impede IDs duplicados globalmente entre avaliações e bloqueia avaliações órfãs', () => {
    const adapter = createMemoryStorageAdapter();
    const repo = createAcademicRepository({ adapter });

    repo.createSubjectRecord({ id: 'sub-1', name: 'Cálculo I' });
    repo.createSubjectRecord({ id: 'sub-2', name: 'Física I' });

    repo.createAssessmentRecord({
      id: 'av-global',
      subjectId: 'sub-1',
      title: 'P1',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-04-10',
      maxScore: 30,
    });

    try {
      repo.createAssessmentRecord({
        id: 'av-global',
        subjectId: 'sub-2',
        title: 'P1 Física',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-04-11',
        maxScore: 30,
      });
      expect.fail('Deveria rejeitar ID global duplicado entre disciplinas diferentes.');
    } catch (error) {
      expect(error).toBeInstanceOf(StorageError);
      expect(error.code).toBe(STORAGE_ERROR_CODES.DUPLICATE_ID);
    }

    expect(() =>
      repo.createAssessmentRecord({
        id: 'av-orfa',
        subjectId: 'sub-inexistente',
        title: 'Órfã',
        type: ASSESSMENT_TYPES.ASSIGNMENT,
        date: '2026-04-12',
        maxScore: 20,
      }),
    ).toThrow(DomainValidationError);
  });

  it('exige autorização explícita para exclusão em cascata e remove avaliações vinculadas quando autorizado', () => {
    const adapter = createMemoryStorageAdapter();
    const repo = createAcademicRepository({ adapter });

    repo.createSubjectRecord({ id: 'sub-ia', name: 'Inteligência Artificial' });
    repo.createSubjectRecord({ id: 'sub-so', name: 'Sistemas Operacionais' });

    repo.createAssessmentRecord({
      id: 'av-ia-1',
      subjectId: 'sub-ia',
      title: 'Projeto 1',
      type: ASSESSMENT_TYPES.PROJECT,
      date: '2026-05-01',
      maxScore: 50,
    });
    repo.createAssessmentRecord({
      id: 'av-so-1',
      subjectId: 'sub-so',
      title: 'Prova 1',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-05-02',
      maxScore: 40,
    });

    try {
      repo.deleteSubjectRecord('sub-ia');
      expect.fail('Deveria exigir confirmação explícita para exclusão em cascata.');
    } catch (error) {
      expect(error).toBeInstanceOf(StorageError);
      expect(error.code).toBe(STORAGE_ERROR_CODES.CASCADE_CONFIRMATION_REQUIRED);
    }

    expect(repo.getSubjectById('sub-ia')).not.toBeNull();
    expect(repo.listAssessmentsBySubject('sub-ia')).toHaveLength(1);

    const result = repo.deleteSubjectRecord('sub-ia', { cascade: true });
    expect(result.deletedAssessmentsCount).toBe(1);
    expect(repo.getSubjectById('sub-ia')).toBeNull();
    expect(repo.listAssessmentsBySubject('sub-ia')).toHaveLength(0);
    expect(repo.listAssessmentsBySubject('sub-so')).toHaveLength(1);
  });

  it('impede redução da pontuação total da disciplina abaixo das avaliações já cadastradas', () => {
    const adapter = createMemoryStorageAdapter();
    const repo = createAcademicRepository({ adapter });

    repo.createSubjectRecord({
      id: 'sub-comp',
      name: 'Compiladores',
      totalPoints: 100,
      minPassingPoints: 60,
    });

    repo.createAssessmentRecord({
      id: 'av-c1',
      subjectId: 'sub-comp',
      title: 'P1',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-04-10',
      maxScore: 40,
    });
    repo.createAssessmentRecord({
      id: 'av-c2',
      subjectId: 'sub-comp',
      title: 'Projeto',
      type: ASSESSMENT_TYPES.PROJECT,
      date: '2026-05-20',
      maxScore: 40,
    });

    expect(() =>
      repo.updateSubjectRecord('sub-comp', { totalPoints: 70, minPassingPoints: 50 }),
    ).toThrow(DomainValidationError);

    expect(repo.getSubjectById('sub-comp').totalPoints).toBe(100);
  });

  it('transfere avaliação válida entre disciplinas e rejeita transferências inválidas preservando estado anterior', () => {
    const adapter = createMemoryStorageAdapter();
    const repo = createAcademicRepository({ adapter });

    repo.createSubjectRecord({ id: 'sub-a', name: 'Disciplina A', totalPoints: 100 });
    repo.createSubjectRecord({ id: 'sub-b', name: 'Disciplina B', totalPoints: 50, minPassingPoints: 30 });

    repo.createAssessmentRecord({
      id: 'av-b1',
      subjectId: 'sub-b',
      title: 'Prova B1',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-04-10',
      maxScore: 30,
    });

    repo.createAssessmentRecord({
      id: 'av-move',
      subjectId: 'sub-a',
      title: 'Trabalho A',
      type: ASSESSMENT_TYPES.ASSIGNMENT,
      date: '2026-04-15',
      maxScore: 20,
      obtainedScore: 18,
    });

    // 1. Transferência para disciplina inexistente
    expect(() =>
      repo.updateAssessmentRecord('av-move', { subjectId: 'sub-nao-existe' }),
    ).toThrow(DomainValidationError);
    expect(repo.getAssessmentById('av-move').subjectId).toBe('sub-a');

    // 2. Transferência acima do limite disponível na disciplina B (30 + 25 > 50)
    expect(() =>
      repo.updateAssessmentRecord('av-move', { subjectId: 'sub-b', maxScore: 25 }),
    ).toThrow(DomainValidationError);
    expect(repo.getAssessmentById('av-move').subjectId).toBe('sub-a');
    expect(repo.getAssessmentById('av-move').maxScore).toBe(20);

    // 3. Transferência válida dentro do limite disponível na disciplina B (30 + 20 = 50)
    const transferred = repo.updateAssessmentRecord('av-move', { subjectId: 'sub-b' });
    expect(transferred.subjectId).toBe('sub-b');
    expect(repo.listAssessmentsBySubject('sub-a')).toHaveLength(0);
    expect(repo.listAssessmentsBySubject('sub-b')).toHaveLength(2);
  });

  it('garante isolamento contra mutação externa nos objetos e coleções retornados', () => {
    const adapter = createMemoryStorageAdapter();
    const repo = createAcademicRepository({ adapter });

    repo.createSubjectRecord({ id: 'sub-iso', name: 'Original' });
    repo.createAssessmentRecord({
      id: 'av-iso',
      subjectId: 'sub-iso',
      title: 'Avaliação Original',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-04-10',
      maxScore: 30,
      obtainedScore: 20,
    });

    const snapshot = repo.getSnapshot();
    const subjects = repo.listSubjects();
    const assessments = repo.listAssessments();
    const subject = repo.getSubjectById('sub-iso');
    const assessment = repo.getAssessmentById('av-iso');

    expect(() => {
      snapshot.subjects.push({ id: 'hack' });
    }).toThrow(TypeError);
    expect(() => {
      subjects.push({ id: 'hack' });
    }).toThrow(TypeError);
    expect(() => {
      assessments.pop();
    }).toThrow(TypeError);
    expect(() => {
      subject.name = 'Alterado';
    }).toThrow(TypeError);
    expect(() => {
      assessment.obtainedScore = 30;
    }).toThrow(TypeError);

    expect(repo.getSubjectById('sub-iso').name).toBe('Original');
    expect(repo.getAssessmentById('av-iso').obtainedScore).toBe(20);
  });

  it('preserva dados previamente válidos quando ocorre falha de gravação no armazenamento', () => {
    let shouldFailWrite = false;
    const store = new Map();
    const unstableAdapter = {
      getItem(key) {
        return store.has(key) ? store.get(key) : null;
      },
      setItem(key, value) {
        if (shouldFailWrite) {
          throw new Error('QuotaExceededError');
        }
        store.set(key, value);
      },
    };

    const repo = createAcademicRepository({ adapter: unstableAdapter });
    repo.createSubjectRecord({ id: 'sub-ok', name: 'Engenharia de Software' });

    shouldFailWrite = true;

    try {
      repo.createSubjectRecord({ id: 'sub-fail', name: 'Disciplina Não Persistida' });
      expect.fail('Deveria propagar StorageError quando a gravação falha.');
    } catch (error) {
      expect(error).toBeInstanceOf(StorageError);
      expect(error.code).toBe(STORAGE_ERROR_CODES.WRITE_ERROR);
    }

    expect(repo.listSubjects()).toHaveLength(1);
    expect(repo.getSubjectById('sub-ok')).not.toBeNull();
    expect(repo.getSubjectById('sub-fail')).toBeNull();

    shouldFailWrite = false;
    const reloaded = createAcademicRepository({ adapter: unstableAdapter });
    expect(reloaded.listSubjects()).toHaveLength(1);
  });
});
