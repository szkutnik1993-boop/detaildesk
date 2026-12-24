// Układ podstron SEO detaildesk.pl (treść w site/pages.mjs). Używane przez scripts/build-site.mjs.
import { PAGES, CTA_URL, COMPANY } from '../site/pages.mjs';

const SITE = 'https://detaildesk.pl';
// zrzuty ekranów aplikacji (z makiet strony głównej, przykładowe dane) – scripts/make-site-shots.mjs
export const SHOTS = {
  kalendarz: ['Kalendarz', 'Kalendarz DetailDesk: wizyty z rezerwacji online w widoku miesiąca i dnia'],
  zapytanie: ['Nowe zapytanie', 'Nowe zapytanie o rezerwację z proponowanymi terminami i ceną orientacyjną'],
  gotowe: ['Auto gotowe', 'Zlecenie ze zdjęciami etapów pracy i przyciskiem „Auto gotowe”'],
  protokol: ['Protokół przyjęcia', 'Protokół przyjęcia auta: pomiar grubości lakieru na 9 elementach i podpis klienta'],
  karta: ['Karta auta', 'Karta auta: historia usług, użyta chemia i przypomnienie o serwisie powłoki'],
  finanse: ['Finanse', 'Finanse studia: przychód miesiąca, wykres 12 miesięcy i nieopłacone wizyty'],
  ustawienia: ['Cennik i formularz', 'Ustawienia cennika: usługi w formularzu rezerwacji, ceny i przypomnienia'],
  formularz: ['Formularz klienta', 'Formularz rezerwacji online w telefonie klienta: wybór usługi z ceną'],
};
// FAQ do danych strukturalnych: pary [pytanie, odpowiedź] (tekst bez znaczników)
const strip = (h) => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
export function faqFromLanding(html) {
  return [...html.matchAll(/<details><summary>([\s\S]*?)<\/summary><div class="ans">([\s\S]*?)<\/div><\/details>/g)].map((m) => [strip(m[1]), strip(m[2])]);
}
export function faqFromPage(body) {
  const i = body.indexOf('Najczęstsze pytania');
  if (i < 0) return [];
  return [...body.slice(i).split('<h2>')[0].matchAll(/<p><b>([\s\S]*?)<\/b>([\s\S]*?)<\/p>/g)].map((m) => [strip(m[1]), strip(m[2])]);
}
// JSON-LD: aplikacja + organizacja (+ FAQ, + okruszki)
export function ldGraph({ url, description, faq = [], crumbs = null }) {
  const org = { '@type': 'Organization', '@id': 'https://detaildesk.pl/#org', name: 'DetailDesk', url: 'https://detaildesk.pl/', logo: 'https://detaildesk.pl/icon-512.png', email: COMPANY.email, telephone: '+48 ' + COMPANY.phone, founder: { '@type': 'Person', name: COMPANY.name }, address: { '@type': 'PostalAddress', streetAddress: 'Arcelin 16B', postalCode: '09-100', addressLocality: 'Płońsk', addressCountry: 'PL' }, contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: COMPANY.email, telephone: '+48 ' + COMPANY.phone, availableLanguage: 'pl' } };
  const app = { '@type': 'SoftwareApplication', '@id': 'https://detaildesk.pl/#app', name: 'DetailDesk', url: 'https://detaildesk.pl/', description, applicationCategory: 'BusinessApplication', applicationSubCategory: 'Rezerwacje i zarządzanie studiem detailingowym', operatingSystem: 'Web, iOS, Android', inLanguage: 'pl', image: 'https://detaildesk.pl/img/og-detaildesk.png', publisher: { '@id': 'https://detaildesk.pl/#org' }, offers: { '@type': 'Offer', price: '49.00', priceCurrency: 'PLN', url: 'https://detaildesk.pl/#cennik', availability: 'https://schema.org/InStock', description: 'Abonament miesięczny 49 zł (cena końcowa, zwolnienie z VAT). 30 dni za darmo, bez karty.', priceSpecification: { '@type': 'UnitPriceSpecification', price: '49.00', priceCurrency: 'PLN', unitText: 'miesiąc', billingDuration: 'P1M' } } };
  const graph = [app, org];
  if (faq.length) graph.push({ '@type': 'FAQPage', '@id': url + '#faq', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  if (crumbs) graph.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
  return '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c') + '</script>';
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// dane usługodawcy + kontakt (stopka)
export const companyFooter = (c = COMPANY) =>
  `<span class="company">© DetailDesk · <b>${esc(c.name)}</b>, ${esc(c.address)}${c.nip ? `, NIP: ${esc(c.nip)}` : ''} · Kontakt: <a href="mailto:${esc(c.email)}">${esc(c.email)}</a>${c.phone ? ` · tel. / WhatsApp: <a href="tel:+48${c.phone.replace(/\s/g, '')}">${esc(c.phone)}</a>` : ''}</span>`;

// sekcja opinii – pusta lista = brak sekcji
export function renderOpinie(list) {
  const items = (list || []).filter((o) => o && o.tekst && o.autor);
  if (!items.length) return '';
  const initials = (n) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return `      <!-- OPINIE -->
      <section aria-labelledby="op-h">
        <div class="rv">
          <p class="kicker">Opinie</p>
          <h2 id="op-h">Co mówią <em>studia</em></h2>
        </div>
        <div class="reviews">
${items.map((o, i) => `          <figure class="review rv" style="--d:${(i % 3) * 0.08}s">
            ${o.ocena ? `<div class="stars" aria-label="Ocena ${o.ocena} na 5">${'★'.repeat(o.ocena)}${'☆'.repeat(5 - o.ocena)}</div>` : ''}
            <blockquote>„${esc(o.tekst)}”</blockquote>
            <figcaption><span class="av" aria-hidden="true">${esc(initials(o.autor))}</span><span><b>${esc(o.autor)}</b><span>${esc([o.studio, o.miasto].filter(Boolean).join(', '))}</span></span></figcaption>
          </figure>`).join('\n')}
        </div>
      </section>
`;
}

// linki do podstron w stopce (strona główna i podstrony)
export const footerLinks = (current) =>
  `<nav class="seo-links" aria-label="Dla studiów i myjni">${PAGES.map((p) =>
    p.slug === current ? `<span aria-current="page">${esc(p.nav)}</span>` : `<a href="/${p.slug}/">${esc(p.nav)}</a>`
  ).join(' · ')}</nav>`;

// kod polecający partnera (?ref=…) – to samo co na stronie głównej
const REF_SCRIPT = `<script>(function(){var K='dd-ref',R=/^[A-Z0-9_-]{2,32}$/,c=null;try{var u=(new URLSearchParams(location.search).get('ref')||'').trim().toUpperCase();if(R.test(u))localStorage.setItem(K,JSON.stringify({code:u,exp:Date.now()+30*86400000}));var v=JSON.parse(localStorage.getItem(K)||'null');if(v&&v.exp>Date.now()&&R.test(v.code))c=v.code;else if(v)localStorage.removeItem(K)}catch(e){}if(!c)return;document.querySelectorAll('a[href^="${CTA_URL}"]').forEach(function(a){a.href='${CTA_URL}?ref='+encodeURIComponent(c)})})();</script>`;

const CSS = `
:root{--bg:#0e0f11;--card:#17191c;--line:#26292e;--text:#f2f2f0;--muted:#a3a7ae;--gold:#c9a45c}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font-family:Inter,system-ui,-apple-system,'Segoe UI',sans-serif;line-height:1.65}
.wrap{max-width:780px;margin:0 auto;padding:0 20px}a{color:var(--gold)}
header{display:flex;justify-content:space-between;align-items:center;padding:22px 0}
.brand{font-weight:800;letter-spacing:4px;font-size:18px;color:var(--text);text-decoration:none}.brand img{display:block;height:30px;width:auto}
.login{color:var(--muted);text-decoration:none;padding:10px 14px;border:1px solid var(--line);border-radius:12px}
h1{font-size:clamp(28px,5vw,42px);line-height:1.15;margin:28px 0 16px;letter-spacing:-.3px}
h2{font-size:21px;margin:34px 0 8px}
p{color:#d4d6d9;margin:0 0 14px;font-size:17px}.lead{font-size:19px;color:var(--text)}
b{color:var(--text)}
.cta{display:inline-flex;align-items:center;gap:10px;background:var(--gold);color:#17130b;font-weight:700;text-decoration:none;padding:15px 22px;border-radius:14px;font-size:17px;margin:8px 0 6px}
.note{color:var(--muted);font-size:14px;margin:0 0 10px}
.cta-box{background:var(--card);border:1px solid rgba(201,164,92,.5);border-radius:18px;padding:22px;margin:36px 0 10px}
.cta-box h2{margin-top:0}
.shots{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:30px 0 6px}.shots figure{margin:0;text-align:center}.shots img{display:block;width:100%;height:auto;border-radius:22px}.shots figcaption{font-size:14px;color:var(--text);font-weight:600;margin-top:8px}.shots small{display:block;color:var(--muted);font-weight:400;font-size:12px}
@media(max-width:560px){.shots{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.shots figcaption{font-size:12px}}
.related{margin:30px 0 10px}.related ul{padding-left:18px;color:#d4d6d9}
footer{border-top:1px solid var(--line);color:var(--muted);font-size:13px;padding:22px 0 40px;margin-top:40px;display:flex;flex-direction:column;gap:10px}
footer a{color:var(--muted)}.seo-links{line-height:1.9}.seo-links span{color:var(--text)}
`;

export function renderPage(p) {
  const url = `${SITE}/${p.slug}/`;
  const others = PAGES.filter((x) => x.slug !== p.slug);
  return `<!doctype html>
<html lang="pl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#0E0F11" />
    <meta name="color-scheme" content="dark" />
    <title>${esc(p.title)}</title>
    <meta name="description" content="${esc(p.description)}" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="article" />
    <meta property="og:locale" content="pl_PL" />
    <meta property="og:site_name" content="DetailDesk" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${esc(p.title)}" />
    <meta property="og:description" content="${esc(p.description)}" />
    <meta property="og:image" content="${SITE}/img/og-detaildesk.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    ${ldGraph({ url, description: p.description, faq: faqFromPage(p.body), crumbs: [['DetailDesk', `${SITE}/`], [p.nav, url]] })}
    <style>${CSS}</style>
  </head>
  <body>
    <div class="wrap">
      <header>
        <a class="brand" href="/" aria-label="DetailDesk – strona główna"><img src="/logo.svg" width="175" height="30" alt="DetailDesk" /></a>
        <a class="login" href="https://app.detaildesk.pl/">Zaloguj się</a>
      </header>
      <main>
        <article>
          <h1>${esc(p.h1)}</h1>
          <a class="cta" href="${CTA_URL}">Wypróbuj 30 dni za darmo →</a>
          <p class="note">Bez karty płatniczej. Potem 49 zł / mies.</p>
          ${p.body.trim()}
          ${p.shots ? `<div class="shots">${p.shots.map((k) => `<figure><img src="/img/ekrany/${k}.webp" width="480" height="990" loading="lazy" decoding="async" alt="${esc(SHOTS[k][1])} (przykładowe dane)" /><figcaption>${esc(SHOTS[k][0])}<small>przykładowe dane</small></figcaption></figure>`).join('')}</div>` : ''}
        </article>
        <section class="cta-box">
          <h2>Sprawdź DetailDesk w swoim studiu</h2>
          <p>Załóż konto w 2 minuty, ustaw cennik i wyślij klientom link do rezerwacji. Przez 30 dni nic nie płacisz.</p>
          <a class="cta" href="${CTA_URL}">Wypróbuj 30 dni za darmo →</a>
        </section>
        <section class="related">
          <h2>Zobacz też</h2>
          <ul>
            ${others.map((x) => `<li><a href="/${x.slug}/">${esc(x.nav)}</a></li>`).join('\n            ')}
            <li><a href="/#cennik">Cennik DetailDesk</a></li>
          </ul>
        </section>
      </main>
      <footer>
        ${footerLinks(p.slug)}
        ${companyFooter()}
        <span><a href="/">detaildesk.pl</a> · <a href="https://app.detaildesk.pl/">Logowanie dla studiów</a> · <a href="/regulamin/">Regulamin</a> · <a href="/prywatnosc/">Polityka prywatności</a></span>
      </footer>
    </div>
    ${REF_SCRIPT}
  </body>
</html>
`;
}

export { PAGES };
