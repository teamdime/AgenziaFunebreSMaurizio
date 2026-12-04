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

Oggi c'è una sola foto, di territorio: **Spoleto vista dalla Rocca** (Anna Nicoletta Menzella, Wikimedia Commons,
CC BY-SA 4.0), in "Chi siamo", con ritaglio 4:3 dedicato al telefono (`foto.territorio.mobile`). Il credito compare nel
piè di pagina, la licenza è registrata in `assets/img/LICENZE.md`. Nessuna foto presa da Facebook o da altre agenzie.

Spazi già previsti per le foto del cliente:

- `foto.apertura`: foto larga sotto l'apertura
- `sedi[].foto`: foto della sede accanto alla mappa
- `chiSiamo.persone[].foto`: ritratti dello staff (con consenso scritto)

Formato: `{ file: 'sede-esterno', alt: 'Ingresso della sede con l’insegna', w: 1600, h: 1200, larghezze: [800, 1600] }`,
file in `assets/img/sede-esterno-800.webp` e `-1600.webp` (o un solo `sede-esterno.webp` senza `larghezze`).
Ottimizzare in WebP (es. `cwebp -q 78 -resize 1600 0 originale.jpg -o assets/img/sede-esterno-1600.webp`) e registrare
la licenza in `assets/img/LICENZE.md`. Per una foto con autore esterno aggiungere `credito: { autore, licenza, licenzaUrl, fonte }`.

## Pagina Facebook

I dati del sito vengono dalla pagina Facebook dell'agenzia (link in `agenzia.facebook`), letti dagli screenshot inviati
da dime: telefono 333 587 6113, sede in Corso Flaminio 132 a San Giacomo di Spoleto, reperibilità 24 ore su 24, servizi
elencati nei post, zone (dagli hashtag), apertura a novembre 2026, logo. I dati dedotti ma non scritti in chiaro
(WhatsApp sullo stesso numero, zone, numero civico) sono in `daVerificare` in `src/data.mjs` e in `DA-COMPLETARE.md`.
Su richiesta di dime il sito mostra il prezzo dei post ("Servizio funebre completo a partire da 2.500 €", in `servizi.prezzo`),
la foto del carro funebre a San Brizio (`foto.carro`) e un riquadro in evidenza per la cremazione degli animali
(`servizi.animali`, ancora `#animali`, collegato dall'apertura). Le altre foto dei post sono screenshot a bassa risoluzione:
servono gli originali.

## Logo e colori

Il logo del cliente (scritta "San Maurizio" e ramo d'olivo, oro su nero nella foto profilo) è vettorializzato in
`assets/img/logo/`. Sul sito è in bronzo `#6E5120` sul fondo avorio del brief (niente sfondo nero). Palette in
`assets/css/site.css`: avorio `#F7F4EE`, testo `#23211F`, pietra `#5E5A55`, oro `#B8892E` solo decorativo,
bronzo `#6E5120` per pulsanti e link (6,7:1 sul fondo, bianco sopra 7,3:1). I segnaposto [DA CONFERMARE] sono azzurri,
per non confondersi con l'oro. Favicon e `public/og.jpg` si rigenerano con `node scripts/genera-icone.mjs`.

## Moduli facoltativi (non attivati)

**Avvisi e necrologi.** Da costruire solo se il cliente lo attiva. Progetto già previsto:

- dati in `src/necrologi.json`: `{ id, nome, eta, foto, dataEsequie, luogoEsequie, testo, consensoFamiglia: true, scadenza: 'AAAA-MM-GG', noindex: false }`
- `build.mjs` aggiunge una funzione `secAvvisi` all'elenco `SEZIONI` (sezione in pagina) e genera le schede in `dist/avvisi/<id>/`
- ordine dal più recente; un avviso dopo la `scadenza` non viene più generato (rebuild quotidiano con un Deploy Hook di Vercel); pubblicazione solo con `consensoFamiglia: true`; nessun commento né condivisione automatica; `noindex` sulla singola scheda se la famiglia lo chiede
- `moduli.necrologi = true` in `src/data.mjs` oggi blocca la build con un messaggio, finché il modulo non è costruito

**Versione con foto professionali.** Si attiva riempiendo gli spazi foto descritti sopra.

## Design

Skill di design installate nel progetto (`.claude/skills/`, gli asset pesanti di taste-skill sono esclusi da git):

| Skill | Fonte |
|---|---|
| impeccable | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) |
| design-taste-frontend (taste-skill) | [leonxlnx/taste-skill](https://github.com/leonxlnx/taste-skill) |
| ui-ux-pro-max | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) |
| vercel-web-interface-guidelines | [vercel.com/design/guidelines](https://vercel.com/design/guidelines) |
| baseline-ui, fixing-accessibility, fixing-metadata, fixing-motion-performance, improve-ui | [ibelick/ui-skills](https://github.com/ibelick/ui-skills) |

`PRODUCT.md` è il contesto prodotto per impeccable (scritto dal brief, da rivedere con il cliente).

Controlli alla consegna (con dati di prova, mai committati):

- axe (WCAG 2.1 AA + best practice): nessun errore su home, privacy e cookie a 390 e 1440 px.
- Lighthouse telefono: prestazioni 100, accessibilità 100, best practice 100; SEO basso solo per il `noindex` voluto
  finché mancano i dati. Pagina di circa 245 KB, nessuna richiesta esterna al caricamento.
- impeccable detect: nessun problema di contrasto; restano il fondo avorio (scelto dal brief) e due falsi positivi
  di "padding" sulle sezioni a tutta larghezza.
- taste-skill consistency: risolti allineamenti di colonna, foto ingrandita su telefono, focus nascosto, pulsante
  Chiama assente dalla barra su tablet, buco nei Contatti su tablet. Le regole che restano aperte vanno contro il brief
  e sono lasciate così di proposito: sezioni alte quanto il contenuto e non "uno schermo ciascuna" (guida lunga),
  una foto per sezione (niente foto stock, si aspettano quelle del cliente), animazione di ingresso (movimento minimo),
  wordmark su due righe, dati legali e indirizzo nel piè di pagina (obbligatori), segnaposto (finché mancano i dati).
