// Składa stronę dla klientów (detaildesk.pl) z gotowego buildu aplikacji (dist/):
//   /                → strona główna dla właścicieli studiów (site/index.html)
//   /<slug-studia>   → formularz rezerwacji (404.html = formularz; slug odczytywany z adresu)
//   /zlecenie/?t=…   → strona zlecenia klienta
//   /prywatnosc/     → polityka prywatności studia
//   /umow/?s=…       → stary format linku (zgodność)
import { cpSync, mkdirSync, rmSync, writeFileSync, copyFileSync, existsSync, readFileSync } from 'node:fs';
import { PAGES, renderPage, footerLinks, companyFooter, renderOpinie, ldGraph, faqFromLanding } from './site-pages.mjs';
import { OPINIE } from '../site/opinie.mjs';

const OUT = 'site-dist';
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);
for (const p of ['assets', 'umow', 'zlecenie', 'prywatnosc', 'regulamin']) cpSync(`dist/${p}`, `${OUT}/${p}`, { recursive: true });
if (existsSync('site/img')) cpSync('site/img', `${OUT}/img`, { recursive: true }); // obrazy strony głównej (WebP)
for (const f of ['favicon.svg', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'logo.svg']) if (existsSync(`dist/${f}`)) copyFileSync(`dist/${f}`, `${OUT}/${f}`);
// strona główna (z linkami do podstron w stopce) + podstrony SEO
const landingSrc = readFileSync('site/index.html', 'utf8');
const landingDesc = landingSrc.match(/<meta name="description" content="([^"]+)"/)[1];
const landingHtml = (opinie = OPINIE) =>
  landingSrc
    .replace('<!--LD-->', ldGraph({ url: 'https://detaildesk.pl/', description: landingDesc, faq: faqFromLanding(landingSrc) }))
    .replace('<!--SEO-LINKS-->', footerLinks(null))
    .replace('<!--FIRMA-->', companyFooter())
    .replace('<!--OPINIE-->\n', renderOpinie(opinie));
writeFileSync(`${OUT}/index.html`, landingHtml());
for (const p of PAGES) {
  mkdirSync(`${OUT}/${p.slug}`, { recursive: true });
  writeFileSync(`${OUT}/${p.slug}/index.html`, renderPage(p));
}
copyFileSync(`${OUT}/umow/index.html`, `${OUT}/404.html`); // detaildesk.pl/<slug> → formularz rezerwacji
// przekierowanie do rejestracji z zachowaniem kodu polecającego (?ref= z adresu albo zapamiętany na tej stronie)
writeFileSync(`${OUT}/rejestracja.html`, `<!doctype html><html lang="pl" style="background:#0e0f11"><meta charset="utf-8"><meta name="robots" content="noindex"><title>Załóż konto studia – DetailDesk</title><script>var q=location.search;try{if(!/[?&]ref=/.test(q)){var v=JSON.parse(localStorage.getItem('dd-ref')||'null');if(v&&v.exp>Date.now())q='?ref='+encodeURIComponent(v.code)}}catch(e){}location.replace('https://app.detaildesk.pl/'+q+'#/rejestracja')</script><noscript><a href="https://app.detaildesk.pl/rejestracja/" style="color:#c9a45c">Załóż konto studia</a></noscript></html>`);
mkdirSync(`${OUT}/rejestracja`);
copyFileSync(`${OUT}/rejestracja.html`, `${OUT}/rejestracja/index.html`);
writeFileSync(`${OUT}/CNAME`, 'detaildesk.pl\n');
// wyszukiwarki: strony publiczne w mapie witryny; strony zleceń klientów i formularze studiów poza indeksem
const SITE = 'https://detaildesk.pl';
const lastmod = new Date().toISOString().slice(0, 10);
const pages = [
  { loc: '/', changefreq: 'weekly', priority: '1.0' },
  { loc: '/regulamin/', changefreq: 'monthly', priority: '0.3' },
  { loc: '/prywatnosc/', changefreq: 'monthly', priority: '0.3' },
  ...PAGES.map((p) => ({ loc: `/${p.slug}/`, changefreq: 'monthly', priority: '0.8' })),
];
writeFileSync(
  `${OUT}/sitemap.xml`,
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    pages.map((p) => `  <url><loc>${SITE}${p.loc}</loc><lastmod>${lastmod}</lastmod><changefreq>${p.changefreq}</changefreq><priority>${p.priority}</priority></url>`).join('\n') +
    '\n</urlset>\n'
);
writeFileSync(`${OUT}/robots.txt`, `User-agent: *\nAllow: /\nDisallow: /zlecenie/\nDisallow: /umow/\n\nSitemap: ${SITE}/sitemap.xml\n`);
// app.detaildesk.pl (build aplikacji w dist/): ta sama mapa witryny + robots.txt wskazujący na detaildesk.pl.
// Aplikacja ma meta „noindex”, więc robots jej nie blokuje – Google musi móc odczytać noindex.
copyFileSync(`${OUT}/sitemap.xml`, 'dist/sitemap.xml');
writeFileSync('dist/robots.txt', `# app.detaildesk.pl – aplikacja studiów (strony mają noindex). Strona publiczna: ${SITE}/\nUser-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(`${OUT}/.nojekyll`, '');
console.log('✓ strona detaildesk.pl złożona w', OUT);
