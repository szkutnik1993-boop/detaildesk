import { describe, it, expect } from 'vitest';
import { normRef, captureRef, storedRef, REF_KEY } from './referral.js';

const mem = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m };
};
const DAY = 86400000;

describe('kody polecające', () => {
  it('ujednolica i sprawdza format', () => {
    expect(normRef(' kfdetailing ')).toBe('KFDETAILING');
    expect(normRef('kf-detailing_1')).toBe('KF-DETAILING_1');
    for (const bad of ['', 'a', 'KF DETAILING', '<script>', 'x'.repeat(33)]) expect(normRef(bad)).toBeNull();
  });
  it('?ref= zapamiętuje kod na 30 dni', () => {
    const s = mem();
    expect(captureRef('?ref=kfdetailing', s, 0)).toBe('KFDETAILING');
    expect(storedRef(s, 29 * DAY)).toBe('KFDETAILING');
    expect(storedRef(s, 30 * DAY + 1)).toBeNull();
    expect(s.m.has(REF_KEY)).toBe(false); // wygasły kod usunięty
  });
  it('adres bez kodu lub z błędnym kodem nie nadpisuje zapamiętanego', () => {
    const s = mem();
    captureRef('?ref=KFDETAILING', s, 0);
    expect(captureRef('?utm=x', s, DAY)).toBeNull();
    expect(captureRef('?ref=zły kod', s, DAY)).toBeNull();
    expect(storedRef(s, 2 * DAY)).toBe('KFDETAILING');
  });
  it('nowszy link partnera zastępuje poprzedni kod', () => {
    const s = mem();
    captureRef('?ref=AAA', s, 0);
    captureRef('?ref=BBB', s, DAY);
    expect(storedRef(s, DAY)).toBe('BBB');
  });
});
