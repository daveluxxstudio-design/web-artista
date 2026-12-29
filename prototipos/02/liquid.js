/*
 * Efecto de transición de la portada al videoclip, en WebGL (6,6 s):
 *
 *  0,0–2,6 s  Licuado:    la imagen de la página se deforma como tinta en agua,
 *                         ondula desde el punto de clic y gotea hacia abajo.
 *  2,6 s      Empieza el videoclip (onReveal).
 *  2,6–4,8 s  El licuado se deshace en agujeros orgánicos desde el clic.
 *  2,6–6,6 s  Fundido de cine desde negro: el vídeo aparece detrás.
 *
 * window.LiquidFX.run({ canvas, source, origin:{x,y}, lite, onReveal, onDone })
 *   Los tiempos están en T (window.LiquidFX.timeline).
 */
(function () {
  const T = { liquid: 1.5, dissolve: 1.3, fade: 2.0 };  // prueba 02: más rápido (en la web actual 2.6 / 2.2 / 4.0)
  T.reveal = T.liquid;                                  // 2,6 s: arranca el vídeo
  T.end = T.reveal + Math.max(T.dissolve, T.fade);      // 6,6 s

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
uniform vec4 uTl;   // x: fin del licuado, y: duración de la disolución, z: duración del fundido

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
  float D = clamp((t - uTl.x) / uTl.y, 0.0, 1.0);   // disolución del licuado
  float F = clamp((t - uTl.x) / uTl.z, 0.0, 1.0);   // fundido desde negro

  float L = smoothstep(0.0, uTl.x*0.85, t);          // licuado progresivo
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
  float drip = pow(Lr, 2.0) * (0.03 + 0.34*pow(colN,2.2) + 0.06*colN2) + D*D*0.15*colN;

  // Ondas concéntricas
  float ripple = sin(r*34.0 - t*10.0) * exp(-r*2.2) * Lr * 0.014;

  vec2 s = uv;
  s += w * (0.13*Lr + 0.12*L2 + 0.08*D);
  s.y += drip;
  s += dirUv * ripple;

  // Separación cromática (los colores "sangran" como tinta)
  float ca = 0.0015*Lr + 0.002*L2;
  vec2 off = (w*3.0 + dirUv*0.6) * ca;
  vec3 col;
  col.r = sampleTex(s + off).r;
  col.g = sampleTex(s).g;
  col.b = sampleTex(s - off).b;

  // Brillo húmedo y vetas de tinta
  float streak = fbm(s*vec2(3.0,14.0) + t*0.35);
  col *= 1.0 + (streak - 0.5) * 0.45 * Lr;
  float sheen = pow(max(0.0, w.x + w.y + 0.25), 3.0);
  col += sheen * 0.35 * Lr;

  // El licuado se deshace en agujeros orgánicos que nacen en el clic
  float a = 1.0;
  if (D > 0.0) {
    float n = fbm(vec2(uv.x*aspect, uv.y)*3.2 + w*1.6 + t*0.12);
    float edge = n - (0.1 + D*1.15 - r*0.25);
    a = smoothstep(0.0, 0.03, edge);
    col *= mix(1.0, 0.25, smoothstep(0.08, 0.0, edge));   // borde de tinta oscuro
    col *= 1.0 - 0.45*D;                                  // se apaga mientras se va
    a *= 1.0 - smoothstep(0.85, 1.0, D);
  }

  // Fundido de cine: negro que se abre despacio al principio y suave al final
  float e = 0.5 - 0.5*cos(3.14159265*F);
  float black = 1.0 - pow(e, 1.35);

  // Página (premultiplicada) sobre un velo negro
  gl_FragColor = vec4(col*a, a + (1.0 - a)*black);
}`;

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
    const pQuad = program(gl, VERT_QUAD, FRAG_QUAD.replace('OCTAVES', lite ? '3' : '5'));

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

    const origin = { x: opts.origin.x / (W / dpr), y: 1 - opts.origin.y / (H / dpr) };
    const bgc = opts.bg || [18 / 255, 25 / 255, 27 / 255];
    const U = (n) => gl.getUniformLocation(pQuad, n);
    const uq = { tex: U('uTex'), res: U('uRes'), origin: U('uOrigin'), time: U('uTime'), bg: U('uBg'), tl: U('uTl') };
    const aPos = gl.getAttribLocation(pQuad, 'aPos');

    gl.disable(gl.BLEND);
    gl.viewport(0, 0, W, H);
    gl.useProgram(pQuad);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(uq.tex, 0);
    gl.uniform2f(uq.res, W, H);
    gl.uniform2f(uq.origin, origin.x, origin.y);
    gl.uniform3f(uq.bg, bgc[0], bgc[1], bgc[2]);
    gl.uniform4f(uq.tl, T.liquid, T.dissolve, T.fade, 0);

    let t0 = null, revealed = false, stopped = false, raf = 0;

    function frame(now) {
      if (stopped) return;
      if (t0 === null) t0 = now;
      const t = (now - t0) / 1000;
      if (!revealed && t >= T.reveal) { revealed = true; opts.onReveal && opts.onReveal(); }
      gl.uniform1f(uq.time, t);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (t < T.end) raf = requestAnimationFrame(frame);
      else finish();
    }
    function cleanup() {
      gl.disableVertexAttribArray(aPos);
      gl.deleteBuffer(quad);
      gl.deleteTexture(tex);
      gl.deleteProgram(pQuad);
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
