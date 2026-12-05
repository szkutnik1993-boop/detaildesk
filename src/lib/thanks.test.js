import { describe, it, expect } from 'vitest';
import { clientThanks, safeReviewUrl } from '../../supabase/functions/_shared/emails.js';
import { applyTransition } from '../../supabase/functions/_shared/status.js';
import { DEFAULT_SETTINGS } from '../../supabase/functions/_shared/defaults.js';

const studio = { name: 'ARC Detailing', signature: 'Tomek', phone: '691 192 432', email: 'arccardetailing@gmail.com', logoUrl: null };
const job = { client: { name: 'Anna Kowalska' }, services: [{ name: 'Korekta One Step' }] };
const base = { job, carLabel: 'Audi A4', studio, jobLink: 'https://detaildesk.pl/zlecenie/?t=abc', bookingUrl: 'https://detaildesk.pl/arc-detailing' };

describe('podziękowanie po odebraniu auta', () => {
  it('status „odebrane” wysyła e-mail „thanks”', () => {
    const r = applyTransition({ status: 'gotowe', finalPrice: 900 }, 'odebrane', { now: '2026-12-05T10:00:00.000Z' });
    expect(r.notify).toBe('thanks');
    expect(r.job.handedOverAt).toBe('2026-12-05T10:00:00.000Z');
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
