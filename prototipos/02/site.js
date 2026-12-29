{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 8 * t ** 4 : 1 - ((-2 * t + 2) ** 4) / 2;

/* ── Contenido ──
   Cada escena es media/clips/<nombre>.mp4 + .jpg. Son provisionales: para poner
   el clip de Artgrid basta con sustituir esos dos archivos por los descargados. */
const scenes = {
  agua: 'Ballerina underwater (6564697)', nube: 'Particles, point cloud (646788)', tela: 'Abstract cloth, dance (6338697)',
  abertura: 'Woman, opening mouth (6508323)', proyector: 'Ballerina, projector (6512758)', tele: 'Television static (51471)', ojo: 'Eye opening (603797)'
};
const src = (n, x) => `media/clips/${n}.${x}`;
const videos = [
  { t: 'Find Yourself, Part I', yt: 'FT1fv6r9qnA', img: 'ojo', k: { es: 'Videoclip, 2026', fr: 'Clip, 2026' } },
  { t: 'Teaser 1', yt: 'E7kdaTAVVTw', img: 'tele', k: { es: 'Teaser', fr: 'Teaser' } },
  { t: 'Teaser 2', yt: 'PztCrDT-lzA', img: 'proyector', k: { es: 'Teaser', fr: 'Teaser' } }
];
const social = { Spotify: 'https://open.spotify.com/artist/2Z2d63JvxqFrLA74XohiTU', Instagram: 'https://www.instagram.com/daveluxx/', Facebook: 'https://www.facebook.com/DaveLuxx/', TikTok: 'https://www.tiktok.com/@daveluxx', YouTube: 'https://www.youtube.com/@daveluxx' };
const T = {
  es: { soon: 'Próximamente', watch: 'Ver Part I', watch1: 'Ver el videoclip', spotify: 'Escuchar en Spotify', lead: 'Colaboraciones, producción, prensa o cualquier otra cosa: escríbeme.', name: 'Nombre', msg: 'Mensaje', send: 'Enviar', up: 'Volver arriba', close: 'Cerrar', mock: 'Vídeo de prueba. En la web real aquí empieza tu vídeo de YouTube con sonido.', yt: 'Ver el real en YouTube', need: 'Rellena los tres campos, con un email válido.', ok: 'Esto es una prueba: el mensaje no se ha enviado.' },
  fr: { soon: 'Prochainement', watch: 'Voir Part I', watch1: 'Voir le clip', spotify: 'Écouter sur Spotify', lead: 'Collaborations, production, presse ou autre : écrivez-moi.', name: 'Nom', msg: 'Message', send: 'Envoyer', up: 'Retour en haut', close: 'Fermer', mock: 'Vidéo de test. Sur le vrai site, votre vidéo YouTube démarre ici avec le son.', yt: 'Voir la vraie sur YouTube', need: 'Remplissez les trois champs, avec un email valide.', ok: 'Ceci est un test : le message n’a pas été envoyé.' }
};
$('#vis').innerHTML = videos.map((v, i) => `<article><button type="button" class="pic ${i ? 'tall' : 'wide'}" data-play="${i}" data-hover aria-label="${v.t}"><img class="cover" data-s src="${src(v.img, 'jpg')}" alt=""><video class="cover" data-clip="${v.img}" muted loop playsinline preload="none"></video></button><div class="cap"><h3>${v.t}</h3><p data-k="${i}"></p></div></article>`).join('');
$('#slices').innerHTML = ['tele', 'agua', 'abertura', 'nube', 'tela', 'proyector', 'ojo'].map(n => `<button type="button" aria-label="${scenes[n]}"><video class="cover" data-clip="${n}" muted loop playsinline preload="none"></video></button>`).join('');
$$('[data-clip]').forEach(v => { v.poster = src(v.dataset.clip, 'jpg'); v.src = src(v.dataset.clip, 'mp4') });
const play = v => { if (!calm) v.play().catch(() => {}) };
$('#social').innerHTML = Object.entries(social).map(([n, u]) => `<li><a class="out" target="_blank" rel="noopener" href="${u}">${n}</a></li>`).join('');

/* ── Idioma y opciones ── */
const store = { get(k) { try { return localStorage.getItem('dl02-' + k) } catch (e) { return null } }, set(k, v) { try { localStorage.setItem('dl02-' + k, v) } catch (e) {} } };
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
let isOpen = false;
const clip = $('#clip'), top_ = $('#top'), openBox = $('#open'), hero = $('.hero');
function layout() {
  const W = document.documentElement.clientWidth, H = innerHeight, y = scrollY, small = W <= 760, g = small ? 16 : 20;
  const w0 = small ? 112 : Math.max(180, W * .162), h0 = w0 * .55, b0 = small ? H - 96 - h0 : $('h1').offsetHeight + g * 2.1;
  const hh = hero.offsetHeight, hold = openBox.offsetHeight - H, p = clamp(y / (hh * .9)), q = p * p * (3 - 2 * p);
  const w = mix(w0, W - g * 2, q), h = mix(h0, H - g - top_.offsetHeight, q), up = Math.max(0, y - hold);
  Object.assign(clip.style, { width: w + 'px', height: h + 'px', right: g + 'px', bottom: mix(b0, g, q) + up + 'px', visibility: up > H ? 'hidden' : '' });
  clip.style.setProperty('--p', q);
  top_.classList.toggle('dark', hero.getBoundingClientRect().bottom > 32);
  $$('[data-par]').forEach(e => { const r = e.parentElement.getBoundingClientRect(); if (r.bottom > -200 && r.top < H + 200) e.style.setProperty('--y', calm ? 0 : clamp((r.top + r.height / 2 - H / 2) / H, -1, 1) * -5 + '%') });
}
addEventListener('scroll', layout, { passive: true });

/* ── Scroll con inercia corta (rueda): se asienta en medio segundo ── */
let goal = null, sraf = 0;
function glide() { const d = goal - scrollY; if (Math.abs(d) < 1) { sraf = 0; goal = null; return } const y = scrollY; scrollTo(0, y + (Math.abs(d * .12) < 1 ? Math.sign(d) : d * .12)); if (scrollY === y) { sraf = 0; goal = null; return } sraf = requestAnimationFrame(glide) }
if (!calm && matchMedia('(hover:hover)').matches) addEventListener('wheel', e => {
  if (e.ctrlKey || e.target.closest('textarea')) return; e.preventDefault(); if (document.body.classList.contains('lock')) return;
  goal = clamp((goal ?? scrollY) + e.deltaY * (e.deltaMode ? 32 : 1), 0, document.documentElement.scrollHeight - innerHeight); if (!sraf) sraf = requestAnimationFrame(glide);
}, { passive: false });
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); goal = document.querySelector(a.hash).getBoundingClientRect().top + scrollY; if (a.hash === '#music' || a.hash === '#visuals') goal += 40; if (calm) { scrollTo(0, goal); goal = null } else if (!sraf) glide() }));

/* ── Letras elásticas: la palabra siempre llena su línea y el ancho se reparte ── */
const lines = $$('[data-fit]').map(el => { const t = el.textContent; el.innerHTML = [...t].map((c, i) => `<i style="--i:${i + (el.previousElementSibling ? 4 : 0)}">${c}</i>`).join(''); return { el, ch: [...el.children], t, seen: true, mx: .5, amt: 0, to: 0, tx: .5 } });
const stops = [62, 80, 100, 125], tape = document.createElement('span'); tape.style.cssText = 'position:fixed;top:0;left:0;visibility:hidden;font:600 200px Archivo;white-space:pre'; document.body.append(tape);
function adv(c) { return stops.map(s => { tape.style.fontStretch = s + '%'; tape.textContent = c.repeat(10); return tape.getBoundingClientRect().width / 2000 }) }
const cache = {};
let groups = [];
const widthAt = (a, w) => { const i = w < 80 ? 0 : w < 100 ? 1 : 2; return mix(a[i], a[i + 1], (w - stops[i]) / (stops[i + 1] - stops[i])) };
function measure() {
  lines.forEach(l => { l.a = [...l.t].map(c => cache[c] || (cache[c] = adv(c))) });
  groups = [];
  $$('h1,.mail').forEach(box => {
    const ls = lines.filter(l => box.contains(l.el)), col = getComputedStyle(box).flexDirection === 'column';
    const sum = l => l.a.reduce((s, a) => s + widthAt(a, 82), 0);
    if (!col) { const gap = parseFloat(getComputedStyle(box).columnGap) || 0, F = (box.clientWidth - gap * (ls.length - 1)) / ls.reduce((s, l) => s + sum(l), 0); ls.forEach(l => { l.F = F; l.el.style.flex = 'none' }); groups.push({ ls, a: ls.flatMap(l => l.a), ch: ls.flatMap(l => l.ch), F, W: box.clientWidth - gap * (ls.length - 1) - 1, box, mx: .5, amt: 0, to: 0, tx: .5 }) }
    else ls.forEach(l => { l.W = box.clientWidth; l.F = l.W / sum(l); l.el.style.flex = ''; groups.push({ ls: [l], a: l.a, ch: l.ch, F: l.F, W: l.W - 1, box: l.el, mx: .5, amt: 0, to: 0, tx: .5 }) });
    ls.forEach(l => { l.el.style.width = col ? l.W + 'px' : 'auto'; l.el.style.fontSize = l.F + 'px' });
  });
}
function shape(l, time) {
  const n = l.ch.length, wave = calm ? 0 : Math.sin(time / 1500) * .5 + .5;
  l.mx += (l.tx - l.mx) * .1; l.amt += (l.to - l.amt) * .1;
  const centre = mix(calm ? .5 : wave, l.mx, l.amt), gain = mix(34, 120, l.amt);
  const f = l.a.map((_, i) => gain * Math.exp(-(((i + .5) / n - centre) ** 2) / .022));
  let lo = -40, hi = 190; const at = b => l.a.reduce((s, a, i) => s + widthAt(a, clamp(b + f[i], 62, 125)), 0) * l.F;
  for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; at(m) > l.W ? hi = m : lo = m }
  l.ch.forEach((c, i) => c.style.fontStretch = clamp(lo + f[i], 62, 125).toFixed(1) + '%');
}
const seen = new IntersectionObserver(es => es.forEach(e => { const l = lines.find(l => l.el === e.target); l.seen = e.isIntersecting }));
lines.forEach(l => seen.observe(l.el));
$$('h1,.mail').forEach(box => {
  const zone = box.tagName === 'H1' ? hero : box, mine = () => groups.filter(g => box.contains(g.box));
  zone.addEventListener('pointermove', e => { mine().forEach(l => { const r = l.box.getBoundingClientRect(); l.tx = clamp((e.clientX - r.left) / r.width, -.3, 1.3); l.to = 1 }) });
  zone.addEventListener('pointerleave', () => mine().forEach(l => l.to = 0));
});
let once = false;
(function tick(t) { if (!document.hidden && !isOpen && groups.length && !(calm && once)) { groups.forEach(g => g.ls[0].seen && shape(g, t)); once = true } requestAnimationFrame(tick) })(0);
addEventListener('resize', () => { once = false; measure(); layout() });

/* ── Part I / II / III cambian el mundo de la portada ── */
const pb = $$('#parts button');
function world(n) { pb.forEach(b => b.classList.toggle('on', b.dataset.world == n)); $$('.world[data-w]').forEach(w => { const on = w.dataset.w == n, v = w.firstElementChild; w.classList.toggle('on', on); on ? play(v) : v.pause() }) }
pb.forEach(b => { b.addEventListener('pointerenter', () => world(b.dataset.world)); b.addEventListener('focus', () => world(b.dataset.world)); b.addEventListener('click', () => world(b.dataset.world)) });
world(1);

/* ── Franjas ── */
const sl = $$('#slices button');
function slice(b) { sl.forEach(x => { const on = x === b, v = x.firstElementChild; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); on ? play(v) : v.pause() }) }
sl.forEach(b => ['pointerenter', 'focus', 'click'].forEach(e => b.addEventListener(e, () => slice(b))));
const auto = new IntersectionObserver(es => es.forEach(e => { if (e.target.id === 'slices') { const a = $('#slices .on video'); e.isIntersecting ? play(a) : a.pause() } else e.isIntersecting ? play(e.target) : e.target.pause() }));
slice(sl[3]); auto.observe($('#slices')); $$('[data-auto]').forEach(v => auto.observe(v));
$$('[data-hover]').forEach(b => { const v = b.querySelector('video'); b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { b.classList.add('on'); play(v) } }); b.addEventListener('pointerleave', () => { b.classList.remove('on'); v.pause() }) });

/* ── Entrada: las imágenes orbitan y la luna se abre ── */
const intro = $('#intro'), vid = clip.querySelector('video');
let introRaf = 0;
function endIntro() { cancelAnimationFrame(introRaf); intro.classList.remove('on'); intro.innerHTML = ''; document.body.classList.remove('lock'); hero.classList.add('js-go'); top_.classList.remove('away'); if (!calm) vid.play().catch(() => {}) }
async function playIntro() {
  if (calm) return endIntro();
  hero.classList.remove('js-go'); hero.classList.add('js-in');
  intro.innerHTML = ['media/luna.jpg', ...['agua', 'ojo', 'nube', 'abertura', 'tele', 'tela'].map(n => src(n, 'jpg'))].map(u => `<img src="${u}" alt="">`).join('');
  intro.classList.add('on'); document.body.classList.add('lock'); top_.classList.add('away');
  const cards = [...intro.children], N = cards.length;
  await Promise.race([Promise.all(cards.map(c => c.decode().catch(() => {}))), new Promise(r => setTimeout(r, 2500))]);
  if (!intro.children.length) return;
  cards[0].style.objectPosition = getComputedStyle($('#luna')).objectPosition;
  const t0 = performance.now(), spin = 2300, grow = 900, shape_ = [1.82, .8, 1.82, .91, 1.5, 1.1, .75];
  const step = now => {
    const W = document.documentElement.clientWidth, H = innerHeight, t = now - t0;
    const a = clamp(t / spin), turn = (1 - (1 - a) ** 2.4) * Math.PI * 4 - Math.PI * 2, k = ease(clamp((t - spin) / grow));
    const ch = Math.min(H * .27, W * .26), rx = Math.min(W * .34, 560), ry = H * .13;
    cards.forEach((c, i) => {
      const ang = turn + i * Math.PI * 2 / N + Math.PI / 2, z = (Math.sin(ang) + 1) / 2, s = mix(.34, 1, z) * clamp(t / 260 - i * .22);
      const x = W / 2 + Math.cos(ang) * rx * (1 + k * 1.6), y = H / 2 + Math.sin(ang) * ry - ry * .5 + Math.cos(ang) * H * .07;
      let w = ch * shape_[i] * s, h = ch * s, cx = x, cy = y;
      if (!i) { w = mix(w, W, k); h = mix(h, hero.offsetHeight, k); cx = mix(x, W / 2, k); cy = mix(y, hero.offsetHeight / 2, k) }
      c.style.cssText += `;width:${w}px;height:${h}px;transform:translate(${cx - w / 2}px,${cy - h / 2}px) rotateY(${Math.cos(ang) * -48 * (1 - k)}deg) rotateZ(${Math.cos(ang) * 5 * (1 - k)}deg);z-index:${!i && k > 0 ? 99 : Math.round(z * 50)};opacity:${i ? 1 - k : 1}`;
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
  $$('[data-s],.fit i').forEach(e => {
    if (e.closest('.world[data-w]:not(.on)')) return;
    const r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > H || !r.width) return;
    const s = getComputedStyle(e);
    if (/IMG|VIDEO/.test(e.tagName)) {
      const iw = e.naturalWidth || e.videoWidth, ih = e.naturalHeight || e.videoHeight; if (!iw) return;
      const b = e.parentElement.getBoundingClientRect(), k = Math.max(r.width / iw, r.height / ih), [px, py] = s.objectPosition.split(' ').map(v => parseFloat(v) / 100);
      g.save(); g.beginPath(); g.rect(b.left, b.top, b.width, b.height); g.clip();
      g.drawImage(e, r.left + (r.width - iw * k) * px, r.top + (r.height - ih * k) * py, iw * k, ih * k); g.restore();
    } else {
      g.font = `${s.fontWeight} ${s.fontSize} Archivo`;
      g.fillStyle = s.color; g.textBaseline = 'middle'; g.save(); g.translate(r.left, r.top + r.height / 2); g.scale(r.width / (g.measureText(e.textContent).width || 1), 1); g.fillText(e.textContent, 0, 0); g.restore();
    }
  });
  return c;
}

/* ── Abrir y cerrar el vídeo ── */
const player = $('#player'), pv = $('#pv'), fx = $('#fx');
let running = null, last = null, ghost = null;
function show() { player.hidden = false; player.classList.remove('bye'); pv.currentTime = 0; pv.play().catch(() => {}) }
function ready() { if (!isOpen) return; player.classList.add('ui'); $('#px').focus({ preventScroll: true }) }
function open(btn, ev) {
  if (isOpen) return;
  const v = videos[btn.dataset.play]; isOpen = true; last = btn;
  $('#pt').textContent = v.t; pv.poster = src(v.img, 'jpg'); pv.src = src(v.img, 'mp4'); goal = null; $('#py').href = 'https://www.youtube.com/watch?v=' + v.yt;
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
  const from = btn.dataset.from ? document.getElementById(btn.dataset.from) : btn, b = from.getBoundingClientRect(), m = from.querySelector('img,video');
  ghost = document.createElement('div'); ghost.className = 'ghost';
  const im = new Image(); im.className = 'cover'; im.src = m.poster || m.currentSrc; im.style.objectPosition = getComputedStyle(m).objectPosition; ghost.append(im); document.body.append(ghost);
  const box = (l, t, w, h) => ({ left: l + 'px', top: t + 'px', width: w + 'px', height: h + 'px' });
  const an = ghost.animate([box(b.left, b.top, b.width, b.height), box(0, 0, innerWidth, innerHeight)], { duration: 800, easing: 'cubic-bezier(.76,.02,.16,1)', fill: 'forwards' });
  an.onfinish = () => { if (!isOpen) return; show(); const g = ghost; g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, fill: 'forwards' }).onfinish = () => { g.remove(); ready() } };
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
setLang(lang); setOpt('bg', opt.bg); layout(); playIntro();
document.fonts.load('600 20px Archivo').finally(() => { measure(); layout() });
}
