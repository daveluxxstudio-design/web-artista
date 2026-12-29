# Plan — daveluxx.com

Documento de traspaso: qué es el proyecto, qué se decidió, en qué punto está y qué falta.
Idioma de trabajo con el cliente (Dave Luxx): **español**.

## 1. Qué es

Web de artista de **Dave Luxx** (Artist · Music Producer · Sound Engineer). Minimalista, muy visual y profesional (nivel Awwwards).
Portada centrada en el lanzamiento **Find Yourself** en tres partes.

- Repositorio: `daveluxxstudio-design/web-artista` (público). Rama de trabajo: `claude/admiring-bardeen-ewuzyl`.
- Web publicada: **https://daveluxx.com** (GitHub Pages desde esa rama; la antigua dirección github.io/web-artista redirige aquí).
- Dominio final: **daveluxx.com** (de Dave, en Hostinger; la web antigua de Hostinger ya está borrada).
- Stack: HTML + CSS + JS sin dependencias ni compilación. Efecto en WebGL hecho a mano.
- **La web está en `docs/`** (GitHub Pages publica solo esa carpeta). `plan.md`, `README.md` y `tools/` quedan fuera y no se ven en daveluxx.com (sí en GitHub: el repo es público). Todas las rutas de archivos de este plan son dentro de `docs/`.

## ⚠ Regla de trabajo (desde el 9/12/2026)

La rama `claude/admiring-bardeen-ewuzyl` es **producción**: GitHub Pages publica su carpeta `docs/` en https://daveluxx.com y cada push sale en directo en 1–2 min.
- Arreglos pequeños de la web actual: en esta rama.
- **Pruebas o rediseños: nunca en esta rama.** Hacerlos en otra rama (p. ej. `claude/rediseno-…`) y enseñarlos con capturas o como artifact privado. Solo cuando Dave los apruebe, se pasan a esta rama.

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
| Menú | Solo **VISUALS** y **CONTACT** (páginas aparte), **en inglés en los dos idiomas** (decidido 9/12/2026; también los títulos de esas páginas) + selector **ES / FR**. Music y Studio eliminados |
| Idiomas | Español y francés; se detecta el idioma del navegador (fr → FR, resto → ES). "Artist · Music Producer · Sound Engineer" se queda en inglés |
| Visuales | Teasers y trabajos audiovisuales (YouTube). De momento incluye el videoclip de Part I (se puede quitar) |
| Contacto | Email info@daveluxx.com (lo crea en Hostinger), Instagram, Facebook, formulario |
| Redes | Spotify, Instagram, Facebook, TikTok, YouTube (salen en Contacto). Qobuz no (al cliente le da igual) |
| Analytics | Google Analytics **G-4LB7SFST62**, con aviso de cookies (RGPD) que pide consentimiento antes de cargarlo |
| Hosting | GitHub Pages + dominio daveluxx.com |
| Móvil | Efecto en versión más ligera (OK del cliente) |
| Animación de entrada | Sí (hecha) |
| Hover con pista visual / portada distinta por parte | Por ahora no |
| Fecha límite | Ninguna |

## 3. Estado actual (hecho)

- `index.html` portada + animación de entrada + efecto + reproductor YouTube (IFrame API, youtube-nocookie, se precarga tras la entrada; si el navegador bloquea el sonido sale "Activar sonido").
- `visuals/`, `contact/`, `404.html`, favicon (luna), imagen OG, `.nojekyll`.
- Efecto (`assets/js/liquid.js`), duración **6,6 s** (tiempos en la constante `T` al principio del archivo):
  - Licuado 0–2,6 s (onda desde el clic, goteo por columnas, flujo de ruido "domain-warped"; se intensifica poco a poco).
  - A los 2,6 s **arranca el videoclip con su sonido** (`onReveal`).
  - 2,6–4,8 s: el licuado se deshace en agujeros orgánicos desde el clic (y se va apagando).
  - 2,6–6,6 s: **fundido de cine desde negro** (4 s; antes 3 s) (curva coseno, arranque y final suaves) con el que aparece el vídeo detrás.
  - **Sin plasma ni fundido a negro previo** (el cliente los quitó el 8/12/2026).
  - **Música/vídeo:** en táctil, el toque solo pone el vídeo en marcha **en silencio y lo pausa** al instante (`primePlayback`) para que el móvil permita luego el sonido. Si aun así el navegador lo bloquea, sale "Activar sonido".
- `assets/js/snapshot.js`: dibuja en canvas los elementos con `data-snap` (box/img/svg/text) para que el efecto deforme una copia exacta de la página. Cualquier elemento nuevo visible en la portada debe llevar `data-snap`.
- Todo lo editable está en `assets/js/config.js`; textos en `assets/js/i18n.js`.

## 4. Siguiente paso inmediato

Historia del efecto de transición:
- 7/12/2026: se probó una "explosión de plasma" hecha con código (opción B, inspirada en https://vimeo.com/94216941), en tres versiones.
- 8/12/2026: el cliente **quitó el plasma**. Versión actual: licuado 2,6 s → arranca el tema → el licuado se deshace mientras el vídeo entra con un fundido de cine desde negro (4 s desde el 8/12/2026; antes 3 s).
- El código del plasma sigue en el historial de git (commit "Efecto v3…") por si se quiere recuperar.

**Siguiente:** que Dave revise esta versión en la vista previa (y el arranque de la música en su móvil).

## 5. Pendiente del cliente

Hecho el 9/12/2026 (en `assets/js/config.js`):
- Email **info@daveluxx.com**.
- Clave de **web3forms** puesta (`web3formsKey`); el formulario ya envía directamente a info@daveluxx.com. Al registrarla puso la página daveluxx.com/contact.
- Perfiles: Spotify, Instagram, Facebook, TikTok, YouTube. Qobuz no se pone.
- Formulario probado por el cliente: funciona (9/12/2026).
- Spotify de Part I en `tracks.I.listen` (Qobuz vacío → no sale).
- Visuales: videoclip Part I + Teaser 1 (`E7kdaTAVVTw`) + Teaser 2 (`PztCrDT-lzA`). Títulos provisionales "Teaser 1/2", sin año.
- Francés: "Bientôt" → **"Prochainement"**.
- Logo: se queda el actual. Textos legales: **no** (decisión del cliente: no tiene CIF y es web de artista).

Pendiente:
- [ ] Títulos reales (y año) de los dos teasers, si quiere algo más que "Teaser 1/2".
- [x] Confirmado que ya no aparece un fotograma suelto a mitad del licuado (avisó el 9/12/2026; causa probable: el reproductor era visible bajo el lienzo y en móvil el vídeo arranca un instante en silencio; ahora `.player.is-open` se pone en `onReveal`). Si sigue: preguntar en qué dispositivo/navegador y qué se ve en ese fotograma.
- [ ] Enlace de Part II cuando salga (y si quiere, fecha/hora de estreno).
- [x] Publicada en daveluxx.com (9/12/2026) — ver sección 6.

## 6. Pendiente técnico / para la puesta en producción

- [ ] Probar con YouTube real (en el entorno de Claude YouTube está bloqueado; se probó con un reproductor simulado). Comprobar el sonido al explotar en ordenador y móvil.
- [x] **Publicada en https://daveluxx.com** (9/12/2026). GitHub Pages publica desde la rama `claude/admiring-bardeen-ewuzyl` (rama por defecto del repo) con `CNAME` = daveluxx.com; DNS check en verde y "Enforce HTTPS" marcado.
  - DNS en Hostinger (nameservers ns1/ns2.dns-parking.com): 4 registros A `@` → 185.199.108–111.153, CNAME `www` → daveluxxstudio-design.github.io. Se borraron el ALIAS `@` y el CNAME `www` de la web antigua (…cdn.hstgr.net).
  - **No tocar:** registros del correo (MX, TXT spf, _dmarc, hostingermail-*._domainkey, autodiscover, autoconfig) ni los de **backstage.daveluxx.com** (ALIAS `backstage`, CNAME `www.backstage`, A `ftp.backstage`), que es otra web del cliente en Hostinger.
  - [x] Web antigua de daveluxx.com (Creador de IA de Hostinger) borrada el 9/12/2026; todo sigue funcionando. Las demás tarjetas del Creador de IA eran pruebas (direcciones provisionales) y el cliente puede borrarlas. En Hostinger solo debe quedar **backstage.daveluxx.com** (PHP/HTML), que no se toca.
  - [ ] Probar con YouTube real en daveluxx.com (ordenador y móvil): efecto, arranque de la música, "Activar sonido".
  - [ ] (Opcional) Dar de alta la web en Google Search Console y enviar `sitemap.xml`.
- Textos legales: el cliente decidió no ponerlos (9/12/2026).
- [ ] Conocido: si el foco está dentro del iframe de YouTube, ESC no llega a la página (la ✕ siempre funciona).

## 7. Cómo probar el efecto (para Claude)

- Servidor local: `python3 -m http.server 8765 --bind 127.0.0.1 --directory docs` desde la raíz del repositorio.
- `tools/frames.js [d|m]`: Playwright con reloj virtual (sustituye `performance.now` y `requestAnimationFrame`) y YouTube simulado; captura fotogramas del efecto en `/tmp/dl-shots/` (opcional: tiempos en segundos separados por comas como 2.º argumento, p. ej. `node tools/frames.js d 1.35,1.9,2.5`). Luego `python3 tools/sheet.py d` monta una hoja de contacto.
- `tools/pages.js`: capturas de Visuales/Contacto/404 en escritorio (ES) y móvil (FR).
- Chromium necesita `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader` para WebGL.
