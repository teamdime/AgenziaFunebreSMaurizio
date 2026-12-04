// =============================================================================
//  Agenzia Funebre San Maurizio · TUTTI i contenuti e i dati del sito
// =============================================================================
//
//  Si modifica solo questo file, poi si rigenera con:  node build.mjs
//
//  DATI DA CONFERMARE
//  Ogni dato non ancora confermato dal cliente è scritto come  tbc('descrizione').
//  Sul sito compare come segnaposto evidenziato "[DA CONFERMARE: descrizione]"
//  e finisce in automatico nell'elenco DA-COMPLETARE.md.
//  Quando il dato arriva, sostituite  tbc('...')  con il valore vero, per esempio:
//      telefono: tbc('numero di telefono principale'),
//  diventa
//      telefono: '0743 123456',
//
//  "node build.mjs --definitivo" rifiuta di generare il sito se resta anche un solo
//  tbc(): da usare per la pubblicazione sul dominio del cliente.
// =============================================================================

export const tbc = (label) => ({ tbc: label });

// ----------------------------------------------------------------------------
//  Agenzia e contatti
// ----------------------------------------------------------------------------
export const agenzia = {
  nome: 'Agenzia Funebre San Maurizio',
  // Wordmark nell'intestazione: due righe, nessun simbolo.
  marchio: { riga1: 'San Maurizio', riga2: 'Agenzia Funebre' },

  // Città principale del sito: titolo, SEO, testi.
  // La pagina "San Maurizio" di Marsciano (facebook.com/agenziafunebre1) è una pagina diversa: i suoi dati non sono usati.
  citta: 'Spoleto',
  provincia: 'PG',

  // Dominio senza https:// (es. 'sanmauriziofunebre.it'). Serve per canonical, sitemap e anteprime social.
  dominio: tbc('dominio del sito (es. sanmauriziofunebre.it, da registrare a nome del cliente)'),

  // Numero principale: compare in apertura, nel pulsante fisso sul telefono e nei contatti.
  // Scrivetelo come va letto ('0743 123456' o '333 1234567'): il link tel: si genera da solo.
  telefono: tbc('numero di telefono principale / di reperibilità'),

  // true  = compare "Reperibili 24 ore su 24"
  // false = la frase non compare (restano gli orari della sede)
  reperibilita24h: tbc('reperibilità 24 ore su 24: sì o no'),

  // Numero WhatsApp (può essere uguale al telefono). Formato '333 1234567'.
  whatsapp: tbc('numero WhatsApp'),

  email: tbc('indirizzo email'),

  // Pagina Facebook dell'agenzia (confermata dal titolare di dime).
  facebook: 'https://www.facebook.com/p/Agenzia-Funebre-San-Maurizio-Spoleto-61595429399300/',

  // Dati obbligatori nel piè di pagina.
  legale: {
    ragioneSociale: tbc('ragione sociale'),
    piva: tbc('partita IVA'),
    sedeLegale: tbc('sede legale (indirizzo completo)'),
    pec: tbc('PEC'),
    // Facoltativi: compaiono solo se compilati (es. 'PG-123456', '10.000 € i.v.').
    rea: null,
    capitale: null,
  },
};

// ----------------------------------------------------------------------------
//  Sedi, orari, zone
// ----------------------------------------------------------------------------
export const sedi = [
  {
    nome: tbc('nome della sede (es. Sede di Spoleto)'),
    // Indirizzo in parti: serve per il testo, la mappa, "Indicazioni stradali" e i dati per Google.
    // Esempio: indirizzo: { via: 'Via Esempio 12', cap: '06049', comune: 'Spoleto', provincia: 'PG' },
    indirizzo: tbc('indirizzo della sede (via e numero, CAP, comune)'),
    // Righe degli orari di apertura dell'ufficio.
    orari: tbc('orari di apertura (giorni e fasce orarie)'),
    // Esempio di orari confermati:
    // orari: [
    //   { giorni: 'Lunedì – Venerdì', ore: '9:00 – 12:30 · 15:30 – 19:00' },
    //   { giorni: 'Sabato', ore: '9:00 – 12:30' },
    // ],
    // Gli stessi orari nel formato per Google (facoltativo): ['Mo-Fr 09:00-12:30', 'Mo-Fr 15:30-19:00', 'Sa 09:00-12:30']
    orariGoogle: null,
    foto: null, // es. { file: 'sede-esterno', alt: 'Ingresso della sede in Via …' } (vedi README, Foto)
  },
  // Per una seconda sede copiate il blocco sopra.
];

// Casa funeraria o sala del commiato.
//   null  = non c'è (il testo dei servizi parla di camera ardente a casa o in struttura)
//   { nome, indirizzo, descrizione } = c'è
export const casaFuneraria = tbc('casa funeraria o sala del commiato: c’è? nome e indirizzo');

// Comuni e zone in cui lavora l'agenzia, es. ['Spoleto', 'Campello sul Clitunno', 'Castel Ritaldi', ...]
export const zone = tbc('zone servite (Spoleto, Marsciano, comuni vicini?)');

// ----------------------------------------------------------------------------
//  Chi siamo
// ----------------------------------------------------------------------------
export const chiSiamo = {
  // Storia breve: 2-3 frasi con anno di apertura e titolari.
  storia: [
    tbc('storia breve: anno di apertura, chi ha fondato l’agenzia, legame con il territorio'),
  ],
  // Come lavorano: testi scritti da dime, da rivedere con il cliente nel giro di modifiche.
  modo: [
    {
      titolo: 'Presenza',
      testo: 'Dalla prima telefonata avete una persona di riferimento, che vi segue fino alla fine del servizio.',
    },
    {
      titolo: 'Discrezione',
      testo: 'Entriamo nelle vostre case con rispetto. Vi chiediamo solo le decisioni che spettano a voi.',
    },
    {
      titolo: 'Cura dei dettagli',
      testo: 'Fiori, musica, parole e abiti seguono le volontà della persona e della famiglia.',
    },
    {
      titolo: 'Aiuto con le pratiche',
      testo: 'Ci occupiamo noi di Comune, ASL, parrocchia e cimitero. Vi evitiamo uffici e moduli.',
    },
  ],
  // Le persone dello staff. foto: solo foto vere, con consenso scritto (vedi README).
  persone: [
    { nome: tbc('nome e cognome del titolare'), ruolo: tbc('ruolo del titolare'), foto: null },
    { nome: tbc('nome e cognome di un collaboratore (aggiungere o togliere persone)'), ruolo: tbc('ruolo del collaboratore'), foto: null },
  ],
};

// ----------------------------------------------------------------------------
//  Servizi
//  attivo: true  = confermato, compare
//          false = non offerto, non compare
//          tbc() = da confermare (compare in anteprima con il segnaposto)
//  "casaFunerariaTesto" sostituisce il testo se esiste una casa funeraria.
// ----------------------------------------------------------------------------
export const servizi = {
  // Diventa true quando l'agenzia ha riletto i testi dei servizi.
  verificato: false,
  gruppi: [
    {
      titolo: 'Organizzazione',
      voci: [
        {
          titolo: 'Organizzazione completa del funerale',
          testo: 'Dalla prima telefonata alla sepoltura o alla cremazione, coordiniamo noi ogni passaggio.',
          attivo: tbc('servizio: organizzazione completa del funerale'),
        },
        {
          titolo: 'Pratiche comunali, sanitarie e cimiteriali',
          testo: 'Permessi, certificati e richieste al Comune, all’ASL e al cimitero.',
          attivo: tbc('servizio: disbrigo pratiche'),
        },
        {
          titolo: 'Trasporti in Italia e all’estero',
          testo: 'Trasferimento della salma da e verso qualsiasi comune italiano o paese estero, con i documenti necessari.',
          attivo: tbc('servizio: trasporti in Italia e all’estero'),
        },
        {
          titolo: 'Riti religiosi e civili',
          testo: 'Funzioni in chiesa, riti di altre confessioni o commiati civili, con lo stesso rispetto.',
          attivo: tbc('servizio: riti religiosi, civili e di altre confessioni'),
        },
      ],
    },
    {
      titolo: 'Cura e commiato',
      voci: [
        {
          titolo: 'Camera ardente',
          testo: 'Allestiamo la camera ardente a casa, in ospedale o nella struttura in cui si trova la persona.',
          casaFunerariaTesto: 'Allestiamo la camera ardente a casa, in struttura o nella nostra casa funeraria.',
          attivo: tbc('servizio: allestimento camera ardente'),
        },
        {
          titolo: 'Vestizione e cura della salma',
          testo: 'Prepariamo e vestiamo la persona con gli abiti che sceglierete voi.',
          attivo: tbc('servizio: vestizione e cura della salma'),
        },
        {
          titolo: 'Cofani e urne',
          testo: 'Vi mostriamo cofani e urne con calma e vi aiutiamo a scegliere.',
          attivo: tbc('servizio: cofani e urne'),
        },
        {
          titolo: 'Fiori e addobbi',
          testo: 'Composizioni per la cerimonia, la camera ardente e il cimitero.',
          attivo: tbc('servizio: fiori e addobbi'),
        },
        {
          titolo: 'Cremazione e ceneri',
          testo: 'Seguiamo le autorizzazioni per la cremazione e vi aiutiamo a scegliere tra tumulazione, affido o dispersione delle ceneri.',
          attivo: tbc('servizio: cremazione, affido e dispersione ceneri'),
        },
      ],
    },
    {
      titolo: 'Ricordo',
      voci: [
        {
          titolo: 'Manifesti, necrologi e ringraziamenti',
          testo: 'Prepariamo i manifesti, i necrologi sui giornali e i biglietti di ringraziamento.',
          attivo: tbc('servizio: manifesti, necrologi e ringraziamenti'),
        },
        {
          titolo: 'Lapidi ed esumazioni',
          testo: 'Anche dopo il funerale: lapidi, fotoceramiche, esumazioni e traslazioni.',
          attivo: tbc('servizio: lapidi, fotoceramiche, esumazioni e traslazioni'),
        },
      ],
    },
  ],
};

// ----------------------------------------------------------------------------
//  Cosa fare in caso di decesso
//  Testo da far verificare all'agenzia (regole e prassi locali).
// ----------------------------------------------------------------------------
export const guida = {
  // Diventa true quando l'agenzia ha riletto e approvato la guida.
  verificato: false,
  intro: 'Se è la prima volta che vi succede, è normale non sapere da dove cominciare. Questi sono i passi, nell’ordine.',
  passi: [
    {
      titolo: 'Se il decesso avviene in casa',
      testo: [
        'Chiamate il medico curante. Di notte, nel fine settimana e nei giorni festivi chiamate la guardia medica.',
        'Il medico viene a constatare il decesso e rilascia il certificato.',
        'Se la morte è improvvisa o dovuta a un incidente, chiamate il 112.',
      ],
    },
    {
      titolo: 'Se avviene in ospedale o in una struttura',
      testo: [
        'Il personale della struttura vi avvisa e si occupa della constatazione. La persona viene accolta nella camera mortuaria.',
        'La scelta dell’agenzia funebre spetta solo alla famiglia.',
      ],
    },
    {
      titolo: 'Telefonateci',
      testo: [
        'Chiamateci appena il medico è passato, o subito se siete in ospedale. Veniamo noi da voi, a casa o in struttura.',
      ],
      chiama: true,
    },
    {
      titolo: 'Preparate questi documenti',
      elenco: [
        'Documento d’identità della persona scomparsa',
        'Tessera sanitaria, con il codice fiscale',
        'Eventuali volontà scritte, per esempio sulla cremazione, o la tessera di una società di cremazione',
        'Gli abiti per la vestizione',
        'Una fotografia per i manifesti, se lo desiderate',
      ],
      testo: ['Se non c’è nulla di scritto sulle volontà, non preoccupatevi: vi spieghiamo noi come si procede.'],
    },
    {
      titolo: 'Al resto pensiamo noi',
      testo: [
        'Seguiamo le pratiche con il Comune, l’ASL e il cimitero, prendiamo accordi con la parrocchia o prepariamo il commiato civile, organizziamo trasporto, fiori e manifesti.',
        'A voi chiediamo solo le decisioni importanti, con il tempo che serve.',
      ],
    },
  ],
};

// ----------------------------------------------------------------------------
//  Modulo "Richiesta di informazioni"
//  invio: 'whatsapp'  = il modulo apre WhatsApp con il messaggio compilato (predefinito)
//         'resend'    = il pulsante email invia davvero tramite Resend (serve configurare
//                       RESEND_API_KEY, CONTATTO_DA e CONTATTO_A su Vercel: vedi README)
//  Senza Resend il pulsante email apre il programma di posta con il messaggio pronto.
// ----------------------------------------------------------------------------
export const pagine = {
  // Data dell'ultimo aggiornamento di Privacy e Cookie.
  privacyAggiornata: '4 dicembre 2026',
};

export const modulo = {
  invio: 'whatsapp',
};

// ----------------------------------------------------------------------------
//  Foto (modulo facoltativo "versione con foto professionali")
//  File in assets/img/, in WebP, senza estensione qui. Licenze in assets/img/LICENZE.md.
//  null = la foto non c'è e lo spazio non compare.
// ----------------------------------------------------------------------------
export const foto = {
  // Foto larga sotto l'apertura (es. la sede con l'insegna): { file, alt, w, h }
  apertura: null,
  // Foto del territorio nella sezione "Chi siamo". File: assets/img/<file>-<larghezza>.webp
  // Licenza e autore in assets/img/LICENZE.md; il credito compare nel piè di pagina.
  territorio: {
    file: 'spoleto-veduta',
    larghezze: [800, 1280, 1600],
    mobile: 'spoleto-veduta-m-800', // ritaglio 4:3 per il telefono
    w: 1600,
    h: 700,
    alt: 'Spoleto vista dalla Rocca: i tetti del centro storico, le colline coperte di ulivi e i monti sullo sfondo',
    credito: {
      autore: 'Anna Nicoletta Menzella',
      licenza: 'CC BY-SA 4.0',
      licenzaUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.it',
      fonte: 'https://commons.wikimedia.org/wiki/File:Spoleto_veduta_dalla_Rocca.jpg',
    },
  },
};

// ----------------------------------------------------------------------------
//  Moduli facoltativi del preventivo (non attivati)
// ----------------------------------------------------------------------------
export const moduli = {
  // Avvisi e necrologi: vedi README, "Moduli facoltativi". Da costruire solo se attivato.
  necrologi: false,
  // Versione con foto professionali: si attiva compilando "foto" qui sopra e le foto di sedi e persone.
  fotoProfessionali: false,
};
