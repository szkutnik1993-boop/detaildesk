import { describe, it, expect } from 'vitest';
import { clientThanks, safeReviewUrl } from '../../supabase/functions/_shared/emails.js';
import { applyTransition, dueThanks } from '../../supabase/functions/_shared/status.js';
import { clientReady } from '../../supabase/functions/_shared/emails.js';
import { DEFAULT_SETTINGS } from '../../supabase/functions/_shared/defaults.js';

const studio = { name: 'ARC Detailing', signature: 'Tomek', phone: '691 192 432', email: 'arccardetailing@gmail.com', logoUrl: null };
const job = { client: { name: 'Anna Kowalska' }, services: [{ name: 'Korekta One Step' }] };
const base = { job, carLabel: 'Audi A4', studio, jobLink: 'https://detaildesk.pl/zlecenie/?t=abc', bookingUrl: 'https://detaildesk.pl/arc-detailing' };

describe('podziękowanie po odebraniu auta', () => {
  it('„odebrane” nie wysyła od razu – podziękowanie idzie dzień później (20–72 h, raz)', () => {
    const r = applyTransition({ status: 'gotowe', finalPrice: 900 }, 'odebrane', { now: '2026-12-05T10:00:00.000Z' });
    expect(r.notify).toBeNull();
    expect(r.job.handedOverAt).toBe('2026-12-05T10:00:00.000Z');
    const at = (h) => new Date(Date.parse('2026-12-05T10:00:00.000Z') + h * 3600000);
    expect(dueThanks(r.job, at(5))).toBe(false); // ten sam dzień
    expect(dueThanks(r.job, at(31))).toBe(true); // następny dzień ok. 17:00
    expect(dueThanks(r.job, at(80))).toBe(false); // za późno
    expect(dueThanks({ ...r.job, emails: [{ type: 'thanks', id: 'x' }] }, at(31))).toBe(false); // już wysłane
    expect(dueThanks({ ...r.job, status: 'gotowe' }, at(31))).toBe(false);
  });

  it('„Auto gotowe”: prośba o opinię tylko z linkiem do Google', () => {
    const job = { finalPrice: 900 };
    const withLink = clientReady({ job, carLabel: 'Audi A4', studio, jobLink: 'https://x', reviewUrl: 'https://g.page/r/abc/review' }).html;
    expect(withLink).toContain('href="https://g.page/r/abc/review"');
    expect(withLink).toContain('opinię w Google');
    expect(clientReady({ job, carLabel: 'Audi A4', studio, jobLink: 'https://x', reviewUrl: '' }).html).not.toContain('opinię w Google');
  });

  it('z linkiem do opinii: przycisk Google i „Umów kolejną wizytę”', () => {
    const { subject, html } = clientThanks({ ...base, reviewUrl: 'https://g.page/r/abc/review' });
    expect(subject).toBe('Dziękujemy za wizytę – ARC Detailing');
    expect(html).toContain('Dziękujemy, Anna!');
    expect(html).toContain('href="https://g.page/r/abc/review"');
    expect(html).toContain('Wystaw opinię w Google');
    expect(html).toContain('href="https://detaildesk.pl/arc-detailing"');
    expect(html).toContain('Umów kolejną wizytę');
  });

  it('bez linku do opinii: tylko „Umów kolejną wizytę” (złoty przycisk)', () => {
    const { html } = clientThanks({ ...base, reviewUrl: '' });
    expect(html).not.toContain('opinię w Google');
    expect(html).toMatch(/background:#C9A45C[^>]*>Umów kolejną wizytę/);
  });

  it('odrzuca linki inne niż http(s) i escapuje dane', () => {
    expect(safeReviewUrl('javascript:alert(1)')).toBe('');
    expect(safeReviewUrl('nie-link')).toBe('');
    expect(safeReviewUrl(' https://g.page/r/x/review ')).toBe('https://g.page/r/x/review');
    const { html } = clientThanks({ ...base, job: { client: { name: '<b>X</b>' } }, reviewUrl: 'javascript:alert(1)' });
    expect(html).not.toContain('javascript:');
    expect(html).toContain('&lt;b&gt;X&lt;/b&gt;');
  });

  it('pole w ustawieniach studia domyślnie puste', () => {
    expect(DEFAULT_SETTINGS.studio.googleReviewUrl).toBe('');
  });
});
