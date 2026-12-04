// Genera favicon, icone e immagine per le anteprime social (og.jpg) in public/.
// Uso: node scripts/genera-icone.mjs   (serve Playwright con Chromium; da rilanciare se cambiano nome o città)
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { agenzia, sedi } from '../src/data.mjs';
const citta = sedi.map((x) => x.citta);
const CITTA_TXT = citta.length < 2 ? citta.join('') : `${citta.slice(0, -1).join(', ')} e ${citta.at(-1)}`;

// Playwright installato globalmente (require funziona da qualsiasi cartella) o nel progetto.
const { chromium } = createRequire(import.meta.url)('playwright');

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUB = join(ROOT, 'public');
mkdirSync(PUB, { recursive: true });

// Lettera "S" del logo del cliente (vettorializzata dalla foto profilo Facebook), su fondo bronzo.
const S_VB = '0 0 186.540423 380.298206';
const S_G = 'translate(-4.517075,383.476100) scale(0.100000,-0.100000)';
const S_PATH = 'M930 3830 c-136 -17 -278 -57 -315 -89 -11 -9 -46 -34 -77 -55 -67 -44 -178 -159 -208 -213 -11 -21 -25 -45 -30 -53 -35 -55 -89 -199 -100 -268 -20 -128 -10 -388 16 -427 8 -11 14 -27 14 -37 0 -9 7 -34 16 -55 9 -21 22 -53 30 -71 34 -81 111 -223 163 -301 9 -13 21 -31 26 -40 6 -9 22 -32 38 -52 15 -20 27 -40 27 -44 0 -8 78 -110 130 -171 19 -23 58 -69 85 -104 28 -35 67 -84 88 -109 44 -54 36 -44 115 -154 34 -48 62 -92 62 -97 0 -13 39 -80 67 -113 13 -16 23 -35 23 -42 0 -7 10 -26 23 -42 24 -29 86 -167 108 -243 9 -30 14 -99 14 -205 0 -185 -7 -219 -74 -365 -30 -66 -100 -137 -170 -172 -56 -28 -79 -33 -152 -36 -83 -4 -89 -3 -158 33 -39 20 -71 41 -71 47 0 6 -13 27 -28 47 -46 60 -80 145 -92 231 -19 128 -55 252 -93 313 -22 36 -43 54 -88 77 l-59 29 -60 -30 c-66 -32 -96 -67 -131 -149 -22 -50 -24 -69 -24 -205 0 -165 -7 -138 81 -294 30 -53 169 -186 239 -228 62 -37 130 -62 260 -94 85 -20 349 -24 428 -5 38 9 81 16 97 16 16 0 44 6 62 14 18 8 60 22 93 31 33 10 67 21 75 26 45 26 132 80 143 89 6 6 36 28 64 51 49 37 143 148 143 168 0 4 12 26 27 48 41 58 52 75 64 103 28 62 52 128 60 168 4 23 13 51 19 62 14 26 14 356 0 430 -21 113 -30 146 -67 240 -8 19 -18 43 -24 53 -5 10 -26 48 -46 85 -19 37 -42 74 -49 83 -8 8 -14 23 -14 33 0 9 -7 19 -15 22 -8 4 -15 12 -15 19 0 7 -19 37 -42 66 -24 30 -47 61 -53 70 -10 16 -34 47 -167 217 -38 47 -68 89 -68 93 0 4 -14 23 -31 41 -17 18 -38 44 -47 58 -16 25 -80 106 -128 165 -47 56 -184 251 -184 261 0 3 -12 24 -27 47 -55 83 -82 157 -95 257 -12 97 -3 272 17 310 8 16 15 38 15 49 0 11 28 49 63 84 93 97 170 119 257 75 59 -30 128 -127 129 -180 1 -20 6 -49 12 -65 6 -15 15 -58 20 -95 11 -84 42 -181 73 -229 21 -31 33 -38 86 -49 48 -10 67 -11 81 -2 10 7 30 12 43 12 30 0 87 62 116 127 12 27 24 79 27 118 5 69 -9 199 -26 233 -4 9 -17 35 -27 56 -20 42 -149 186 -167 186 -5 0 -56 23 -111 50 -56 28 -135 59 -177 70 -90 22 -239 31 -329 20z';
const svg = (size = 64) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}"><rect width="64" height="64" rx="12" fill="#6E5120"/><svg x="21" y="9" width="22" height="46" viewBox="${S_VB}"><path fill="#F3DFB4" transform="${S_G}" d="${S_PATH}"/></svg></svg>`;
writeFileSync(join(PUB, 'favicon.svg'), svg());

const font = (f) => readFileSync(join(ROOT, 'assets/fonts', f)).toString('base64');
const logo = readFileSync(join(ROOT, 'assets/img/logo/san-maurizio.svg'), 'utf8');
const og = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:C;font-weight:500;src:url(data:font/woff2;base64,${font('cormorant-garamond-latin-500-normal.woff2')}) format('woff2')}
@font-face{font-family:S;font-weight:200 900;src:url(data:font/woff2;base64,${font('source-sans-3-latin-wght-normal.woff2')}) format('woff2')}
html,body{margin:0}body{width:1200px;height:630px;background:#F7F4EE;color:#23211F;font-family:S;display:flex;flex-direction:column;justify-content:center;padding:0 96px;box-sizing:border-box;position:relative}
.logo svg{width:390px;height:auto;display:block}
.p{font-size:38px;color:#5E5A55;font-weight:500;margin-top:36px}
.l{font-family:C;font-weight:500;font-size:46px;margin-top:40px;padding-top:34px;border-top:2px solid #DDD6CA;width:820px}
.t{font-size:32px;font-weight:650;color:#6E5120;margin-top:22px}
.b{position:absolute;left:0;right:0;bottom:0;height:16px;background:#B8892E}
</style></head><body><div class="logo">${logo}</div><div class="p">Onoranze funebri a ${CITTA_TXT}</div><div class="l">${agenzia.motto || ''}</div>${typeof agenzia.telefono === 'string' ? `<div class="t">${agenzia.telefono}${agenzia.reperibilita24h === true ? ' · reperibili 24 ore su 24' : ''}</div>` : ''}<div class="b"></div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const [name, size] of [['favicon-32.png', 32], ['apple-touch-icon.png', 180], ['icon-512.png', 512]]) {
  await page.setViewportSize({ width: size, height: size });
  // L'icona per iPhone non ha angoli arrotondati: li aggiunge il sistema.
  const s = name === 'apple-touch-icon.png' ? svg(size).replace('rx="12"', 'rx="0"') : svg(size);
  await page.setContent(`<html><body style="margin:0">${s}</body></html>`);
  await page.screenshot({ path: join(PUB, name), omitBackground: true });
}
await page.setViewportSize({ width: 1200, height: 630 });
await page.setContent(og);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: join(PUB, 'og.jpg'), type: 'jpeg', quality: 86 });
await browser.close();
console.log('✓ public/: favicon.svg, favicon-32.png, apple-touch-icon.png, icon-512.png, og.jpg');
