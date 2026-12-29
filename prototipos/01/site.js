{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t ** 3 : 1 - ((-2 * t + 2) ** 3) / 2;

/* ── Contenido ── */
const videos = [
  { t: 'Find Yourself, Part I', yt: 'FT1fv6r9qnA', img: 'tinta', k: { es: 'Videoclip, 2026', fr: 'Clip, 2026' } },
  { t: 'Teaser 1', yt: 'E7kdaTAVVTw', img: 'eclipse', k: { es: 'Teaser', fr: 'Teaser' } },
  { t: 'Teaser 2', yt: 'PztCrDT-lzA', img: 'mar', k: { es: 'Teaser', fr: 'Teaser' } }
];
const social = { Spotify: 'https://open.spotify.com/artist/2Z2d63JvxqFrLA74XohiTU', Instagram: 'https://www.instagram.com/daveluxx/', Facebook: 'https://www.facebook.com/DaveLuxx/', TikTok: 'https://www.tiktok.com/@daveluxx', YouTube: 'https://www.youtube.com/@daveluxx' };
const T = {
  es: { soon: 'Próximamente', watch: 'Ver Part I', spotify: 'Escuchar en Spotify', lead: 'Colaboraciones, producción, prensa o cualquier otra cosa: escríbeme.', name: 'Nombre', msg: 'Mensaje', send: 'Enviar', up: 'Volver arriba', close: 'Cerrar', mock: 'Vídeo de prueba. En la web real aquí empieza tu vídeo de YouTube con sonido.', yt: 'Ver el real en YouTube', need: 'Rellena los tres campos, con un email válido.', ok: 'Esto es una prueba: el mensaje no se ha enviado.' },
  fr: { soon: 'Prochainement', watch: 'Voir Part I', spotify: 'Écouter sur Spotify', lead: 'Collaborations, production, presse ou autre : écrivez-moi.', name: 'Nom', msg: 'Message', send: 'Envoyer', up: 'Retour en haut', close: 'Fermer', mock: 'Vidéo de test. Sur le vrai site, votre vidéo YouTube démarre ici avec le son.', yt: 'Voir la vraie sur YouTube', need: 'Remplissez les trois champs, avec un email valide.', ok: 'Ceci est un test : le message n’a pas été envoyé.' }
};
$('#vis').innerHTML = videos.map((v, i) => `<article><button type="button" class="pic" data-play="${i}" aria-label="${v.t}"><img class="cover" data-s src="media/${v.img}.jpg" alt=""></button><h3>${v.t}</h3><p data-k="${i}"></p></article>`).join('');
$('#social').innerHTML = Object.entries(social).map(([n, u]) => `<li><a class="out" target="_blank" rel="noopener" href="${u}">${n}</a></li>`).join('');

/* ── Idioma y opciones ── */
const store = { get(k) { try { return localStorage.getItem('dl01-' + k) } catch (e) { return null } }, set(k, v) { try { localStorage.setItem('dl01-' + k, v) } catch (e) {} } };
let lang = store.get('lang') || ((navigator.language || '').startsWith('fr') ? 'fr' : 'es');
function setLang(l) {
  lang = l; store.set('lang', l); document.documentElement.lang = l;
  $$('[data-t]').forEach(e => e.textContent = T[l][e.dataset.t]);
  $$('[data-k]').forEach(e => e.textContent = videos[e.dataset.k].k[l]);
  $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
}
const opt = { bg: store.get('bg') || 'claro', fx: store.get('fx') || 'liquido' };
function setOpt(k, v) {
  opt[k] = v; store.set(k, v); document.body.dataset.bg = opt.bg;
  $$('[data-set]').forEach(b => b.setAttribute('aria-pressed', opt[b.dataset.set] === b.dataset.v));
}

/* ── Vídeo que crece con el scroll + color de la cabecera ── */
const clip = $('#clip'), top_ = $('#top'), openBox = $('#open'), hero = $('.hero');
function layout() {
  const W = document.documentElement.clientWidth, H = innerHeight, y = scrollY, small = W <= 760;
  const g = parseFloat(getComputedStyle(hero.querySelector('.parts')).left);
  const w0 = small ? 104 : Math.max(190, W * .17), h0 = w0 * 9 / 16;
  const hh = hero.offsetHeight, hold = openBox.offsetHeight - H;
  const p = clamp(y / hh), q = p * p * (3 - 2 * p);
  const w = mix(w0, W - g * 2, q), h = mix(h0, H - g - top_.offsetHeight - 4, q), up = Math.max(0, y - hold);
  Object.assign(clip.style, { width: w + 'px', height: h + 'px', right: g + 'px', bottom: g + up + 'px', visibility: up > H ? 'hidden' : '' });
  clip.style.setProperty('--p', q);
  const at = 32;
  const dark = $$('[data-dark]').some(e => { const r = e.getBoundingClientRect(); return r.top < at && r.bottom > at });
  top_.classList.toggle('dark', dark);
}
addEventListener('scroll', layout, { passive: true }); addEventListener('resize', layout);

/* ── Entrada: las imágenes orbitan y la luna se abre ── */
const intro = $('#intro'), vid = clip.querySelector('video');
let introRaf = 0;
function endIntro() { cancelAnimationFrame(introRaf); intro.classList.remove('on'); intro.innerHTML = ''; document.body.classList.remove('lock'); top_.classList.remove('away'); if (!calm) vid.play().catch(() => {}) }
async function playIntro() {
  if (calm) return endIntro();
  intro.innerHTML = ['luna', 'mar', 'dunas', 'eclipse', 'tinta'].map(n => `<img src="media/${n}.jpg" alt="">`).join('');
  intro.classList.add('on'); document.body.classList.add('lock'); top_.classList.add('away');
  const cards = [...intro.children], N = cards.length;
  await Promise.race([Promise.all(cards.map(c => c.decode().catch(() => {}))), new Promise(r => setTimeout(r, 2500))]);
  if (!intro.children.length) return;
  cards[0].style.objectPosition = getComputedStyle($('#luna')).objectPosition;
  const t0 = performance.now(), spin = 2700, grow = 1250;
  const step = now => {
    const W = document.documentElement.clientWidth, H = innerHeight, t = now - t0;
    const a = clamp(t / spin), turn = (1 - (1 - a) ** 3) * Math.PI * 3.2 - Math.PI * 1.2, k = ease(clamp((t - spin) / grow));
    const cw = Math.min(W * .4, H * .42), ch = cw * .7, rx = Math.min(W * .34, 560), ry = H * .13;
    cards.forEach((c, i) => {
      const ang = turn + i * Math.PI * 2 / N + Math.PI / 2, z = (Math.sin(ang) + 1) / 2, s = mix(.34, 1, z) * clamp(t / 500 - i * .12);
      const x = W / 2 + Math.cos(ang) * rx * (1 + k * 1.6), y = H / 2 + Math.sin(ang) * ry - ry * .5 + Math.cos(ang) * H * .07;
      let w = cw * s, h = ch * s, cx = x, cy = y;
      if (!i) { w = mix(w, W, k); h = mix(h, hero.offsetHeight, k); cx = mix(x, W / 2, k); cy = mix(y, hero.offsetHeight / 2, k) }
      c.style.cssText += `;width:${w}px;height:${h}px;transform:translate(${cx - w / 2}px,${cy - h / 2}px);z-index:${!i && k > 0 ? 99 : Math.round(z * 50)};opacity:${i ? 1 - k : 1}`;
    });
    if (t < spin + grow) introRaf = requestAnimationFrame(step); else endIntro();
  };
  introRaf = requestAnimationFrame(step);
}
intro.addEventListener('click', endIntro);

/* ── Foto de la pantalla para el efecto líquido ── */
function snapshot(dpr) {
  const W = innerWidth, H = innerHeight, c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr;
  const g = c.getContext('2d'); g.scale(dpr, dpr); g.fillStyle = getComputedStyle(document.body).backgroundColor; g.fillRect(0, 0, W, H);
  $$('[data-s]').forEach(e => {
    const r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > H || !r.width) return;
    const s = getComputedStyle(e);
    if (/IMG|VIDEO/.test(e.tagName)) {
      const iw = e.naturalWidth || e.videoWidth, ih = e.naturalHeight || e.videoHeight; if (!iw) return;
      const b = e.parentElement.getBoundingClientRect(), k = Math.max(r.width / iw, r.height / ih), [px, py] = s.objectPosition.split(' ').map(v => parseFloat(v) / 100);
      g.save(); g.beginPath(); g.rect(b.left, b.top, b.width, b.height); g.clip();
      g.drawImage(e, r.left + (r.width - iw * k) * px, r.top + (r.height - ih * k) * py, iw * k, ih * k); g.restore();
    } else {
      g.font = `${s.fontWeight} ${s.fontSize} "Inter Tight"`; g.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing;
      g.fillStyle = s.color; g.textBaseline = 'middle'; g.fillText(e.textContent, r.left, r.top + r.height / 2);
    }
  });
  return c;
}

/* ── Abrir y cerrar el vídeo ── */
const player = $('#player'), pv = $('#pv'), fx = $('#fx');
let running = null, isOpen = false, last = null, ghost = null;
function show() { player.hidden = false; player.classList.remove('bye'); pv.currentTime = 0; pv.play().catch(() => {}) }
function ready() { if (!isOpen) return; player.classList.add('ui'); $('#px').focus({ preventScroll: true }) }
function open(btn, ev) {
  if (isOpen) return;
  const v = videos[btn.dataset.play]; isOpen = true; last = btn;
  $('#pt').textContent = v.t; $('#py').href = 'https://www.youtube.com/watch?v=' + v.yt;
  document.body.classList.add('lock'); $('#lab').classList.add('away'); player.classList.remove('ui');
  const r = btn.getBoundingClientRect();
  if (calm) { show(); return ready() }
  if (opt.fx === 'liquido' && LiquidFX.supported()) {
    const lite = innerWidth < 760 || matchMedia('(hover:none)').matches, dpr = Math.min(devicePixelRatio || 1, lite ? 1.25 : 1.5);
    try {
      const snap = snapshot(dpr), bg = [18, 25, 27].map(n => n / 255);
      fx.style.display = 'block';
      running = LiquidFX.run({ canvas: fx, source: snap, dpr, lite, bg, origin: ev.clientX ? { x: ev.clientX, y: ev.clientY } : { x: r.left + r.width / 2, y: r.top + r.height / 2 }, onReveal: show, onDone: () => { fx.style.display = 'none'; running = null; ready() } });
      return;
    } catch (e) { console.warn(e); fx.style.display = 'none' }
  }
  // Crecer: la imagen pulsada se abre hasta llenar la pantalla y se funde con el vídeo
  const src = btn.dataset.from ? document.getElementById(btn.dataset.from) : btn, b = src.getBoundingClientRect(), m = src.querySelector('img,video');
  ghost = document.createElement('div'); ghost.className = 'ghost';
  const im = new Image(); im.className = 'cover'; im.src = m.poster || m.src; im.style.objectPosition = getComputedStyle(m).objectPosition; ghost.append(im); document.body.append(ghost);
  const box = (l, t, w, h) => ({ left: l + 'px', top: t + 'px', width: w + 'px', height: h + 'px' });
  const an = ghost.animate([box(b.left, b.top, b.width, b.height), box(0, 0, innerWidth, innerHeight)], { duration: 1100, easing: 'cubic-bezier(.7,0,.15,1)', fill: 'forwards' });
  an.onfinish = () => { if (!isOpen) return; show(); const g = ghost; g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }).onfinish = () => { g.remove(); ready() } };
}
function close() {
  if (!isOpen) return; isOpen = false;
  if (running) { running.stop(); running = null } fx.style.display = 'none'; if (ghost) ghost.remove();
  player.classList.add('bye'); document.body.classList.remove('lock'); $('#lab').classList.remove('away');
  setTimeout(() => { if (!isOpen) { player.hidden = true; pv.pause() } }, calm ? 0 : 700);
  last.focus({ preventScroll: true });
}
$$('[data-play]').forEach(b => b.addEventListener('click', e => open(b, e)));
$('#px').addEventListener('click', close);
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (isOpen) close(); else if (intro.classList.contains('on')) endIntro() }
  if (e.key === 'Tab' && isOpen) { e.preventDefault(); ($('#px') === document.activeElement ? $('#py') : $('#px')).focus() }
});

/* ── Formulario y panel ── */
$('#form').addEventListener('submit', e => { e.preventDefault(); const ok = e.target.checkValidity(); $('#f-out').textContent = T[lang][ok ? 'ok' : 'need'] });
$$('[data-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
$$('[data-set]').forEach(b => b.addEventListener('click', () => setOpt(b.dataset.set, b.dataset.v)));
const labT = $('#lab-t'), lab = on => { labT.setAttribute('aria-expanded', on); $('#lab-b').hidden = !on };
labT.addEventListener('click', () => lab(labT.getAttribute('aria-expanded') !== 'true'));
$('#again').addEventListener('click', () => { scrollTo({ top: 0, behavior: 'instant' }); lab(false); playIntro() });
lab(false); setLang(lang); setOpt('bg', opt.bg); layout(); playIntro();
}
