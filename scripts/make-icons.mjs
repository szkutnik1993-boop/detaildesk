// Generuje ikony aplikacji i obrazek podglądu linku z logo DetailDesk (brand/*.svg). Uruchom: npm run icons
// Źródła: brand/detaildesk-znak-jasny.svg (łuki + DD) i brand/detaildesk-logo-poziome-jasne.svg (łuki + „DetailDesk”).
import sharp from 'sharp';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const BG = '#0E0F11';
const inner = (file) => {
  const s = readFileSync(file, 'utf8');
  return s.slice(s.indexOf('</title>') + 8, s.lastIndexOf('</svg>')).trim();
};
const mark = inner('brand/detaildesk-znak-jasny.svg'); // układ 1024×1024
const wordmark = readFileSync('brand/detaildesk-logo-poziome-jasne.svg', 'utf8');
const [, ww, wh] = wordmark.match(/viewBox="0 0 (\d+) (\d+)"/).map(Number);

// znak na ciemnym tle; scale > 1 powiększa znak (favicon), < 1 dodaje margines (maskable)
const icon = (scale = 1) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect width="1024" height="1024" fill="${BG}"/>
  <g transform="translate(512 512) scale(${scale}) translate(-512 -512)">${mark}</g>
</svg>
`;

writeFileSync('public/favicon.svg', icon(1.12));
const out = [
  ['public/apple-touch-icon.png', 180, 1.0],
  ['public/icon-192.png', 192, 1.0],
  ['public/icon-512.png', 512, 1.0],
  ['public/icon-maskable-512.png', 512, 0.8],
];
for (const [file, size, scale] of out) {
  await sharp(Buffer.from(icon(scale)), { density: 300 }).resize(size, size).png().toFile(file);
  console.log('✓', file);
}

// obrazek podglądu linku (Open Graph) 1200×630: logo poziome na ciemnym tle
mkdirSync('site/img', { recursive: true });
const W = 1200, H = 630, lw = 860, lh = Math.round((lw * wh) / ww);
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${BG}"/>
  <svg x="${(W - lw) / 2}" y="${(H - lh) / 2}" width="${lw}" height="${lh}" viewBox="0 0 ${ww} ${wh}">${inner('brand/detaildesk-logo-poziome-jasne.svg')}</svg>
</svg>`;
await sharp(Buffer.from(og), { density: 200 }).resize(W, H).png().toFile('site/img/og-detaildesk.png');
console.log('✓ site/img/og-detaildesk.png');
