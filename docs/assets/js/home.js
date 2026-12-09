/* Portada: botones PART, efecto líquido y reproductor de YouTube. */
(function () {
  const SITE = window.SITE || {};
  const I18N = window.I18N;
  const tracks = SITE.tracks || {};
  const playerEl = document.getElementById('player');
  const fx = document.getElementById('fx');
  const closeBtn = document.getElementById('player-close');
  const unmuteBtn = document.getElementById('player-unmute');
  const listenBox = document.getElementById('player-listen');
  const partLabel = document.getElementById('player-part');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none)').matches;
  const lite = isTouch || window.innerWidth < 760 || (navigator.hardwareConcurrency || 8) <= 4;

  let busy = false, isOpen = false, current = null, effect = null, lastFocus = null;

  /* ── Alinear la fila PART con el ancho de "YOURSELF" ── */
  const row = document.querySelector('.parts');
  const word = document.querySelector('.release .outline');
  const typeBox = document.querySelector('.type');
  function alignTracks() {
    const w = word.getBoundingClientRect().width;
    // getBoundingClientRect incluye transformaciones; usar offsetWidth evita errores durante la entrada
    row.style.width = Math.min(word.offsetWidth || w, typeBox.clientWidth) + 'px';
  }
  if ('ResizeObserver' in window) new ResizeObserver(alignTracks).observe(word);
  alignTracks();
  document.fonts && document.fonts.ready.then(alignTracks);

  /* ── Estado de cada parte (disponible / próximamente) ── */
  const buttons = [...document.querySelectorAll('.part')];
  function refreshParts() {
    buttons.forEach(b => {
      const ok = window.trackAvailable(tracks[b.dataset.track]);
      b.classList.toggle('is-soon', !ok);
      b.setAttribute('aria-disabled', ok ? 'false' : 'true');
      b.setAttribute('aria-label', 'Find Yourself — Part ' + b.dataset.track + (ok ? '' : ' (' + I18N.t('soon') + ')'));
    });
  }
  refreshParts();
  document.addEventListener('langchange', refreshParts);

  /* ── YouTube IFrame API (se carga tras la animación de entrada) ── */
  let ytReady = null, player = null, playerVideo = null, playerReady = false, wantPlay = false, wantPrime = false, priming = false;
  function loadYT() {
    if (ytReady) return ytReady;
    ytReady = new Promise((res, rej) => {
      if (window.YT && window.YT.Player) return res();
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { prev && prev(); res(); };
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.async = true;
      s.onerror = () => { ytReady = null; rej(new Error('YouTube API')); };
      document.head.appendChild(s);
    });
    return ytReady;
  }
  function ensurePlayer(videoId) {
    return loadYT().then(() => new Promise(res => {
      if (player && playerVideo === videoId) return res(player);
      if (player) { player.cueVideoById(videoId); playerVideo = videoId; return res(player); }
      playerVideo = videoId;
      player = new YT.Player('yt', {
        host: 'https://www.youtube-nocookie.com',
        videoId,
        playerVars: { autoplay: 0, controls: 1, rel: 0, modestbranding: 1, playsinline: 1, iv_load_policy: 3, color: 'white', hl: I18N.lang, cc_lang_pref: I18N.lang },
        events: {
          onReady: () => { playerReady = true; if (wantPlay) startPlayback(); else if (wantPrime) primePlayback(); res(player); },
          onStateChange: e => {
            if (e.data === 1 && priming) {                   // desbloqueo en silencio: pausar y esperar
              priming = false;
              try { player.pauseVideo(); player.seekTo(0, true); } catch (err) {}
              return;
            }
            if (e.data === 1) checkSound();                  // reproduciendo
            if (e.data === 0 && isOpen) close();             // terminado → volver a la portada
          }
        }
      });
    }));
  }
  /* Móvil: el sonido solo se permite si el vídeo se pone en marcha dentro del
     propio toque. Lo arrancamos en silencio y lo pausamos en cuanto empieza;
     así queda desbloqueado y no se oye nada hasta que aparece el videoclip. */
  function primePlayback() {
    wantPrime = true;
    if (!player || !playerReady) return;
    wantPrime = false;
    priming = true;
    try { player.mute(); player.seekTo(0, true); player.playVideo(); } catch (e) { priming = false; }
  }
  function startPlayback() {
    wantPlay = true; wantPrime = false; priming = false;
    if (!player || !playerReady) return;
    try { player.seekTo(0, true); player.unMute(); player.setVolume(100); player.playVideo(); } catch (e) {}
    // Si el navegador bloquea el sonido, seguimos en silencio y ofrecemos activarlo.
    // (3 = cargando: se da otra oportunidad antes de decidir.)
    let tries = 0;
    const check = () => {
      if (!isOpen || !player || !player.getPlayerState) return;
      const st = player.getPlayerState();
      if (st === 3 && tries++ < 3) return setTimeout(check, 1200);
      if (st !== 1) { try { player.mute(); player.playVideo(); } catch (e) {} }
      checkSound();
    };
    setTimeout(check, 1600);
  }
  function checkSound() {
    const muted = player && player.isMuted && player.isMuted();
    unmuteBtn.classList.toggle('is-on', !!muted && isOpen);
  }
  unmuteBtn.addEventListener('click', () => { if (player) { player.unMute(); player.setVolume(100); player.playVideo(); } unmuteBtn.classList.remove('is-on'); });

  /* Precarga discreta del reproductor de Part I cuando la portada ya está quieta */
  const first = Object.keys(tracks).find(k => window.trackAvailable(tracks[k]));
  if (first) setTimeout(() => ensurePlayer(tracks[first].youtube).catch(() => {}), 2600);

  /* ── Enlaces "Escuchar en …" ── */
  function renderListen(track) {
    listenBox.innerHTML = '';
    const links = (track && track.listen) || {};
    Object.keys(links).forEach(name => {
      if (!links[name]) return;
      const a = document.createElement('a');
      a.className = 'ui-link';
      a.href = links[name]; a.target = '_blank'; a.rel = 'noopener';
      a.innerHTML = '<span></span><span class="arr" aria-hidden="true">↗</span>';
      a.firstChild.textContent = I18N.t('listen') + ' ' + name;
      listenBox.appendChild(a);
    });
  }

  /* ── Abrir ── */
  async function open(btn) {
    const key = btn.dataset.track;
    const track = tracks[key];
    if (busy || isOpen || !window.trackAvailable(track)) return;
    busy = true; current = key; lastFocus = btn;
    partLabel.textContent = 'Part. ' + key;
    renderListen(track);
    wantPlay = false; wantPrime = false; priming = false;
    const playerP = ensurePlayer(track.youtube).catch(() => null);

    // Terminar cualquier animación de entrada pendiente para fotografiar la página quieta
    if (document.getAnimations) document.getAnimations().forEach(a => { try { a.finish(); } catch (e) {} });
    document.documentElement.classList.add('is-ready');

    const r = btn.getBoundingClientRect();
    const origin = { x: r.left + r.width * 0.35, y: r.top + r.height / 2 };

    // En móvil hay que poner el vídeo en marcha dentro del propio toque (en silencio y en pausa).
    if (isTouch) primePlayback();

    const useFx = !reduceMotion && window.LiquidFX && window.LiquidFX.supported();
    if (!useFx) {
      playerEl.classList.add('is-open'); isOpen = true;
      document.body.classList.add('is-away');
      startPlayback();
      setTimeout(() => { playerEl.classList.add('ui-in'); busy = false; closeBtn.focus({ preventScroll: true }); }, 700);
      return;
    }

    try {
      const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 2);
      const snap = await window.snapshotPage(dpr);
      fx.style.display = 'block';
      effect = window.LiquidFX.run({
        canvas: fx, source: snap, dpr, origin, lite,
        // el vídeo arranca (desde el principio) justo cuando empieza a aparecer
        // (el reproductor sigue oculto hasta aquí: algunos navegadores de móvil pintan
        //  el vídeo por encima del lienzo y se vería un fotograma en mitad del licuado)
        onReveal: () => { if (isOpen) { playerEl.classList.add('is-open'); startPlayback(); } },
        onDone: () => {
          fx.style.display = 'none'; effect = null; busy = false;
          playerEl.classList.add('ui-in');
          closeBtn.focus({ preventScroll: true });
        }
      });
      // La página real se oculta tras el lienzo; el reproductor se muestra en onReveal.
      isOpen = true;
      document.body.classList.add('is-away');
      setTimeout(() => { if (isOpen) playerEl.classList.add('ui-in'); }, (window.LiquidFX.timeline.end - 0.8) * 1000);
    } catch (err) {
      console.warn('[fx]', err);
      fx.style.display = 'none';
      playerEl.classList.add('is-open', 'ui-in'); isOpen = true;
      document.body.classList.add('is-away');
      startPlayback(); busy = false;
    }
    await playerP;
  }

  /* ── Cerrar: fundido elegante y la portada reaparece ── */
  function close() {
    if (!isOpen) return;
    isOpen = false; wantPlay = false;
    if (effect) { effect.stop(); effect = null; fx.style.display = 'none'; }
    busy = true;
    try { player && player.pauseVideo(); } catch (e) {}
    unmuteBtn.classList.remove('is-on');
    playerEl.classList.remove('ui-in');
    playerEl.classList.add('is-closing');
    playerEl.classList.remove('is-open');
    document.body.classList.add('is-returning');
    document.body.classList.remove('is-away');
    setTimeout(() => {
      try { player && player.stopVideo(); } catch (e) {}
      playerEl.classList.remove('is-closing');
      requestAnimationFrame(() => document.body.classList.remove('is-returning'));
      busy = false;
      lastFocus && lastFocus.focus({ preventScroll: true });
    }, 900);
  }

  buttons.forEach(b => b.addEventListener('click', e => {
    if (b.classList.contains('is-soon')) {
      // En pantallas táctiles, el toque muestra "Próximamente"
      b.classList.add('show-soon');
      clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('show-soon'), 1800);
      return;
    }
    open(b);
  }));
  closeBtn.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen) close(); });
  window.addEventListener('popstate', () => { if (isOpen) close(); });
})();
