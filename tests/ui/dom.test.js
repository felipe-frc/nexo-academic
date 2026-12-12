import { describe, expect, it } from 'vitest';
import { ACADEMIC_STATUS } from '../../src/domain/index.js';
import { TIMELINE_CATEGORY } from '../../src/analytics/index.js';
import {
  NAVIGATION_ITEMS,
  formatDateBr,
  formatNumberPtBr,
  formatPercentage,
  formatPoints,
  getStatusMeta,
  getTimelineMeta,
  parseOptionalNumber,
} from '../../src/ui/index.js';

describe('Utilitários de UI e Formatação Segura (ui/dom)', () => {
  it('não confunde valores indisponíveis (null/undefined/NaN) com zero na formatação', () => {
    expect(formatNumberPtBr(null)).toBe('—');
    expect(formatNumberPtBr(Number.NaN)).toBe('—');
    expect(formatPoints(null)).toBe('Indisponível');
    expect(formatPercentage(null)).toBe('Indisponível');

    expect(formatPoints(0)).toBe('0,00 pts');
    expect(formatPercentage(0)).toBe('0,00%');
    expect(formatPercentage(75.5)).toBe('75,50%');
  });

  it('converte entradas numéricas diferenciando campo vazio (null) de nota zero (0)', () => {
    expect(parseOptionalNumber('')).toBeNull();
    expect(parseOptionalNumber('   ')).toBeNull();
    expect(parseOptionalNumber(null)).toBeNull();
    expect(parseOptionalNumber('0')).toBe(0);
    expect(parseOptionalNumber('0,00')).toBe(0);
    expect(parseOptionalNumber('22,5')).toBe(22.5);
    expect(parseOptionalNumber('37.75')).toBe(37.75);
  });

  it('formata datas ISO YYYY-MM-DD para o padrão brasileiro DD/MM/YYYY', () => {
    expect(formatDateBr('2026-12-31')).toBe('31/12/2026');
    expect(formatDateBr('2026-04-05')).toBe('05/04/2026');
    expect(formatDateBr('invalida')).toBe('—');
    expect(formatDateBr(null)).toBe('—');
  });

  it('fornece rótulos, símbolos e classes acessíveis para todos os estados e prazos', () => {
    for (const status of Object.values(ACADEMIC_STATUS)) {
      const meta = getStatusMeta(status);
      expect(meta.label.length).toBeGreaterThan(0);
      expect(meta.symbol.length).toBeGreaterThan(0);
      expect(meta.badgeClass.startsWith('badge-')).toBe(true);
    }

    for (const category of Object.values(TIMELINE_CATEGORY)) {
      const meta = getTimelineMeta(category);
      expect(meta.symbol.length).toBeGreaterThan(0);
      expect(meta.badgeClass.startsWith('badge-')).toBe(true);
    }

    expect(NAVIGATION_ITEMS).toHaveLength(5);
  });
});
