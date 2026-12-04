// =============================================================================
//  Necrologi · Agenzia Funebre San Maurizio
// =============================================================================
//
//  Un necrologio si pubblica SOLO con il consenso della famiglia (anche per la foto).
//  Per pubblicarne uno: copiate l'esempio qui sotto in cima all'elenco, compilatelo,
//  poi  node build.mjs  e pubblicate (git push: Vercel aggiorna il sito in un minuto).
//
//  Il necrologio compare nella sezione "Necrologi" della pagina iniziale (i 6 più recenti),
//  nella pagina /necrologi/ e in una pagina propria: /necrologi/<slug>/
//  Dopo la data "visibileFinoAl" sparisce dal sito alla prima pubblicazione successiva.
//
//  Campi:
//    slug           parte dell'indirizzo, solo minuscole e trattini: 'mario-rossi-2026-12'
//    nome           'Mario Rossi'
//    anni           età (numero) oppure null
//    morte          data del decesso, 'AAAA-MM-GG'
//    sede           città della sede che segue il servizio ('Terni', 'Marsciano', 'Spoleto', 'Narni')
//    foto           null oppure { file: 'mario-rossi', alt: 'Mario Rossi' }
//                   (file WebP quadrato in assets/img/necrologi/, almeno 480 px, con consenso della famiglia)
//    annuncio       testo dell'annuncio, come sul manifesto (una o più righe)
//    famiglia       'Ne danno il triste annuncio la moglie Anna, i figli…' (facoltativo)
//    appuntamenti   elenco in ordine: camera ardente, rosario, funerale, sepoltura o cremazione
//                   { tipo: 'Funerale', data: 'AAAA-MM-GG', ora: '15:00', luogo: 'Chiesa di …, Terni' }
//    consenso       true solo quando la famiglia ha dato il consenso (senza, il necrologio non compare)
//    visibileFinoAl data 'AAAA-MM-GG' dopo la quale non compare più (facoltativo)
//    noindex        true se la famiglia non vuole che la pagina compaia nelle ricerche di Google (facoltativo)
//
//  Esempio (da copiare, non compare sul sito):
//  {
//    slug: 'mario-rossi-2026-12',
//    nome: 'Mario Rossi',
//    anni: 84,
//    morte: '2026-12-03',
//    sede: 'Terni',
//    foto: null,
//    annuncio: 'È mancato all’affetto dei suoi cari',
//    famiglia: 'Ne danno il triste annuncio la moglie Anna, i figli Luca e Sara, i nipoti e i parenti tutti.',
//    appuntamenti: [
//      { tipo: 'Camera ardente', data: '2026-12-04', ora: '9:00 – 19:00', luogo: 'Abitazione di famiglia' },
//      { tipo: 'Funerale', data: '2026-12-05', ora: '15:00', luogo: 'Chiesa di San Francesco, Terni' },
//      { tipo: 'Sepoltura', data: '2026-12-05', luogo: 'Cimitero di Terni' },
//    ],
//    consenso: true,
//    visibileFinoAl: '2027-01-05',
//  },
// =============================================================================

export const necrologi = [
  // nessun necrologio pubblicato
];

// Solo in anteprima: mostra un necrologio d'esempio con i campi segnaposto, per far vedere al cliente
// come appare. Non compare mai con "node build.mjs --definitivo" né quando c'è un necrologio vero.
export const esempioInAnteprima = true;
