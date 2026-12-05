import { describe, it, expect } from 'vitest';
import { prefillFromQuery } from './prefill.js';

const cfg = {
  services: [{ id: 'mycie' }, { id: 'one-step' }, { id: 'ceramika' }, { id: 'ukryta', hidden: true }],
  sizes: [{ id: 'small' }, { id: 'sedan' }, { id: 'suv' }],
  paints: [{ id: 'good' }, { id: 'bad' }],
};

describe('rezerwacja – wypełnienie z linku', () => {
  it('przyjmuje usługi z cennika, wielkość auta, markę, model i uwagi', () => {
    expect(prefillFromQuery('?uslugi=one-step,ceramika&auto=suv&marka=Audi&model=A4&uwagi=Dodatki:%20reflektory', cfg)).toEqual({
      serviceIds: ['one-step', 'ceramika'], sizeId: 'suv', make: 'Audi', model: 'A4', note: 'Dodatki: reflektory',
    });
  });
  it('pomija nieznane i ukryte usługi oraz złe wielkości/lakier', () => {
    expect(prefillFromQuery('?uslugi=hack,ukryta,mycie,mycie&auto=tir&lakier=zloty', cfg)).toEqual({ serviceIds: ['mycie'] });
  });
  it('przycina długie teksty i usuwa znaki sterujące', () => {
    const r = prefillFromQuery('?marka=' + 'A'.repeat(100) + '&uwagi=a%0Ab%00c', cfg);
    expect(r.make.length).toBe(40);
    expect(r.note).toBe('a b c');
  });
  it('bez parametrów lub bez cennika – nic nie zmienia', () => {
    expect(prefillFromQuery('', cfg)).toEqual({});
    expect(prefillFromQuery('?uslugi=mycie', null)).toEqual({});
  });
});
