import { afterEach, describe, expect, it, vi } from 'vitest';
import { ASSESSMENT_TYPES, createAssessment, createSubject } from '../../src/domain/index.js';
import {
  TIMELINE_CATEGORY,
  formatLocalCalendarDate,
  getPendingAssessments,
  normalizeReferenceDate,
} from '../../src/analytics/index.js';

describe('Reprodução de Bug (BUG-SOC-003) — Data civil local versus UTC na virada de dia/mês/ano', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('deve utilizar a data civil local (2026-12-31) às 22:30 do horário local na virada de ano', () => {
    vi.useFakeTimers();
    // 31/12/2026 às 22:30 no fuso local (em America/Sao_Paulo UTC-3 equivale a 2027-01-01T01:30:00Z)
    vi.setSystemTime(new Date(2026, 11, 31, 22, 30, 0));

    const subject = createSubject({ id: 'sub-tz', name: 'Sistemas Distribuídos' });
    const assessmentToday = createAssessment({
      id: 'av-virada',
      subjectId: subject.id,
      title: 'Entrega de Fim de Ano',
      type: ASSESSMENT_TYPES.PROJECT,
      date: '2026-12-31',
      maxScore: 30,
      obtainedScore: null,
    });

    expect(normalizeReferenceDate()).toBe('2026-12-31');

    const pending = getPendingAssessments([subject], [assessmentToday]);
    expect(pending.referenceDate).toBe('2026-12-31');
    expect(pending.grouped.today).toHaveLength(1);
    expect(pending.grouped.today[0].timelineCategory).toBe(TIMELINE_CATEGORY.TODAY);
    expect(pending.grouped.pastPending).toHaveLength(0);
  });

  it('extrai a data civil local independentemente de toISOString() divergir em UTC (reproduzível em CI/UTC)', () => {
    const divergentDateLike = {
      getFullYear: () => 2026,
      getMonth: () => 11,
      getDate: () => 31,
      toISOString: () => '2027-01-01T01:30:00.000Z',
    };

    expect(formatLocalCalendarDate(divergentDateLike)).toBe('2026-12-31');
  });

  it('trata corretamente virada de dia, virada de mês e transição antes/depois da meia-noite local', () => {
    vi.useFakeTimers();

    // Virada de dia (23:59:59 -> 00:00:00)
    vi.setSystemTime(new Date(2026, 3, 15, 23, 59, 59));
    expect(normalizeReferenceDate()).toBe('2026-04-15');

    vi.setSystemTime(new Date(2026, 3, 16, 0, 0, 0));
    expect(normalizeReferenceDate()).toBe('2026-04-16');

    // Virada de mês (30/04 23:59:59 -> 01/05 00:00:00)
    vi.setSystemTime(new Date(2026, 3, 30, 23, 59, 59));
    expect(normalizeReferenceDate()).toBe('2026-04-30');

    vi.setSystemTime(new Date(2026, 4, 1, 0, 0, 0));
    expect(normalizeReferenceDate()).toBe('2026-05-01');
  });

  it('reclassifica avaliações corretamente na virada da meia-noite local e preserva referenceDate explícita', () => {
    vi.useFakeTimers();
    const subject = createSubject({ id: 'sub-ano', name: 'Redes' });
    const assessments = [
      createAssessment({
        id: 'av-31',
        subjectId: subject.id,
        title: 'Entrega 31/12',
        type: ASSESSMENT_TYPES.ASSIGNMENT,
        date: '2026-12-31',
        maxScore: 20,
        obtainedScore: null,
      }),
      createAssessment({
        id: 'av-01',
        subjectId: subject.id,
        title: 'Entrega 01/01',
        type: ASSESSMENT_TYPES.ASSIGNMENT,
        date: '2027-01-01',
        maxScore: 20,
        obtainedScore: null,
      }),
    ];

    // Imediatamente antes da meia-noite local de 31/12/2026
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59, 59));
    const beforeMidnight = getPendingAssessments([subject], assessments);
    expect(beforeMidnight.referenceDate).toBe('2026-12-31');
    expect(beforeMidnight.grouped.today.map((item) => item.id)).toEqual(['av-31']);
    expect(beforeMidnight.grouped.upcoming.map((item) => item.id)).toEqual(['av-01']);

    // Imediatamente após a meia-noite local de 01/01/2027
    vi.setSystemTime(new Date(2027, 0, 1, 0, 0, 0));
    const afterMidnight = getPendingAssessments([subject], assessments);
    expect(afterMidnight.referenceDate).toBe('2027-01-01');
    expect(afterMidnight.grouped.pastPending.map((item) => item.id)).toEqual(['av-31']);
    expect(afterMidnight.grouped.today.map((item) => item.id)).toEqual(['av-01']);

    // Data explícita continua prevalecendo sobre o relógio do ambiente
    const explicit = getPendingAssessments([subject], assessments, {
      referenceDate: '2026-12-30',
    });
    expect(explicit.referenceDate).toBe('2026-12-30');
    expect(explicit.grouped.upcoming).toHaveLength(2);
  });
});
