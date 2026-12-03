import { describe, it, expect } from 'vitest';
import { foundersStatus, FOUNDER_SLOTS } from '../../supabase/functions/_shared/founders.js';
import { defaultPriceCents } from './revenue.js';

describe('oferta założycielska – licznik miejsc', () => {
  it('liczy wolne miejsca z 10', () => {
    expect(FOUNDER_SLOTS).toBe(10);
    expect(foundersStatus(0)).toEqual({ slots: 10, taken: 0, left: 10 });
    expect(foundersStatus(2)).toEqual({ slots: 10, taken: 2, left: 8 });
    expect(foundersStatus(10).left).toBe(0);
    expect(foundersStatus(37)).toEqual({ slots: 10, taken: 10, left: 0 });
    expect(foundersStatus(null).left).toBe(10);
  });
  it('zgodny z ceną domyślną w panelu: tyle samo studiów ma 29 zł', () => {
    const studios = Array.from({ length: 13 }, (_, i) => ({ id: i, plan: i === 0 ? 'lifetime' : 'trial', created_at: `2026-01-${String(i + 1).padStart(2, '0')}` }));
    const at29 = studios.filter((s) => s.plan !== 'lifetime' && defaultPriceCents(s, studios) === 2900).length;
    expect(at29).toBe(foundersStatus(studios.filter((s) => s.plan !== 'lifetime').length).taken);
  });
});
