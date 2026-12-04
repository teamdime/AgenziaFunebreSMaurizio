# Da completare · Agenzia Funebre San Maurizio

> File generato da `node build.mjs`: non modificatelo a mano. Si aggiorna da solo quando
> i dati vengono inseriti in `src/data.mjs`. Ogni voce qui sotto compare oggi sul sito
> come segnaposto evidenziato **[DA CONFERMARE: …]**.

Stato: **22 dati da confermare**, **12 testi da verificare**. Il sito non si fa indicizzare da Google finché l’elenco non è vuoto.

## 1. Pagina Facebook e fonti

- Pagina Facebook dell'agenzia: https://www.facebook.com/p/Agenzia-Funebre-San-Maurizio-Spoleto-61595429399300/
  Dagli screenshot inviati da dime (4 dicembre 2026) sono stati presi: telefono, indirizzo, reperibilità 24 ore su 24,
  servizi elencati nei post, zone (dagli hashtag), data di apertura della sede e logo (vettorializzato in `assets/img/logo/`).
  I colori del sito vengono dal logo (oro e bronzo) su fondo avorio: il nero del profilo non si usa come sfondo (brief).
- Prezzo: su richiesta di dime il sito mostra "Servizio funebre completo a partire da 2.500 €" (apertura e servizi), come nei post.
  "Cremazioni complete 2.400 €" compare in un solo post e **non** è sul sito: si aggiunge se il cliente lo conferma.
- Foto del carro funebre a San Brizio (post del 6 novembre): usata su richiesta di dime, in "Chi siamo".
- Primo feedback del cliente (4 dicembre 2026), applicato:
  - il sito è di **tutta l'agenzia**, con le sedi di Terni, Marsciano, Spoleto e Narni (non più solo Spoleto);
  - menu: Servizi funebri, Servizi pet, Previdenza funeraria, Necrologi, Chi siamo, Sedi, Contatti;
  - "Servizi funebri" solo per le persone; "Servizi pet" in una sezione propria, con gioielli ricordo (solo per animali),
    diamantificazione delle ceneri e cancellazione dall'anagrafe con il microchip;
  - "Previdenza funeraria" in una sezione propria;
  - sezione "Necrologi" (modulo facoltativo del preventivo, ora attivato): i necrologi si scrivono in `src/necrologi.mjs`.
    Finché non ce n’è uno vero, in anteprima compare un necrologio **d’esempio** con i campi segnaposto.
- Il pacchetto Start prevede una pagina fino a 6 sezioni: con il feedback la pagina ne ha 9. Da regolare nel preventivo
  insieme al modulo Necrologi.

## 2. Dati che compaiono sul sito

### Agenzia e contatti

- [ ] dominio del sito (es. sanmauriziofunebre.it, da registrare a nome del cliente)
- [ ] indirizzo email

### Dati legali (obbligatori nel piè di pagina)

- [ ] ragione sociale
- [ ] partita IVA
- [ ] sede legale (indirizzo completo)
- [ ] PEC

### Sede, orari e zone

- [ ] indirizzo della sede di Terni
- [ ] orari della sede di Terni
- [ ] orari della sede di Marsciano
- [ ] orari della sede di Spoleto
- [ ] indirizzo della sede di Narni
- [ ] orari della sede di Narni
- [ ] sala del commiato: in quale sede c’è? (nelle foto Facebook si vede una sala) nome e orari di apertura

### Chi siamo e persone

- [ ] chi guida l’agenzia, da quanti anni lavora nel settore e da quando ci sono le sedi di Terni, Marsciano e Narni
- [ ] nome e cognome del titolare
- [ ] ruolo del titolare
- [ ] nome e cognome di un collaboratore (aggiungere o togliere persone)
- [ ] ruolo del collaboratore

### Servizi realmente offerti (spuntare)

- [ ] servizio: vestizione e cura della salma
- [ ] servizio: fiori e addobbi
- [ ] servizio: manifesti, necrologi e ringraziamenti

### Previdenza funeraria

- [ ] previdenza: si può anche pagare in anticipo o a rate? con quali garanzie (es. polizza o somma vincolata)?

## 3. Testi e dati da far verificare all’agenzia

- [ ] Guida "Cosa fare in caso di decesso": testo da verificare con l’agenzia (regole e prassi locali). Poi in src/data.mjs: guida.verificato = true
- [ ] Testi dei servizi funebri da verificare con l’agenzia. Poi in src/data.mjs: servizi.verificato = true
- [ ] Testi dei servizi per gli animali da verificare con l’agenzia. Poi in src/data.mjs: pet.verificato = true
- [ ] Testo della previdenza funeraria da verificare con l’agenzia. Poi in src/data.mjs: previdenza.verificato = true
- [ ] WhatsApp: il sito usa il cellulare 333 587 6113. Confermare che sia attivo su WhatsApp. Poi togliere la riga da daVerificare in src/data.mjs.
- [ ] Sedi: indirizzo di Marsciano preso da Cylex (Via Giovanni XXIII 26, 06055 Marsciano). Confermare, e dire se le sedi hanno un numero fisso proprio o se si usa per tutte il 333 587 6113. Poi togliere la riga da daVerificare in src/data.mjs.
- [ ] Zone servite: le città delle sedi più Campello sul Clitunno, Castel Ritaldi e Foligno (dagli hashtag dei post). Confermare o correggere. Poi togliere la riga da daVerificare in src/data.mjs.
- [ ] Diamantificazione delle ceneri: il sito la indica tra i servizi per gli animali. Confermare, e dire se la offrite anche per le persone. Poi togliere la riga da daVerificare in src/data.mjs.
- [ ] Cancellazione dall’anagrafe degli animali con il microchip: confermare che la fate voi per conto della famiglia (e per quali animali). Poi togliere la riga da daVerificare in src/data.mjs.
- [ ] Prezzo "a partire da 2.500 €": confermare che è ancora valido, che è IVA inclusa e cosa comprende il servizio completo. Poi togliere la riga da daVerificare in src/data.mjs.
- [ ] Foto del carro a San Brizio: serve il consenso scritto delle due persone ritratte e, se possibile, la foto originale (quella usata viene da Facebook, 526 px). Poi togliere la riga da daVerificare in src/data.mjs.
- [ ] Indirizzo: i post scrivono "Corso Flaminio, 132" e una volta "Corso Flaminio, 132 156". Confermare il numero civico. Poi togliere la riga da daVerificare in src/data.mjs.
- [ ] Testi "Chi siamo" (storia e "Come lavoriamo"): da rivedere nel giro di modifiche. La frase di apertura ("Un ultimo saluto, secondo i vostri desideri.") viene da un post dell'agenzia.
- [ ] Informativa privacy e pagina cookie: far rileggere al consulente del cliente.
- [ ] Mappa di Google Maps visibile senza clic (richiesta di dime): Google può impostare cookie propri senza un banner di consenso.
  Far valutare al consulente. Per tornare alla mappa solo al clic: in src/data.mjs mappa.caricamento = 'al-clic'.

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
- [ ] Moduli facoltativi del preventivo: Avvisi e necrologi (attivato su richiesta del cliente), versione con foto professionali (non attivata).
- [ ] Necrologi: chi li manda a dime e come (es. WhatsApp con testo, foto e consenso firmato della famiglia), in quanto tempo si pubblicano,
  per quanti giorni restano online (campo visibileFinoAl). In futuro si può aggiungere un pannello per pubblicarli da soli.

## 6. Prima della pubblicazione definitiva

- [ ] `node build.mjs --definitivo` termina senza errori (blocca se resta anche un solo dato da confermare).
- [ ] Anteprima Vercel inviata al cliente e giro di modifiche chiuso.
- [ ] Dominio collegato al progetto Vercel; verificare anteprima social (WhatsApp, Facebook) sul dominio vero.
