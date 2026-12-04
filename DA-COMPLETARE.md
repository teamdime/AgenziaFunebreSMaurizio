# Da completare · Agenzia Funebre San Maurizio

> File generato da `node build.mjs`: non modificatelo a mano. Si aggiorna da solo quando
> i dati vengono inseriti in `src/data.mjs`. Ogni voce qui sotto compare oggi sul sito
> come segnaposto evidenziato **[DA CONFERMARE: …]**.

Stato: **30 dati da confermare**, **2 testi da verificare**. Il sito non si fa indicizzare da Google finché l’elenco non è vuoto.

## 1. Domanda principale, prima di tutto

Online esiste una **"San Maurizio Onoranze Funebri" a Marsciano (PG)**, non a Spoleto:

- Facebook: https://www.facebook.com/agenziafunebre1/ (giovane agenzia del territorio marscianese)
- Cylex: Via Giovanni XXIII 26, 06055 Marsciano; lunedì 9:30–12:00 e 16:30–19:00

- [ ] È la stessa agenzia?
- [ ] Ha una sede a Spoleto, sta aprendo a Spoleto, o lavora su Spoleto da Marsciano?
- [ ] Città principale del sito (oggi: **Spoleto**, in `agenzia.citta`): titolo, SEO e testi cambiano di conseguenza.

Nessun dato di Marsciano è stato usato nel sito finché non arriva la conferma.

## 2. Dati che compaiono sul sito

### Agenzia e contatti

- [ ] dominio del sito (es. sanmauriziofunebre.it, da registrare a nome del cliente)
- [ ] numero di telefono principale / di reperibilità
- [ ] reperibilità 24 ore su 24: sì o no
- [ ] numero WhatsApp
- [ ] indirizzo email

### Dati legali (obbligatori nel piè di pagina)

- [ ] ragione sociale
- [ ] partita IVA
- [ ] sede legale (indirizzo completo)
- [ ] PEC

### Sede, orari e zone

- [ ] nome della sede (es. Sede di Spoleto)
- [ ] indirizzo della sede (via e numero, CAP, comune)
- [ ] orari di apertura (giorni e fasce orarie)
- [ ] casa funeraria o sala del commiato: c’è? nome e indirizzo
- [ ] zone servite (Spoleto, Marsciano, comuni vicini?)

### Chi siamo e persone

- [ ] storia breve: anno di apertura, chi ha fondato l’agenzia, legame con il territorio
- [ ] nome e cognome del titolare
- [ ] ruolo del titolare
- [ ] nome e cognome di un collaboratore (aggiungere o togliere persone)
- [ ] ruolo del collaboratore

### Servizi realmente offerti (spuntare)

- [ ] servizio: organizzazione completa del funerale
- [ ] servizio: disbrigo pratiche
- [ ] servizio: trasporti in Italia e all’estero
- [ ] servizio: riti religiosi, civili e di altre confessioni
- [ ] servizio: allestimento camera ardente
- [ ] servizio: vestizione e cura della salma
- [ ] servizio: cofani e urne
- [ ] servizio: fiori e addobbi
- [ ] servizio: cremazione, affido e dispersione ceneri
- [ ] servizio: manifesti, necrologi e ringraziamenti
- [ ] servizio: lapidi, fotoceramiche, esumazioni e traslazioni

## 3. Testi da far verificare all’agenzia

- [ ] Guida "Cosa fare in caso di decesso": testo da verificare con l’agenzia (regole e prassi locali). Poi in src/data.mjs: guida.verificato = true
- [ ] Testi dei servizi da verificare con l’agenzia. Poi in src/data.mjs: servizi.verificato = true
- [ ] Testi "Chi siamo → Come lavoriamo" e frase di apertura ("Vi siamo accanto, dal primo momento."): da rivedere nel giro di modifiche.
- [ ] Informativa privacy e pagina cookie: far rileggere al consulente del cliente.

## 4. Materiali da ricevere

- [ ] Logo e colori esistenti. Se non c’è un logo resta il wordmark tipografico attuale (nessun simbolo).
- [ ] Foto (prima scelta: dal cliente, originali ad alta risoluzione): sede esterna con insegna, interni, sala del commiato o casa funeraria, mezzi, staff (con consenso scritto di ogni persona ritratta).
- [ ] In alternativa: servizio foto dime (facoltativo nel preventivo, mezza giornata, solo luoghi, mezzi e dettagli).
- [ ] Mai foto da Facebook, Google Maps o siti di altre agenzie senza permesso scritto; mai foto di funerali reali o di persone in lutto.

## 5. Da decidere

- [ ] Dominio: esiste già? Verificare la disponibilità (es. sanmauriziofunebre.it) e registrarlo **a nome del cliente**.
- [ ] Modulo contatti: solo WhatsApp e programma di posta (predefinito) oppure invio email con Resend (servono le chiavi su Vercel, vedi README).
- [ ] Moduli facoltativi del preventivo: Avvisi e necrologi (non attivato), versione con foto professionali (non attivata).

## 6. Prima della pubblicazione definitiva

- [ ] `node build.mjs --definitivo` termina senza errori (blocca se resta anche un solo dato da confermare).
- [ ] Anteprima Vercel inviata al cliente e giro di modifiche chiuso.
- [ ] Dominio collegato al progetto Vercel; verificare anteprima social (WhatsApp, Facebook) sul dominio vero.
