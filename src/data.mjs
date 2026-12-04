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
  // Marchio: logo del cliente (dal profilo Facebook, vettorializzato in assets/img/logo/) + riga sotto.
  marchio: { riga1: 'San Maurizio', riga2: 'Agenzia Funebre' },
  // Frase di apertura (dai post dell'agenzia).
  motto: 'Un ultimo saluto, secondo i vostri desideri.',

  // Il sito è di tutta l'agenzia: le città (titolo, SEO, testi) si ricavano dalle sedi qui sotto.
  // Fonti: pagina Facebook "Agenzia Funebre San Maurizio Spoleto" (screenshot del 4 dicembre 2026)
  // e primo feedback del cliente (4 dicembre 2026): sedi a Terni, Marsciano, Spoleto e Narni.

  // Dominio senza https:// (es. 'sanmauriziofunebre.it'). Serve per canonical, sitemap e anteprime social.
  dominio: tbc('dominio del sito (es. sanmauriziofunebre.it, da registrare a nome del cliente)'),

  // Numero principale: compare in apertura, nel pulsante fisso sul telefono e nei contatti.
  // Scrivetelo come va letto ('0743 123456' o '333 1234567'): il link tel: si genera da solo.
  telefono: '333 587 6113', // Facebook: Informazioni (cellulare) e tutti i post

  // true  = compare "Reperibili 24 ore su 24"
  // false = la frase non compare (restano gli orari della sede)
  reperibilita24h: true, // Facebook: "Servizio h24", "Operativi 24 ore su 24"

  // Numero WhatsApp (può essere uguale al telefono). Formato '333 1234567'.
  whatsapp: '333 587 6113', // è il cellulare dell'agenzia: confermare che sia attivo su WhatsApp (vedi daVerificare)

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
  // Una scheda per sede, nell'ordine indicato dal cliente. Campi:
  //   citta     nome della città (titolo della scheda, titolo del sito, testi)
  //   indirizzo { via, localita (facoltativa), cap, comune, provincia } oppure tbc()
  //   telefono  null = il numero unico dell'agenzia; oppure un numero fisso della sede ('0744 123456')
  //   orari     righe degli orari dell'ufficio, es. [{ giorni: 'Lunedì – Venerdì', ore: '9:00 – 12:30 · 15:30 – 19:00' }]
  //   orariGoogle gli stessi orari per Google (facoltativo), es. ['Mo-Fr 09:00-12:30', 'Mo-Fr 15:30-19:00']
  //   foto      null oppure { file: 'sede-terni', alt: 'Ingresso della sede in Via …', w, h } (vedi README, Foto)
  {
    citta: 'Terni',
    indirizzo: tbc('indirizzo della sede di Terni'),
    telefono: null,
    orari: tbc('orari della sede di Terni'),
    orariGoogle: null,
    foto: null,
  },
  {
    citta: 'Marsciano',
    // Da Cylex (pagina "San Maurizio", Marsciano): da confermare, vedi daVerificare.
    indirizzo: { via: 'Via Giovanni XXIII 26', cap: '06055', comune: 'Marsciano', provincia: 'PG' },
    telefono: null,
    orari: tbc('orari della sede di Marsciano'),
    orariGoogle: null,
    foto: null,
  },
  {
    citta: 'Spoleto',
    // Facebook: "Corso Flaminio, 132 · San Giacomo di Spoleto · 06049".
    indirizzo: { via: 'Corso Flaminio 132', localita: 'San Giacomo', cap: '06049', comune: 'Spoleto', provincia: 'PG' },
    telefono: null,
    orari: tbc('orari della sede di Spoleto'),
    orariGoogle: null,
    foto: null,
  },
  {
    citta: 'Narni',
    indirizzo: tbc('indirizzo della sede di Narni'),
    telefono: null,
    orari: tbc('orari della sede di Narni'),
    orariGoogle: null,
    foto: null,
  },
];

// Casa funeraria o sala del commiato.
//   null  = non c'è (il testo dei servizi parla di camera ardente a casa o in struttura)
//   { nome, indirizzo, descrizione } = c'è
export const casaFuneraria = tbc('sala del commiato: in quale sede c’è? (nelle foto Facebook si vede una sala) nome e orari di apertura');

// Comuni e zone in cui lavora l'agenzia, oltre alle città delle sedi.
// Le città delle sedi + gli hashtag dei post (#CastelRitaldi #campellosulClitunno #foligno): da confermare, vedi daVerificare.
export const zone = ['Terni', 'Narni', 'Marsciano', 'Spoleto', 'Campello sul Clitunno', 'Castel Ritaldi', 'Foligno'];

// ----------------------------------------------------------------------------
//  Chi siamo
// ----------------------------------------------------------------------------
export const chiSiamo = {
  // Storia breve: 2-3 frasi con anno di apertura e titolari.
  storia: [
    'Siamo un’unica agenzia con quattro sedi: Terni, Marsciano, Spoleto e Narni. Il numero da chiamare è uno solo, a qualsiasi ora.',
    'Potete venire da noi nella sede più vicina oppure veniamo noi da voi, a casa o in ospedale. L’ultima sede che abbiamo aperto è quella di Spoleto, nel novembre 2026.',
    tbc('chi guida l’agenzia, da quanti anni lavora nel settore e da quando ci sono le sedi di Terni, Marsciano e Narni'),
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
  // Le voci con attivo: true sono quelle che l'agenzia elenca nei suoi post su Facebook.
  verificato: false,
  // Prezzo di partenza (ripetuto in molti post: "Servizio completo a partire da 2.500 €").
  // Compare in apertura e in evidenza nei servizi. null = non compare.
  prezzo: {
    titolo: 'Servizio funebre completo',
    importo: '2.500 €',
    nota: 'Chiamateci: vi spieghiamo cosa comprende e cosa si può aggiungere, secondo i vostri desideri.',
  },
  gruppi: [
    {
      titolo: 'Organizzazione',
      voci: [
        {
          titolo: 'Servizio funebre completo',
          testo: 'Dalla prima telefonata alla sepoltura o alla cremazione, organizziamo noi ogni passaggio.',
          attivo: true, // "Servizio completo", "Organizzazione completa del rito"
        },
        {
          titolo: 'Pratiche amministrative',
          testo: 'Permessi, certificati e richieste al Comune, all’ASL e al cimitero.',
          attivo: true, // "Trasporto funebre e pratiche amministrative"
        },
        {
          titolo: 'Trasporto funebre',
          testo: 'Trasferimento della persona con i nostri mezzi e con tutti i documenti necessari.',
          attivo: true,
        },
        {
          titolo: 'Riti religiosi, laici e di altre confessioni',
          testo: 'Funzioni in chiesa, cerimonie civili e riti di altre confessioni, curati con la stessa attenzione.',
          attivo: true, // "servizi funebri laici o di altre confessioni religiose, con cerimonie civili"
        },
      ],
    },
    {
      titolo: 'Cura e commiato',
      voci: [
        {
          titolo: 'Allestimento della sala e camera ardente',
          testo: 'Prepariamo la sala per l’ultimo saluto, a casa o nella struttura in cui si trova la persona.',
          casaFunerariaTesto: 'Prepariamo la sala per l’ultimo saluto, a casa, in struttura o nella nostra sala del commiato.',
          attivo: true, // "Allestimento della sala"
        },
        {
          titolo: 'Musiche, letture e ricordi',
          testo: 'Nella cerimonia trovano posto le musiche, le letture e i ricordi che raccontano la persona.',
          attivo: true, // "Musiche, letture e ricordi personali"
        },
        {
          titolo: 'Cofani, accessori e urne',
          testo: 'Sfogliamo insieme i cataloghi e vi aiutiamo a scegliere, secondo le vostre esigenze e i vostri gusti.',
          attivo: true, // post "Serata di accessori", foto di urne
        },
        {
          titolo: 'Vestizione e cura della salma',
          testo: 'Prepariamo e vestiamo la persona con gli abiti che sceglierete voi.',
          attivo: tbc('servizio: vestizione e cura della salma'),
        },
        {
          titolo: 'Fiori e addobbi',
          testo: 'Composizioni per la cerimonia, la sala e il cimitero.',
          attivo: tbc('servizio: fiori e addobbi'),
        },
        {
          titolo: 'Cremazione',
          testo: 'Seguiamo le autorizzazioni e vi aiutiamo a scegliere tra tumulazione, affido o dispersione delle ceneri.',
          attivo: true, // "Cremazioni complete"
        },
      ],
    },
    {
      titolo: 'Ricordo',
      voci: [
        {
          titolo: 'Lapidi, marmi e scritte',
          testo: 'Anche dopo il funerale: lapidi, marmi e scritte per la tomba.',
          attivo: true, // "Lapidi - marmi - scritte"
        },
        {
          titolo: 'Manifesti e ringraziamenti',
          testo: 'Prepariamo i manifesti funebri e i biglietti di ringraziamento. Con il consenso della famiglia pubblichiamo il necrologio anche su questo sito.',
          attivo: tbc('servizio: manifesti, necrologi e ringraziamenti'),
        },
      ],
    },
  ],
};

// ----------------------------------------------------------------------------
//  Servizi per gli animali da compagnia (sezione "Servizi pet")
//  Dal post del 7 novembre e dal primo feedback del cliente (gioielli ricordo solo per animali,
//  cancellazione dall'anagrafe con il microchip, diamantificazione delle ceneri).
// ----------------------------------------------------------------------------
export const pet = {
  // Diventa true quando l'agenzia ha riletto i testi.
  verificato: false,
  titolo: 'Servizi per gli animali da compagnia',
  testo: 'Anche l’addio a un animale di casa merita rispetto. Ce ne occupiamo noi, con la stessa cura che mettiamo in ogni servizio.',
  disponibilita: 'Operativi 24 ore su 24', // Facebook, post del 7 novembre
  voci: [
    { titolo: 'Recupero a casa o dalla clinica', testo: 'Veniamo a prendere il vostro animale dove si trova, a casa o dal veterinario, a qualsiasi ora.', attivo: true },
    { titolo: 'Cremazione individuale', testo: 'Il vostro animale viene cremato da solo: le ceneri che vi riconsegniamo sono soltanto le sue.', attivo: true },
    { titolo: 'Urne artigianali', testo: 'Urne fatte a mano, in materiali e forme diverse, da scegliere con calma insieme a noi.', attivo: true },
    { titolo: 'Gioielli ricordo', testo: 'Ciondoli e bracciali che custodiscono una piccola parte delle ceneri, da portare sempre con voi.', attivo: true },
    { titolo: 'Diamantificazione delle ceneri', testo: 'Da una parte delle ceneri si ricava un diamante, da custodire così com’è o da montare su un gioiello.', attivo: true },
    { titolo: 'Cancellazione dall’anagrafe con il microchip', testo: 'Comunichiamo noi il decesso all’anagrafe degli animali d’affezione, con il numero del microchip.', attivo: true },
  ],
  whatsapp: 'Buongiorno, vorrei informazioni sui servizi per il mio animale.',
};

// ----------------------------------------------------------------------------
//  Previdenza funeraria (sezione propria, dal post del 24 ottobre)
// ----------------------------------------------------------------------------
export const previdenza = {
  verificato: false,
  titolo: 'Previdenza funeraria',
  intro: 'Le vostre volontà meritano ascolto e attenzione. Potete indicarle in vita, con calma, e togliere ai vostri cari il peso di decidere al posto vostro.',
  punti: [
    { titolo: 'Ne parliamo su appuntamento', testo: 'In una delle nostre sedi o a casa vostra, con discrezione e senza fretta.' },
    { titolo: 'Raccogliamo le vostre indicazioni', testo: 'Rito religioso o civile, sepoltura o cremazione, musiche, letture e abiti: decidete voi cosa lasciare scritto.' },
    { titolo: 'Restano a disposizione della famiglia', testo: 'Quando sarà il momento, seguiremo quello che avete indicato.' },
  ],
  // Come funziona il pagamento: da chiedere all'agenzia, non si scrive nulla senza conferma.
  pagamento: tbc('previdenza: si può anche pagare in anticipo o a rate? con quali garanzie (es. polizza o somma vincolata)?'),
  whatsapp: 'Buongiorno, vorrei fissare un appuntamento per la previdenza funeraria.',
};

// Dati presi dai post ma da far confermare all'agenzia: compaiono già sul sito,
// finiscono in DA-COMPLETARE.md e bloccano "node build.mjs --definitivo" finché la lista non è vuota.
export const daVerificare = [
  'WhatsApp: il sito usa il cellulare 333 587 6113. Confermare che sia attivo su WhatsApp.',
  'Sedi: indirizzo di Marsciano preso da Cylex (Via Giovanni XXIII 26, 06055 Marsciano). Confermare, e dire se le sedi hanno un numero fisso proprio o se si usa per tutte il 333 587 6113.',
  'Zone servite: le città delle sedi più Campello sul Clitunno, Castel Ritaldi e Foligno (dagli hashtag dei post). Confermare o correggere.',
  'Diamantificazione delle ceneri: il sito la indica tra i servizi per gli animali. Confermare, e dire se la offrite anche per le persone.',
  'Cancellazione dall’anagrafe degli animali con il microchip: confermare che la fate voi per conto della famiglia (e per quali animali).',
  'Prezzo "a partire da 2.500 €": confermare che è ancora valido, che è IVA inclusa e cosa comprende il servizio completo.',
  'Foto del carro a San Brizio: serve il consenso scritto delle due persone ritratte e, se possibile, la foto originale (quella usata viene da Facebook, 526 px).',
  'Indirizzo: i post scrivono "Corso Flaminio, 132" e una volta "Corso Flaminio, 132 156". Confermare il numero civico.',
];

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

// Mappa di Google Maps nella sezione "Dove siamo".
//   'subito' = visibile da sola quando si arriva alla sezione (Google può impostare i suoi cookie)
//   'al-clic' = compare solo dopo il pulsante "Mostra la mappa" (nessun dato a Google senza clic)
export const mappa = { caricamento: 'subito' };

// ----------------------------------------------------------------------------
//  Foto (modulo facoltativo "versione con foto professionali")
//  File in assets/img/, in WebP, senza estensione qui. Licenze in assets/img/LICENZE.md.
//  null = la foto non c'è e lo spazio non compare.
// ----------------------------------------------------------------------------
export const foto = {
  // Foto larga sotto l'apertura (es. la sede con l'insegna): { file, alt, w, h }
  apertura: null,
  // Foto del cliente (post Facebook del 6 novembre), in "Chi siamo". Ritaglio 4:5.
  carro: {
    file: 'carro-san-brizio',
    larghezze: [420, 526],
    w: 526,
    h: 658,
    alt: 'Il carro funebre color bronzo dell’agenzia, con il logo San Maurizio sulla portiera, davanti alla chiesa di San Brizio',
    didascalia: 'Il nostro carro funebre davanti alla chiesa di San Brizio.',
  },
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
//  Moduli facoltativi del preventivo
// ----------------------------------------------------------------------------
export const moduli = {
  // Avvisi e necrologi: vedi README, "Necrologi".
  necrologi: true, // richiesto dal cliente nel primo feedback (4 dicembre 2026); i necrologi stanno in src/necrologi.mjs
  // Versione con foto professionali: si attiva compilando "foto" qui sopra e le foto di sedi e persone.
  fotoProfessionali: false,
};
