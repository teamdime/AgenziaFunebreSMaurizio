# Agenzia Funebre San Maurizio · sito

Landing page di una sola pagina (pacchetto Start di dime): apertura con numero da chiamare, chi siamo,
servizi, cosa fare in caso di decesso, dove siamo, contatti. Più le pagine Privacy e Cookie.

- **Statico**: HTML, CSS e JS senza framework. Circa 135 KB in tutto, font compresi.
- **Nessun cookie e nessuna richiesta a domini esterni** all'apertura: niente banner. La mappa Google si carica solo al clic.
- **Tutti i contenuti in un file**: `src/data.mjs`.
- **Dati mancanti visibili**: ogni dato non confermato compare sul sito come segnaposto evidenziato
  `[DA CONFERMARE: …]` e finisce nell'elenco **[DA-COMPLETARE.md](DA-COMPLETARE.md)**, che si rigenera a ogni build.

## Modificare i contenuti

Tutto è in `src/data.mjs`, commentato riga per riga.

- **Un dato da confermare** è scritto `tbc('descrizione')`. Quando arriva il valore vero, sostituitelo:
  ```js
  telefono: tbc('numero di telefono principale / di reperibilità'),   // prima
  telefono: '0743 123456',                                            // dopo
  ```
  Il link `tel:`, il link WhatsApp e i dati per Google si generano da soli.
- **Reperibilità 24 ore**: `reperibilita24h: true` mostra "Reperibili 24 ore su 24"; `false` la nasconde.
- **Servizi**: ogni voce ha `attivo: true` (compare) o `false` (non compare). Dopo che l'agenzia ha riletto i testi: `servizi.verificato = true`.
- **Guida "Cosa fare"**: testo in `guida`; dopo la verifica dell'agenzia `guida.verificato = true`.
- **Orari**: righe `{ giorni, ore }` in `sedi[0].orari` (c'è un esempio commentato). Per Google, facoltativo, `orariGoogle`.
- **Casa funeraria**: `null` se non c'è, altrimenti `{ nome, indirizzo, descrizione }`. Cambia anche il testo del servizio "Camera ardente".
- **Persone**: `chiSiamo.persone`, aggiungete o togliete righe. Foto solo vere e con consenso scritto.
- **Città**: `agenzia.citta` cambia titolo, SEO e testi (oggi Spoleto, vedi DA-COMPLETARE.md punto 1).

## Rigenerare

Serve Node 20 o superiore, nessuna dipendenza da installare.

```bash
node build.mjs
```

Scrive il sito in `dist/` e aggiorna `DA-COMPLETARE.md`. Anteprima locale:

```bash
npm run preview
```

poi aprite http://localhost:4173.

Per la pubblicazione sul dominio del cliente:

```bash
node build.mjs --definitivo
```

Si ferma con l'elenco di ciò che manca se resta anche un solo `tbc()`, un testo da verificare o il dominio.

Il sito si fa indicizzare da Google solo quando non mancano dati, il dominio è impostato e la build è di
produzione: altrimenti `noindex` e `robots.txt` chiuso, così le anteprime con i segnaposto non finiscono su Google.

## Pubblicare su Vercel

1. Importate il repository in Vercel (nessun framework: `vercel.json` imposta build `node build.mjs` e cartella `dist`).
2. Ogni push crea un'anteprima: è quella da mandare al cliente per il giro di modifiche.
3. Alla fine: dominio **intestato al cliente**, collegato in Vercel → Settings → Domains; `agenzia.dominio` in `src/data.mjs`.

`vercel.json` imposta anche le intestazioni di sicurezza (Content-Security-Policy che consente solo la mappa Google come frame esterno) e la cache lunga di `/assets/`.
Se sostituite un'immagine in `assets/img/`, cambiatele nome: la cache dura un anno.

### Modulo contatti

Predefinito: il modulo apre WhatsApp con il messaggio compilato, oppure il programma di posta. Nessun invio simulato.

Invio email vero con Resend (facoltativo): in `src/data.mjs` `modulo.invio = 'resend'`, poi su Vercel → Settings → Environment Variables:

- `RESEND_API_KEY`: chiave API di Resend
- `CONTATTO_DA`: mittente su un dominio verificato in Resend, es. `Sito San Maurizio <sito@dominio-cliente.it>`
- `CONTATTO_A`: indirizzo dell'agenzia che riceve le richieste

La funzione è `api/contatto.js`. Senza le variabili risponde 503 e il sito mostra l'errore.

## Struttura

- `src/data.mjs`: contenuti e dati (l'unico file da toccare di solito)
- `build.mjs`: template, SEO (title, description, Open Graph, JSON-LD `LocalBusiness` con i soli dati confermati), sitemap, robots, DA-COMPLETARE.md
- `assets/css/site.css`: sistema di design (avorio, pietra, salvia; Cormorant Garamond + Source Sans 3; testo base 18px; pulsanti ≥ 52px)
- `assets/js/site.js`: menu, mappa al clic, modulo → WhatsApp / email / Resend
- `assets/fonts/`: caratteri self-hosted (OFL)
- `assets/img/`: foto ottimizzate in WebP, licenze in `assets/img/LICENZE.md`
- `public/`: favicon, icone, `og.jpg` (anteprima social). Si rigenerano con `npm run immagini` (serve Playwright)
- `api/contatto.js`: invio facoltativo via Resend

## Foto

Nessuna foto al momento: il design è tipografico e funziona così. Gli spazi sono già previsti:

- `foto.apertura`: foto larga sotto l'apertura
- `sedi[].foto`: foto della sede accanto alla mappa
- `chiSiamo.persone[].foto`: ritratti dello staff

Formato: `{ file: 'sede-esterno', alt: 'Ingresso della sede con l’insegna', w: 1600, h: 1200 }`, file in `assets/img/sede-esterno.webp`.
Ottimizzare in WebP (es. `cwebp -q 78 -resize 1600 0 originale.jpg -o assets/img/sede-esterno.webp`) e registrare la licenza in `assets/img/LICENZE.md`.

## Moduli facoltativi (non attivati)

**Avvisi e necrologi.** Da costruire solo se il cliente lo attiva. Progetto già previsto:

- dati in `src/necrologi.json`: `{ id, nome, eta, foto, dataEsequie, luogoEsequie, testo, consensoFamiglia: true, scadenza: 'AAAA-MM-GG', noindex: false }`
- `build.mjs` aggiunge una funzione `secAvvisi` all'elenco `SEZIONI` (sezione in pagina) e genera le schede in `dist/avvisi/<id>/`
- ordine dal più recente; un avviso dopo la `scadenza` non viene più generato (rebuild quotidiano con un Deploy Hook di Vercel); pubblicazione solo con `consensoFamiglia: true`; nessun commento né condivisione automatica; `noindex` sulla singola scheda se la famiglia lo chiede
- `moduli.necrologi = true` in `src/data.mjs` oggi blocca la build con un messaggio, finché il modulo non è costruito

**Versione con foto professionali.** Si attiva riempiendo gli spazi foto descritti sopra.

## Design

Costruito con le skill di design di dime (in `teamdime/teamdancespoleto/.claude/skills/`): taste-skill (anti-slop: copy-lint 0 FAIL, 0 WARN),
impeccable (craft floor), baseline-ui, ui-ux-pro-max, Vercel Web Interface Guidelines, fixing-accessibility, fixing-metadata.

Controlli alla consegna: axe (WCAG 2.1 AA + best practice) senza errori su home, privacy e cookie a 390 e 1440 px;
Lighthouse telefono con dati di prova: prestazioni 100, accessibilità 100, best practice 100 (SEO basso solo per il `noindex` voluto finché mancano i dati).
