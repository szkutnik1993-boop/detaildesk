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

import { PAGES } from '../../site/pages.mjs';
import { renderPage, footerLinks } from '../../scripts/site-pages.mjs';
import { RESERVED_SLUGS } from './subscription.js';

describe('podstrony SEO', () => {
  it('są 4 podstrony o wymaganych adresach', () => {
    expect(PAGES.map((p) => p.slug)).toEqual(['program-dla-studia-detailingowego', 'rezerwacje-online-detailing', 'protokol-przyjecia-auta', 'aplikacja-dla-myjni-recznej']);
  });
  for (const p of PAGES) {
    it(`${p.slug}: ~500 słów, title, description, H1, przycisk, canonical`, () => {
      const html = renderPage(p);
      const words = (p.h1 + ' ' + p.body.replace(/<[^>]+>/g, ' ')).split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
      expect(words).toBeGreaterThanOrEqual(450);
      expect(words).toBeLessThanOrEqual(600);
      expect(p.title.length).toBeLessThanOrEqual(65);
      expect(p.description.length).toBeGreaterThanOrEqual(120);
      expect(p.description.length).toBeLessThanOrEqual(160);
      expect((html.match(/<h1>/g) || []).length).toBe(1);
      expect(html).toContain('Wypróbuj 30 dni za darmo');
      expect(html).toContain(`<link rel="canonical" href="https://detaildesk.pl/${p.slug}/" />`);
      expect(JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@type']).toBe('BreadcrumbList');
    });
  }
  it('stopka linkuje do wszystkich podstron; studio nie zajmie ich adresów', () => {
    const f = footerLinks(null);
    for (const p of PAGES) {
      expect(f).toContain(`href="/${p.slug}/"`);
      expect(RESERVED_SLUGS).toContain(p.slug);
    }
  });
});
