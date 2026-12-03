import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
const meta = (html, name) => html.match(new RegExp(`<meta name="${name}" content="([^"]*)"`))?.[1];
const title = (html) => html.match(/<title>([^<]*)<\/title>/)?.[1];

describe('SEO detaildesk.pl', () => {
  const site = read('site/index.html');

  it('strona główna: tytuł, opis, kanoniczny adres, Open Graph', () => {
    expect(title(site)).toBe('DetailDesk – rezerwacje online i aplikacja dla studiów detailingowych');
    expect(meta(site, 'description')).toBe('DetailDesk – rezerwacje online, kalendarz i protokół przyjęcia auta dla studiów detailingowych.');
    expect(site).toContain('<link rel="canonical" href="https://detaildesk.pl/" />');
    expect(site).toContain('<meta property="og:title"');
    expect(title(site).length).toBeLessThanOrEqual(70);
  });

  it('dane strukturalne SoftwareApplication: poprawny JSON-LD, nazwa, cena 49 zł, opis', () => {
    const json = site.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
    const ld = JSON.parse(json);
    expect(ld['@context']).toBe('https://schema.org');
    expect(ld['@type']).toBe('SoftwareApplication');
    expect(ld.name).toBe('DetailDesk');
    expect(ld.description).toMatch(/rezerwacje online/);
    expect(ld.applicationCategory).toBe('BusinessApplication');
    expect(ld.operatingSystem).toBeTruthy();
    expect(ld.offers).toMatchObject({ '@type': 'Offer', price: '49.00', priceCurrency: 'PLN' });
  });

  it('każda strona ma tytuł i opis', () => {
    for (const f of ['index.html', 'regulamin/index.html', 'prywatnosc/index.html', 'umow/index.html', 'zlecenie/index.html', 'site/index.html']) {
      const h = read(f);
      expect(title(h), f).toBeTruthy();
      expect(meta(h, 'description'), f).toBeTruthy();
      expect(meta(h, 'description').length, f).toBeLessThanOrEqual(170);
    }
  });

  it('poza indeksem: aplikacja studia, strony zleceń, formularze studiów', () => {
    expect(meta(read('index.html'), 'robots')).toBe('noindex, nofollow');
    expect(meta(read('zlecenie/index.html'), 'robots')).toBe('noindex, nofollow');
    expect(meta(read('umow/index.html'), 'robots')).toBe('noindex, follow');
    expect(meta(read('regulamin/index.html'), 'robots')).toBe('index, follow');
  });
});
