import { describe, it, expect } from 'vitest';
import { availability, canStart, dayState, cleanCalendar, spanDays, daysFor, jobDays } from './availability.js';
import { mergeSettings, publicConfig } from './defaults.js';
import { validateRequest } from './booking.js';
import { prefillFromQuery } from './prefill.js';

// 2026-12-07 = poniedziałek
const settings = mergeSettings({
  calendar: { enabled: true, workDays: [1, 2, 3, 4, 5], capacity: 1, blocked: ['2026-12-24'] },
  services: [
    { id: 'pakiet-basic', name: 'Basic', price: 450, days: 1 },
    { id: 'pakiet-standard', name: 'Standard', price: 1300, days: '2' },
    { id: 'pakiet-premium', name: 'Premium', price: 2100, days: 3 },
    { id: 'upgrade-gyeon', name: 'Gyeon', price: 300 },
  ],
});
const job = (date, status, serviceId, extra = {}) => ({ date, status, services: [{ serviceId }], ...extra });
const today = '2026-12-06'; // niedziela

describe('kalendarz dostępności', () => {
  it('ustawienia: czyszczenie dni pracy, blokad i pojemności', () => {
    expect(cleanCalendar({ workDays: [9, 'x'], blocked: ['zle', '2026-12-24', '2026-12-24'], capacity: 0 })).toEqual({ enabled: false, workDays: [1, 2, 3, 4, 5, 6], capacity: 1, blocked: ['2026-12-24'], horizonDays: 61 });
    expect(settings.services.find((s) => s.id === 'pakiet-standard').days).toBe(2);
    expect(settings.services.find((s) => s.id === 'upgrade-gyeon').days).toBeUndefined();
    expect(mergeSettings(null).calendar.enabled).toBe(false);
  });

  it('czas zajęcia: największy z wybranych usług, z pominięciem weekendu i blokad', () => {
    expect(daysFor(['pakiet-premium', 'upgrade-gyeon'], settings.services)).toBe(3);
    expect(daysFor([], settings.services)).toBe(1);
    expect(spanDays('2026-12-11', 3, settings.calendar)).toEqual(['2026-12-11', '2026-12-14', '2026-12-15']); // pt → pn, wt
    expect(spanDays('2026-12-23', 2, settings.calendar)).toEqual(['2026-12-23', '2026-12-25']); // 24 zablokowany
    expect(jobDays({ days: 5 }, settings.services)).toBe(5);
  });

  it('zajęte dni z zleceń (zapytanie też blokuje), anulowane i odebrane nie', () => {
    const jobs = [job('2026-12-08', 'umowione', 'pakiet-premium'), job('2026-12-14', 'zapytanie', 'pakiet-basic'), job('2026-12-16', 'anulowane', 'pakiet-premium'), job('2026-12-17', 'odebrane', 'pakiet-basic')];
    const av = availability({ jobs, settings, today });
    expect(av.from).toBe('2026-12-07');
    expect(av.to).toBe('2027-02-05');
    expect(av.full).toEqual(['2026-12-08', '2026-12-09', '2026-12-10', '2026-12-14']);
    expect(av.serviceDays).toEqual({ 'pakiet-basic': 1, 'pakiet-standard': 2, 'pakiet-premium': 3, 'upgrade-gyeon': 1 });
    expect(dayState(av, '2026-12-08')).toBe('busy');
    expect(dayState(av, '2026-12-12')).toBe('off');
    expect(dayState(av, '2026-12-24')).toBe('off');
    expect(dayState(av, '2026-12-07')).toBe('free');
    expect(dayState(av, '2026-12-06')).toBe('out');
    // Premium od pt 11.12 nachodzi na zajęty pn 14.12; Basic w pt – OK, odbiór tego samego dnia
    expect(canStart(av, '2026-12-11', 3).ok).toBe(false);
    expect(canStart(av, '2026-12-11', 1)).toEqual({ ok: true, days: ['2026-12-11'], pickup: '2026-12-11' });
    expect(canStart(av, '2026-12-15', 3)).toEqual({ ok: true, days: ['2026-12-15', '2026-12-16', '2026-12-17'], pickup: '2026-12-17' });
  });

  it('pojemność: 2 auta naraz', () => {
    const s2 = mergeSettings({ ...settings, calendar: { ...settings.calendar, capacity: 2 } });
    const av = availability({ jobs: [job('2026-12-08', 'umowione', 'pakiet-basic')], settings: s2, today });
    expect(av.full).toEqual([]);
    const av2 = availability({ jobs: [job('2026-12-08', 'umowione', 'pakiet-basic'), job('2026-12-08', 'w_trakcie', 'pakiet-basic')], settings: s2, today });
    expect(av2.full).toEqual(['2026-12-08']);
  });

  it('walidacja rezerwacji: zajęty dzień odrzucony, wolny przyjęty, jeden dzień bez godziny', () => {
    const av = availability({ jobs: [job('2026-12-08', 'umowione', 'pakiet-basic')], settings, today });
    const body = { make: 'Audi', model: 'A4', sizeId: 'sedan', serviceIds: ['pakiet-standard'], name: 'Jan', phone: '600100200', email: 'jan@example.com', consent: true };
    const bad = validateRequest({ ...body, slots: [{ date: '2026-12-07', time: '09:00' }] }, settings, today, av); // pn + wt(zajęty)
    expect(bad.errors.slots).toMatch(/zajęty/);
    const ok = validateRequest({ ...body, slots: [{ date: '2026-12-09', time: '09:00' }, { date: '2026-12-10' }] }, settings, today, av);
    expect(ok.ok).toBe(true);
    expect(ok.clean.slots).toEqual([{ date: '2026-12-09', time: '' }]);
    expect(ok.clean.days).toBe(2);
    expect(validateRequest({ ...body, slots: [] }, settings, today, av).errors.slots).toMatch(/kalendarzu/);
  });

  it('formularz klienta dostaje tylko informację o włączeniu kalendarza i czasy usług', () => {
    const pub = publicConfig(settings);
    expect(pub.calendar).toEqual({ enabled: true });
    expect(pub.services.find((s) => s.id === 'pakiet-premium').days).toBe(3);
  });

  it('dzień oddania z linku (?data=)', () => {
    expect(prefillFromQuery('?data=2026-12-15', settings).slots).toEqual([{ date: '2026-12-15', time: '' }]);
    expect(prefillFromQuery('?data=jutro', settings).slots).toBeUndefined();
  });
});
