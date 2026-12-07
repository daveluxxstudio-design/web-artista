/* Visuales: rejilla de vídeos de YouTube + reproductor en pantalla completa. */
(function () {
  const SITE = window.SITE || {};
  const I18N = window.I18N;
  const grid = document.getElementById('grid');
  const lb = document.getElementById('lightbox');
  const frame = document.getElementById('lb-frame');
  const closeBtn = document.getElementById('lb-close');
  const items = (SITE.visuals || []).filter(v => v && v.youtube);
  let lastFocus = null;

  function kind(v) { return v.kind ? (typeof v.kind === 'string' ? v.kind : (v.kind[I18N.lang] || v.kind.es || '')) : ''; }

  function render() {
    grid.innerHTML = '';
    if (!items.length) {
      const p = document.createElement('p');
      p.className = 'empty';
      p.textContent = I18N.t('visuals.empty');
      grid.appendChild(p);
      return;
    }
    items.forEach((v, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'card';
      b.innerHTML = '<div class="thumb"><img loading="lazy" alt=""><span class="play" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M2 1L11 6 2 11Z"/></svg></span></div>' +
        '<div class="meta"><span class="idx"></span><h2></h2><span class="kind"></span></div>';
      const img = b.querySelector('img');
      img.src = 'https://i.ytimg.com/vi/' + encodeURIComponent(v.youtube) + '/maxresdefault.jpg';
      img.addEventListener('load', () => { if (img.naturalWidth <= 120) img.src = 'https://i.ytimg.com/vi/' + encodeURIComponent(v.youtube) + '/hqdefault.jpg'; });
      img.addEventListener('error', () => { img.src = 'https://i.ytimg.com/vi/' + encodeURIComponent(v.youtube) + '/hqdefault.jpg'; }, { once: true });
      b.querySelector('.idx').textContent = String(i + 1).padStart(2, '0');
      b.querySelector('h2').textContent = v.title || '';
      b.querySelector('.kind').textContent = [kind(v), v.year].filter(Boolean).join(' · ');
      b.setAttribute('aria-label', I18N.t('play') + ': ' + (v.title || ''));
      b.addEventListener('click', () => open(v, b));
      grid.appendChild(b);
    });
  }

  function open(v, btn) {
    lastFocus = btn;
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.youtube) + '?autoplay=1&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&hl=' + I18N.lang;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    f.title = v.title || 'Video';
    frame.innerHTML = '';
    frame.appendChild(f);
    lb.classList.add('is-open');
    closeBtn.focus({ preventScroll: true });
  }
  function close() {
    if (!lb.classList.contains('is-open')) return;
    lb.classList.remove('is-open');
    setTimeout(() => { frame.innerHTML = ''; }, 600);
    lastFocus && lastFocus.focus({ preventScroll: true });
  }
  closeBtn.addEventListener('click', close);
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.addEventListener('langchange', render);
  render();
})();
