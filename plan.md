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
- Efecto (`assets/js/liquid.js`), duración **5 s**:
  - Licuado 0–1,5 s (onda desde el clic, goteo por columnas, flujo de ruido "domain-warped").
  - Explosión 1,3–2,6 s (onda expansiva + ~6500 gotas de colores reales de la página; 2200 en móvil).
  - Disolución **lenta y lineal** 1,35–4,9 s (agujeros orgánicos con borde de tinta, desde el clic) → aparece el vídeo detrás. El cliente pidió hacerla más lenta y ya está hecho.
  - El vídeo arranca en el momento de la explosión (`onExplode`); en táctil arranca en el propio toque.
- `assets/js/snapshot.js`: dibuja en canvas los elementos con `data-snap` (box/img/svg/text) para que el efecto deforme una copia exacta de la página. Cualquier elemento nuevo visible en la portada debe llevar `data-snap`.
- Todo lo editable está en `assets/js/config.js`; textos en `assets/js/i18n.js`.

## 4. Siguiente paso inmediato

**Hecho (7/12/2026): efecto de "explosión de plasma" con código (opción B)**, a partir de las capturas de Dave del vídeo de referencia (https://vimeo.com/94216941, desde el s. 13). Se recrea el estilo, no el vídeo.
- `FRAG_PLASMA` en `assets/js/liquid.js`, se pinta a media resolución en un framebuffer y se suma encima (brillo aditivo) desde la explosión (1,3 s) hasta ~4,9 s.
- Secuencia: destello blanco en el clic → bola con borde irregular y filamentos magenta → el interior se vacía: humo violeta-azul granulado, núcleo oscuro con rayos cian cortos → se expande más allá de la pantalla, deja jirones rosas y se disipa sobre el vídeo.
- El centro se desplaza del botón PART. I hacia el centro de la pantalla. En vertical (móvil) la bola empieza más pequeña. Las gotas salen "ardiendo" en magenta y luego recuperan su color.
- Ajustes rápidos dentro del shader: tamaño/velocidad (`R`), largo de los rayos (`rlen`), cantidad de filamentos (`pink`), humo (`violet`), colores en el bloque `vec3 e = ...`.

**Siguiente:** que Dave lo vea en la vista previa y diga qué ajustar (intensidad, colores, duración, más o menos rayos…).
Opción A (descartada por ahora): clip de After Effects/Artlist sobre negro superpuesto con `mix-blend-mode: screen`.

## 5. Pendiente del cliente

- [x] Capturas del vídeo de plasma de referencia.
- [ ] Dar su opinión sobre el efecto de plasma en la vista previa.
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
