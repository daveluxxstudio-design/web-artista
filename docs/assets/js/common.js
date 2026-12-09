/* Común a todas las páginas: idioma, transiciones entre páginas, aviso de cookies + Google Analytics. */
(function () {
  const SITE = window.SITE || {};
  const I18N = window.I18N;

  /* ── Idioma ── */
  document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => I18N.set(b.dataset.lang)));
  I18N.apply();

  /* ── Entrada: se activa cuando las fuentes e imágenes clave están listas ── */
  const ready = () => requestAnimationFrame(() => document.documentElement.classList.add('is-ready'));
  const imgs = [...document.querySelectorAll('img[data-critical]')].map(img => img.complete ? Promise.resolve() :
    new Promise(r => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); }));
  Promise.race([
    Promise.all([document.fonts ? document.fonts.ready : Promise.resolve(), ...imgs]),
    new Promise(r => setTimeout(r, 2500))
  ]).then(ready);

  /* ── Transición al cambiar de página ── */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.href === location.href || a.hasAttribute('download') || url.protocol === 'mailto:') return;
    if (url.pathname === location.pathname && url.hash) return;
    e.preventDefault();
    document.documentElement.classList.add('is-leaving');
    setTimeout(() => { location.href = url.href; }, 420);
  });
  window.addEventListener('pageshow', e => { if (e.persisted) document.documentElement.classList.remove('is-leaving'); });

  /* ── Aviso de cookies + Google Analytics (solo si hay ID configurado) ── */
  function loadGA(id) {
    if (window.gtag) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id, { anonymize_ip: true });
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(s);
  }
  if (SITE.gaId) {
    let choice = null;
    try { choice = localStorage.getItem('consent'); } catch (e) {}
    if (choice === 'granted') loadGA(SITE.gaId);
    else if (!choice) {
      const box = document.createElement('div');
      box.className = 'consent';
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-live', 'polite');
      box.innerHTML = '<p data-i18n="consent.text"></p><div><button type="button" data-c="granted" data-i18n="consent.yes"></button><button type="button" data-c="denied" data-i18n="consent.no"></button></div>';
      document.body.appendChild(box);
      I18N.apply(box);
      requestAnimationFrame(() => setTimeout(() => box.classList.add('is-in'), 1800));
      box.addEventListener('click', e => {
        const b = e.target.closest('[data-c]');
        if (!b) return;
        try { localStorage.setItem('consent', b.dataset.c); } catch (err) {}
        if (b.dataset.c === 'granted') loadGA(SITE.gaId);
        box.classList.remove('is-in');
        setTimeout(() => box.remove(), 500);
      });
    }
  }

  /* Utilidad compartida: ¿está disponible esta pista? */
  window.trackAvailable = function (t) {
    if (!t || !t.youtube) return false;
    if (t.releaseAt) { const d = Date.parse(t.releaseAt); if (!isNaN(d) && Date.now() < d) return false; }
    return true;
  };
})();
