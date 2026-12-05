import { describe, it, expect } from 'vitest';
import { cleanPickup, publicPickup, pickupLabel, mapsLink } from './pickup.js';
import { validateRequest } from './booking.js';
import { DEFAULT_SETTINGS, mergeSettings, publicConfig } from './defaults.js';
import { ownerNewRequest, clientConfirmed } from '../../supabase/functions/_shared/emails.js';

const ON = { enabled: true, price: 'do 30 km – 50 zł', area: 'Płońsk i okolice', description: '' };
const settings = (pickup) => mergeSettings({ pickup });

describe('odbiór i dostawa auta', () => {
  it('domyślnie wyłączone; ustawienia łączą się z domyślnymi', () => {
    expect(DEFAULT_SETTINGS.pickup.enabled).toBe(false);
    expect(mergeSettings({}).pickup).toEqual({ enabled: false, price: '', area: '', description: '' });
    expect(mergeSettings({ pickup: { enabled: true, price: '50 zł' } }).pickup.price).toBe('50 zł');
  });

  it('publiczny cennik: tylko gdy studio włączyło usługę', () => {
    expect(publicConfig(settings({ enabled: false })).pickup).toBeNull();
    expect(publicConfig(settings(ON)).pickup).toMatchObject({ enabled: true, price: 'do 30 km – 50 zł', area: 'Płońsk i okolice' });
    expect(publicPickup({ enabled: true, price: 'x'.repeat(500) }).price.length).toBe(120);
  });

  it('wybór klienta: odbiór/podwiezienie wymaga adresu; wyłączona usługa ignoruje dane', () => {
    expect(cleanPickup({ car: true, address: 'ul. Płocka 12, Płońsk' }, ON)).toEqual({ pickup: { car: true, ride: false, address: 'ul. Płocka 12, Płońsk' }, error: null });
    expect(cleanPickup({ ride: true, address: '' }, ON).error).toMatch(/adres/);
    expect(cleanPickup({ car: false, ride: false, address: 'coś' }, ON)).toEqual({ pickup: null, error: null });
    expect(cleanPickup({ car: true, address: 'ul. Płocka 12' }, { enabled: false })).toEqual({ pickup: null, error: null });
    expect(cleanPickup({ car: 'true', address: 'ul. Płocka 12' }, ON).pickup).toBeNull(); // tylko prawdziwe true
  });

  it('walidacja zapytania (przeglądarka i serwer) zapisuje odbiór', () => {
    const s = settings(ON);
    const body = { make: 'Audi', model: 'A4', sizeId: s.sizes[0].id, serviceIds: [s.services[0].id], slots: [{ date: '2099-01-02', time: '10:00' }], name: 'Anna', phone: '600100200', email: 'a@b.pl', consent: true };
    expect(validateRequest({ ...body, pickup: { car: true, address: 'ul. Płocka 12, Płońsk' } }, s, '2026-12-05').clean.pickup).toEqual({ car: true, ride: false, address: 'ul. Płocka 12, Płońsk' });
    const bad = validateRequest({ ...body, pickup: { car: true, address: '' } }, s, '2026-12-05');
    expect(bad.ok).toBe(false);
    expect(bad.errors.pickupAddress).toBeTruthy();
    expect(validateRequest(body, s, '2026-12-05').clean.pickup).toBeNull();
  });

  it('opis dla studia i link do nawigacji', () => {
    expect(pickupLabel({ car: true })).toBe('Odbiór i odwiezienie auta');
    expect(pickupLabel({ ride: true })).toBe('Podwiezienie klienta');
    expect(pickupLabel({ car: true, ride: true })).toBe('Odbiór auta + podwiezienie klienta');
    expect(pickupLabel(null)).toBe('');
    expect(mapsLink('ul. Płocka 12, Płońsk')).toBe('https://www.google.com/maps/search/?api=1&query=ul.%20P%C5%82ocka%2012%2C%20P%C5%82o%C5%84sk');
  });

  it('e-mail „Nowe zapytanie” i potwierdzenie dla klienta pokazują odbiór (z escapowaniem)', () => {
    const job = { client: { name: 'Anna' }, price: 250, services: [], proposedSlots: [], date: '2026-12-12', time: '10:00', pickup: { car: true, ride: false, address: 'ul. <Płocka> 12' } };
    const studio = { name: 'ARC Detailing', signature: 'Tomek' };
    const a = ownerNewRequest({ job, carLabel: 'Audi A4', studio, appLink: 'https://app/x' }).html;
    expect(a).toContain('🚗 Odbiór i odwiezienie auta');
    expect(a).toContain('ul. &lt;Płocka&gt; 12');
    expect(clientConfirmed({ job, carLabel: 'Audi A4', studio, jobLink: 'https://x', icsLink: 'https://y' }).html).toContain('Odbiór i odwiezienie auta');
    expect(ownerNewRequest({ job: { ...job, pickup: null }, carLabel: 'Audi A4', studio, appLink: 'x' }).html).not.toContain('🚗');
  });
});
