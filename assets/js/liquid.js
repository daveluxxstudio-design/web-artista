/*
 * Efecto "licuar → explotar → revelar" en WebGL.
 *
 *  1. Licuado:   la imagen de la página se deforma como tinta en agua, ondula
 *                desde el punto de clic y gotea hacia abajo.
 *  2. Explosión: el líquido revienta hacia fuera; miles de gotas de tinta
 *                (con los colores reales de la página) salen disparadas.
 *  3. Revelado:  se abren agujeros orgánicos con borde de tinta por los que
 *                aparece lo que hay detrás (el videoclip).
 *
 *  + Plasma:   en la explosión nace una bola de plasma magenta (filamentos,
 *              núcleo con rayos cian, humo violeta) que llena la pantalla y se disipa.
 *
 * window.LiquidFX.run({ canvas, source, origin:{x,y}, duration, onExplode, onDone })
 */
(function () {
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
uniform float uP;
uniform float uTime;
uniform vec3 uBg;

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
  // Línea de tiempo (duración total 5 s): licuado 0–1,5 s · explosión 1,3–2,6 s · disolución 1,5–4,9 s
  float L = smoothstep(0.0, 0.30, uP);          // licuado
  float E = smoothstep(0.26, 0.52, uP);         // explosión
  float R = clamp((uP - 0.27) / 0.72, 0.0, 1.0); // disolución / revelado (lenta y constante)

  vec2 d = uv - uOrigin; d.x *= aspect;
  float r = length(d);
  vec2 dir = d / max(r, 1e-4);
  vec2 dirUv = vec2(dir.x/aspect, dir.y);

  // Flujo de tinta: ruido con "domain warping"
  vec2 q = vec2(fbm(uv*2.4 + vec2(0.0, uTime*0.18)), fbm(uv*2.4 + vec2(5.2,1.3) - uTime*0.15));
  vec2 w = vec2(fbm(uv*3.1 + q*2.2 + vec2(1.7,9.2) + uTime*0.22),
                fbm(uv*3.1 + q*2.2 + vec2(8.3,2.8) - uTime*0.2)) - 0.5;

  // La influencia se propaga desde el clic como una onda
  float reach = smoothstep(r - 0.25, r + 0.15, L*2.6);
  float Lr = L * reach;

  // Goteo: columnas que se derriten hacia abajo a distinta velocidad
  float colN = fbm(vec2(uv.x*7.0, 3.1)) ;
  float colN2 = noise(vec2(uv.x*38.0, 1.7));
  float drip = pow(Lr, 2.0) * (0.03 + 0.30*pow(colN,2.2) + 0.06*colN2);

  // Ondas concéntricas
  float ripple = sin(r*34.0 - uTime*10.0) * exp(-r*2.2) * Lr * (1.0 - E) * 0.014;

  vec2 s = uv;
  s += w * (0.13*Lr + 0.30*E);
  s.y += drip;
  s += dirUv * ripple;

  // Explosión: el contenido sale despedido hacia fuera (se muestrea más cerca del origen)
  // onda expansiva: empuje brusco + fragmentos que viajan a distinta velocidad
  float shock = 1.0 - pow(1.0 - E, 3.0);
  float frag = fbm(uv*vec2(aspect,1.0)*2.6 + 7.0);
  float burst = shock*(0.35 + 1.6*frag*frag);
  s = uOrigin + (s - uOrigin) / (1.0 + burst*1.9);
  s += dirUv * shock * (frag - 0.45) * -0.08;
  // remolino
  float ang = E * 0.55 * (fbm(uv*2.0+3.0)-0.5) * 2.0;
  vec2 so = s - uOrigin; so.x *= aspect;
  so = mat2(cos(ang),-sin(ang),sin(ang),cos(ang)) * so; so.x /= aspect;
  s = uOrigin + so;

  // Separación cromática (los colores "sangran" como tinta)
  float ca = 0.0015*Lr + 0.004*E;
  vec2 off = (w*3.0 + dirUv*0.6) * ca / (1.0 + burst*1.9);
  vec3 col;
  col.r = sampleTex(s + off).r;
  col.g = sampleTex(s).g;
  col.b = sampleTex(s - off).b;

  // Brillo húmedo y vetas de tinta
  float streak = fbm(s*vec2(3.0,14.0) + uTime*0.35);
  col *= 1.0 + (streak - 0.5) * 0.45 * Lr;
  float sheen = pow(max(0.0, w.x + w.y + 0.25), 3.0);
  col += sheen * 0.35 * Lr * (1.0 - E);
  // la tinta restante se oscurece y pierde color mientras se disuelve
  col = mix(col, vec3(dot(col, vec3(0.3,0.5,0.2))) * 0.7, R*0.55);

  // Máscara de revelado: agujeros orgánicos que nacen en el clic
  float n = fbm(vec2(uv.x*aspect, uv.y)*3.2 + w*1.6 + uTime*0.12);
  float front = 0.1 + R*1.15 - r*0.25;
  float edge = n - front;
  float a = smoothstep(0.0, 0.03, edge);
  // borde de tinta oscuro + filo de luz
  float rim = smoothstep(0.10, 0.0, abs(edge)) * (1.0 - R*0.6);
  col = mix(col, col*0.25 + uBg*0.2, rim*0.7*step(0.001,R));
  col += smoothstep(0.015, 0.0, abs(edge-0.02)) * 0.25 * step(0.001,R);
  // atenuación final
  a *= 1.0 - smoothstep(0.9, 1.0, uP);

  gl_FragColor = vec4(col*a, a);
}`;

  const VERT_DROP = `
attribute vec2 aStart;
attribute vec2 aVel;
attribute vec4 aMisc;   // x: tamaño, y: retraso, z: vida, w: semilla
attribute vec3 aColor;
uniform float uT;
uniform float uDpr;
uniform float uAspect;
varying vec3 vColor;
varying float vAlpha;
varying float vSeed;
void main(){
  float t = max(uT - aMisc.y, 0.0);
  float k = 2.4;                                   // rozamiento
  vec2 p = aStart + aVel * (1.0 - exp(-k*t)) / k;
  p.y -= 0.12 * t * t;                             // gravedad
  gl_Position = vec4(p*2.0-1.0, 0.0, 1.0);
  float life = aMisc.z;
  float grow = smoothstep(0.0, 0.12, t);
  float shrink = 1.0 - smoothstep(life*0.45, life, t);
  gl_PointSize = aMisc.x * uDpr * grow * mix(0.35, 1.0, shrink);
  vAlpha = step(0.0001, uT - aMisc.y) * shrink;
  vColor = aColor;
  vSeed = aMisc.w;
}`;

  const FRAG_DROP = `
precision mediump float;
varying vec3 vColor;
varying float vAlpha;
varying float vSeed;
uniform float uHeat;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  // gotas ligeramente irregulares
  float ang = atan(c.y, c.x);
  float rad = 0.44 + 0.025*sin(ang*2.0 + vSeed*6.28) + 0.015*sin(ang*5.0 + vSeed*12.0);
  float d = length(c);
  float a = smoothstep(rad, rad - 0.06, d) * vAlpha;
  vec3 col = vColor * (1.0 + 0.35*smoothstep(0.3, 0.0, length(c - vec2(-0.12, -0.12))));
  // recién salidas de la explosión, las gotas arden en magenta
  col = mix(col, vec3(1.0, 0.45, 0.95), uHeat*0.7) + vec3(0.5,0.1,0.45)*uHeat;
  gl_FragColor = vec4(col*a, a);
}`;


  /* Plasma: bola de energía que nace en el clic, se expande hasta llenar la
     pantalla, se vacía por dentro (rayos cian alrededor de un núcleo oscuro,
     humo violeta) y se disipa en filamentos magenta. Se pinta a media
     resolución y se suma a lo que hay debajo (brillo aditivo). */
  const FRAG_PLASMA = `
precision highp float;
varying vec2 vUv;
uniform vec2 uRes;
uniform vec2 uOrigin;
uniform float uT;      // segundos desde la explosión
uniform float uLife;   // duración del plasma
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
  // el centro se desplaza un poco desde el clic hacia el centro de la pantalla
  vec2 c = mix(uOrigin, vec2(0.5), 0.15 + 0.5*(1.0-exp(-2.0*t)));
  vec2 d = vUv - c; d.x *= aspect;
  float r = length(d);
  vec2 dir = d / max(r, 1e-4);
  float ang = atan(d.y, d.x);

  float env = smoothstep(0.0, 0.05, t) * (1.0 - smoothstep(uLife*0.45, uLife, t));
  float late = smoothstep(0.6, uLife*0.8, t);          // 0 → 1 mientras se disipa

  float sz = min(1.0, aspect*1.4);                     // en vertical (móvil) la bola empieza más pequeña
  float R = sz*(0.03 + 0.42*(1.0 - exp(-2.6*t))) + uCover*0.75*smoothstep(0.5, 3.0, t);    // radio de la bola
  vec2 p = d / R;
  float rn = r / R;

  // torsión lenta (más en el centro) + flujo con domain warping
  float sw = 0.25*t + 0.6*exp(-rn*1.5);
  vec2 pr = mat2(cos(sw),-sin(sw),sin(sw),cos(sw)) * p;
  vec2 q = pr*1.6;
  vec2 w = vec2(fbm(q*1.2 + vec2(0.0, t*0.4)), fbm(q*1.2 + vec2(5.2,1.3) - t*0.35)) - 0.5;
  vec2 q1 = q + w*2.0;
  vec2 w2 = vec2(fbm(q1*2.6 + vec2(2.1, t*0.5)), fbm(q1*2.6 + vec2(7.7, -t*0.45))) - 0.5;   // turbulencia fina
  vec2 q2 = q1 + w2*0.9 - dir*t*0.25;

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
  float hollow = smoothstep(0.1, 1.5, t) * 0.5;
  float shell = smoothstep(hollow*0.45, hollow + 0.3, rn);

  float flash = exp(-t*4.5);
  float core  = exp(-r/(0.025 + 0.3*t)) * 3.0 * flash;
  float white = inside * (1.0 - smoothstep(0.0, 0.8, t)) * (0.6 + 1.6*f1 + 0.8*f2);
  float pink  = inside * shell * (1.4*f1 + 1.1*f2 + 0.6*f3 + 0.1 + 0.25*grain) * (0.12 + 1.8*rim) * (1.0 - 0.45*late);
  pink += smoothstep(b + 0.5, b, rn) * (1.0 - inside) * (f2*1.6 + f1*0.8 + f3*0.6) * (1.0 - 0.4*late);     // jirones fuera del borde
  float smoke = fbm(q2*3.2 - t*0.12 + 4.0);
  float violet = inside * (0.2 + 1.2*smoke*smoke + 1.6*grain + 0.5*f2 + 0.5*f3) * smoothstep(0.05, 0.5, t);

  // rayos cian desde el núcleo (frecuencias enteras: sin costura en el ángulo)
  float rays = pow(0.5+0.5*sin(ang*47.0 + 2.0*sin(ang*7.0) + t*0.8), 10.0)
             + 0.8*pow(0.5+0.5*sin(ang*29.0 - 3.0*sin(ang*5.0) - t*0.6), 14.0);
  float rlen = 0.04 + 0.08*noise(dir*4.0 + 2.0);                       // largo desigual de cada rayo
  float rayZone = smoothstep(0.006, 0.025, rn) * exp(-rn/rlen);
  float cyan = (rays*2.2 + 0.3) * rayZone * smoothstep(0.2, 0.7, t) * (1.0 - 0.5*late) * 1.5;
  float hole = smoothstep(0.03, 0.0, rn*R) * smoothstep(0.25, 0.7, t);

  vec3 e = white*vec3(1.0,0.86,1.0)*2.0
         + core*vec3(1.0,0.95,1.0)
         + pink*vec3(1.0,0.2,0.82)*1.7
         + violet*vec3(0.26,0.10,0.95)*0.85
         + cyan*vec3(0.2,0.78,1.0);
  e += vec3(0.32,0.04,0.38) * exp(-rn*1.1) * 0.55;                         // resplandor
  e *= 1.0 - hole*0.9;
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

  /* Gotas: se reparten sobre la página, con más densidad donde hay contenido */
  function buildDrops(source, origin, count, aspect) {
    const sw = 160, sh = Math.max(1, Math.round(160 / aspect));
    const tmp = document.createElement('canvas');
    tmp.width = sw; tmp.height = sh;
    const tctx = tmp.getContext('2d', { willReadFrequently: true });
    tctx.drawImage(source, 0, 0, sw, sh);
    const px = tctx.getImageData(0, 0, sw, sh).data;
    const bg = [px[0], px[1], px[2]];
    const data = { start: new Float32Array(count * 2), vel: new Float32Array(count * 2), misc: new Float32Array(count * 4), color: new Float32Array(count * 3) };
    let i = 0, guard = 0;
    while (i < count && guard++ < count * 40) {
      const u = Math.random(), v = Math.random();
      const x = Math.min(sw - 1, Math.floor(u * sw)), y = Math.min(sh - 1, Math.floor(v * sh));
      const o = (y * sw + x) * 4;
      const diff = Math.abs(px[o] - bg[0]) + Math.abs(px[o + 1] - bg[1]) + Math.abs(px[o + 2] - bg[2]);
      if (diff < 18 && Math.random() > 0.12) continue;            // poco fondo vacío
      const gu = u, gv = 1 - v;                                   // uv con y hacia arriba
      let dx = (gu - origin.x) * aspect, dy = gv - origin.y;
      const dist = Math.hypot(dx, dy) || 1e-3;
      dx /= dist; dy /= dist;
      const spread = (Math.random() - 0.5) * 0.9;
      const cs = Math.cos(spread), sn = Math.sin(spread);
      const ndx = dx * cs - dy * sn, ndy = dx * sn + dy * cs;
      const speed = (0.7 + Math.random() * 2.1) * (0.6 + 0.7 / (0.35 + dist));
      data.start[i * 2] = gu; data.start[i * 2 + 1] = gv;
      data.vel[i * 2] = ndx * speed / aspect; data.vel[i * 2 + 1] = ndy * speed + 0.25;
      const big = Math.random() < 0.06;
      data.misc[i * 4] = big ? 18 + Math.random() * 26 : 2.5 + Math.pow(Math.random(), 2.2) * 14;   // tamaño px
      data.misc[i * 4 + 1] = dist * 0.22 + Math.random() * 0.08;                                    // retraso
      data.misc[i * 4 + 2] = 1.5 + Math.random() * 1.4;                                             // vida
      data.misc[i * 4 + 3] = Math.random();
      data.color[i * 3] = px[o] / 255; data.color[i * 3 + 1] = px[o + 1] / 255; data.color[i * 3 + 2] = px[o + 2] / 255;
      i++;
    }
    data.count = i;
    return data;
  }

  function run(opts) {
    const canvas = opts.canvas;
    const source = opts.source;
    const dpr = opts.dpr || 1;
    const duration = opts.duration || 5.0;
    const lite = !!opts.lite;
    const W = source.width, H = source.height;
    canvas.width = W; canvas.height = H;
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: false });
    if (!gl) throw new Error('no webgl');

    const pQuad = program(gl, VERT_QUAD, FRAG_QUAD.replace('OCTAVES', lite ? '3' : '5'));
    const pDrop = program(gl, VERT_DROP, FRAG_DROP);
    const pPlasma = program(gl, VERT_QUAD, FRAG_PLASMA.replace('OCTAVES', lite ? '3' : '5'));
    const pCopy = program(gl, VERT_QUAD, FRAG_COPY);

    // textura con la "foto" de la página
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const aspect = W / H;
    const origin = { x: opts.origin.x / (W / dpr), y: 1 - opts.origin.y / (H / dpr) };
    const drops = buildDrops(source, origin, lite ? 2200 : 6500, aspect);
    const mk = (arr) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); return b; };
    const bStart = mk(drops.start), bVel = mk(drops.vel), bMisc = mk(drops.misc), bColor = mk(drops.color);

    const bgc = opts.bg || [18 / 255, 25 / 255, 27 / 255];
    const U = (p, n) => gl.getUniformLocation(p, n);
    const uq = { tex: U(pQuad, 'uTex'), res: U(pQuad, 'uRes'), origin: U(pQuad, 'uOrigin'), p: U(pQuad, 'uP'), time: U(pQuad, 'uTime'), bg: U(pQuad, 'uBg') };
    const ud = { t: U(pDrop, 'uT'), dpr: U(pDrop, 'uDpr'), aspect: U(pDrop, 'uAspect'), heat: U(pDrop, 'uHeat') };
    const up = { res: U(pPlasma, 'uRes'), origin: U(pPlasma, 'uOrigin'), t: U(pPlasma, 'uT'), life: U(pPlasma, 'uLife'), cover: U(pPlasma, 'uCover') };
    const uc = { tex: U(pCopy, 'uTex') };
    const aPos = gl.getAttribLocation(pQuad, 'aPos');
    const aPosP = gl.getAttribLocation(pPlasma, 'aPos');
    const aPosC = gl.getAttribLocation(pCopy, 'aPos');

    // Plasma a media resolución (es suave; ahorra mucha GPU)
    const PS = 0.5;
    const PW = Math.max(2, Math.round(W * PS)), PH = Math.max(2, Math.round(H * PS));
    const pTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, pTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, PW, PH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, pTex, 0);
    const fboOk = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    // distancia (en alturas de pantalla) a la esquina más lejana del centro del plasma
    const cover = Math.max(...[[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => Math.hypot((x - 0.5) * aspect, y - 0.5))) + 0.25;
    const attr = (n) => gl.getAttribLocation(pDrop, n);
    const aStart = attr('aStart'), aVel = attr('aVel'), aMisc = attr('aMisc'), aColor = attr('aColor');

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.viewport(0, 0, W, H);

    const EXPLODE_AT = 0.26;           // fracción de la duración
    const dropsStart = duration * EXPLODE_AT;
    const end = Math.max(duration, dropsStart + 0.3 + 2.9);
    const plasmaLife = duration - dropsStart - 0.1;
    let t0 = null, exploded = false, stopped = false, raf = 0;

    function frame(now) {
      if (stopped) return;
      if (t0 === null) t0 = now;
      const t = (now - t0) / 1000;
      const p = Math.min(t / duration, 1);

      if (!exploded && p >= EXPLODE_AT) { exploded = true; opts.onExplode && opts.onExplode(); }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      if (p < 1) {
        gl.useProgram(pQuad);
        gl.bindBuffer(gl.ARRAY_BUFFER, quad);
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(uq.tex, 0);
        gl.uniform2f(uq.res, W, H);
        gl.uniform2f(uq.origin, origin.x, origin.y);
        gl.uniform1f(uq.p, p);
        gl.uniform1f(uq.time, t);
        gl.uniform3f(uq.bg, bgc[0], bgc[1], bgc[2]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.disableVertexAttribArray(aPos);
      }

      if (t >= dropsStart && drops.count) {
        gl.useProgram(pDrop);
        const bind = (b, loc, n) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0); };
        bind(bStart, aStart, 2); bind(bVel, aVel, 2); bind(bMisc, aMisc, 4); bind(bColor, aColor, 3);
        gl.uniform1f(ud.t, t - dropsStart);
        gl.uniform1f(ud.dpr, dpr);
        gl.uniform1f(ud.aspect, aspect);
        gl.uniform1f(ud.heat, Math.exp(-(t - dropsStart) * 1.6));
        gl.drawArrays(gl.POINTS, 0, drops.count);
        [aStart, aVel, aMisc, aColor].forEach(l => gl.disableVertexAttribArray(l));
      }

      const tp = t - dropsStart;
      if (fboOk && tp >= 0 && tp < plasmaLife) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.viewport(0, 0, PW, PH);
        gl.disable(gl.BLEND);
        gl.useProgram(pPlasma);
        gl.bindBuffer(gl.ARRAY_BUFFER, quad);
        gl.enableVertexAttribArray(aPosP);
        gl.vertexAttribPointer(aPosP, 2, gl.FLOAT, false, 0, 0);
        gl.uniform2f(up.res, W, H);
        gl.uniform2f(up.origin, origin.x, origin.y);
        gl.uniform1f(up.t, tp);
        gl.uniform1f(up.life, plasmaLife);
        gl.uniform1f(up.cover, cover);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.disableVertexAttribArray(aPosP);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, W, H);
        gl.enable(gl.BLEND);
        gl.useProgram(pCopy);
        gl.enableVertexAttribArray(aPosC);
        gl.vertexAttribPointer(aPosC, 2, gl.FLOAT, false, 0, 0);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, pTex);
        gl.uniform1i(uc.tex, 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.disableVertexAttribArray(aPosC);
      }

      if (t < end) raf = requestAnimationFrame(frame);
      else finish();
    }
    function cleanup() {
      [quad, bStart, bVel, bMisc, bColor].forEach(b => gl.deleteBuffer(b));
      gl.deleteTexture(tex); gl.deleteTexture(pTex); gl.deleteFramebuffer(fbo);
      gl.deleteProgram(pQuad); gl.deleteProgram(pDrop); gl.deleteProgram(pPlasma); gl.deleteProgram(pCopy);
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

  window.LiquidFX = { supported, run };
})();
