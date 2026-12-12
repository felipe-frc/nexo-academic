import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MIN_PASSING_POINTS,
  DEFAULT_SUBJECT_COLOR,
  DEFAULT_TOTAL_POINTS,
  DomainValidationError,
  MAX_SAFE_SCORE,
  createSubject,
  validateSubject,
} from '../../src/domain/index.js';

describe('Entidade Disciplina (subject)', () => {
  it('cria disciplina válida aplicando valores padrão', () => {
    const subject = createSubject({ name: 'Estruturas de Dados' });

    expect(subject.id).toBeTypeOf('string');
    expect(subject.id.length).toBeGreaterThan(0);
    expect(subject.name).toBe('Estruturas de Dados');
    expect(subject.professor).toBeNull();
    expect(subject.color).toBe(DEFAULT_SUBJECT_COLOR);
    expect(subject.totalPoints).toBe(DEFAULT_TOTAL_POINTS);
    expect(subject.minPassingPoints).toBe(DEFAULT_MIN_PASSING_POINTS);
    expect(Object.isFrozen(subject)).toBe(true);
  });

  it('cria disciplina válida com campos personalizados e precisão de duas casas decimais', () => {
    const subject = createSubject({
      id: 'sub-01',
      name: '  Algoritmos  ',
      professor: '  Profa. Ana Silva  ',
      color: '#10b981',
      totalPoints: 100.5,
      minPassingPoints: 60.25,
    });

    expect(subject).toEqual({
      id: 'sub-01',
      name: 'Algoritmos',
      professor: 'Profa. Ana Silva',
      color: '#10b981',
      totalPoints: 100.5,
      minPassingPoints: 60.25,
    });
  });

  it('normaliza professor vazio ou apenas espaços para null', () => {
    const subject = createSubject({ name: 'Banco de Dados', professor: '   ' });
    expect(subject.professor).toBeNull();
  });

  it('rejeita nome ausente ou vazio', () => {
    const emptyName = validateSubject({ name: '   ' });
    expect(emptyName.valid).toBe(false);
    expect(emptyName.errors.length).toBeGreaterThan(0);

    expect(() => createSubject({})).toThrow(DomainValidationError);
  });

  it('rejeita pontuação total zero, negativa ou inválida', () => {
    expect(validateSubject({ name: 'Redes', totalPoints: 0 }).valid).toBe(false);
    expect(validateSubject({ name: 'Redes', totalPoints: -10 }).valid).toBe(false);
    expect(validateSubject({ name: 'Redes', totalPoints: Number.NaN }).valid).toBe(false);
    expect(validateSubject({ name: 'Redes', totalPoints: Number.POSITIVE_INFINITY }).valid).toBe(
      false,
    );
    expect(validateSubject({ name: 'Redes', totalPoints: '100' }).valid).toBe(false);
  });

  it('rejeita valores numéricos extremos que ultrapassam o limite seguro de centésimos', () => {
    expect(validateSubject({ name: 'Extremo', totalPoints: Number.MAX_SAFE_INTEGER }).valid).toBe(
      false,
    );
    expect(validateSubject({ name: 'Extremo', totalPoints: 1e15 }).valid).toBe(false);
    expect(validateSubject({ name: 'Extremo', totalPoints: Number.MAX_VALUE }).valid).toBe(false);
    expect(validateSubject({ name: 'Extremo', totalPoints: MAX_SAFE_SCORE + 0.01 }).valid).toBe(
      false,
    );
    expect(() =>
      createSubject({ name: 'Extremo', totalPoints: 1e15, minPassingPoints: 1e15 }),
    ).toThrow(DomainValidationError);
  });

  it('aceita pontuação no limite numérico seguro exatamente permitido', () => {
    const subject = createSubject({
      name: 'Limite Seguro',
      totalPoints: MAX_SAFE_SCORE,
      minPassingPoints: 60,
    });

    expect(subject.totalPoints).toBe(MAX_SAFE_SCORE);
  });

  it('rejeita pontuação mínima zero, negativa ou superior à pontuação total', () => {
    expect(validateSubject({ name: 'Compiladores', minPassingPoints: 0 }).valid).toBe(false);
    expect(validateSubject({ name: 'Compiladores', minPassingPoints: -5 }).valid).toBe(false);
    expect(
      validateSubject({ name: 'Compiladores', totalPoints: 50, minPassingPoints: 60 }).valid,
    ).toBe(false);
  });

  it('aceita pontuação mínima igual à pontuação total', () => {
    const subject = createSubject({
      name: 'Seminário Integrador',
      totalPoints: 10,
      minPassingPoints: 10,
    });

    expect(subject.minPassingPoints).toBe(10);
  });

  it('rejeita valores com mais de duas casas decimais', () => {
    expect(validateSubject({ name: 'IA', totalPoints: 100.125 }).valid).toBe(false);
    expect(validateSubject({ name: 'IA', minPassingPoints: 60.001 }).valid).toBe(false);
  });

  it('rejeita cor de identificação fora do formato hexadecimal', () => {
    expect(validateSubject({ name: 'SO', color: 'azul' }).valid).toBe(false);
    expect(validateSubject({ name: 'SO', color: '#12345' }).valid).toBe(false);
  });
});
