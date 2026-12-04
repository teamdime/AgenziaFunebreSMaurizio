# Product

<!-- impeccable:product-schema 1 -->

> Scritto da dime a partire dal brief del titolare (dicembre 2026). Nessuna intervista diretta con l'agenzia:
> ogni fatto non ancora confermato è segnato e vive in `src/data.mjs` come `tbc()` / `DA-COMPLETARE.md`.

## Platform

web

## Users

Chi visita è quasi sempre una persona che ha appena perso qualcuno: spesso dal telefono, spesso over 50, a volte di notte.
Il suo compito: trovare in 3 secondi il numero da chiamare e capire che qualcuno risponde; poi, con calma, capire cosa fare
e cosa fa l'agenzia. Pubblico secondario: chi organizza in anticipo o cerca informazioni (servizi, sede, orari).

## Product Purpose

Sito di una pagina (più le pagine dei necrologi) per l'Agenzia Funebre San Maurizio, con sedi a Terni, Marsciano,
Spoleto e Narni (pagina Facebook:
facebook.com/p/Agenzia-Funebre-San-Maurizio-Spoleto-61595429399300). Successo = una telefonata o un messaggio WhatsApp.

## Positioning

Nella zona quasi tutte le agenzie offrono casa funeraria, reperibilità 24h e cremazione. Qui ci si distingue per un sito
veloce e chiarissimo dal telefono, una guida "Cosa fare in caso di decesso" scritta per chi lo affronta per la prima volta,
e persone vere al posto delle foto stock.

## Operating Context

Momento di lutto, decisioni urgenti, pratiche con Comune, ASL, parrocchia, cimitero. Riti religiosi, civili e di altre
confessioni sullo stesso piano. Contratto: pacchetto Start di dime (1 pagina fino a 6 sezioni, 1 giro di modifiche).

## Capabilities and Constraints

- Sito statico (HTML/CSS/JS), contenuti in `src/data.mjs`, deploy su Vercel.
- Nessun cookie e nessuna richiesta esterna al caricamento; mappa solo al clic.
- Pulsanti Chiama e WhatsApp; Chiama fisso in basso sul telefono.
- Modulo "Richiesta di informazioni" che apre WhatsApp o email (Resend facoltativo). Nessun invio simulato.
- Moduli facoltativi: Necrologi attivato; foto professionali non attivato.
- Sezioni (dal primo feedback del cliente): Servizi funebri, Cosa fare, Servizi pet, Previdenza funeraria, Necrologi,
  Chi siamo, Sedi, Contatti. Modulo Necrologi attivato.
- Confermati dalla pagina Facebook: telefono 333 587 6113, sede di Spoleto in Corso Flaminio 132 (San Giacomo),
  reperibilità 24 ore su 24, servizi principali, apertura a novembre 2026, logo.
- Non confermati (da non inventare): email, orari d'ufficio, dati legali, persone, sala del commiato, dominio;
  da verificare: WhatsApp sullo stesso numero, zone servite, numero civico.

## Brand Commitments

- Nome: Agenzia Funebre San Maurizio. Logo del cliente: scritta "San Maurizio" e ramo d'olivo, oro su nero; sul sito in
  bronzo e oro su avorio. Nessun simbolo religioso.
- Voce: sobria, calda, rispettosa, frasi brevi, seconda persona plurale ("vi accompagniamo"). Niente linguaggio commerciale,
  nessun punto esclamativo, nessuna emoji, nessun prezzo.
- Mondo visivo: luminoso, non cupo. Niente nero pieno, croci, colombe, fumi o candele.

## Evidence on Hand

- Logo del cliente (dalla foto profilo). Nessuna foto del cliente in alta risoluzione, nessuna recensione (0 su Facebook): non vanno fabbricate.
- Foto di paesaggio umbro solo con licenza commerciale verificata, registrata in `assets/img/LICENZE.md`.

## Product Principles

1. Il numero prima di tutto: visibile e cliccabile in ogni momento.
2. Chiarezza per chi è sconvolto: frasi brevi, passi numerati, nessuna decisione superflua.
3. Rispetto e discrezione: nessuna enfasi commerciale, nessuna promessa non confermata.
4. Laico e religioso con la stessa cura.

## Accessibility & Inclusion

WCAG 2.1 AA. Testo base 18px, interlinea ampia, pulsanti alti almeno 48px, contrasto AA, tastiera e focus visibile,
`prefers-reduced-motion` rispettato. Pubblico spesso over 50 e su telefono.
