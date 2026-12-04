/* Agenzia Funebre San Maurizio · comportamento della pagina
   Nessuna libreria, nessun cookie, nessuna richiesta esterna finché l'utente non la chiede. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------------------------------------------------------- intestazione: linea sotto quando si scorre */
  const header = $('[data-header]');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------------------------------------------------------- menu su telefono e tablet */
  const btn = $('[data-menu-btn]');
  const menu = $('[data-menu]');
  if (btn && menu) {
    const setOpen = (open, focusBtn = false) => {
      btn.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('is-open', open);
      if (!open && focusBtn) btn.focus();
    };
    btn.addEventListener('click', () => setOpen(btn.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') setOpen(false, true);
    });
    document.addEventListener('click', (e) => {
      if (btn.getAttribute('aria-expanded') === 'true' && !e.target.closest('[data-menu], [data-menu-btn]')) setOpen(false);
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', () => setOpen(false));
  }

  /* ---------------------------------------------------------- scorrimento morbido solo per i link interni
     (non in CSS: così il focus da tastiera arriva subito, senza animazione) */
  const smooth = window.matchMedia('(prefers-reduced-motion: no-preference)');
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || !smooth.matches || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    const target = document.getElementById(a.getAttribute('href').slice(1));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    history.pushState(null, '', a.getAttribute('href'));
    if (!target.hasAttribute('tabindex') && !target.matches('a, button, input, textarea, select')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  /* ---------------------------------------------------------- sezione attiva nel menu */
  const navLinks = $$('.nav a[href^="#"]');
  if (navLinks.length && 'IntersectionObserver' in window) {
    const byId = new Map(navLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const seen = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target.id, e.isIntersecting));
      const current = [...byId.keys()].filter((id) => seen.get(id)).pop();
      navLinks.forEach((a) => a.removeAttribute('aria-current'));
      if (current) byId.get(current).setAttribute('aria-current', 'location');
    }, { rootMargin: '-45% 0px -50% 0px' });
    byId.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });
  }

  /* ---------------------------------------------------------- mappa caricata solo al clic */
  $$('[data-map]').forEach((box) => {
    const b = $('.map-btn', box);
    if (!b) return;
    b.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = box.dataset.map;
      f.title = box.dataset.mapTitle || 'Mappa';
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      f.setAttribute('allowfullscreen', '');
      box.replaceChildren(f);
      f.focus();
    });
  });

  /* ---------------------------------------------------------- mappa delle sedi: "Vedi sulla mappa" cambia la sede mostrata */
  const mapBox = $('[data-map-box]');
  const mapBtns = $$('[data-map-to]');
  if (mapBox && mapBtns.length) {
    const label = $('[data-map-label]');
    mapBtns.forEach((b) => b.addEventListener('click', () => {
      mapBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      if (label) label.textContent = `sede di ${b.dataset.mapName}`;
      const frame = $('iframe', mapBox);
      if (frame) {
        frame.src = b.dataset.mapTo;
        frame.title = b.dataset.mapTitle;
      } else {
        mapBox.dataset.map = b.dataset.mapTo;
        mapBox.dataset.mapTitle = b.dataset.mapTitle;
      }
      const r = mapBox.getBoundingClientRect();
      if (r.top < 0 || r.bottom > window.innerHeight) {
        mapBox.scrollIntoView({ behavior: smooth.matches ? 'smooth' : 'auto', block: 'center' });
      }
    }));
  }

  /* ---------------------------------------------------------- richiesta di informazioni */
  const form = $('[data-form]');
  if (!form) return;
  const status = $('[data-status]', form);
  const say = (msg, isError = false) => { status.textContent = msg; status.classList.toggle('is-error', isError); };

  const fields = [
    { el: form.nome, err: $('#e-nome'), ok: (el) => el.value.trim().length > 1 },
    { el: form.telefono, err: $('#e-tel'), ok: (el) => el.value.replace(/\D/g, '').length >= 6 },
    { el: form.privacy, err: $('#e-privacy'), ok: (el) => el.checked },
  ];
  const check = (f) => {
    const ok = f.ok(f.el);
    f.err.hidden = ok;
    if (ok) f.el.removeAttribute('aria-invalid'); else f.el.setAttribute('aria-invalid', 'true');
    return ok;
  };
  fields.forEach((f) => {
    const ev = f.el.type === 'checkbox' ? 'change' : 'blur';
    f.el.addEventListener(ev, () => { if (f.el.hasAttribute('aria-invalid')) check(f); });
    f.el.addEventListener('input', () => { if (f.el.hasAttribute('aria-invalid')) check(f); });
  });

  const compose = () => {
    const lines = [
      `Buongiorno, sono ${form.nome.value.trim()}.`,
      form.messaggio.value.trim() || 'Vorrei ricevere informazioni.',
      `Potete richiamarmi al ${form.telefono.value.trim()}.`,
    ];
    return lines.join('\n\n');
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    say('');
    const bad = fields.filter((f) => !check(f));
    if (bad.length) {
      say(bad.length === 1 ? 'Manca un dato: controllate il campo evidenziato.' : `Mancano ${bad.length} dati: controllate i campi evidenziati.`, true);
      bad[0].el.focus();
      return;
    }
    if (form.sito.value) return; // campo trappola per i programmi automatici

    const via = e.submitter && e.submitter.value === 'email' ? 'email' : 'whatsapp';
    const text = compose();

    if (via === 'whatsapp') {
      window.open(`https://wa.me/${form.dataset.wa}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      say('Si è aperto WhatsApp con il messaggio pronto: premete Invia per mandarlo.');
      return;
    }

    if (form.dataset.invio === 'resend') {
      const b = e.submitter;
      b.disabled = true;
      form.setAttribute('aria-busy', 'true');
      say('Invio in corso…');
      try {
        const r = await fetch('/api/contatto', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nome: form.nome.value, telefono: form.telefono.value, messaggio: form.messaggio.value, privacy: form.privacy.checked, sito: form.sito.value }),
        });
        if (!r.ok) throw new Error(String(r.status));
        form.reset();
        say('Richiesta inviata. Vi richiamiamo al numero che ci avete lasciato.');
      } catch {
        say('L’invio non è riuscito. Riprovate o telefonateci.', true);
      } finally {
        b.disabled = false;
        form.removeAttribute('aria-busy');
      }
      return;
    }

    const subject = `Richiesta di informazioni dal sito`;
    window.location.href = `mailto:${form.dataset.mail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    say('Si è aperto il programma di posta con il messaggio pronto: premete Invia per mandarlo.');
  });
})();
