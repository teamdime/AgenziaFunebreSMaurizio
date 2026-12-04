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
import * as datiNecrologi from './src/necrologi.mjs';

const { agenzia, sedi, casaFuneraria, zone, chiSiamo, servizi, pet, previdenza, guida, modulo, foto, moduli, pagine } = data;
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
  pet: 'Servizi per gli animali',
  previdenza: 'Previdenza funeraria',
};
const pending = [];
function walk(v, path) {
  if (isTbc(v)) {
    const g = GRUPPI[path.slice(0, 2).join('.')] || GRUPPI[path[0]] || 'Altro';
    if (!pending.some((p) => p.label === v.tbc)) pending.push({ group: g, label: v.tbc });
  } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, [...path, String(i)]));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, [...path, k]);
}
for (const [k, v] of Object.entries({ agenzia, sedi, casaFuneraria, zone, chiSiamo, servizi, pet, previdenza })) walk(v, [k]);
const verifiche = [];
if (!guida.verificato) verifiche.push('Guida "Cosa fare in caso di decesso": testo da verificare con l’agenzia (regole e prassi locali). Poi in src/data.mjs: guida.verificato = true');
if (!servizi.verificato) verifiche.push('Testi dei servizi funebri da verificare con l’agenzia. Poi in src/data.mjs: servizi.verificato = true');
if (pet && !pet.verificato) verifiche.push('Testi dei servizi per gli animali da verificare con l’agenzia. Poi in src/data.mjs: pet.verificato = true');
if (previdenza && !previdenza.verificato) verifiche.push('Testo della previdenza funeraria da verificare con l’agenzia. Poi in src/data.mjs: previdenza.verificato = true');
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
const telSede = (s) => (has(s.telefono) ? `tel:${intl(s.telefono)}` : tel);

// Città delle sedi: "Terni, Marsciano, Spoleto e Narni"
const listaIt = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} e ${xs.at(-1)}`);
const CITTA = sedi.map((s) => s.citta);
const CITTA_TXT = listaIt(CITTA);
const sedeId = (s) => 'sede-' + s.citta.toLowerCase().normalize('NFD').replace(/[^a-z]+/g, '-');

// Date in italiano ('2026-12-05' → '5 dicembre 2026' / 'sabato 5 dicembre 2026')
const OGGI = new Date().toISOString().slice(0, 10);
const dataIt = (iso, giorno = false) =>
  new Intl.DateTimeFormat('it-IT', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric', ...(giorno ? { weekday: 'long' } : {}) }).format(new Date(iso + 'T12:00:00Z'));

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
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98"/><path d="m15.41 6.51-6.82 3.98"/>',
  back: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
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

// Menu richiesto dal cliente (primo feedback): stesso ordine delle sezioni nella pagina.
const NAV = [
  ['#servizi-funebri', 'Servizi funebri'],
  ['#servizi-pet', 'Servizi pet'],
  ['#previdenza', 'Previdenza funeraria'],
  ['#necrologi', 'Necrologi'],
  ['#chi-siamo', 'Chi siamo'],
  ['#sedi', 'Sedi'],
  ['#contatti', 'Contatti'],
];

function header(home) {
  const href = (h) => (home ? h : h === '#necrologi' ? '/necrologi/' : '/' + h);
  const links = NAV.map(([h, l]) => `<li><a href="${href(h)}">${l}</a></li>`).join('');
  const callLabel = has(agenzia.telefono) ? `<span class="hide-sm">Chiama</span><span class="tnum">${esc(agenzia.telefono)}</span>` : 'Chiama';
  return `
<a class="skip" href="#main">Vai al contenuto</a>
<header class="site-header" data-header>
  <div class="wrap header-in">
    <a class="brand" href="/">${wordmark()}</a>
    ${availLine() ? `<p class="header-avail"><span class="dot" aria-hidden="true"></span>${availLine()}</p>` : ''}
    <a class="btn btn-primary btn-sm header-call" href="${tel}">${icon('phone')}${callLabel}</a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" data-menu-btn>
      ${icon('menu', 'i i-open')}${icon('close', 'i i-close')}<span>Menu</span>
    </button>
  </div>
  <nav class="nav" id="menu" aria-label="${home ? 'Sezioni della pagina' : 'Menu'}" data-menu>
    <ul class="wrap">${links}</ul>
  </nav>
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
  return `
<footer class="site-footer">
  <div class="wrap">
    <div class="foot-grid">
      <div class="foot-brand">
        ${logoFull()}
        <p class="foot-tag">Onoranze funebri a ${esc(CITTA_TXT)}</p>
      </div>
      <div>
        <p class="foot-h">Telefono</p>
        <p><a class="foot-tel tnum" href="${tel}">${T(agenzia.telefono)}</a></p>
        ${availLine() ? `<p class="foot-muted">${availLine()}</p>` : ''}
      </div>
      <div>
        <p class="foot-h">Sedi</p>
        <ul class="foot-sedi" role="list">${sedi.map((s) => `<li><strong>${esc(s.citta)}</strong> ${has(s.indirizzo) ? fmtAddr(s.indirizzo) : T(s.indirizzo)}</li>`).join('')}</ul>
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
<meta property="og:image:alt" content="${esc(agenzia.nome)}, onoranze funebri a ${esc(CITTA_TXT)}">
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
  const indirizzo = (a) => ({ '@type': 'PostalAddress', streetAddress: a.via, postalCode: a.cap, addressLocality: a.comune, addressRegion: a.provincia, addressCountry: 'IT' });
  const o = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: agenzia.nome,
    description: `Onoranze funebri a ${CITTA_TXT}: organizzazione del funerale, pratiche, cremazione, previdenza funeraria e servizi per gli animali da compagnia.`,
  };
  if (BASE) { o.url = BASE + '/'; o.image = abs('/og.jpg'); }
  if (has(agenzia.telefono)) o.telephone = intl(agenzia.telefono);
  if (has(agenzia.email)) o.email = agenzia.email;
  if (agenzia.facebook) o.sameAs = [agenzia.facebook];
  if (servizi.prezzo) o.priceRange = `da ${servizi.prezzo.importo}`;
  if (has(agenzia.legale.ragioneSociale)) o.legalName = agenzia.legale.ragioneSociale;
  if (has(agenzia.legale.piva)) o.vatID = 'IT' + digits(agenzia.legale.piva).replace(/^\+?(IT)?/i, '');
  if (reperibile === true) o.openingHours = ['Mo-Su 00:00-23:59'];
  // Una scheda per ogni sede con indirizzo confermato.
  const dep = sedi.filter((s) => has(s.indirizzo) && typeof s.indirizzo === 'object').map((s) => {
    const d = { '@type': 'LocalBusiness', name: `${agenzia.nome} · ${s.citta}`, address: indirizzo(s.indirizzo) };
    const t = has(s.telefono) ? s.telefono : has(agenzia.telefono) ? agenzia.telefono : null;
    if (t) d.telephone = intl(t);
    if (Array.isArray(s.orariGoogle) && s.orariGoogle.length) d.openingHours = s.orariGoogle;
    return d;
  });
  if (dep.length) o.department = dep;
  o.areaServed = (has(zone) ? zone : CITTA).map((name) => ({ '@type': 'City', name }));
  return `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
}

// ------------------------------------------------------------------ sezioni della landing
function secApertura() {
  return `
<section class="hero" id="inizio" aria-labelledby="titolo" data-enter>
  <div class="wrap hero-grid split split-wide-left">
    <div class="hero-main">
      <img class="hero-leaf" src="/assets/img/logo/ramo.svg?v=${VERSION}" width="72" height="24" alt="">
      <h1 id="titolo"><span class="h1-name">${esc(agenzia.nome)}</span> <span class="h1-place">Onoranze funebri a ${esc(CITTA_TXT)}</span></h1>
      <p class="hero-lead">${esc(agenzia.motto || 'Vi siamo accanto, dal primo momento.')}</p>
      <div class="hero-phone">
        <a class="hero-number tnum" href="${tel}">${icon('phone', 'i hero-number-i')}<span>${T(agenzia.telefono)}</span></a>
        ${availLine() ? `<p class="hero-avail"><span class="dot" aria-hidden="true"></span><span>${availLine()}<span class="hero-avail-x">, un solo numero per tutte le sedi</span></span></p>` : ''}
        ${servizi.prezzo ? `<p class="hero-price">${esc(servizi.prezzo.titolo)} <span class="nowrap">a partire da <strong class="tnum">${esc(servizi.prezzo.importo)}</strong></span></p>` : ''}
      </div>
      <div class="hero-actions">
        <a class="btn btn-primary btn-lg" href="${tel}">${icon('phone')}Chiama</a>
        <a class="btn btn-secondary btn-lg" href="${waHref()}" target="_blank" rel="noopener">${icon('wa')}Scrivi su WhatsApp</a>
      </div>
      <ul class="hero-links" role="list">
        ${pet ? `<li><a href="#servizi-pet">${icon('paw', 'i hero-link-i')}<span>Servizi per gli animali da compagnia</span></a></li>` : ''}
        ${moduli.necrologi ? `<li><a href="#necrologi">${icon('arrow', 'i hero-link-i')}<span>Necrologi</span></a></li>` : ''}
      </ul>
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
<section class="sec sec-alt" id="servizi-funebri" aria-labelledby="h-servizi">
  <div class="wrap">
    <div class="sec-head">
      <h2 id="h-servizi">Servizi funebri</h2>
      <p class="sec-lead">Di cosa ci occupiamo, prima, durante e dopo il funerale, in tutte le nostre sedi.</p>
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

function secPet() {
  if (!pet) return '';
  const voci = pet.voci.filter((v) => v.attivo === true || isTbc(v.attivo));
  return `
<section class="sec pet-sec" id="servizi-pet" aria-labelledby="h-pet">
  <div class="wrap pet-grid split">
    <div class="pet-side">
      <div class="pet-mark" aria-hidden="true">${icon('paw', 'i pet-i')}</div>
      <h2 id="h-pet">${esc(pet.titolo)}</h2>
      <p class="sec-lead">${esc(pet.testo)}</p>
      ${!pet.verificato ? `<p class="tbc-note">${tbcSpan('testi dei servizi per gli animali da verificare con l’agenzia')}</p>` : ''}
      ${pet.disponibilita ? `<p class="pet-avail"><span class="dot" aria-hidden="true"></span>${esc(pet.disponibilita)}</p>` : ''}
      <div class="pet-actions">
        <a class="btn btn-primary" href="${tel}">${icon('phone')}Chiama</a>
        <a class="btn btn-secondary" href="${waHref(pet.whatsapp || WA_TEXT)}" target="_blank" rel="noopener">${icon('wa')}Scrivi su WhatsApp</a>
      </div>
    </div>
    <ul class="pet-svc" role="list">
      ${voci.map((v) => `<li><h3>${esc(v.titolo)}</h3><p>${isTbc(v.attivo) ? `${T(v.attivo)} ` : ''}${esc(v.testo)}</p></li>`).join('\n      ')}
    </ul>
  </div>
</section>`;
}

function secPrevidenza() {
  if (!previdenza) return '';
  const P = previdenza;
  return `
<section class="sec sec-alt" id="previdenza" aria-labelledby="h-prev">
  <div class="wrap prev-grid split">
    <div class="prev-side">
      <h2 id="h-prev">${esc(P.titolo)}</h2>
      <p class="sec-lead">${esc(P.intro)}</p>
      ${!P.verificato ? `<p class="tbc-note">${tbcSpan('testo della previdenza da verificare con l’agenzia')}</p>` : ''}
      <p class="prev-cta-t">Fissate un appuntamento</p>
      <div class="prev-actions">
        <a class="btn btn-primary" href="${tel}">${icon('phone')}Chiama</a>
        <a class="btn btn-secondary" href="${waHref(P.whatsapp || WA_TEXT)}" target="_blank" rel="noopener">${icon('wa')}Scrivi su WhatsApp</a>
      </div>
    </div>
    <div class="prev-body">
      <ol class="prev-list" role="list">
        ${P.punti.map((x, i) => `<li><span class="prev-n" aria-hidden="true">${i + 1}</span><div><h3>${esc(x.titolo)}</h3><p>${esc(x.testo)}</p></div></li>`).join('\n        ')}
      </ol>
      ${P.pagamento ? `<p class="prev-pay">${T(P.pagamento)}</p>` : ''}
    </div>
  </div>
</section>`;
}

// ------------------------------------------------------------------ necrologi (src/necrologi.mjs)
const SLUG_OK = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const necrologi = (moduli.necrologi ? datiNecrologi.necrologi || [] : [])
  .filter((n) => n.consenso === true && (!n.visibileFinoAl || n.visibileFinoAl >= OGGI))
  .sort((a, b) => (a.morte < b.morte ? 1 : a.morte > b.morte ? -1 : 0));
{
  const visti = new Set();
  for (const n of necrologi) {
    if (!SLUG_OK.test(n.slug || '')) throw new Error(`Necrologio "${n.nome}": slug non valido ("${n.slug}"). Solo minuscole, numeri e trattini.`);
    if (visti.has(n.slug)) throw new Error(`Necrologio: slug ripetuto "${n.slug}".`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(n.morte || '')) throw new Error(`Necrologio "${n.nome}": data "morte" nel formato AAAA-MM-GG.`);
    visti.add(n.slug);
  }
}
// Esempio con segnaposto, solo in anteprima e solo se non c'è ancora nessun necrologio vero.
const ESEMPIO = moduli.necrologi && !DEFINITIVO && datiNecrologi.esempioInAnteprima && !necrologi.length;
const ex = (label) => `<span class="tbc">[ESEMPIO: ${esc(label)}]</span>`;
const necroEsempio = {
  esempio: true, slug: 'esempio',
  nomeH: ex('Nome e cognome'), anniH: ex('età'), morteH: ex('data del decesso'), sedeH: ex('sede'),
  annuncioH: ex('testo dell’annuncio, come sul manifesto'),
  famigliaH: ex('Ne danno il triste annuncio… (familiari)'),
  appuntamenti: [
    { tipoH: 'Camera ardente', quandoH: ex('giorno e orari'), luogoH: ex('luogo') },
    { tipoH: 'Funerale', quandoH: ex('giorno e ora'), luogoH: ex('chiesa o luogo del commiato') },
    { tipoH: 'Sepoltura o cremazione', quandoH: ex('giorno'), luogoH: ex('cimitero') },
  ],
};
// Valori già pronti in HTML, uguali per necrologi veri ed esempio.
const nv = (n) => n.esempio ? n : {
  slug: n.slug, foto: n.foto,
  nomeH: esc(n.nome),
  anniH: n.anni ? esc(String(n.anni)) : '',
  morteH: esc(dataIt(n.morte)),
  sedeH: n.sede ? esc(n.sede) : '',
  annuncioH: n.annuncio ? esc(n.annuncio) : '',
  famigliaH: n.famiglia ? esc(n.famiglia) : '',
  appuntamenti: (n.appuntamenti || []).map((a) => ({
    tipoH: esc(a.tipo),
    quandoH: [a.data ? esc(dataIt(a.data, true)) : '', a.ora ? `ore ${esc(a.ora)}` : ''].filter(Boolean).join(', '),
    luogoH: a.luogo ? esc(a.luogo) : '',
    luogo: a.luogo,
  })),
};
const necroUrl = (n) => `/necrologi/${n.slug}/`;
const necroFoto = (n, cls) => n.foto
  ? `<img class="${cls}" src="/assets/img/necrologi/${esc(n.foto.file)}.webp" width="480" height="480" alt="${esc(n.foto.alt || '')}" loading="lazy" decoding="async">`
  : `<span class="${cls} obit-nophoto" aria-hidden="true"><img src="/assets/img/logo/ramo.svg?v=${VERSION}" width="72" height="24" alt=""></span>`;
const necroCard = (raw, hTag = 'h3') => {
  const n = nv(raw);
  const prossimo = n.appuntamenti.find((a) => /funerale|commiato|cerimonia/i.test(a.tipoH)) || n.appuntamenti[0];
  return `
        <li class="obit">
          ${necroFoto(n, 'obit-photo')}
          <div class="obit-body">
            <${hTag} class="obit-name"><a href="${necroUrl(n)}">${n.nomeH}</a></${hTag}>
            <p class="obit-meta">${[n.anniH ? `di anni ${n.anniH}` : '', n.morteH].filter(Boolean).join(' · ')}</p>
            ${prossimo ? `<p class="obit-next"><strong>${prossimo.tipoH}</strong> ${prossimo.quandoH}</p>` : ''}
            ${n.esempio ? `<p class="obit-ex">${ex('compare solo in anteprima')}</p>` : ''}
          </div>
        </li>`;
};
const necroLista = (list, hTag) => `<ul class="obits" role="list">${list.map((n) => necroCard(n, hTag)).join('')}
      </ul>`;
const necroVuoto = () => `<div class="obit-empty">
        <p>In questo momento non ci sono necrologi pubblicati.</p>
        <p>Pubblichiamo un necrologio solo se la famiglia lo desidera. Per farlo, chiamateci o scriveteci.</p>
      </div>`;

function secNecrologi() {
  if (!moduli.necrologi) return '';
  const list = ESEMPIO ? [necroEsempio] : necrologi.slice(0, 6);
  return `
<section class="sec" id="necrologi" aria-labelledby="h-necro">
  <div class="wrap">
    <div class="sec-head sec-head-row">
      <div>
        <h2 id="h-necro">Necrologi</h2>
        <p class="sec-lead">Gli annunci dei funerali che seguiamo, con gli orari e i luoghi per l’ultimo saluto. Li pubblichiamo con il consenso delle famiglie.</p>
      </div>
      ${list.length ? `<a class="link-arrow" href="/necrologi/">Tutti i necrologi${icon('arrow', 'i i-sm')}</a>` : ''}
    </div>
    ${list.length ? necroLista(list, 'h3') : necroVuoto()}
  </div>
</section>`;
}

const necroElencoBody = () => {
  const list = ESEMPIO ? [necroEsempio] : necrologi;
  return `
<section class="sec legal-page" aria-labelledby="h-necro-all">
  <div class="wrap">
    <div class="sec-head">
      <h1 id="h-necro-all">Necrologi</h1>
      <p class="sec-lead">Gli annunci dei funerali seguiti dall’${esc(agenzia.nome)} a ${esc(CITTA_TXT)}, pubblicati con il consenso delle famiglie.</p>
    </div>
    ${list.length ? necroLista(list, 'h2') : necroVuoto()}
    <p class="obit-foot">Per informazioni su un funerale: <a class="tnum" href="${tel}">${T(agenzia.telefono)}</a>${availLine() ? `, ${availLine().toLowerCase()}` : ''}.</p>
  </div>
</section>`;
};

const necroPaginaBody = (raw) => {
  const n = nv(raw);
  const url = abs(necroUrl(n));
  const condividi = `https://wa.me/?text=${encodeURIComponent(`${raw.esempio ? 'Necrologio' : `Necrologio di ${raw.nome}`}: ${url}`)}`;
  const appt = (a) => `
          <li class="appt">
            <h3>${a.tipoH}</h3>
            ${a.quandoH ? `<p class="appt-when">${a.quandoH}</p>` : ''}
            ${a.luogoH ? `<p class="appt-where">${icon('pin')}<span>${a.luogoH}</span></p>` : ''}
            ${a.luogo ? `<a class="link-arrow" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.luogo)}" target="_blank" rel="noopener">Indicazioni stradali${icon('out', 'i i-sm')}</a>` : ''}
          </li>`;
  return `
<article class="sec obit-page" aria-labelledby="h-obit">
  <div class="wrap obit-wrap">
    <p class="obit-back"><a class="link-arrow" href="/necrologi/">${icon('back', 'i i-sm')}Tutti i necrologi</a></p>
    ${n.esempio ? `<p class="tbc-note">${ex('questa pagina mostra come appare un necrologio. Compare solo in anteprima.')}</p>` : ''}
    <header class="obit-head">
      ${necroFoto(n, 'obit-hphoto')}
      <div>
        ${n.annuncioH ? `<p class="obit-annuncio">${n.annuncioH}</p>` : ''}
        <h1 id="h-obit" class="obit-h">${n.nomeH}</h1>
        <p class="obit-meta">${[n.anniH ? `di anni ${n.anniH}` : '', n.morteH].filter(Boolean).join(' · ')}</p>
      </div>
    </header>
    ${n.famigliaH ? `<p class="obit-fam">${n.famigliaH}</p>` : ''}
    ${n.appuntamenti.length ? `<h2 class="obit-sub">Per l’ultimo saluto</h2>
    <ol class="appts" role="list">${n.appuntamenti.map(appt).join('')}
    </ol>` : ''}
    <div class="obit-actions">
      <a class="btn btn-secondary" href="${condividi}" target="_blank" rel="noopener">${icon('wa')}Condividi su WhatsApp</a>
      <a class="btn btn-secondary" href="${tel}">${icon('phone')}Chiama l’agenzia</a>
    </div>
    <p class="obit-foot">Il servizio è seguito dall’${esc(agenzia.nome)}${n.sedeH ? `, sede di ${n.sedeH}` : ''}.</p>
  </div>
</article>`;
};

function secChiSiamo() {
  const persona = (p) => `
        <li class="person">
          ${p.foto ? `<div class="person-photo">${img(p.foto, '(min-width: 900px) 240px, 40vw')}</div>` : ''}
          <p class="person-name">${T(p.nome)}</p>
          <p class="person-role">${T(p.ruolo)}</p>
        </li>`;
  return `
<section class="sec sec-alt" id="chi-siamo" aria-labelledby="h-chi">
  <div class="wrap">
    <div class="sec-head">
      <h2 id="h-chi">Chi siamo</h2>
      <p class="sec-lead">Seguiamo riti religiosi, civili e di altre confessioni con la stessa cura, in tutte le nostre sedi.</p>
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

function orariHtml(o) {
  if (isTbc(o)) return `<p>${T(o)}</p>`;
  return `<dl class="hours">${o.map((r) => `<div><dt>${esc(r.giorni)}</dt><dd class="tnum">${esc(r.ore)}</dd></div>`).join('')}</dl>`;
}

function secSedi() {
  const conIndirizzo = sedi.filter((s) => has(s.indirizzo));
  const prima = conIndirizzo[0];
  const titoloMappa = (s) => `Mappa della sede di ${s.citta}: ${addrQuery(s.indirizzo)}`;
  const card = (s) => {
    const ok = has(s.indirizzo);
    return `
      <li class="sede" id="${sedeId(s)}">
        <h3 class="sede-h">${esc(s.citta)}</h3>
        <p class="place-addr">${icon('pin')}<span>${fmtAddr(s.indirizzo)}</span></p>
        ${has(s.telefono) ? `<p class="sede-tel"><a class="tnum" href="${telSede(s)}">${esc(s.telefono)}</a></p>` : ''}
        <h4 class="mini-h">Orari dell’ufficio</h4>
        ${orariHtml(s.orari)}
        ${s.foto ? `<figure class="place-photo">${img(s.foto, '(min-width: 960px) 480px, 100vw')}</figure>` : ''}
        <p class="sede-actions">
          ${ok ? `<button class="btn btn-secondary btn-sm" type="button" data-map-to="${esc(mapsEmbed(s.indirizzo))}" data-map-title="${esc(titoloMappa(s))}" data-map-name="${esc(s.citta)}" aria-pressed="${s === prima}" aria-controls="mappa-sedi">${icon('map')}Vedi sulla mappa</button>
          <a class="btn btn-secondary btn-sm" href="${mapsDir(s.indirizzo)}" target="_blank" rel="noopener">${icon('out')}Indicazioni</a>` : `<span class="btn btn-secondary btn-sm is-disabled" aria-disabled="true">${icon('out')}Indicazioni</span>`}
        </p>
      </li>`;
  };
  let mappa = '';
  if (prima) {
    mappa = MAPPA_SUBITO
      ? `<div class="map map-wide map-live" id="mappa-sedi" data-map-box>
          <iframe src="${esc(mapsEmbed(prima.indirizzo))}" title="${esc(titoloMappa(prima))}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
        </div>`
      : `<div class="map map-wide" id="mappa-sedi" data-map-box data-map="${esc(mapsEmbed(prima.indirizzo))}" data-map-title="${esc(titoloMappa(prima))}">
          <div class="map-ph">
            ${icon('map', 'i map-i')}
            <p>La mappa viene caricata da Google Maps solo quando premete il pulsante.</p>
            <button class="btn btn-secondary map-btn" type="button">Mostra la mappa</button>
          </div>
        </div>`;
    mappa = `<div class="sedi-map">
        <p class="map-label" aria-live="polite">Sulla mappa: <strong data-map-label>sede di ${esc(prima.citta)}</strong></p>
        ${mappa}
      </div>`;
  }
  let cf = '';
  if (isTbc(casaFuneraria)) cf = `<div class="cf"><h3 class="sub-h">Sala del commiato</h3><p>${T(casaFuneraria)}</p></div>`;
  else if (casaFuneraria) cf = `<div class="cf"><h3 class="sub-h">${esc(casaFuneraria.nome || 'Casa funeraria')}</h3>${casaFuneraria.indirizzo ? `<p class="place-addr">${icon('pin')}<span>${fmtAddr(casaFuneraria.indirizzo)}</span></p>` : ''}${casaFuneraria.descrizione ? `<p>${esc(casaFuneraria.descrizione)}</p>` : ''}</div>`;
  const zoneHtml = isTbc(zone) ? `<p>${T(zone)}</p>` : `<ul class="zones" role="list">${zone.map((z) => `<li>${esc(z)}</li>`).join('')}</ul>`;
  return `
<section class="sec" id="sedi" aria-labelledby="h-sedi">
  <div class="wrap">
    <div class="sec-head">
      <h2 id="h-sedi">Le nostre sedi</h2>
      <p class="sec-lead">${esc(CITTA_TXT)}. Potete venire nella sede più vicina durante l’orario d’ufficio, oppure veniamo noi da voi.${reperibile === true ? ' Al telefono rispondiamo 24 ore su 24, per tutte le sedi.' : ''}</p>
    </div>
    <ul class="sedi" role="list">${sedi.map(card).join('')}
    </ul>
    ${mappa}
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

// Ordine delle sezioni della landing (uguale al menu). Una sezione nuova si aggiunge qui come funzione.
const SEZIONI = [secApertura, secServizi, secCosaFare, secPet, secPrevidenza, secNecrologi, secChiSiamo, secSedi, secContatti];

// ------------------------------------------------------------------ pagine
const TITLE = `${agenzia.nome} · Onoranze funebri a ${CITTA_TXT}`;
const DESCRIPTION = `Onoranze funebri a ${CITTA_TXT}, reperibili 24 ore su 24. Funerali, cremazione, previdenza funeraria, servizi per gli animali da compagnia e necrologi.`;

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

${moduli.necrologi ? `    <h3>Necrologi</h3>
    <p>Nella sezione "Necrologi" pubblichiamo nome, età, eventuale fotografia e informazioni sul funerale di una persona scomparsa solo su richiesta e con il consenso della famiglia. Ogni necrologio resta sul sito per un periodo limitato. Per correggerlo o toglierlo prima, basta chiedercelo ai contatti indicati sopra.</p>
` : ''}
    <h2>Perché li trattiamo</h2>
    <p>Usiamo i vostri dati solo per rispondere alle vostre richieste e, se ce lo chiedete, per organizzare il servizio. La base giuridica è la vostra richiesta (art. 6, par. 1, lett. b del GDPR) e il consenso che date nel modulo (art. 6, par. 1, lett. a). Non usiamo i dati per pubblicità e non li cediamo a terzi.</p>

    <h2>Per quanto tempo</h2>
    <p>Conserviamo i messaggi per il tempo necessario a rispondere. Se affidate a noi un servizio, i dati sono conservati per il tempo previsto dagli obblighi di legge, anche fiscali.</p>

    <h2>Chi può trattarli</h2>
    <ul>
      <li>Vercel Inc., che ospita il sito.</li>
      <li>WhatsApp (Meta Platforms Ireland Ltd.), se scegliete di scriverci su WhatsApp.</li>
      <li>Il vostro e il nostro fornitore di posta elettronica, se ci scrivete per email.</li>
      <li>Google Ireland Ltd., ${MAPPA_SUBITO ? 'per la mappa di Google Maps nella sezione "Le nostre sedi"' : 'solo se scegliete di aprire la mappa'} (vedi la <a href="/cookie/">pagina sui cookie</a>).</li>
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
    ${MAPPA_SUBITO ? `<p>Nella sezione "Le nostre sedi" c’è una mappa di Google Maps, che si carica quando arrivate a quella parte della pagina. Da quel momento Google riceve il vostro indirizzo IP e può impostare i suoi cookie, secondo la <a href="https://policies.google.com/privacy?hl=it" rel="noopener">privacy di Google</a> e la sua <a href="https://policies.google.com/technologies/cookies?hl=it" rel="noopener">pagina sui cookie</a>. Potete bloccare o cancellare questi cookie dalle impostazioni del vostro browser.</p>` : `<p>Nella sezione "Le nostre sedi" la mappa di Google Maps non viene caricata in automatico. Compare solo se premete il pulsante "Mostra la mappa". Da quel momento Google può impostare cookie e ricevere il vostro indirizzo IP, secondo la <a href="https://policies.google.com/privacy?hl=it" rel="noopener">privacy di Google</a>. Se non premete il pulsante, nessun dato arriva a Google.</p>`}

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
if (moduli.necrologi) {
  const descr = `Necrologi dell’${agenzia.nome}: annunci dei funerali a ${CITTA_TXT}, con orari e luoghi.`;
  write('necrologi/index.html', page({ title: `Necrologi · ${agenzia.nome}`, description: descr, path: '/necrologi/', body: necroElencoBody() }));
  for (const n of necrologi) {
    write(`necrologi/${n.slug}/index.html`, page({
      title: `${n.nome} · Necrologi · ${agenzia.nome}`,
      description: `Necrologio di ${n.nome}${n.anni ? `, di anni ${n.anni}` : ''}: orari e luoghi per l’ultimo saluto.`,
      path: necroUrl(n), noindex: n.noindex === true, body: necroPaginaBody(n),
    }));
  }
  if (ESEMPIO) write('necrologi/esempio/index.html', page({ title: `Esempio di necrologio · ${agenzia.nome}`, description: descr, path: '/necrologi/esempio/', noindex: true, body: necroPaginaBody(necroEsempio) }));
}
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
  const urls = ['/', ...(moduli.necrologi ? ['/necrologi/', ...necrologi.filter((n) => n.noindex !== true).map(necroUrl)] : []), '/privacy/', '/cookie/'].map((p) => `  <url><loc>${abs(p)}</loc><lastmod>${today}</lastmod></url>`).join('\n');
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
- Primo feedback del cliente (4 dicembre 2026), applicato:
  - il sito è di **tutta l'agenzia**, con le sedi di ${CITTA_TXT} (non più solo Spoleto);
  - menu: ${NAV.map(([, l]) => l).join(', ')};
  - "Servizi funebri" solo per le persone; "Servizi pet" in una sezione propria, con gioielli ricordo (solo per animali),
    diamantificazione delle ceneri e cancellazione dall'anagrafe con il microchip;
  - "Previdenza funeraria" in una sezione propria;
  - sezione "Necrologi" (modulo facoltativo del preventivo, ora attivato): i necrologi si scrivono in \`src/necrologi.mjs\`.
    ${ESEMPIO ? 'Finché non ce n’è uno vero, in anteprima compare un necrologio **d’esempio** con i campi segnaposto.' : ''}
- Il pacchetto Start prevede una pagina fino a 6 sezioni: con il feedback la pagina ne ha ${SEZIONI.length}. Da regolare nel preventivo
  insieme al modulo Necrologi.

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
  Servono gli originali dal telefono del cliente: le quattro sedi con insegna, ufficio, sala, carro funebre (senza persone in lutto).
- [ ] Foto (prima scelta: dal cliente, originali ad alta risoluzione): sede esterna con insegna, interni, sala del commiato o casa funeraria, mezzi, staff (con consenso scritto di ogni persona ritratta).
- [ ] In alternativa: servizio foto dime (facoltativo nel preventivo, mezza giornata, solo luoghi, mezzi e dettagli).
- [ ] Mai foto da Facebook, Google Maps o siti di altre agenzie senza permesso scritto; mai foto di funerali reali o di persone in lutto.

## 5. Da decidere

- [ ] Dominio: esiste già? Verificare la disponibilità (es. sanmauriziofunebre.it) e registrarlo **a nome del cliente**.
- [ ] Modulo contatti: solo WhatsApp e programma di posta (predefinito) oppure invio email con Resend (servono le chiavi su Vercel, vedi README).
- [ ] Moduli facoltativi del preventivo: Avvisi e necrologi${moduli.necrologi ? ' (attivato su richiesta del cliente)' : ' (non attivato)'}, versione con foto professionali${moduli.fotoProfessionali ? ' (attivata)' : ' (non attivata)'}.
- [ ] Necrologi: chi li manda a dime e come (es. WhatsApp con testo, foto e consenso firmato della famiglia), in quanto tempo si pubblicano,
  per quanti giorni restano online (campo visibileFinoAl). In futuro si può aggiungere un pannello per pubblicarli da soli.

## 6. Prima della pubblicazione definitiva

- [ ] \`node build.mjs --definitivo\` termina senza errori (blocca se resta anche un solo dato da confermare).
- [ ] Anteprima Vercel inviata al cliente e giro di modifiche chiuso.
- [ ] Dominio collegato al progetto Vercel; verificare anteprima social (WhatsApp, Facebook) sul dominio vero.
`;
writeFileSync(join(ROOT, 'DA-COMPLETARE.md'), md);

console.log(`✓ dist/ generata (${INDEXABLE ? 'indicizzabile' : 'noindex'}${BASE ? `, ${BASE}` : ', senza dominio'})`);
console.log(`  ${pending.length} dati da confermare, ${verifiche.length} testi da verificare → DA-COMPLETARE.md`);
