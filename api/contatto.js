// Invio del modulo "Richiesta di informazioni" via Resend (facoltativo).
// Si usa solo se in src/data.mjs  modulo.invio = 'resend'  e su Vercel sono impostate:
//   RESEND_API_KEY  chiave API di Resend
//   CONTATTO_DA     mittente verificato su Resend, es. 'Sito San Maurizio <sito@dominio-cliente.it>'
//   CONTATTO_A      indirizzo dell'agenzia che riceve le richieste
// Senza queste variabili risponde 503 e il sito mostra l'errore: nessun invio simulato.

const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
const html = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');

export default async function handler(req, res) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false }); }
  const { RESEND_API_KEY, CONTATTO_DA, CONTATTO_A } = process.env;
  if (!RESEND_API_KEY || !CONTATTO_DA || !CONTATTO_A) return res.status(503).json({ ok: false, error: 'non configurato' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  if (body.sito) return res.status(200).json({ ok: true }); // campo trappola compilato: programma automatico
  const nome = clean(body.nome, 80);
  const telefono = clean(body.telefono, 30);
  const messaggio = clean(body.messaggio, 1500);
  if (nome.length < 2 || telefono.replace(/\D/g, '').length < 6 || body.privacy !== true) {
    return res.status(400).json({ ok: false, error: 'dati mancanti' });
  }

  const testo = `Nome: ${nome}\nTelefono: ${telefono}\n\n${messaggio || '(nessun messaggio)'}\n\nConsenso privacy: sì`;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: CONTATTO_DA,
      to: [CONTATTO_A],
      subject: `Richiesta di informazioni dal sito: ${nome}`,
      text: testo,
      html: `<p>${html(testo)}</p>`,
    }),
  });
  if (!r.ok) return res.status(502).json({ ok: false, error: 'invio non riuscito' });
  return res.status(200).json({ ok: true });
}
