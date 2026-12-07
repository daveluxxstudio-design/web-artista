# Plan — daveluxx.com

Documento de traspaso: qué es el proyecto, qué se decidió, en qué punto está y qué falta.
Idioma de trabajo con el cliente (Dave Luxx): **español**.

## 1. Qué es

Web de artista de **Dave Luxx** (Artist · Music Producer · Sound Engineer). Minimalista, muy visual y profesional (nivel Awwwards).
Portada centrada en el lanzamiento **Find Yourself** en tres partes.

- Repositorio: `daveluxxstudio-design/web-artista` (público). Rama de trabajo: `claude/admiring-bardeen-ewuzyl`.
- Vista previa (GitHub Pages, publicada desde esa rama): https://daveluxxstudio-design.github.io/web-artista/
- Dominio final: **daveluxx.com** (de Dave, en Hostinger; tiene una web de Hostinger que se eliminará).
- Stack: HTML + CSS + JS sin dependencias ni compilación. Efecto en WebGL hecho a mano.

## 2. Decisiones tomadas con el cliente

| Tema | Decisión |
|---|---|
| Diseño base | Su maqueta "dave-luxx-v14-editorial": fondo #12191b, "FIND" relleno + "YOURSELF" en contorno, foto luna a la derecha con marco desplazado, fila PART. I / II / III |
| Tipografía | Libertad dada → **Inter Tight** estática (400/500/600/700) auto-alojada. El contorno usa `paint-order: stroke fill` con trazo 2px y relleno color fondo (evita líneas internas de contornos superpuestos) |
| PART. I | Clic → efecto **licuar → explotar → disolver** de toda la pantalla → videoclip de YouTube a pantalla completa |
| Vídeo Part I | YouTube ID **FT1fv6r9qnA** (corregido; el anterior PztCrDT-lzA era erróneo) |
| PART. II / III | Sin enlace aún → al pasar el ratón muestra "PRÓXIMAMENTE / BIENTÔT" (opción a). Part II se activa poniendo su ID; admite `releaseAt` para activarse a una hora |
| Estilo del efecto | Líquido/tinta; se ven los elementos de la web licuándose; luego explosión; cinematográfico |
| Sonido del efecto | **No** |
| Al salir (ESC / ✕) | Fundido elegante a la portada |
| Al terminar el vídeo | Vuelve sola a la portada |
| Durante el vídeo | ✕ Cerrar + enlaces "Escuchar en Spotify / Qobuz" (pendientes) |
| Menú | Solo **Visuales** y **Contacto** (páginas aparte) + selector **ES / FR**. Music y Studio eliminados |
| Idiomas | Español y francés; se detecta el idioma del navegador (fr → FR, resto → ES). "Artist · Music Producer · Sound Engineer" se queda en inglés |
| Visuales | Teasers y trabajos audiovisuales (YouTube). De momento incluye el videoclip de Part I (se puede quitar) |
| Contacto | Email info@daveluxx.com (lo crea en Hostinger), Instagram, Facebook, formulario |
| Redes | Spotify, Instagram, YouTube, TikTok, Qobuz, Facebook |
| Analytics | Google Analytics **G-4LB7SFST62**, con aviso de cookies (RGPD) que pide consentimiento antes de cargarlo |
| Hosting | GitHub Pages + dominio daveluxx.com |
| Móvil | Efecto en versión más ligera (OK del cliente) |
| Animación de entrada | Sí (hecha) |
| Hover con pista visual / portada distinta por parte | Por ahora no |
| Fecha límite | Ninguna |

## 3. Estado actual (hecho)

- `index.html` portada + animación de entrada + efecto + reproductor YouTube (IFrame API, youtube-nocookie, se precarga tras la entrada; si el navegador bloquea el sonido sale "Activar sonido").
- `visuals/`, `contact/`, `404.html`, favicon (luna), imagen OG, `.nojekyll`.
- Efecto (`assets/js/liquid.js`), duración **8,6 s** (tiempos en la constante `T` al principio del archivo):
  - Licuado 0–2,6 s (onda desde el clic, goteo por columnas, flujo de ruido "domain-warped"; se intensifica poco a poco). La página se sigue licuando bajo el plasma.
  - **Sin fundido a negro** (quitado a petición del cliente).
  - Plasma 2,6–5,6 s: bola de plasma desde el **centro de la pantalla** que crece 3 s sobre la página licuada; la página se apaga solo donde la cubre la bola (`uBall`). **Sin rayos** ("solo plasma").
  - Disipación 5,6–8,6 s: el fondo se abre en agujeros orgánicos y el plasma se deshace en jirones; aparece el vídeo detrás.
  - **Música/vídeo:** empiezan desde el principio al aparecer el videoclip (`onReveal`, ~5,4 s). En táctil, el toque solo pone el vídeo en marcha **en silencio y lo pausa** al instante (`primePlayback`) para que el móvil permita luego el sonido; así no se oye empezar–parar–empezar. Si aun así el navegador bloquea el sonido, sale "Activar sonido".
- `assets/js/snapshot.js`: dibuja en canvas los elementos con `data-snap` (box/img/svg/text) para que el efecto deforme una copia exacta de la página. Cualquier elemento nuevo visible en la portada debe llevar `data-snap`.
- Todo lo editable está en `assets/js/config.js`; textos en `assets/js/i18n.js`.

## 4. Siguiente paso inmediato

Efecto de plasma hecho con código (opción B), a partir de las capturas del vídeo de referencia (https://vimeo.com/94216941). Se recrea el estilo, no el vídeo.
- 7/12/2026, v1: plasma sobre la explosión desde el botón PART. I, con rayos cian.
- 7/12/2026, v2: licuado 2,5 s → fundido a negro 0,5 s → plasma desde el centro creciendo 3 s, sin rayos → disipación de 3 s.
- 7/12/2026, v3 (petición del cliente): sin fundido a negro; la bola nace a los 2,6 s sobre la página que se licúa; la música empieza solo con el videoclip (antes en móvil empezaba, paraba y volvía a empezar).
- Shader `FRAG_PLASMA`: tamaño/velocidad (`R`), filamentos (`pink`), humo (`violet`), colores en `vec3 e = ...`, disipación (`env`).

**Siguiente:** que Dave revise la v3 en la vista previa y diga qué ajustar.

## 5. Pendiente del cliente

- [x] Capturas del vídeo de plasma de referencia.
- [ ] Dar su opinión sobre la v3 del efecto (licuado → plasma → vídeo) y el arranque de la música.
- [ ] Enlaces de Part I en Spotify y Qobuz (`tracks.I.listen`).
- [ ] Perfiles: Spotify, Instagram, Facebook, TikTok, YouTube, Qobuz (`socials`).
- [ ] Clave de **web3forms.com** para el formulario (`web3formsKey`), registrada con info@daveluxx.com. Sin clave, el formulario abre el programa de correo (mailto).
- [ ] Enlaces de YouTube de sus teasers para Visuales.
- [ ] Enlace de Part II cuando salga (y si quiere, fecha/hora de estreno).
- [ ] (Opcional) Logo en SVG/PNG transparente original; el actual se generó desde un PNG negro sobre blanco.
- [ ] Revisar las traducciones al francés.
- [ ] Decidir si el menú va traducido (actual: "Visuales/Contacto", "Visuels/Contact") o en inglés "VISUALS / CONTACT" como en su maqueta.

## 6. Pendiente técnico / para la puesta en producción

- [ ] Probar con YouTube real (en el entorno de Claude YouTube está bloqueado; se probó con un reproductor simulado). Comprobar el sonido al explotar en ordenador y móvil.
- [ ] Al publicar en daveluxx.com: crear `CNAME` con `daveluxx.com` (se quitó para poder previsualizar en github.io), pasar a `main` o configurar Pages, configurar DNS en Hostinger (registros A de GitHub Pages 185.199.108–111.153 + CNAME `www` → daveluxxstudio-design.github.io), activar "Enforce HTTPS". No tocar los registros MX (correo).
- [ ] `404.html` usa rutas absolutas `/assets/...`: funciona en daveluxx.com, no en la vista previa de github.io/web-artista.
- [ ] Textos legales (aviso legal / política de privacidad) recomendables en España/Francia por el formulario y Analytics.
- [ ] Conocido: si el foco está dentro del iframe de YouTube, ESC no llega a la página (la ✕ siempre funciona).

## 7. Cómo probar el efecto (para Claude)

- Servidor local: `python3 -m http.server 8765 --bind 127.0.0.1` desde la raíz del repositorio.
- `tools/frames.js [d|m]`: Playwright con reloj virtual (sustituye `performance.now` y `requestAnimationFrame`) y YouTube simulado; captura fotogramas del efecto en `/tmp/dl-shots/` (opcional: tiempos en segundos separados por comas como 2.º argumento, p. ej. `node tools/frames.js d 1.35,1.9,2.5`). Luego `python3 tools/sheet.py d` monta una hoja de contacto.
- `tools/pages.js`: capturas de Visuales/Contacto/404 en escritorio (ES) y móvil (FR).
- Chromium necesita `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader` para WebGL.
