import { describe, expect, it } from 'vitest';
import {
  ACADEMIC_STATUS,
  ASSESSMENT_TYPES,
  DomainValidationError,
  createAssessment,
  createSubject,
} from '../../src/domain/index.js';
import {
  createAcademicRepository,
  createMemoryStorageAdapter,
} from '../../src/storage/index.js';
import {
  getSubjectSimulationContext,
  simulateSubjectApproval,
} from '../../src/analytics/index.js';

describe('Simulador de Aprovação (simulator)', () => {
  const subject = createSubject({
    id: 'sub-alg',
    name: 'Algoritmos',
    totalPoints: 100,
    minPassingPoints: 60,
  });

  const assessments = [
    createAssessment({
      id: 'av-1',
      subjectId: subject.id,
      title: 'Prova 1',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-04-10',
      maxScore: 30,
      obtainedScore: 20,
    }),
    createAssessment({
      id: 'av-2',
      subjectId: subject.id,
      title: 'Prova 2',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-05-15',
      maxScore: 40,
      obtainedScore: null,
    }),
  ];

  it('consulta contexto real diferenciando pontos restantes de pontos ainda não distribuídos', () => {
    const context = getSubjectSimulationContext(subject, assessments);

    expect(context.current.accumulatedPoints).toBe(20);
    expect(context.current.remainingPoints).toBe(70);
    expect(context.allocatedPoints).toBe(70);
    expect(context.unallocatedPoints).toBe(30);
    expect(context.current.pointsNeeded).toBe(40);
    expect(context.current.isApprovalPossible).toBe(true);
    expect(context.pendingAssessments).toHaveLength(1);
  });

  it('simula aprovação possível usando avaliações pendentes e diferencia resultado real de hipotético', () => {
    const result = simulateSubjectApproval(subject, assessments, {
      pendingScores: { 'av-2': 40 },
    });

    expect(result.isHypothetical).toBe(true);
    expect(result.real.accumulatedPoints).toBe(20);
    expect(result.real.status).toBe(ACADEMIC_STATUS.IN_PROGRESS);
    expect(result.simulated.accumulatedPoints).toBe(60);
    expect(result.simulated.pointsNeeded).toBe(0);
    expect(result.simulated.status).toBe(ACADEMIC_STATUS.APPROVED);
    expect(result.simulated.isApprovalPossible).toBe(true);
    expect(result.comparison.accumulatedPointsDelta).toBe(40);
    expect(result.comparison.becomesApproved).toBe(true);
    expect(result.comparison.statusChanged).toBe(true);
  });

  it('simula cenário de aprovação inviável quando nota hipotética insuficiente deixa N > R', () => {
    const result = simulateSubjectApproval(subject, assessments, {
      pendingScores: { 'av-2': 5 },
    });

    // Real: O = 20, R = 70. Simulado: O = 25, A = 70, R = 30, N = 35 (> R = 30) -> APROVACAO_INVIAVEL
    expect(result.simulated.accumulatedPoints).toBe(25);
    expect(result.simulated.remainingPoints).toBe(30);
    expect(result.simulated.pointsNeeded).toBe(35);
    expect(result.simulated.status).toBe(ACADEMIC_STATUS.INFEASIBLE);
    expect(result.simulated.isApprovalPossible).toBe(false);
    expect(result.comparison.becomesInfeasible).toBe(true);
  });

  it('simula cenário utilizando pontos ainda não distribuídos em avaliações', () => {
    const result = simulateSubjectApproval(subject, assessments, {
      pendingScores: { 'av-2': 20 },
      unallocatedScore: 25,
    });

    // O = 20 + 20 + 25 = 65 >= 60 -> APROVADO, R = 0
    expect(result.simulated.accumulatedPoints).toBe(65);
    expect(result.simulated.remainingPoints).toBe(0);
    expect(result.simulated.status).toBe(ACADEMIC_STATUS.APPROVED);
    expect(result.appliedInputs.unallocatedScore).toBe(25);
  });

  it('rejeita notas simuladas acima dos limites, negativas, em avaliações concluídas ou sem pontos não distribuídos', () => {
    // Acima de maxScore da avaliação pendente (40)
    expect(() =>
      simulateSubjectApproval(subject, assessments, { pendingScores: { 'av-2': 40.01 } }),
    ).toThrow(DomainValidationError);

    // Negativa
    expect(() =>
      simulateSubjectApproval(subject, assessments, { pendingScores: { 'av-2': -1 } }),
    ).toThrow(DomainValidationError);

    // Tentativa de simular avaliação já concluída
    expect(() =>
      simulateSubjectApproval(subject, assessments, { pendingScores: { 'av-1': 30 } }),
    ).toThrow(DomainValidationError);

    // Acima de unallocatedPoints (30)
    expect(() =>
      simulateSubjectApproval(subject, assessments, { unallocatedScore: 30.01 }),
    ).toThrow(DomainValidationError);

    // Quando não há pontos não distribuídos (unallocatedPoints = 0)
    const fullAssessments = [
      ...assessments,
      createAssessment({
        id: 'av-3',
        subjectId: subject.id,
        title: 'Projeto',
        type: ASSESSMENT_TYPES.PROJECT,
        date: '2026-06-15',
        maxScore: 30,
        obtainedScore: null,
      }),
    ];

    expect(() =>
      simulateSubjectApproval(subject, fullAssessments, { unallocatedScore: 10 }),
    ).toThrow(DomainValidationError);
  });

  it('preserva integralmente os dados reais e o repositório após múltiplas simulações', () => {
    const adapter = createMemoryStorageAdapter();
    const repo = createAcademicRepository({ adapter });

    const createdSubject = repo.createSubjectRecord({
      id: 'sub-repo',
      name: 'Banco de Dados',
      totalPoints: 100,
      minPassingPoints: 60,
    });
    repo.createAssessmentRecord({
      id: 'av-repo-1',
      subjectId: createdSubject.id,
      title: 'Prova 1',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-04-10',
      maxScore: 50,
      obtainedScore: null,
    });

    const beforeRaw = repo.exportRawData().rawContent;

    const simulation = simulateSubjectApproval(
      repo.getSubjectById('sub-repo'),
      repo.listAssessmentsBySubject('sub-repo'),
      { pendingScores: { 'av-repo-1': 45 }, unallocatedScore: 30 },
    );

    expect(simulation.simulated.status).toBe(ACADEMIC_STATUS.APPROVED);
    expect(repo.getAssessmentById('av-repo-1').obtainedScore).toBeNull();
    expect(repo.listAssessmentsBySubject('sub-repo')).toHaveLength(1);
    expect(repo.exportRawData().rawContent).toBe(beforeRaw);
  });

  it('permite simulação parcial de pontos ainda não distribuídos mantendo os demais pontos disponíveis', () => {
    // Real: av-1 (20/30), av-2 (null/40) -> unallocatedPoints = 30
    const result = simulateSubjectApproval(subject, assessments, {
      unallocatedMaxScore: 15,
      unallocatedScore: 12,
    });

    expect(result.isHypothetical).toBe(true);
    expect(result.simulated.accumulatedPoints).toBe(32);
    expect(result.simulated.completedMaxPoints).toBe(45);
    expect(result.simulated.remainingPoints).toBe(55); // 40 (av-2) + 15 (não simulados)
    expect(result.remainingUnallocatedPoints).toBe(15);
    expect(result.appliedInputs.unallocatedMaxScore).toBe(15);
    expect(result.appliedInputs.unallocatedScore).toBe(12);
    expect(result.real.accumulatedPoints).toBe(20);
  });

  it('rejeita parâmetros inválidos na simulação parcial de pontos não distribuídos', () => {
    // unallocatedMaxScore <= 0
    expect(() =>
      simulateSubjectApproval(subject, assessments, {
        unallocatedMaxScore: 0,
        unallocatedScore: 0,
      }),
    ).toThrow(DomainValidationError);

    // unallocatedMaxScore > unallocatedPoints (30)
    expect(() =>
      simulateSubjectApproval(subject, assessments, {
        unallocatedMaxScore: 30.01,
        unallocatedScore: 20,
      }),
    ).toThrow(DomainValidationError);

    // unallocatedScore > unallocatedMaxScore (15)
    expect(() =>
      simulateSubjectApproval(subject, assessments, {
        unallocatedMaxScore: 15,
        unallocatedScore: 15.01,
      }),
    ).toThrow(DomainValidationError);

    // unallocatedMaxScore sem unallocatedScore
    expect(() =>
      simulateSubjectApproval(subject, assessments, {
        unallocatedMaxScore: 15,
      }),
    ).toThrow(DomainValidationError);
  });
});
