import { describe, expect, it } from 'vitest';
import {
  ACADEMIC_STATUS,
  ASSESSMENT_TYPES,
  DomainValidationError,
  calculateAccumulatedPoints,
  calculateCompletedMaxPoints,
  calculatePerformancePercentage,
  calculatePointsNeededForApproval,
  calculateRemainingPoints,
  calculateRequiredPercentageOnRemaining,
  calculateSubjectPerformance,
  classifyAcademicStatus,
  createAssessment,
  createSubject,
} from '../../src/domain/index.js';

describe('Cálculos e Classificação Acadêmica (calculations)', () => {
  const subject = createSubject({
    id: 'sub-es',
    name: 'Engenharia de Software',
    totalPoints: 100,
    minPassingPoints: 60,
  });

  it('trata divisão por zero quando não há avaliações concluídas (A = 0)', () => {
    const pendingOnly = [
      createAssessment({
        subjectId: subject.id,
        title: 'P1',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-04-10',
        maxScore: 40,
        obtainedScore: null,
      }),
    ];

    const summary = calculateSubjectPerformance(subject, pendingOnly);

    expect(summary.completedMaxPoints).toBe(0);
    expect(summary.accumulatedPoints).toBe(0);
    expect(summary.remainingPoints).toBe(100);
    expect(summary.pointsNeeded).toBe(60);
    expect(summary.performancePercentage).toBeNull();
    expect(summary.requiredPercentageOnRemaining).toBe(60);
    expect(summary.status).toBe(ACADEMIC_STATUS.IN_PROGRESS);
  });

  it('calcula corretamente cenário em andamento com avaliações concluídas e pendentes', () => {
    const assessments = [
      createAssessment({
        subjectId: subject.id,
        title: 'Prova 1',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-04-10',
        maxScore: 30,
        obtainedScore: 22.5,
      }),
      createAssessment({
        subjectId: subject.id,
        title: 'Trabalho 1',
        type: ASSESSMENT_TYPES.ASSIGNMENT,
        date: '2026-05-05',
        maxScore: 20,
        obtainedScore: 15,
      }),
      createAssessment({
        subjectId: subject.id,
        title: 'Prova 2',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-06-12',
        maxScore: 50,
        obtainedScore: null,
      }),
    ];

    expect(calculateAccumulatedPoints(assessments)).toBe(37.5);
    expect(calculateCompletedMaxPoints(assessments)).toBe(50);
    expect(calculateRemainingPoints(subject, assessments)).toBe(50);
    expect(calculatePointsNeededForApproval(subject, assessments)).toBe(22.5);
    expect(calculatePerformancePercentage(assessments)).toBe(75);
    expect(calculateRequiredPercentageOnRemaining(subject, assessments)).toBe(45);
    expect(classifyAcademicStatus(subject, assessments)).toBe(ACADEMIC_STATUS.IN_PROGRESS);
  });

  it('classifica como APROVADO quando O é exatamente igual à nota mínima M (fronteira exata)', () => {
    const assessments = [
      createAssessment({
        subjectId: subject.id,
        title: 'Prova 1',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-04-10',
        maxScore: 40,
        obtainedScore: 39.55,
      }),
      createAssessment({
        subjectId: subject.id,
        title: 'Exercício 1',
        type: ASSESSMENT_TYPES.EXERCISE,
        date: '2026-05-10',
        maxScore: 30,
        obtainedScore: 20.45,
      }),
      createAssessment({
        subjectId: subject.id,
        title: 'Projeto Final',
        type: ASSESSMENT_TYPES.PROJECT,
        date: '2026-06-15',
        maxScore: 30,
        obtainedScore: null,
      }),
    ];

    const summary = calculateSubjectPerformance(subject, assessments);

    expect(summary.accumulatedPoints).toBe(60);
    expect(summary.pointsNeeded).toBe(0);
    expect(summary.requiredPercentageOnRemaining).toBe(0);
    expect(summary.status).toBe(ACADEMIC_STATUS.APPROVED);
  });

  it('classifica corretamente pontuação decimal imediatamente abaixo da nota mínima (59.99)', () => {
    const inProgressNearBorder = [
      createAssessment({
        subjectId: subject.id,
        title: 'Prova 1',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-04-10',
        maxScore: 99.99,
        obtainedScore: 59.99,
      }),
      createAssessment({
        subjectId: subject.id,
        title: 'Atividade Prática',
        type: ASSESSMENT_TYPES.PRACTICAL_ACTIVITY,
        date: '2026-06-10',
        maxScore: 0.01,
        obtainedScore: null,
      }),
    ];

    const summary = calculateSubjectPerformance(subject, inProgressNearBorder);

    expect(summary.accumulatedPoints).toBe(59.99);
    expect(summary.remainingPoints).toBe(0.01);
    expect(summary.pointsNeeded).toBe(0.01);
    expect(summary.requiredPercentageOnRemaining).toBe(100);
    expect(summary.status).toBe(ACADEMIC_STATUS.IN_PROGRESS);
  });

  it('classifica como APROVADO quando O >= M mesmo havendo avaliações pendentes', () => {
    const assessments = [
      createAssessment({
        subjectId: subject.id,
        title: 'Prova 1',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-04-10',
        maxScore: 70,
        obtainedScore: 62,
      }),
      createAssessment({
        subjectId: subject.id,
        title: 'Trabalho Final',
        type: ASSESSMENT_TYPES.ASSIGNMENT,
        date: '2026-06-20',
        maxScore: 30,
        obtainedScore: null,
      }),
    ];

    const summary = calculateSubjectPerformance(subject, assessments);

    expect(summary.accumulatedPoints).toBe(62);
    expect(summary.pointsNeeded).toBe(0);
    expect(summary.requiredPercentageOnRemaining).toBe(0);
    expect(summary.status).toBe(ACADEMIC_STATUS.APPROVED);
  });

  it('classifica como APROVACAO_INVIAVEL quando N > R e ainda há pontos restantes (R > 0)', () => {
    const assessments = [
      createAssessment({
        subjectId: subject.id,
        title: 'Prova 1',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-04-10',
        maxScore: 50,
        obtainedScore: 5,
      }),
      createAssessment({
        subjectId: subject.id,
        title: 'Prova 2',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-06-10',
        maxScore: 50,
        obtainedScore: null,
      }),
    ];

    const summary = calculateSubjectPerformance(subject, assessments);

    expect(summary.remainingPoints).toBe(50);
    expect(summary.pointsNeeded).toBe(55);
    expect(summary.requiredPercentageOnRemaining).toBe(110);
    expect(summary.status).toBe(ACADEMIC_STATUS.INFEASIBLE);
  });

  it('classifica como REPROVADO_POR_PONTUACAO quando R = 0 e O < M (tratando divisão por zero)', () => {
    const assessments = [
      createAssessment({
        subjectId: subject.id,
        title: 'Prova 1',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-04-10',
        maxScore: 50,
        obtainedScore: 30,
      }),
      createAssessment({
        subjectId: subject.id,
        title: 'Prova 2',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-06-10',
        maxScore: 50,
        obtainedScore: 29.99,
      }),
    ];

    const summary = calculateSubjectPerformance(subject, assessments);

    expect(summary.completedMaxPoints).toBe(100);
    expect(summary.accumulatedPoints).toBe(59.99);
    expect(summary.remainingPoints).toBe(0);
    expect(summary.pointsNeeded).toBe(0.01);
    expect(summary.performancePercentage).toBe(59.99);
    expect(summary.requiredPercentageOnRemaining).toBeNull();
    expect(summary.status).toBe(ACADEMIC_STATUS.FAILED_BY_SCORE);
  });

  it('considera avaliação concluída com nota zero nos cálculos de A, O e aproveitamento', () => {
    const assessments = [
      createAssessment({
        subjectId: subject.id,
        title: 'Atividade Prática 1',
        type: ASSESSMENT_TYPES.PRACTICAL_ACTIVITY,
        date: '2026-04-02',
        maxScore: 20,
        obtainedScore: 0,
      }),
    ];

    const summary = calculateSubjectPerformance(subject, assessments);

    expect(summary.completedMaxPoints).toBe(20);
    expect(summary.accumulatedPoints).toBe(0);
    expect(summary.remainingPoints).toBe(80);
    expect(summary.performancePercentage).toBe(0);
    expect(summary.requiredPercentageOnRemaining).toBe(75);
    expect(summary.status).toBe(ACADEMIC_STATUS.IN_PROGRESS);
  });

  it('rejeita coleções com avaliações de IDs duplicados em todas as funções de cálculo', () => {
    const duplicated = [
      createAssessment({
        id: 'dup-01',
        subjectId: subject.id,
        title: 'Prova 1',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-04-10',
        maxScore: 25,
        obtainedScore: 20,
      }),
      createAssessment({
        id: 'dup-01',
        subjectId: subject.id,
        title: 'Prova 1 (Duplicada)',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-04-10',
        maxScore: 25,
        obtainedScore: 20,
      }),
    ];

    expect(() => calculateAccumulatedPoints(duplicated)).toThrow(DomainValidationError);
    expect(() => calculateCompletedMaxPoints(duplicated)).toThrow(DomainValidationError);
    expect(() => calculatePerformancePercentage(duplicated)).toThrow(DomainValidationError);
    expect(() => calculateRemainingPoints(subject, duplicated)).toThrow(DomainValidationError);
    expect(() => calculatePointsNeededForApproval(subject, duplicated)).toThrow(
      DomainValidationError,
    );
    expect(() => calculateRequiredPercentageOnRemaining(subject, duplicated)).toThrow(
      DomainValidationError,
    );
    expect(() => classifyAcademicStatus(subject, duplicated)).toThrow(DomainValidationError);
    expect(() => calculateSubjectPerformance(subject, duplicated)).toThrow(DomainValidationError);
  });

  it('rejeita coleções inconsistentes, elementos inválidos, avaliação órfã ou soma acima de T', () => {
    const foreignAssessment = createAssessment({
      subjectId: 'outra-disciplina',
      title: 'P1',
      type: ASSESSMENT_TYPES.EXAM,
      date: '2026-04-10',
      maxScore: 20,
      obtainedScore: 15,
    });

    expect(() => calculateSubjectPerformance(subject, [foreignAssessment])).toThrow(
      DomainValidationError,
    );
    expect(() => calculateAccumulatedPoints(null)).toThrow(DomainValidationError);
    expect(() => calculateAccumulatedPoints([null])).toThrow(DomainValidationError);
    expect(() =>
      calculateAccumulatedPoints([
        {
          id: 'inv-1',
          subjectId: subject.id,
          title: 'Corrompida',
          type: ASSESSMENT_TYPES.EXAM,
          date: '2026-04-10',
          maxScore: 10,
          obtainedScore: 25,
        },
      ]),
    ).toThrow(DomainValidationError);

    const overflowAssessments = [
      createAssessment({
        subjectId: subject.id,
        title: 'P1',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-04-10',
        maxScore: 60,
        obtainedScore: 40,
      }),
      createAssessment({
        subjectId: subject.id,
        title: 'P2',
        type: ASSESSMENT_TYPES.EXAM,
        date: '2026-05-10',
        maxScore: 50,
        obtainedScore: null,
      }),
    ];

    expect(() => calculateSubjectPerformance(subject, overflowAssessments)).toThrow(
      DomainValidationError,
    );
  });
});
