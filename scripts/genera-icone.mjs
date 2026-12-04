// Genera favicon, icone e immagine per le anteprime social (og.jpg) in public/.
// Uso: node scripts/genera-icone.mjs   (serve Playwright con Chromium; da rilanciare se cambiano nome o città)
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { agenzia } from '../src/data.mjs';

// Playwright installato globalmente (require funziona da qualsiasi cartella) o nel progetto.
const { chromium } = createRequire(import.meta.url)('playwright');

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUB = join(ROOT, 'public');
mkdirSync(PUB, { recursive: true });

// Lettera "S" di Cormorant Garamond 600 (OFL), convertita in tracciato: nessun font esterno, nessun simbolo.
const S_PATH = 'M164 518Q164 479 184.0 450.5Q204 422 235.5 399.0Q267 376 302 354Q340 331 374.5 305.0Q409 279 431.5 245.5Q454 212 454 164Q454 112 427.0 72.5Q400 33 352.5 10.5Q305 -12 241 -12Q214 -12 184.5 -7.0Q155 -2 129.5 7.0Q104 16 88 26Q84 29 81.5 33.0Q79 37 78 45L72 196Q71 201 76.5 201.5Q82 202 83 198Q95 168 111.5 134.5Q128 101 150.0 73.0Q172 45 200.5 27.5Q229 10 266 10Q292 10 315.0 19.0Q338 28 353.0 50.5Q368 73 368 112Q368 159 346.5 192.5Q325 226 292.0 251.0Q259 276 223 298Q188 321 156.0 345.0Q124 369 103.5 400.5Q83 432 83 477Q83 532 113.0 567.0Q143 602 189.5 619.0Q236 636 285 636Q318 636 352.0 630.0Q386 624 410 613Q419 610 422.0 605.0Q425 600 425 594L427 459Q427 455 422.5 454.0Q418 453 416 456Q411 471 401.0 497.5Q391 524 373.0 551.0Q355 578 328.0 597.0Q301 616 262 616Q232 616 210.0 604.0Q188 592 176.0 570.5Q164 549 164 518Z';
const svg = (size = 64) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}"><rect width="64" height="64" rx="12" fill="#46553F"/><path fill="#F7F4EE" transform="translate(32 32.5) scale(0.0645 -0.0645) translate(-263 -312)" d="${S_PATH}"/></svg>`;
writeFileSync(join(PUB, 'favicon.svg'), svg());

const font = (f) => readFileSync(join(ROOT, 'assets/fonts', f)).toString('base64');
const og = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:C;font-weight:600;src:url(data:font/woff2;base64,${font('cormorant-garamond-latin-600-normal.woff2')}) format('woff2')}
@font-face{font-family:C;font-weight:500;src:url(data:font/woff2;base64,${font('cormorant-garamond-latin-500-normal.woff2')}) format('woff2')}
@font-face{font-family:S;font-weight:200 900;src:url(data:font/woff2;base64,${font('source-sans-3-latin-wght-normal.woff2')}) format('woff2')}
html,body{margin:0}body{width:1200px;height:630px;background:#F7F4EE;color:#23211F;font-family:S;display:flex;flex-direction:column;justify-content:center;padding:0 96px;box-sizing:border-box;position:relative}
.n{font-family:C;font-weight:600;font-size:104px;line-height:1;letter-spacing:-1px}
.p{font-size:36px;color:#5E5A55;font-weight:500;margin-top:28px}
.l{font-family:C;font-weight:500;font-size:44px;margin-top:56px;padding-top:40px;border-top:2px solid #DDD6CA;width:760px}
.b{position:absolute;left:0;right:0;bottom:0;height:18px;background:#7C8B74}
</style></head><body><div class="n">${agenzia.nome}</div><div class="p">Onoranze funebri a ${agenzia.citta}</div><div class="l">Vi siamo accanto, dal primo momento.</div><div class="b"></div></body></html>`;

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
