import { describe, it, expect } from 'vitest';
import { mergeSettings, publicConfig, normalizeService } from './defaults.js';
import { calcQuote } from './pricing.js';

const base = mergeSettings(null);
const S = mergeSettings({
  ...base,
  services: [
    { id: 'pakiet-basic', name: 'Pakiet Basic', price: 450, sizePrices: { small: 450, sedan: 550, suv: 650 } },
    { id: 'pakiet-premium', name: 'Pakiet Premium', price: 2100, sizePrices: { small: '2100', sedan: '2 400', suv: '2900' } },
    { id: 'upgrade-gyeon', name: 'Gyeon', price: 300, sizePrices: { small: 300, sedan: 300, suv: 300 } },
    { id: 'one-step', name: 'One Step', price: 1200, correction: true, sizePrices: { sedan: '', suv: 'abc' } },
  ],
});
const q = (ids, sizeId, paintId = 'good') => calcQuote({ serviceIds: ids, sizeId, paintId }, S);

describe('ceny wg wielkości auta', () => {
  it('dokładne ceny pakietów dla każdej wielkości (jak na arcdetailing.pl)', () => {
    expect(['small', 'sedan', 'suv'].map((z) => q(['pakiet-basic'], z).total)).toEqual([450, 550, 650]);
    expect(['small', 'sedan', 'suv'].map((z) => q(['pakiet-premium', 'upgrade-gyeon'], z).total)).toEqual([2400, 2700, 3200]);
  });
  it('puste lub błędne pola – cena z mnożnika jak dotąd', () => {
    expect(S.services.find((x) => x.id === 'one-step').sizePrices).toBeUndefined();
    expect(q(['one-step'], 'suv').total).toBe(1560);
    expect(q(['one-step'], 'suv', 'bad').total).toBe(1950);
  });
  it('liczby z polami tekstowymi („2 400”) zapisują się jako liczby', () => {
    expect(S.services.find((x) => x.id === 'pakiet-premium').sizePrices).toEqual({ small: 2100, sedan: 2400, suv: 2900 });
    expect(normalizeService({ id: 'x', name: 'x', price: 1 }).sizePrices).toBeUndefined();
  });
  it('formularz klienta dostaje ceny wg wielkości', () => {
    const pub = publicConfig(S);
    expect(pub.services.find((x) => x.id === 'pakiet-basic').sizePrices).toEqual({ small: 450, sedan: 550, suv: 650 });
    expect('sizePrices' in pub.services.find((x) => x.id === 'one-step')).toBe(false);
  });
});
