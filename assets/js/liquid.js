/*
 * Efecto de transición de la portada al videoclip, en WebGL (9 s):
 *
 *  0,0–2,6 s  Licuado:    la imagen de la página se deforma como tinta en agua,
 *                         ondula desde el punto de clic y gotea hacia abajo.
 *  2,6–5,6 s  Plasma:     en el centro nace una bola de plasma magenta que crece
 *                         sobre la página (que se sigue licuando y se apaga
 *                         donde la cubre) hasta llenar la pantalla.
 *  5,6–8,6 s  Disipación: el fondo se abre en agujeros orgánicos y el plasma se
 *                         deshace en jirones; detrás aparece el vídeo.
 *
 * window.LiquidFX.run({ canvas, source, origin:{x,y}, lite, onReveal, onDone })
 *   onReveal se llama justo antes de la disipación (para arrancar el vídeo).
 *   Los tiempos están en T (window.LiquidFX.timeline). Duración total: 8,6 s.
 */
(function () {
  const T = { liquid: 2.6, grow: 3.0, dissolve: 3.0 };
  T.plasma = T.liquid;                    // 2,6 s: nace la bola
  T.reveal = T.plasma + T.grow;           // 5,6 s
  T.end = T.reveal + T.dissolve;          // 8,6 s

  const VERT_QUAD = `
attribute vec2 aPos;
varying vec2 vUv;
void main(){ vUv = aPos*0.5+0.5; gl_Position = vec4(aPos,0.0,1.0); }`;

  const FRAG_QUAD = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec2 uOrigin;
uniform float uTime;
uniform vec3 uBg;
uniform vec4 uTl;   // x: nace el plasma, y: (sin uso), z: inicio disolución, w: fin
uniform float uBall; // radio aproximado de la bola de plasma (alturas de pantalla)

float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),u.x), mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for(int i=0;i<OCTAVES;i++){ v += a*noise(p); p = p*2.03+vec2(1.7,9.2); a *= 0.5; }
  return v;
}
vec3 sampleTex(vec2 s){
  // fuera de la pantalla → color de fondo (sin bordes estirados)
  vec2 inb = step(vec2(0.0), s) * step(s, vec2(1.0));
  return mix(uBg, texture2D(uTex, clamp(s,0.0,1.0)).rgb, inb.x*inb.y);
}

void main(){
  float aspect = uRes.x/uRes.y;
  vec2 uv = vUv;
  float t = uTime;
  // La página se apaga solo donde la cubre la bola de plasma (sin fundido a negro)
  vec2 dc0 = uv - 0.5; dc0.x *= aspect;
  float B = smoothstep(uTl.x, uTl.x + 0.25, t) * smoothstep(uBall*1.05, uBall*0.5, length(dc0));
  B = max(B, smoothstep(uTl.z - 0.6, uTl.z, t));
  float D = clamp((t - uTl.z) / (uTl.w - uTl.z), 0.0, 1.0);     // disolución del negro
  vec3 col = vec3(0.0);

  if (B < 1.0) {
    float L = smoothstep(0.0, 2.2, t);                 // licuado progresivo
    float L2 = L*L;
    vec2 d = uv - uOrigin; d.x *= aspect;
    float r = length(d);
    vec2 dir = d / max(r, 1e-4);
    vec2 dirUv = vec2(dir.x/aspect, dir.y);

    // Flujo de tinta: ruido con "domain warping"
    vec2 q = vec2(fbm(uv*2.4 + vec2(0.0, t*0.18)), fbm(uv*2.4 + vec2(5.2,1.3) - t*0.15));
    vec2 w = vec2(fbm(uv*3.1 + q*2.2 + vec2(1.7,9.2) + t*0.22),
                  fbm(uv*3.1 + q*2.2 + vec2(8.3,2.8) - t*0.2)) - 0.5;

    // La influencia se propaga desde el clic como una onda
    float reach = smoothstep(r - 0.25, r + 0.15, L*2.6);
    float Lr = L * reach;

    // Goteo: columnas que se derriten hacia abajo a distinta velocidad
    float colN = fbm(vec2(uv.x*7.0, 3.1));
    float colN2 = noise(vec2(uv.x*38.0, 1.7));
    float drip = pow(Lr, 2.0) * (0.03 + 0.34*pow(colN,2.2) + 0.06*colN2);

    // Ondas concéntricas
    float ripple = sin(r*34.0 - t*10.0) * exp(-r*2.2) * Lr * 0.014;

    vec2 s = uv;
    s += w * (0.13*Lr + 0.12*L2);
    s.y += drip;
    s += dirUv * ripple;

    // Separación cromática (los colores "sangran" como tinta)
    float ca = 0.0015*Lr + 0.002*L2;
    vec2 off = (w*3.0 + dirUv*0.6) * ca;
    col.r = sampleTex(s + off).r;
    col.g = sampleTex(s).g;
    col.b = sampleTex(s - off).b;

    // Brillo húmedo y vetas de tinta
    float streak = fbm(s*vec2(3.0,14.0) + t*0.35);
    col *= 1.0 + (streak - 0.5) * 0.45 * Lr;
    float sheen = pow(max(0.0, w.x + w.y + 0.25), 3.0);
    col += sheen * 0.35 * Lr;
    col *= 1.0 - B;
  }

  // Cortina negra que se abre en agujeros orgánicos desde el centro
  float a = 1.0;
  if (D > 0.0) {
    vec2 dc = uv - 0.5; dc.x *= aspect;
    float rc = length(dc);
    vec2 w2 = vec2(fbm(uv*2.2 + t*0.1), fbm(uv*2.2 + vec2(5.2,1.3) - t*0.1)) - 0.5;
    float n = fbm(vec2(uv.x*aspect, uv.y)*3.2 + w2*1.6 + t*0.12);
    float edge = n - (0.1 + D*1.15 - rc*0.25);
    a = smoothstep(0.0, 0.03, edge);
    // filo violeta en el borde de los agujeros
    col += vec3(0.45,0.08,0.55) * smoothstep(0.03, 0.0, abs(edge-0.015)) * 0.5 * (1.0 - D);
    a *= 1.0 - smoothstep(0.85, 1.0, D);
  }
  gl_FragColor = vec4(col*a, a);
}`;

  /* Plasma: bola de energía que nace en el centro de la pantalla (sobre negro),
     crece durante uGrow segundos (filamentos magenta, interior de humo violeta)
     y luego se disipa en jirones mientras aparece el vídeo. Se pinta a media
     resolución y se suma a lo que hay debajo (brillo aditivo). */
  const FRAG_PLASMA = `
precision highp float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uT;      // segundos desde que nace el plasma
uniform float uGrow;   // segundos que crece
uniform float uLife;   // duración total (crecer + disiparse)
uniform float uCover;  // distancia del centro a la esquina más lejana

float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),u.x), mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for(int i=0;i<OCTAVES;i++){ v += a*noise(p); p = p*2.07+vec2(1.7,9.2); a *= 0.5; }
  return v;
}
// línea fina donde el ruido cruza 0,5 (filamentos)
float ridge(float n, float k){ float x = (n-0.5)*k; return exp(-x*x); }

void main(){
  float aspect = uRes.x/uRes.y;
  float t = uT;
  vec2 d = vUv - vec2(0.5); d.x *= aspect;
  float r = length(d);
  vec2 dir = d / max(r, 1e-4);

  float g = clamp(t/uGrow, 0.0, 1.0);                  // crecimiento 0 → 1
  float diss = clamp((t-uGrow)/(uLife-uGrow), 0.0, 1.0); // disipación 0 → 1
  float late = smoothstep(0.55, 1.0, g)*0.4 + diss*0.6;

  float sz = min(1.0, aspect*1.4);                     // en vertical (móvil) la bola empieza más pequeña
  float R = sz*(0.02 + 0.40*(1.0 - exp(-4.0*g))) + uCover*0.8*smoothstep(0.25, 1.0, g)
          + uCover*0.35*diss;                                                      // radio de la bola
  vec2 p = d / R;
  float rn = r / R;

  // torsión lenta (más en el centro) + flujo con domain warping
  float sw = 0.18*t + 0.6*exp(-rn*1.5);
  vec2 pr = mat2(cos(sw),-sin(sw),sin(sw),cos(sw)) * p;
  vec2 q = pr*1.6;
  vec2 w = vec2(fbm(q*1.2 + vec2(0.0, t*0.4)), fbm(q*1.2 + vec2(5.2,1.3) - t*0.35)) - 0.5;
  vec2 q1 = q + w*2.0;
  vec2 w2 = vec2(fbm(q1*2.6 + vec2(2.1, t*0.5)), fbm(q1*2.6 + vec2(7.7, -t*0.45))) - 0.5;   // turbulencia fina
  vec2 q2 = q1 + w2*0.9 + vec2(0.0, t*0.05);

  // borde irregular, con lóbulos
  float eN = fbm(dir*1.7 + w*1.2 + vec2(t*0.3, 3.0));
  float b = 0.82 + 1.3*(eN-0.5) + 0.35*w.x;
  float inside = smoothstep(b + 0.06, b - 0.28, rn);
  float rim = exp(-pow((rn - b*0.84)/(0.2*b), 2.0));

  // filamentos: dos escalas
  float n1 = fbm(q2*2.6 + vec2(t*0.15, -t*0.1));
  float n2 = fbm(q2*6.5 + w*3.0 - t*0.2 + 11.0);
  float n3 = noise(q2*22.0 + w*6.0 + t*0.5);
  float n4 = noise(q2*55.0 - w2*8.0 - t*0.7);
  float f1 = ridge(n1, 18.0) * (0.55 + 0.9*n3);
  float f2 = ridge(n2, 20.0) * (0.4 + 1.0*n3);
  float f3 = ridge(n3, 7.0) * n4;                                     // rizos finos
  float grain = n3*n4;

  // el interior se vacía con el tiempo
  float hollow = smoothstep(0.1, 0.6, g) * 0.42;
  float shell = smoothstep(hollow*0.45, hollow + 0.3, rn);

  float flash = exp(-t*3.0);
  float core  = exp(-r/(0.025 + 0.25*t)) * 3.0 * flash;
  float white = inside * (1.0 - smoothstep(0.0, 0.4, g)) * (0.6 + 1.6*f1 + 0.8*f2);
  float pink  = inside * shell * (1.4*f1 + 1.1*f2 + 0.6*f3 + 0.1 + 0.25*grain) * (0.12 + 1.8*rim) * (1.0 - 0.45*late);
  pink += smoothstep(b + 0.5, b, rn) * (1.0 - inside) * (f2*1.6 + f1*0.8 + f3*0.6) * (1.0 - 0.4*late);     // jirones fuera del borde
  float smoke = fbm(q2*3.2 - t*0.12 + 4.0);
  float violet = inside * (0.2 + 1.2*smoke*smoke + 1.6*grain + 0.5*f2 + 0.5*f3) * smoothstep(0.03, 0.3, g);

  // disipación irregular: unas zonas se apagan antes que otras y quedan jirones
  float env = smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.0, 1.0, diss*1.35 - (n1-0.5)*0.9 - f2*0.15));

  vec3 e = white*vec3(1.0,0.86,1.0)*2.0
         + core*vec3(1.0,0.95,1.0)
         + pink*vec3(1.0,0.2,0.82)*1.7
         + violet*vec3(0.26,0.10,0.95)*0.85;
  e += vec3(0.32,0.04,0.38) * exp(-rn*1.1) * 0.55;                         // resplandor
  vec3 col = (1.0 - exp(-e)) * env;
  float lum = max(col.r, max(col.g, col.b));
  float a = max(clamp(inside*0.55 + 0.4*exp(-rn*0.9), 0.0, 0.85) * env, lum*0.7);
  gl_FragColor = vec4(col, a);
}`;

  const FRAG_COPY = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uTex;
void main(){ gl_FragColor = texture2D(uTex, vUv); }`;

  function compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function program(gl, vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }

  function supported() {
    try {
      const c = document.createElement('canvas');
      return !!(c.getContext('webgl') || c.getContext('experimental-webgl'));
    } catch (e) { return false; }
  }

  function run(opts) {
    const canvas = opts.canvas;
    const source = opts.source;
    const dpr = opts.dpr || 1;
    const lite = !!opts.lite;
    const W = source.width, H = source.height;
    canvas.width = W; canvas.height = H;
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: false });
    if (!gl) throw new Error('no webgl');
    const oct = lite ? '3' : '5';
    const pQuad = program(gl, VERT_QUAD, FRAG_QUAD.replace('OCTAVES', oct));
    const pPlasma = program(gl, VERT_QUAD, FRAG_PLASMA.replace('OCTAVES', oct));
    const pCopy = program(gl, VERT_QUAD, FRAG_COPY);

    const texParams = () => {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    // textura con la "foto" de la página
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
    texParams();

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const aspect = W / H;
    const origin = { x: opts.origin.x / (W / dpr), y: 1 - opts.origin.y / (H / dpr) };
    const bgc = opts.bg || [18 / 255, 25 / 255, 27 / 255];
    const U = (p, n) => gl.getUniformLocation(p, n);
    const uq = { tex: U(pQuad, 'uTex'), res: U(pQuad, 'uRes'), origin: U(pQuad, 'uOrigin'), time: U(pQuad, 'uTime'), bg: U(pQuad, 'uBg'), tl: U(pQuad, 'uTl'), ball: U(pQuad, 'uBall') };
    const up = { res: U(pPlasma, 'uRes'), t: U(pPlasma, 'uT'), grow: U(pPlasma, 'uGrow'), life: U(pPlasma, 'uLife'), cover: U(pPlasma, 'uCover') };
    const uc = { tex: U(pCopy, 'uTex') };
    const aPos = gl.getAttribLocation(pQuad, 'aPos');
    const aPosP = gl.getAttribLocation(pPlasma, 'aPos');
    const aPosC = gl.getAttribLocation(pCopy, 'aPos');

    // Plasma a media resolución (es suave; ahorra mucha GPU)
    const PW = Math.max(2, Math.round(W * 0.5)), PH = Math.max(2, Math.round(H * 0.5));
    const pTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, pTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, PW, PH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    texParams();
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, pTex, 0);
    const fboOk = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    // distancia (en alturas de pantalla) del centro a una esquina, con margen
    const cover = Math.hypot(0.5 * aspect, 0.5) + 0.25;
    // misma fórmula del radio que en FRAG_PLASMA (para apagar la página bajo la bola)
    const sz = Math.min(1, aspect * 1.4);
    const sstep = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
    const ballR = (tp) => {
      if (tp < 0) return 0;
      const g = Math.min(1, tp / T.grow);
      return (sz * (0.02 + 0.40 * (1 - Math.exp(-4 * g))) + cover * 0.8 * sstep(0.25, 1, g)) * 0.85;
    };

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.viewport(0, 0, W, H);

    const quadAttr = (loc) => { gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0); };
    let t0 = null, revealed = false, stopped = false, raf = 0;

    function frame(now) {
      if (stopped) return;
      if (t0 === null) t0 = now;
      const t = (now - t0) / 1000;

      if (!revealed && t >= T.reveal - 0.2) { revealed = true; opts.onReveal && opts.onReveal(); }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      // página licuada (se apaga bajo la bola) → fondo que se abre
      gl.useProgram(pQuad);
      quadAttr(aPos);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(uq.tex, 0);
      gl.uniform2f(uq.res, W, H);
      gl.uniform2f(uq.origin, origin.x, origin.y);
      gl.uniform1f(uq.time, t);
      gl.uniform3f(uq.bg, bgc[0], bgc[1], bgc[2]);
      gl.uniform4f(uq.tl, T.plasma, 0, T.reveal, T.end);
      gl.uniform1f(uq.ball, ballR(t - T.plasma));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disableVertexAttribArray(aPos);

      // plasma
      const tp = t - T.plasma;
      if (fboOk && tp >= 0 && tp < T.grow + T.dissolve) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.viewport(0, 0, PW, PH);
        gl.disable(gl.BLEND);
        gl.useProgram(pPlasma);
        quadAttr(aPosP);
        gl.uniform2f(up.res, W, H);
        gl.uniform1f(up.t, tp);
        gl.uniform1f(up.grow, T.grow);
        gl.uniform1f(up.life, T.grow + T.dissolve);
        gl.uniform1f(up.cover, cover);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.disableVertexAttribArray(aPosP);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, W, H);
        gl.enable(gl.BLEND);
        gl.useProgram(pCopy);
        quadAttr(aPosC);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, pTex);
        gl.uniform1i(uc.tex, 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.disableVertexAttribArray(aPosC);
      }

      if (t < T.end) raf = requestAnimationFrame(frame);
      else finish();
    }
    function cleanup() {
      gl.deleteBuffer(quad);
      gl.deleteTexture(tex); gl.deleteTexture(pTex); gl.deleteFramebuffer(fbo);
      gl.deleteProgram(pQuad); gl.deleteProgram(pPlasma); gl.deleteProgram(pCopy);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    }
    function finish() {
      if (stopped) return;
      stopped = true;
      cleanup();
      opts.onDone && opts.onDone();
    }
    // Dibuja ya el primer fotograma (idéntico a la página) para evitar parpadeos.
    frame(performance.now());
    t0 = performance.now();
    return {
      stop() { if (stopped) return; stopped = true; cancelAnimationFrame(raf); cleanup(); }
    };
  }

  window.LiquidFX = { supported, run, timeline: T };
})();
