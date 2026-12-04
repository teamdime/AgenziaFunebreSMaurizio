// Generatore statico del sito Agenzia Funebre San Maurizio.
//
//   node build.mjs              anteprima: i dati mancanti compaiono come segnaposto
//   node build.mjs --definitivo pubblicazione: si ferma se resta un dato da confermare
//
// Scrive il sito in ./dist e aggiorna DA-COMPLETARE.md.
import { mkdirSync, writeFileSync, cpSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as data from './src/data.mjs';

const { agenzia, sedi, casaFuneraria, zone, chiSiamo, servizi, guida, modulo, foto, moduli, pagine } = data;
const daVerificare = data.daVerificare || [];
const MAPPA_SUBITO = (data.mappa && data.mappa.caricamento) !== 'al-clic';

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, 'dist');
const DEFINITIVO = process.argv.includes('--definitivo');
const VERSION = Date.now().toString(36);

// ------------------------------------------------------------------ dati da confermare
const isTbc = (v) => v !== null && typeof v === 'object' && 'tbc' in v;
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const tbcSpan = (label) => `<span class="tbc">[DA CONFERMARE: ${esc(label)}]</span>`;
/** Testo sicuro: un valore vero diventa testo, un tbc() diventa il segnaposto visibile. */
const T = (v) => (isTbc(v) ? tbcSpan(v.tbc) : esc(v));
const has = (v) => v !== null && v !== undefined && v !== false && !isTbc(v);

// Raccoglie tutti i tbc() del file dati, per gruppo, per DA-COMPLETARE.md e per --definitivo.
const GRUPPI = {
  agenzia: 'Agenzia e contatti',
  'agenzia.legale': 'Dati legali (obbligatori nel piè di pagina)',
  sedi: 'Sede, orari e zone',
  casaFuneraria: 'Sede, orari e zone',
  zone: 'Sede, orari e zone',
  chiSiamo: 'Chi siamo e persone',
  servizi: 'Servizi realmente offerti (spuntare)',
};
const pending = [];
function walk(v, path) {
  if (isTbc(v)) {
    const g = GRUPPI[path.slice(0, 2).join('.')] || GRUPPI[path[0]] || 'Altro';
    if (!pending.some((p) => p.label === v.tbc)) pending.push({ group: g, label: v.tbc });
  } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, [...path, String(i)]));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, [...path, k]);
}
for (const [k, v] of Object.entries({ agenzia, sedi, casaFuneraria, zone, chiSiamo, servizi })) walk(v, [k]);
const verifiche = [];
if (!guida.verificato) verifiche.push('Guida "Cosa fare in caso di decesso": testo da verificare con l’agenzia (regole e prassi locali). Poi in src/data.mjs: guida.verificato = true');
if (!servizi.verificato) verifiche.push('Testi dei servizi da verificare con l’agenzia. Poi in src/data.mjs: servizi.verificato = true');
for (const v of daVerificare) verifiche.push(`${v} Poi togliere la riga da daVerificare in src/data.mjs.`);

// ------------------------------------------------------------------ indirizzi del sito
// Dominio confermato > dominio di produzione Vercel > anteprima Vercel > nessuno (link relativi).
const host = has(agenzia.dominio)
  ? agenzia.dominio.replace(/^https?:\/\//, '').replace(/\/$/, '')
  : process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || '';
const BASE = host ? `https://${host}` : '';
const abs = (p) => (BASE ? BASE + p : p);
const vercelEnv = process.env.VERCEL_ENV;
// Il sito si fa indicizzare da Google solo quando è completo, sul dominio vero e in produzione.
const INDEXABLE = pending.length === 0 && has(agenzia.dominio) && (!vercelEnv || vercelEnv === 'production');

// ------------------------------------------------------------------ telefono, WhatsApp, email, mappe
const digits = (s) => String(s).replace(/[^\d+]/g, '');
const intl = (s) => { const d = digits(s); return d.startsWith('+') ? d : d.startsWith('00') ? '+' + d.slice(2) : '+39' + d; };
const tel = has(agenzia.telefono) ? `tel:${intl(agenzia.telefono)}` : 'tel:';
const waNumber = has(agenzia.whatsapp) ? intl(agenzia.whatsapp).replace('+', '') : '';
const WA_TEXT = `Buongiorno, vorrei parlare con ${agenzia.nome}.`;
const waHref = (text = WA_TEXT) => `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
const mailHref = has(agenzia.email) ? `mailto:${agenzia.email}` : '';
const fmtAddr = (a) => (isTbc(a) ? T(a) : typeof a === 'string' ? esc(a) : `${esc(a.via)}, ${a.localita ? `${esc(a.localita)}, ` : ''}${esc(a.cap)} ${esc(a.comune)}${a.provincia ? ` (${esc(a.provincia)})` : ''}`);
const addrQuery = (a) => (typeof a === 'string' ? a : `${a.via}, ${a.localita ? a.localita + ', ' : ''}${a.cap} ${a.comune} ${a.provincia || ''}`.trim());
const mapsDir = (a) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${agenzia.nome}, ${addrQuery(a)}`)}`;
const mapsEmbed = (a) => `https://www.google.com/maps?q=${encodeURIComponent(addrQuery(a))}&z=16&hl=it&output=embed`;
const reperibile = agenzia.reperibilita24h;

// ------------------------------------------------------------------ icone (tracciati Lucide, licenza ISC; WhatsApp: Simple Icons, CC0)
const ICONS = {
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  out: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  fb: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
  paw: '<circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  map: '<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/>',
};
const WA_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z';
const icon = (n, cls = 'i') =>
  n === 'wa'
    ? `<svg class="${cls} i-fill" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${WA_PATH}"/></svg>`
    : `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[n]}</svg>`;

const img = (f, sizes = '100vw', eager = false) => {
  const src = f.larghezze ? `/assets/img/${esc(f.file)}-${f.larghezze.at(-1)}.webp` : `/assets/img/${esc(f.file)}.webp`;
  const srcset = f.larghezze ? ` srcset="${f.larghezze.map((w) => `/assets/img/${esc(f.file)}-${w}.webp ${w}w`).join(', ')}"` : '';
  return `<img src="${src}"${srcset} width="${f.w}" height="${f.h}" alt="${esc(f.alt)}" sizes="${sizes}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
};
// Crediti delle foto con licenza (una riga nel piè di pagina).
const crediti = () => {
  const list = Object.values(foto).filter((f) => f && f.credito);
  if (!list.length) return '';
  return `<p class="foot-credits">Foto: ${list.map((f) => `<a href="${esc(f.credito.fonte)}" rel="noopener">${esc(f.credito.autore)}</a>, Wikimedia Commons, <a href="${esc(f.credito.licenzaUrl)}" rel="noopener license">${esc(f.credito.licenza)}</a>`).join('; ')}</p>`;
};

// ------------------------------------------------------------------ pezzi comuni
// Logo del cliente (dal profilo Facebook, vettorializzato): scritta nell'intestazione, logo intero nel piè di pagina.
const wordmark = (tag = 'span') => `<${tag} class="wordmark"><img class="wm-logo" src="/assets/img/logo/san-maurizio-scritta.svg?v=${VERSION}" width="149" height="30" alt="${esc(agenzia.marchio.riga1)}"><span class="wm-2">${esc(agenzia.marchio.riga2)}</span></${tag}>`;
const logoFull = () => `<img class="foot-logo" src="/assets/img/logo/san-maurizio.svg?v=${VERSION}" width="195" height="80" alt="${esc(agenzia.nome)}" loading="lazy">`;
const availLine = () =>
  reperibile === true ? 'Reperibili 24 ore su 24' : isTbc(reperibile) ? T(reperibile) : '';

const NAV = [
  ['#chi-siamo', 'Chi siamo'],
  ['#servizi', 'Servizi'],
  ['#cosa-fare', 'Cosa fare'],
  ['#dove-siamo', 'Dove siamo'],
  ['#contatti', 'Contatti'],
];

function header(home) {
  const href = (h) => (home ? h : '/' + h);
  const links = NAV.map(([h, l]) => `<li><a href="${href(h)}">${l}</a></li>`).join('');
  const callLabel = has(agenzia.telefono) ? `<span class="hide-sm">Chiama</span><span class="tnum">${esc(agenzia.telefono)}</span>` : 'Chiama';
  return `
<a class="skip" href="#main">Vai al contenuto</a>
<header class="site-header" data-header>
  <div class="wrap header-in">
    <a class="brand" href="/">${wordmark()}</a>
    <nav class="nav" id="menu" aria-label="Sezioni della pagina" data-menu>
      <ul>${links}</ul>
    </nav>
    <a class="btn btn-primary btn-sm header-call" href="${tel}">${icon('phone')}${callLabel}</a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" data-menu-btn>
      ${icon('menu', 'i i-open')}${icon('close', 'i i-close')}<span>Menu</span>
    </button>
  </div>
</header>`;
}

const callbar = () => `
<aside class="callbar" aria-label="Contatto rapido" data-callbar>
  <a class="btn btn-primary callbar-call" href="${tel}">${icon('phone')}Chiama</a>
  <a class="btn btn-secondary callbar-wa" href="${waHref()}" target="_blank" rel="noopener">${icon('wa')}WhatsApp</a>
</aside>`;

function footer() {
  const L = agenzia.legale;
  const legalBits = [
    T(L.ragioneSociale),
    `P.IVA ${T(L.piva)}`,
    `Sede legale ${T(L.sedeLegale)}`,
    `PEC ${isTbc(L.pec) ? T(L.pec) : `<a href="mailto:${esc(L.pec)}">${esc(L.pec)}</a>`}`,
    L.rea ? `REA ${esc(L.rea)}` : '',
    L.capitale ? `Capitale sociale ${esc(L.capitale)}` : '',
  ].filter(Boolean);
  const sede = sedi[0];
  return `
<footer class="site-footer">
  <div class="wrap">
    <div class="foot-grid">
      <div class="foot-brand">
        ${logoFull()}
        <p class="foot-tag">Onoranze funebri a ${esc(agenzia.citta)}</p>
      </div>
      <div>
        <p class="foot-h">Telefono</p>
        <p><a class="foot-tel tnum" href="${tel}">${T(agenzia.telefono)}</a></p>
        ${availLine() ? `<p class="foot-muted">${availLine()}</p>` : ''}
      </div>
      <div>
        <p class="foot-h">Sede</p>
        <p>${fmtAddr(sede.indirizzo)}</p>
      </div>
    </div>
    <div class="foot-legal">
      <p>${legalBits.join('<span class="sep" aria-hidden="true"> · </span>')}</p>
      ${crediti()}
      <p class="foot-links">
        <a href="/privacy/">Privacy</a><span class="sep" aria-hidden="true"> · </span><a href="/cookie/">Cookie</a><span class="sep" aria-hidden="true"> · </span><span>Sito realizzato da <a href="https://dimelabs.it" rel="noopener">dime</a></span>
      </p>
    </div>
  </div>
</footer>`;
}

function head({ title, description, path, noindex = false, jsonld = '' }) {
  const robots = !INDEXABLE || noindex ? '<meta name="robots" content="noindex, nofollow">' : '';
  const canonical = BASE ? `<link rel="canonical" href="${abs(path)}">\n<meta property="og:url" content="${abs(path)}">` : '';
  return `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${robots}
${canonical}
<meta name="theme-color" content="#F7F4EE">
<meta name="format-detection" content="telephone=no">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta property="og:type" content="website">
<meta property="og:locale" content="it_IT">
<meta property="og:site_name" content="${esc(agenzia.nome)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${abs('/og.jpg')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(agenzia.nome)}, onoranze funebri a ${esc(agenzia.citta)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/assets/fonts/source-sans-3-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/cormorant-garamond-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/site.css?v=${VERSION}">
<script src="/assets/js/site.js?v=${VERSION}" defer></script>
${jsonld}
</head>`;
}

// ------------------------------------------------------------------ dati strutturati (solo valori confermati)
function jsonLd() {
  const sede = sedi[0];
  const o = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: agenzia.nome,
    description: `Onoranze funebri a ${agenzia.citta}: organizzazione del funerale, pratiche, cremazione, riti religiosi e civili.`,
  };
  if (BASE) { o.url = BASE + '/'; o.image = abs('/og.jpg'); }
  if (has(agenzia.telefono)) o.telephone = intl(agenzia.telefono);
  if (has(agenzia.email)) o.email = agenzia.email;
  if (agenzia.facebook) o.sameAs = [agenzia.facebook];
  if (servizi.prezzo) o.priceRange = `da ${servizi.prezzo.importo}`;
  if (has(agenzia.legale.ragioneSociale)) o.legalName = agenzia.legale.ragioneSociale;
  if (has(agenzia.legale.piva)) o.vatID = 'IT' + digits(agenzia.legale.piva).replace(/^\+?(IT)?/i, '');
  if (has(sede.indirizzo) && typeof sede.indirizzo === 'object') {
    o.address = { '@type': 'PostalAddress', streetAddress: sede.indirizzo.via, postalCode: sede.indirizzo.cap, addressLocality: sede.indirizzo.comune, addressRegion: sede.indirizzo.provincia || agenzia.provincia, addressCountry: 'IT' };
  }
  if (Array.isArray(sede.orariGoogle) && sede.orariGoogle.length) o.openingHours = sede.orariGoogle;
  if (reperibile === true) o.openingHours = ['Mo-Su 00:00-23:59'];
  o.areaServed = (has(zone) ? zone : [agenzia.citta]).map((name) => ({ '@type': 'City', name }));
  return `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
}

// ------------------------------------------------------------------ sezioni della landing
function secApertura() {
  const g = guida.passi;
  return `
<section class="hero" id="inizio" aria-labelledby="titolo" data-enter>
  <div class="wrap hero-grid split split-wide-left">
    <div class="hero-main">
      <img class="hero-leaf" src="/assets/img/logo/ramo.svg?v=${VERSION}" width="72" height="24" alt="">
      <h1 id="titolo"><span class="h1-name">${esc(agenzia.nome)}</span> <span class="h1-place">Onoranze funebri a ${esc(agenzia.citta)}</span></h1>
      <p class="hero-lead">${esc(agenzia.motto || 'Vi siamo accanto, dal primo momento.')}</p>
      <div class="hero-phone">
        <a class="hero-number tnum" href="${tel}">${icon('phone', 'i hero-number-i')}<span>${T(agenzia.telefono)}</span></a>
        ${availLine() ? `<p class="hero-avail"><span class="dot" aria-hidden="true"></span>${availLine()}</p>` : ''}
        ${servizi.prezzo ? `<p class="hero-price">${esc(servizi.prezzo.titolo)} <span class="nowrap">a partire da <strong class="tnum">${esc(servizi.prezzo.importo)}</strong></span></p>` : ''}
      </div>
      <div class="hero-actions">
        <a class="btn btn-primary btn-lg" href="${tel}">${icon('phone')}Chiama</a>
        <a class="btn btn-secondary btn-lg" href="${waHref()}" target="_blank" rel="noopener">${icon('wa')}Scrivi su WhatsApp</a>
      </div>
      ${servizi.animali ? `<a class="hero-pet" href="#animali">${icon('paw', 'i hero-pet-i')}<span>Anche cremazione degli animali da compagnia</span>${icon('arrow', 'i i-sm')}</a>` : ''}
    </div>
    <aside class="hero-aside" aria-labelledby="subito">
      <p id="subito" class="aside-h">Se è appena successo</p>
      <ol class="quick" role="list">
        <li>Chiamate il medico curante o, di notte e nei festivi, la guardia medica.</li>
        <li>Telefonateci: veniamo noi da voi, a casa o in ospedale.</li>
        <li>Preparate documento d’identità e tessera sanitaria della persona scomparsa.</li>
      </ol>
      <a class="link-arrow" href="#cosa-fare">Leggete la guida passo per passo${icon('arrow', 'i i-sm')}</a>
    </aside>
  </div>
  ${foto.apertura ? `<div class="wrap"><figure class="hero-photo">${img(foto.apertura, '(min-width: 1240px) 1180px, 100vw', true)}</figure></div>` : ''}
</section>`;
}

function secChiSiamo() {
  const persona = (p) => `
        <li class="person">
          ${p.foto ? `<div class="person-photo">${img(p.foto, '(min-width: 900px) 240px, 40vw')}</div>` : ''}
          <p class="person-name">${T(p.nome)}</p>
          <p class="person-role">${T(p.ruolo)}</p>
        </li>`;
  return `
<section class="sec" id="chi-siamo" aria-labelledby="h-chi">
  <div class="wrap">
    <div class="sec-head">
      <h2 id="h-chi">Chi siamo</h2>
      <p class="sec-lead">Seguiamo riti religiosi, civili e di altre confessioni con la stessa cura.</p>
    </div>
    ${foto.territorio ? `<figure class="band-photo">${foto.territorio.mobile ? `<picture><source media="(max-width: 599.98px)" srcset="/assets/img/${esc(foto.territorio.mobile)}.webp" width="800" height="600">${img(foto.territorio, '(min-width: 1248px) 1200px, calc(100vw - 40px)')}</picture>` : img(foto.territorio, '(min-width: 1248px) 1200px, calc(100vw - 40px)')}</figure>` : ''}
    <div class="about-grid split">
      <div class="about-story">
        ${chiSiamo.storia.map((p) => `<p>${T(p)}</p>`).join('\n        ')}
        ${foto.carro ? `<figure class="about-photo">${img(foto.carro, '(min-width: 960px) 460px, calc(100vw - 40px)')}${foto.carro.didascalia ? `<figcaption>${esc(foto.carro.didascalia)}</figcaption>` : ''}</figure>` : ''}
        <h3 class="sub-h">Le persone</h3>
        <ul class="people" role="list">${chiSiamo.persone.map(persona).join('')}
        </ul>
      </div>
      <div class="about-how">
        <h3 class="sub-h">Come lavoriamo</h3>
        <dl class="how">
          ${chiSiamo.modo.map((m) => `<div class="how-row"><dt>${esc(m.titolo)}</dt><dd>${esc(m.testo)}</dd></div>`).join('\n          ')}
        </dl>
      </div>
    </div>
  </div>
</section>`;
}

function secServizi() {
  const cf = has(casaFuneraria);
  const anyTbc = servizi.gruppi.some((g) => g.voci.some((v) => isTbc(v.attivo)));
  const gruppo = (g) => {
    const voci = g.voci.filter((v) => v.attivo === true || isTbc(v.attivo));
    if (!voci.length) return '';
    return `
      <div class="svc-group">
        <h3 class="svc-gh">${esc(g.titolo)}</h3>
        <ul class="svc-list" role="list">
          ${voci.map((v) => `<li><h4>${esc(v.titolo)}</h4><p>${esc(cf && v.casaFunerariaTesto ? v.casaFunerariaTesto : v.testo)}</p></li>`).join('\n          ')}
        </ul>
      </div>`;
  };
  const notes = [
    anyTbc ? tbcSpan('quali di questi servizi offre davvero l’agenzia (vedi elenco in DA-COMPLETARE.md)') : '',
    !servizi.verificato ? tbcSpan('testi dei servizi da verificare con l’agenzia') : '',
  ].filter(Boolean);
  return `
<section class="sec sec-alt" id="servizi" aria-labelledby="h-servizi">
  <div class="wrap">
    <div class="sec-head">
      <h2 id="h-servizi">I nostri servizi</h2>
      <p class="sec-lead">Di cosa ci occupiamo, prima, durante e dopo il funerale.</p>
      ${notes.length ? `<p class="tbc-note">${notes.join(' ')}</p>` : ''}
    </div>
    ${servizi.prezzo ? `<div class="price-card">
      <div class="price-main">
        <p class="price-k">${esc(servizi.prezzo.titolo)}</p>
        <p class="price-v">a partire da <strong class="tnum">${esc(servizi.prezzo.importo)}</strong></p>
      </div>
      <div class="price-side">
        ${servizi.prezzo.nota ? `<p class="price-n">${esc(servizi.prezzo.nota)}</p>` : ''}
        <a class="btn btn-primary" href="${tel}">${icon('phone')}Chiama ${has(agenzia.telefono) ? `<span class="tnum">${esc(agenzia.telefono)}</span>` : ''}</a>
      </div>
    </div>` : ''}
    <div class="svc-grid">${servizi.gruppi.map(gruppo).join('')}
    </div>
    ${servizi.animali ? `<div class="pet" id="animali" aria-labelledby="h-animali">
      <div class="pet-mark" aria-hidden="true">${icon('paw', 'i pet-i')}</div>
      <div class="pet-body">
        <h3 id="h-animali" class="pet-h">${esc(servizi.animali.titolo)}</h3>
        <p class="pet-t">${esc(servizi.animali.testo)}</p>
        <ul class="pet-list" role="list">${servizi.animali.punti.map((x) => `<li>${icon('check', 'i pet-check')}${esc(x)}</li>`).join('')}</ul>
        ${servizi.animali.disponibilita ? `<p class="pet-avail"><span class="dot" aria-hidden="true"></span>${esc(servizi.animali.disponibilita)}</p>` : ''}
      </div>
      <div class="pet-actions">
        <a class="btn btn-primary" href="${tel}">${icon('phone')}Chiama</a>
        <a class="btn btn-secondary" href="${waHref(servizi.animali.whatsapp || WA_TEXT)}" target="_blank" rel="noopener">${icon('wa')}WhatsApp</a>
      </div>
    </div>` : ''}
  </div>
</section>`;
}

function secCosaFare() {
  const passo = (p, i) => `
        <li class="step">
          <span class="step-n" aria-hidden="true">${i + 1}</span>
          <div class="step-body">
            <h3>${esc(p.titolo)}</h3>
            ${p.elenco ? `<ul class="step-list">${p.elenco.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
            ${(p.testo || []).map((t) => `<p>${esc(t)}</p>`).join('\n            ')}
            ${p.chiama ? `<p class="step-call"><a class="btn btn-primary" href="${tel}">${icon('phone')}Chiama ${has(agenzia.telefono) ? `<span class="tnum">${esc(agenzia.telefono)}</span>` : ''}</a></p>` : ''}
          </div>
        </li>`;
  return `
<section class="sec sec-tint" id="cosa-fare" aria-labelledby="h-guida">
  <div class="wrap guide-grid split">
    <div class="guide-side">
      <h2 id="h-guida">Cosa fare in caso di decesso</h2>
      <p class="sec-lead">${esc(guida.intro)}</p>
      ${!guida.verificato ? `<p class="tbc-note">${tbcSpan('testo della guida da verificare con l’agenzia')}</p>` : ''}
      <div class="call-card">
        <p class="call-card-t">Per qualsiasi dubbio, anche solo per chiedere</p>
        <a class="call-card-n tnum" href="${tel}">${T(agenzia.telefono)}</a>
        ${availLine() ? `<p class="call-card-a">${availLine()}</p>` : ''}
      </div>
    </div>
    <ol class="steps" role="list">${guida.passi.map(passo).join('')}
    </ol>
  </div>
</section>`;
}

function orariHtml(o) {
  if (isTbc(o)) return `<p>${T(o)}</p>`;
  return `<dl class="hours">${o.map((r) => `<div><dt>${esc(r.giorni)}</dt><dd class="tnum">${esc(r.ore)}</dd></div>`).join('')}</dl>`;
}

function secDoveSiamo() {
  const sedeHtml = (s, i) => {
    const ok = has(s.indirizzo);
    return `
      <div class="place split">
        <div class="place-info">
          <h3 class="place-h">${T(s.nome)}</h3>
          <p class="place-addr">${icon('pin')}<span>${fmtAddr(s.indirizzo)}</span></p>
          <h4 class="mini-h">Orari dell’ufficio</h4>
          ${orariHtml(s.orari)}
          ${reperibile === true ? '<p class="place-note">Al telefono rispondiamo 24 ore su 24, anche fuori orario.</p>' : ''}
          ${s.foto ? `<figure class="place-photo">${img(s.foto, '(min-width: 960px) 480px, 100vw')}</figure>` : ''}
          <p class="place-actions">
            ${ok ? `<a class="btn btn-secondary" href="${mapsDir(s.indirizzo)}" target="_blank" rel="noopener">${icon('out')}Indicazioni stradali</a>` : `<span class="btn btn-secondary is-disabled" aria-disabled="true">${icon('out')}Indicazioni stradali</span>`}
          </p>
        </div>
        ${ok && MAPPA_SUBITO ? `<div class="map map-live">
          <iframe src="${esc(mapsEmbed(s.indirizzo))}" title="Mappa: ${esc(addrQuery(s.indirizzo))}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
        </div>` : `<div class="map" ${ok ? `data-map="${esc(mapsEmbed(s.indirizzo))}" data-map-title="Mappa: ${esc(addrQuery(s.indirizzo))}"` : ''}>
          <div class="map-ph">
            ${icon('map', 'i map-i')}
            <p>${ok ? 'La mappa viene caricata da Google Maps solo quando premete il pulsante.' : tbcSpan('la mappa compare quando l’indirizzo è confermato')}</p>
            <button class="btn btn-secondary map-btn" type="button" ${ok ? '' : 'disabled'} id="map-btn-${i}">Mostra la mappa</button>
          </div>
        </div>`}
      </div>`;
  };
  let cf = '';
  if (isTbc(casaFuneraria)) cf = `<div class="cf"><h3 class="sub-h">Sala del commiato</h3><p>${T(casaFuneraria)}</p></div>`;
  else if (casaFuneraria) cf = `<div class="cf"><h3 class="sub-h">${esc(casaFuneraria.nome || 'Casa funeraria')}</h3>${casaFuneraria.indirizzo ? `<p class="place-addr">${icon('pin')}<span>${fmtAddr(casaFuneraria.indirizzo)}</span></p>` : ''}${casaFuneraria.descrizione ? `<p>${esc(casaFuneraria.descrizione)}</p>` : ''}</div>`;
  const zoneHtml = isTbc(zone) ? `<p>${T(zone)}</p>` : `<ul class="zones" role="list">${zone.map((z) => `<li>${esc(z)}</li>`).join('')}</ul>`;
  return `
<section class="sec" id="dove-siamo" aria-labelledby="h-dove">
  <div class="wrap">
    <div class="sec-head">
      <h2 id="h-dove">Dove siamo</h2>
      <p class="sec-lead">Potete venire in sede durante l’orario d’ufficio, oppure veniamo noi da voi.</p>
    </div>
    ${sedi.map(sedeHtml).join('')}
    <div class="where-extra">
      ${cf}
      <div class="zone-box"><h3 class="sub-h">Zone in cui lavoriamo</h3>${zoneHtml}</div>
    </div>
  </div>
</section>`;
}

function secContatti() {
  const row = (label, iconName, value, href, extra = '', target = false) => `
          <div class="c-row">
            <dt>${icon(iconName)}${label}</dt>
            <dd>${href ? `<a href="${href}"${target ? ' target="_blank" rel="noopener"' : ''}${label === 'Telefono' ? ' class="tnum c-big"' : ''}>${value}</a>` : value}${extra}</dd>
          </div>`;
  return `
<section class="sec sec-alt" id="contatti" aria-labelledby="h-contatti">
  <div class="wrap contact-grid split">
    <div class="contact-info">
      <h2 id="h-contatti">Contatti</h2>
      <p class="sec-lead">Per un servizio o per una semplice informazione, chiamateci o scriveteci.</p>
      <dl class="c-list">
        ${row('Telefono', 'phone', T(agenzia.telefono), tel, availLine() ? `<span class="c-sub">${availLine()}</span>` : '')}
        ${row('WhatsApp', 'wa', T(agenzia.whatsapp), waHref(), '', true)}
        ${row('Email', 'mail', T(agenzia.email), mailHref)}
        ${agenzia.facebook ? row('Facebook', 'fb', 'Pagina Facebook dell’agenzia', agenzia.facebook, '', true) : ''}
      </dl>
    </div>
    <form class="form" data-form novalidate
      data-wa="${esc(waNumber)}" data-mail="${esc(has(agenzia.email) ? agenzia.email : '')}" data-invio="${esc(modulo.invio)}" data-nome-agenzia="${esc(agenzia.nome)}">
      <h3 class="form-h">Richiesta di informazioni</h3>
      <p class="form-intro">Vi richiamiamo noi. Per le urgenze telefonate.</p>
      <div class="field">
        <label for="f-nome">Nome e cognome</label>
        <input id="f-nome" name="nome" type="text" autocomplete="name" required maxlength="80" aria-describedby="e-nome">
        <p class="field-err" id="e-nome" hidden>Scrivete il vostro nome.</p>
      </div>
      <div class="field">
        <label for="f-tel">Telefono</label>
        <input id="f-tel" name="telefono" type="tel" autocomplete="tel" inputmode="tel" required maxlength="30" aria-describedby="e-tel">
        <p class="field-err" id="e-tel" hidden>Scrivete un numero a cui richiamarvi.</p>
      </div>
      <div class="field">
        <label for="f-msg">Messaggio <span class="opt">(facoltativo)</span></label>
        <textarea id="f-msg" name="messaggio" rows="4" maxlength="1500"></textarea>
      </div>
      <div class="field field-hp" aria-hidden="true">
        <label for="f-sito">Lasciate vuoto questo campo</label>
        <input id="f-sito" name="sito" type="text" tabindex="-1" autocomplete="off">
      </div>
      <div class="field field-check">
        <input id="f-privacy" name="privacy" type="checkbox" required aria-describedby="e-privacy">
        <label for="f-privacy">Ho letto l’<a href="/privacy/">informativa sulla privacy</a> e vi autorizzo a ricontattarmi.</label>
        <p class="field-err" id="e-privacy" hidden>Serve il consenso per potervi ricontattare.</p>
      </div>
      <div class="form-actions">
        <button class="btn btn-primary" type="submit" name="via" value="whatsapp">${icon('wa')}Invia su WhatsApp</button>
        <button class="btn btn-secondary" type="submit" name="via" value="email">${icon('mail')}Invia per email</button>
      </div>
      <p class="form-status" role="status" aria-live="polite" data-status></p>
    </form>
  </div>
</section>`;
}

// Ordine delle sezioni della landing. Un modulo facoltativo (es. Avvisi e necrologi)
// si aggiunge qui come nuova funzione, senza toccare le altre.
const SEZIONI = [secApertura, secChiSiamo, secServizi, secCosaFare, secDoveSiamo, secContatti];
if (moduli.necrologi) {
  throw new Error('Il modulo "Avvisi e necrologi" è attivato in src/data.mjs ma non è ancora stato costruito: vedi README, Moduli facoltativi.');
}

// ------------------------------------------------------------------ pagine
const TITLE = `Onoranze funebri a ${agenzia.citta} · ${agenzia.nome}`;
const DESCRIPTION = `${agenzia.nome}: onoranze funebri a ${agenzia.citta}. Organizzazione del funerale, pratiche, cremazione, riti religiosi e civili. Cosa fare in caso di decesso.`;

function page({ title, description, path, body, home = false, noindex = false, jsonld = '' }) {
  return `${head({ title, description, path, noindex, jsonld })}
<body${home ? ' class="is-home"' : ''}>
${header(home)}
<main id="main">
${body}
</main>
${footer()}
${callbar()}
</body>
</html>
`;
}

const L = agenzia.legale;
const titolare = `${T(L.ragioneSociale)}, con sede legale in ${T(L.sedeLegale)}, P.IVA ${T(L.piva)}`;
const contattiTitolare = `email ${has(agenzia.email) ? `<a href="mailto:${esc(agenzia.email)}">${esc(agenzia.email)}</a>` : T(agenzia.email)}, PEC ${isTbc(L.pec) ? T(L.pec) : `<a href="mailto:${esc(L.pec)}">${esc(L.pec)}</a>`}, telefono <a class="tnum" href="${tel}">${T(agenzia.telefono)}</a>`;

const privacyBody = `
<article class="sec legal-page">
  <div class="wrap prose">
    <h1>Informativa sulla privacy</h1>
    <p class="legal-date">Ultimo aggiornamento: ${esc(pagine.privacyAggiornata)}</p>
    <p>Questa informativa spiega quali dati personali raccoglie il sito ${esc(agenzia.nome)}, perché e per quanto tempo, ai sensi del Regolamento (UE) 2016/679 (GDPR).</p>

    <h2>Titolare del trattamento</h2>
    <p>${titolare}.</p>
    <p>Contatti: ${contattiTitolare}.</p>

    <h2>Quali dati raccogliamo</h2>
    <h3>Dati di navigazione</h3>
    <p>Il sito non usa cookie di profilazione né strumenti di statistica. Il servizio di hosting registra, per motivi tecnici e di sicurezza, i dati che ogni browser invia (indirizzo IP, data e ora, pagina richiesta). Questi registri sono conservati per un periodo limitato e non servono a identificarvi.</p>
    <h3>Dati che ci inviate voi</h3>
    <p>Quando ci telefonate, ci scrivete su WhatsApp o per email, oppure usate il modulo "Richiesta di informazioni", trattiamo i dati che ci comunicate: nome, numero di telefono, eventuale email e il contenuto del messaggio.</p>
    <p>Il modulo non salva nulla sul sito: prepara il messaggio e lo apre in WhatsApp o nel vostro programma di posta, da cui decidete voi se inviarlo.</p>

    <h2>Perché li trattiamo</h2>
    <p>Usiamo i vostri dati solo per rispondere alle vostre richieste e, se ce lo chiedete, per organizzare il servizio. La base giuridica è la vostra richiesta (art. 6, par. 1, lett. b del GDPR) e il consenso che date nel modulo (art. 6, par. 1, lett. a). Non usiamo i dati per pubblicità e non li cediamo a terzi.</p>

    <h2>Per quanto tempo</h2>
    <p>Conserviamo i messaggi per il tempo necessario a rispondere. Se affidate a noi un servizio, i dati sono conservati per il tempo previsto dagli obblighi di legge, anche fiscali.</p>

    <h2>Chi può trattarli</h2>
    <ul>
      <li>Vercel Inc., che ospita il sito.</li>
      <li>WhatsApp (Meta Platforms Ireland Ltd.), se scegliete di scriverci su WhatsApp.</li>
      <li>Il vostro e il nostro fornitore di posta elettronica, se ci scrivete per email.</li>
      <li>Google Ireland Ltd., ${MAPPA_SUBITO ? 'per la mappa di Google Maps nella sezione "Dove siamo"' : 'solo se scegliete di aprire la mappa'} (vedi la <a href="/cookie/">pagina sui cookie</a>).</li>
    </ul>
    <p>Alcuni di questi fornitori possono trattare dati fuori dall’Unione europea, con le garanzie previste dal GDPR (decisione di adeguatezza UE-USA o clausole contrattuali standard).</p>

    <h2>I vostri diritti</h2>
    <p>Potete chiederci in qualsiasi momento di vedere, correggere o cancellare i vostri dati, di limitarne l’uso o di opporvi, e potete ritirare il consenso (articoli 15-22 del GDPR). Basta scriverci ai contatti indicati sopra. Avete anche il diritto di presentare reclamo al Garante per la protezione dei dati personali (<a href="https://www.garanteprivacy.it" rel="noopener">garanteprivacy.it</a>).</p>
  </div>
</article>`;

const cookieBody = `
<article class="sec legal-page">
  <div class="wrap prose">
    <h1>Cookie</h1>
    <p class="legal-date">Ultimo aggiornamento: ${esc(pagine.privacyAggiornata)}</p>
    <p>Questo sito non imposta cookie propri: né tecnici, né di statistica, né di profilazione.${MAPPA_SUBITO ? ' L’unico contenuto di terze parti è la mappa di Google Maps, descritta qui sotto.' : ' Per questo non vi chiediamo il consenso all’apertura della pagina.'}</p>
    <p>I caratteri tipografici e tutti i file del sito sono ospitati sul nostro stesso dominio: aprendo il sito non contattate server di terze parti.</p>

    <h2>La mappa</h2>
    ${MAPPA_SUBITO ? `<p>Nella sezione "Dove siamo" c’è una mappa di Google Maps, che si carica quando arrivate a quella parte della pagina. Da quel momento Google riceve il vostro indirizzo IP e può impostare i suoi cookie, secondo la <a href="https://policies.google.com/privacy?hl=it" rel="noopener">privacy di Google</a> e la sua <a href="https://policies.google.com/technologies/cookies?hl=it" rel="noopener">pagina sui cookie</a>. Potete bloccare o cancellare questi cookie dalle impostazioni del vostro browser.</p>` : `<p>Nella sezione "Dove siamo" la mappa di Google Maps non viene caricata in automatico. Compare solo se premete il pulsante "Mostra la mappa". Da quel momento Google può impostare cookie e ricevere il vostro indirizzo IP, secondo la <a href="https://policies.google.com/privacy?hl=it" rel="noopener">privacy di Google</a>. Se non premete il pulsante, nessun dato arriva a Google.</p>`}

    <h2>WhatsApp, telefono, email e indicazioni stradali</h2>
    <p>I pulsanti per scriverci su WhatsApp, per chiamarci, per scriverci un’email o per le indicazioni stradali aprono app e siti esterni (WhatsApp, il telefono, la posta, Google Maps) solo quando li premete. Da quel momento valgono le regole sulla privacy di quei servizi.</p>

    <h2>Contatti</h2>
    <p>Per qualsiasi domanda: ${contattiTitolare}. Maggiori dettagli nell’<a href="/privacy/">informativa sulla privacy</a>.</p>
  </div>
</article>`;

const notFoundBody = `
<section class="sec legal-page">
  <div class="wrap prose">
    <h1>Pagina non trovata</h1>
    <p>La pagina che cercate non esiste o è stata spostata.</p>
    <p><a class="btn btn-primary" href="${tel}">${icon('phone')}Chiama ${has(agenzia.telefono) ? esc(agenzia.telefono) : ''}</a></p>
    <p><a class="link-arrow" href="/">Torna alla pagina iniziale${icon('arrow', 'i i-sm')}</a></p>
  </div>
</section>`;

// ------------------------------------------------------------------ scrittura
if (DEFINITIVO && (pending.length || verifiche.length || !has(agenzia.dominio))) {
  console.error('\n✗ Build definitiva bloccata. Mancano ancora:\n');
  for (const p of pending) console.error(`  - [${p.group}] ${p.label}`);
  for (const v of verifiche) console.error(`  - ${v}`);
  console.error('\nCompletate src/data.mjs (vedi DA-COMPLETARE.md) e riprovate.\n');
  process.exit(1);
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const write = (rel, content) => { const f = join(OUT, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, content); };

write('index.html', page({ title: TITLE, description: DESCRIPTION, path: '/', home: true, jsonld: jsonLd(), body: SEZIONI.map((s) => s()).join('\n') }));
write('privacy/index.html', page({ title: `Privacy · ${agenzia.nome}`, description: `Informativa sulla privacy del sito ${agenzia.nome}.`, path: '/privacy/', body: privacyBody }));
write('cookie/index.html', page({ title: `Cookie · ${agenzia.nome}`, description: `Il sito ${agenzia.nome} non imposta cookie propri. Come funzionano la mappa di Google e i pulsanti esterni.`, path: '/cookie/', body: cookieBody }));
write('404.html', page({ title: `Pagina non trovata · ${agenzia.nome}`, description: DESCRIPTION, path: '/404.html', noindex: true, body: notFoundBody }));

cpSync(join(ROOT, 'assets'), join(OUT, 'assets'), { recursive: true, filter: (s) => !s.endsWith('.md') });
for (const f of ['favicon.svg', 'favicon-32.png', 'apple-touch-icon.png', 'icon-512.png', 'og.jpg']) {
  const src = join(ROOT, 'public', f);
  if (existsSync(src)) cpSync(src, join(OUT, f));
}
write('site.webmanifest', JSON.stringify({
  name: agenzia.nome, short_name: agenzia.marchio.riga1, lang: 'it', start_url: '/', display: 'browser',
  background_color: '#F7F4EE', theme_color: '#F7F4EE',
  icons: [{ src: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }],
}, null, 2));

write('robots.txt', INDEXABLE ? `User-agent: *\nAllow: /\n\nSitemap: ${abs('/sitemap.xml')}\n` : 'User-agent: *\nDisallow: /\n');
if (BASE) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = ['/', '/privacy/', '/cookie/'].map((p) => `  <url><loc>${abs(p)}</loc><lastmod>${today}</lastmod></url>`).join('\n');
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
}

// ------------------------------------------------------------------ DA-COMPLETARE.md
const groups = [...new Set(pending.map((p) => p.group))];
const md = `# Da completare · Agenzia Funebre San Maurizio

> File generato da \`node build.mjs\`: non modificatelo a mano. Si aggiorna da solo quando
> i dati vengono inseriti in \`src/data.mjs\`. Ogni voce qui sotto compare oggi sul sito
> come segnaposto evidenziato **[DA CONFERMARE: …]**.

Stato: **${pending.length} dati da confermare**, **${verifiche.length} testi da verificare**.${pending.length ? ' Il sito non si fa indicizzare da Google finché l’elenco non è vuoto.' : ''}

## 1. Pagina Facebook e fonti

- Pagina Facebook dell'agenzia: ${agenzia.facebook || '—'}
  Dagli screenshot inviati da dime (4 dicembre 2026) sono stati presi: telefono, indirizzo, reperibilità 24 ore su 24,
  servizi elencati nei post, zone (dagli hashtag), data di apertura della sede e logo (vettorializzato in \`assets/img/logo/\`).
  I colori del sito vengono dal logo (oro e bronzo) su fondo avorio: il nero del profilo non si usa come sfondo (brief).
- Prezzo: su richiesta di dime il sito mostra "Servizio funebre completo a partire da 2.500 €" (apertura e servizi), come nei post.
  "Cremazioni complete 2.400 €" compare in un solo post e **non** è sul sito: si aggiunge se il cliente lo conferma.
- Foto del carro funebre a San Brizio (post del 6 novembre): usata su richiesta di dime, in "Chi siamo".
- La pagina "San Maurizio" di **Marsciano** (facebook.com/agenziafunebre1, Via Giovanni XXIII 26 su Cylex) è una pagina diversa:
  nessun suo dato è usato nel sito.
- [ ] Confermare che l'agenzia di Marsciano non c'entra (o se è la stessa società con una sede a Spoleto).

## 2. Dati che compaiono sul sito

${groups.map((g) => `### ${g}\n\n${pending.filter((p) => p.group === g).map((p) => `- [ ] ${p.label}`).join('\n')}`).join('\n\n') || 'Tutti i dati sono stati inseriti.'}

## 3. Testi e dati da far verificare all’agenzia

${verifiche.map((v) => `- [ ] ${v}`).join('\n') || 'Tutti i testi sono stati verificati.'}
- [ ] Testi "Chi siamo" (storia e "Come lavoriamo"): da rivedere nel giro di modifiche. La frase di apertura ("${agenzia.motto}") viene da un post dell'agenzia.
- [ ] Informativa privacy e pagina cookie: far rileggere al consulente del cliente.${MAPPA_SUBITO ? `
- [ ] Mappa di Google Maps visibile senza clic (richiesta di dime): Google può impostare cookie propri senza un banner di consenso.
  Far valutare al consulente. Per tornare alla mappa solo al clic: in src/data.mjs mappa.caricamento = 'al-clic'.` : ''}

## 4. Materiali da ricevere

- [ ] Logo in originale (file vettoriale o PNG grande): quello del sito è ricavato dalla foto profilo. Confermare che va bene.
- [ ] Le altre foto della pagina Facebook arrivate finora sono screenshot (bassa risoluzione, alcune con prezzi o scritte sopra): non sono usate.
  Servono gli originali dal telefono del cliente: sede esterna con insegna, ufficio, sala, carro funebre (senza persone in lutto).
- [ ] Foto (prima scelta: dal cliente, originali ad alta risoluzione): sede esterna con insegna, interni, sala del commiato o casa funeraria, mezzi, staff (con consenso scritto di ogni persona ritratta).
- [ ] In alternativa: servizio foto dime (facoltativo nel preventivo, mezza giornata, solo luoghi, mezzi e dettagli).
- [ ] Mai foto da Facebook, Google Maps o siti di altre agenzie senza permesso scritto; mai foto di funerali reali o di persone in lutto.

## 5. Da decidere

- [ ] Dominio: esiste già? Verificare la disponibilità (es. sanmauriziofunebre.it) e registrarlo **a nome del cliente**.
- [ ] Modulo contatti: solo WhatsApp e programma di posta (predefinito) oppure invio email con Resend (servono le chiavi su Vercel, vedi README).
- [ ] Moduli facoltativi del preventivo: Avvisi e necrologi${moduli.necrologi ? ' (attivato)' : ' (non attivato)'}, versione con foto professionali${moduli.fotoProfessionali ? ' (attivata)' : ' (non attivata)'}.

## 6. Prima della pubblicazione definitiva

- [ ] \`node build.mjs --definitivo\` termina senza errori (blocca se resta anche un solo dato da confermare).
- [ ] Anteprima Vercel inviata al cliente e giro di modifiche chiuso.
- [ ] Dominio collegato al progetto Vercel; verificare anteprima social (WhatsApp, Facebook) sul dominio vero.
`;
writeFileSync(join(ROOT, 'DA-COMPLETARE.md'), md);

console.log(`✓ dist/ generata (${INDEXABLE ? 'indicizzabile' : 'noindex'}${BASE ? `, ${BASE}` : ', senza dominio'})`);
console.log(`  ${pending.length} dati da confermare, ${verifiche.length} testi da verificare → DA-COMPLETARE.md`);
