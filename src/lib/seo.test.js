import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
const meta = (html, name) => html.match(new RegExp(`<meta name="${name}" content="([^"]*)"`))?.[1];
const title = (html) => html.match(/<title>([^<]*)<\/title>/)?.[1];

describe('SEO detaildesk.pl', () => {
  const site = read('site/index.html');

  it('strona główna: tytuł, opis, kanoniczny adres, Open Graph', () => {
    expect(title(site)).toBe('DetailDesk – rezerwacje online i aplikacja dla studiów detailingowych');
    expect(meta(site, 'description')).toBe('Program dla studia detailingowego: rezerwacje online z Twoim cennikiem, protokół przyjęcia z pomiarem lakieru, zdjęcia dla klienta. 30 dni za darmo, bez prowizji.');
    expect(site).toContain('<link rel="canonical" href="https://detaildesk.pl/" />');
    expect(site).toContain('<meta property="og:title"');
    expect(title(site).length).toBeLessThanOrEqual(70);
  });

  it('dane strukturalne: SoftwareApplication + Organization + FAQPage ze wszystkich pytań FAQ', () => {
    expect(site).toContain('<!--LD-->');
    const doc = JSON.parse(ldGraph({ url: 'https://detaildesk.pl/', description: meta(site, 'description'), faq: faqFromLanding(site) }).match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    expect(doc['@context']).toBe('https://schema.org');
    const g = doc['@graph'];
    const ld = g.find((x) => x['@type'] === 'SoftwareApplication');
    expect(g.find((x) => x['@type'] === 'Organization')).toMatchObject({ name: 'DetailDesk', email: 'kontakt@detaildesk.pl' });
    const faq = g.find((x) => x['@type'] === 'FAQPage').mainEntity;
    expect(faq.length).toBe((site.match(/<details>/g) || []).length);
    for (const q of ['Jak zrezygnować?', 'Czy dostanę fakturę?', 'Jak przenieść klientów z Booksy albo Excela?', 'Czy może korzystać kilku pracowników?', 'Czy dane są bezpieczne?', 'Jak wysyłane są SMS-y?', 'Czy mogę pobierać zaliczki?']) expect(faq.map((x) => x.name)).toContain(q);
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
import { renderPage, footerLinks, ldGraph, faqFromLanding } from '../../scripts/site-pages.mjs';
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
      const g = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
      expect(g.map((x) => x['@type'])).toEqual(['SoftwareApplication', 'Organization', 'FAQPage', 'BreadcrumbList']);
      expect(g[2].mainEntity.length).toBeGreaterThanOrEqual(3);
      expect((html.match(/<img src="\/img\/ekrany\/[a-z]+\.webp"[^>]+alt="[^"]{20,}\(przykładowe dane\)"/g) || []).length).toBe(3);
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

import { renderOpinie, companyFooter } from '../../scripts/site-pages.mjs';
import { OPINIE } from '../../site/opinie.mjs';

describe('strona główna: opinie i stopka', () => {
  it('pusta lista opinii = brak sekcji', () => {
    expect(renderOpinie([])).toBe('');
    expect(renderOpinie(undefined)).toBe('');
    expect(Array.isArray(OPINIE)).toBe(true);
  });
  it('opinie są escapowane i mają autora', () => {
    const h = renderOpinie([{ tekst: 'Super <b>apka</b>', autor: 'Jan Kowalski', studio: 'Studio X', miasto: 'Płock', ocena: 5 }]);
    expect(h).toContain('Super &lt;b&gt;apka&lt;/b&gt;');
    expect(h).toContain('Jan Kowalski');
    expect(h).toContain('Studio X, Płock');
    expect(h).toContain('★★★★★');
  });
  it('stopka: usługodawca, adres, NIP, kontakt', () => {
    const f = companyFooter();
    expect(f).toContain('Tomasz Szkutnik');
    expect(f).toContain('Arcelin 16B, 09-100 Płońsk');
    expect(f).toContain('NIP: 9462612305');
    expect(companyFooter({ name: 'A', address: 'B', nip: '', email: 'x@y.pl' })).not.toContain('NIP');
    expect(companyFooter({ name: 'A', address: 'B', nip: '123', email: 'x@y.pl' })).toContain('NIP: 123');
    expect(f).toContain('mailto:kontakt@detaildesk.pl');
    expect(f).toContain('tel:+48691192432');
  });
  it('strona główna ma znaczniki na stopkę i opinie, 2 przyciski CTA', () => {
    const site = read('site/index.html');
    expect(site).toContain('<!--FIRMA-->');
    expect(site).toContain('<!--OPINIE-->');
    expect((site.match(/class="cta"/g) || []).length).toBe(3);
  });
});
