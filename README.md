# daveluxx.com

Web oficial de Dave Luxx. HTML + CSS + JavaScript sin dependencias ni compilación: se publica tal cual en GitHub Pages desde la carpeta `docs/` (lo que esté fuera de `docs/`, como `plan.md` o `tools/`, no se publica).

## Estructura

```
docs/                      ← LA WEB (lo único que publica GitHub Pages)
  index.html               Portada (Find Yourself + efecto licuado → videoclip)
  visuals/index.html       Visuals (vídeos de YouTube)
  contact/index.html       Contact (email, redes, formulario)
  404.html                 Página no encontrada
  assets/js/config.js      ← TODO LO EDITABLE: enlaces, vídeos, Analytics, formulario
  assets/js/i18n.js        Textos en español y francés
  assets/js/liquid.js      Efecto WebGL (licuar → fundido de cine al vídeo)
  assets/js/snapshot.js    Captura de la página para el efecto
  assets/css/site.css      Estilos
  CNAME                    daveluxx.com
  robots.txt, sitemap.xml
plan.md                    Notas de trabajo (no se publica)
tools/                     Herramientas de prueba (no se publican)
```

## Cambios habituales (solo `docs/assets/js/config.js`)

- **Publicar Part. II:** pon el ID de YouTube en `tracks.II.youtube`. Opcional: `releaseAt` con fecha y hora de estreno y el botón se activa solo a esa hora.
- **Enlaces "Escuchar en Spotify / Qobuz":** `tracks.I.listen`.
- **Redes (página Contacto):** `socials`.
- **Visuales:** añade objetos a `visuals`.
- **Google Analytics:** pon el ID `G-XXXXXXX` en `gaId` (el aviso de cookies aparece solo).
- **Formulario:** pon la clave de web3forms.com en `web3formsKey`.

## Probar en local

```bash
python3 -m http.server 8000 --directory docs
```
Y abrir http://localhost:8000
