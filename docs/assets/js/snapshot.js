/*
 * Dibuja la página visible en un <canvas> (sin librerías), para que el efecto
 * líquido pueda deformarla. Solo dibuja los elementos marcados con data-snap:
 *   data-snap="box"  → fondo + bordes
 *   data-snap="img"  → imagen (respeta object-fit: cover)
 *   data-snap="svg"  → icono SVG
 *   data-snap="text" → texto de una línea (relleno y contorno)
 */
(function () {
  const svgCache = new WeakMap();

  function parseColor(c) { return c && c !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(c) ? c : null; }

  function opacityOf(el) {
    let o = 1;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden') return 0;
      o *= parseFloat(cs.opacity);
    }
    return o;
  }

  function svgImage(el) {
    if (svgCache.has(el)) return svgCache.get(el);
    const cs = getComputedStyle(el);
    const clone = el.cloneNode(true);
    const r = el.getBoundingClientRect();
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', r.width);
    clone.setAttribute('height', r.height);
    clone.style.color = cs.color;
    const fill = cs.fill;
    if (fill && fill !== 'none' && !clone.getAttribute('fill')) clone.setAttribute('fill', fill);
    clone.querySelectorAll('[stroke="currentColor"]').forEach(p => p.setAttribute('stroke', cs.color));
    const src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone));
    const p = new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
    svgCache.set(el, p);
    return p;
  }

  function drawBox(ctx, el) {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const bg = parseColor(cs.backgroundColor);
    if (bg) { ctx.fillStyle = bg; ctx.fillRect(r.left, r.top, r.width, r.height); }
    const side = (w, c, x, y, ww, hh) => {
      const bw = parseFloat(w); const col = parseColor(c);
      if (bw > 0 && col) { ctx.fillStyle = col; ctx.fillRect(x, y, ww, hh); }
    };
    side(cs.borderTopWidth, cs.borderTopColor, r.left, r.top, r.width, parseFloat(cs.borderTopWidth));
    side(cs.borderBottomWidth, cs.borderBottomColor, r.left, r.bottom - parseFloat(cs.borderBottomWidth), r.width, parseFloat(cs.borderBottomWidth));
    side(cs.borderLeftWidth, cs.borderLeftColor, r.left, r.top, parseFloat(cs.borderLeftWidth), r.height);
    side(cs.borderRightWidth, cs.borderRightColor, r.right - parseFloat(cs.borderRightWidth), r.top, parseFloat(cs.borderRightWidth), r.height);
  }

  function drawImg(ctx, el) {
    if (!el.complete || !el.naturalWidth) return;
    let r = el.getBoundingClientRect();
    // Recorte por un contenedor con overflow:hidden (p. ej. .pic)
    const clipEl = el.closest('.pic');
    ctx.save();
    if (clipEl) { const c = clipEl.getBoundingClientRect(); ctx.beginPath(); ctx.rect(c.left, c.top, c.width, c.height); ctx.clip(); }
    const fit = getComputedStyle(el).objectFit;
    const iw = el.naturalWidth, ih = el.naturalHeight;
    if (fit === 'cover' || fit === 'contain') {
      const s = fit === 'cover' ? Math.max(r.width / iw, r.height / ih) : Math.min(r.width / iw, r.height / ih);
      const w = iw * s, h = ih * s;
      ctx.drawImage(el, r.left + (r.width - w) / 2, r.top + (r.height - h) / 2, w, h);
    } else ctx.drawImage(el, r.left, r.top, r.width, r.height);
    ctx.restore();
  }

  function drawText(ctx, el) {
    const node = [...el.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
    if (!node) return;
    const cs = getComputedStyle(el);
    let text = node.textContent.trim();
    if (cs.textTransform === 'uppercase') text = text.toUpperCase();
    // Posición exacta: rect del texto + línea base mediante una sonda invisible.
    const range = document.createRange();
    range.selectNodeContents(node);
    const tr = range.getBoundingClientRect();
    const probe = document.createElement('span');
    probe.style.cssText = 'display:inline-block;width:0;height:0;padding:0;margin:0;border:0;vertical-align:baseline';
    el.insertBefore(probe, node);
    const baseline = probe.getBoundingClientRect().top;
    probe.remove();

    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    const ls = cs.letterSpacing === 'normal' ? 0 : parseFloat(cs.letterSpacing) || 0;
    const fill = parseColor(cs.color);
    const sw = parseFloat(cs.webkitTextStrokeWidth || 0);
    const stroke = sw > 0 ? parseColor(cs.webkitTextStrokeColor) : null;
    const native = 'letterSpacing' in ctx;
    if (native) ctx.letterSpacing = ls + 'px';
    const paint = (fn) => {
      if (native || !ls) { fn(text, tr.left); return; }
      let x = tr.left;
      for (const ch of text) { fn(ch, x); x += ctx.measureText(ch).width + ls; }
    };
    const doFill = () => { if (fill) { ctx.fillStyle = fill; paint((t, x) => ctx.fillText(t, x, baseline)); } };
    const doStroke = () => { if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = sw; ctx.lineJoin = 'round'; paint((t, x) => ctx.strokeText(t, x, baseline)); } };
    if (/^stroke/.test(cs.paintOrder || '')) { doStroke(); doFill(); } else { doFill(); doStroke(); }
    if (native) ctx.letterSpacing = '0px';
  }

  async function snapshotPage(dpr) {
    const W = window.innerWidth, H = window.innerHeight;
    const c = document.createElement('canvas');
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    const ctx = c.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.fillStyle = getComputedStyle(document.body).backgroundColor || '#12191b';
    ctx.fillRect(0, 0, W, H);
    const els = [...document.querySelectorAll('[data-snap]')];
    const svgs = await Promise.all(els.map(el => el.dataset.snap === 'svg' ? svgImage(el) : null));
    els.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > H || r.right < 0 || r.left > W) return;
      const o = opacityOf(el);
      if (o <= 0.01) return;
      ctx.globalAlpha = o;
      const t = el.dataset.snap;
      if (t === 'box') drawBox(ctx, el);
      else if (t === 'img') drawImg(ctx, el);
      else if (t === 'text') drawText(ctx, el);
      else if (t === 'svg' && svgs[i]) ctx.drawImage(svgs[i], r.left, r.top, r.width, r.height);
    });
    ctx.globalAlpha = 1;
    return c;
  }

  window.snapshotPage = snapshotPage;
})();
