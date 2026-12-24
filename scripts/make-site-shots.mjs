// Zrzuty ekranów aplikacji (z makiet strony głównej, przykładowe dane) dla podstron SEO + obrazek og:image 1200×630.
// Użycie: node scripts/build-site.mjs && node scripts/make-site-shots.mjs [ścieżka-do-playwright]
// Wymaga Playwright (Chromium) i sharp. Wynik: site/img/ekrany/*.webp, site/img/og-detaildesk.png
import { mkdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

const pw = await import(process.argv[2] ? pathToFileURL(join(process.argv[2], 'index.mjs')).href : 'playwright');
const { chromium } = pw.default || pw;
const ROOT = 'site-dist';
const TYPES = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.js': 'text/javascript', '.css': 'text/css' };
const srv = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  try { res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' }); res.end(await readFile(join(ROOT, p))); }
  catch { res.writeHead(404); res.end(); }
}).listen(0);
const BASE = `http://localhost:${srv.address().port}/`;

const b = await chromium.launch();
const page = await (await b.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' })).newPage();
await page.route(/supabase\.co/, (r) => r.abort());
await page.goto(BASE, { waitUntil: 'load' });
await page.addStyleTag({ content: '.rv{opacity:1!important;transform:none!important}.glow{display:none!important}' });
mkdirSync('site/img/ekrany', { recursive: true });

async function shot(name, locator, prep) {
  if (prep) await prep();
  const el = page.locator(locator).first();
  await el.scrollIntoViewIfNeeded();
  await page.waitForTimeout(150);
  const png = await el.screenshot({ omitBackground: true });
  await sharp(png).resize({ width: 480 }).webp({ quality: 80 }).toFile(`site/img/ekrany/${name}.webp`);
  console.log('✓', name);
}
const heroScr = (n) => () => page.evaluate((n) => document.querySelectorAll('.hero .scr').forEach((s, i) => s.classList.toggle('on', i === n)), n);
await shot('zapytanie', '.hero .phone', heroScr(1));
await shot('gotowe', '.hero .phone', heroScr(2));
await page.evaluate(() => document.querySelectorAll('.hero .scr').forEach((s, i) => s.classList.toggle('on', i === 0)));
const slides = ['kalendarz', 'protokol', 'karta', 'finanse', 'ustawienia'];
for (let i = 0; i < slides.length; i++) await shot(slides[i], `.track .slide:nth-child(${i + 1}) .phone`);
await shot('formularz', '.demo .dev:first-child .phone');

// og:image 1200×630: tekst + telefon z kalendarzem (przykładowe dane)
const og = await (await b.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: 'reduce' })).newPage();
await og.route(/supabase\.co/, (r) => r.abort());
await og.goto(BASE, { waitUntil: 'load' });
await og.evaluate(() => {
  const phone = document.querySelector('.hero .phone').cloneNode(true);
  document.body.innerHTML = '';
  document.body.style.cssText = 'margin:0;width:1200px;height:630px;overflow:hidden;background:radial-gradient(70% 90% at 78% 50%,rgba(201,164,92,.28),transparent 62%),#0e0f11';
  const box = document.createElement('div');
  box.style.cssText = 'display:flex;align-items:center;justify-content:space-between;height:630px;padding:0 90px 0 80px;box-sizing:border-box';
  box.innerHTML = `<div style="max-width:620px">
      <img src="/logo.svg" style="height:44px;display:block;margin-bottom:38px" alt="">
      <div style="font-size:60px;line-height:1.05;font-weight:800;letter-spacing:-1.5px;color:#f2f2f0">Program dla studia<br><span style="color:#c9a45c">detailingowego</span></div>
      <div style="font-size:25px;line-height:1.45;color:#a3a7ae;margin-top:24px">Rezerwacje online z Twoim cennikiem, protokół przyjęcia z pomiarem lakieru, zdjęcia dla klienta.</div>
      <div style="display:inline-block;margin-top:30px;background:#c9a45c;color:#17130b;font-weight:800;font-size:22px;padding:14px 22px;border-radius:14px">30 dni za darmo · bez prowizji</div>
    </div>`;
  phone.style.cssText = 'transform:scale(1.02) rotate(-4deg);flex:none';
  box.appendChild(phone);
  document.body.appendChild(box);
});
await og.waitForTimeout(300);
await og.screenshot({ path: 'site/img/og-detaildesk.png' });
console.log('✓ og-detaildesk.png');
await b.close();
srv.close();
