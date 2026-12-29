# Rediseño de daveluxx.com: estado y traspaso

Actualizado el 29/12/2026. Idioma con Dave: español. El plan general de la web está en `plan.md`.

## Regla
Nada de esto sale en daveluxx.com. Se trabaja en la rama `claude/rediseno-prueba-01`; producción es
`claude/admiring-bardeen-ewuzyl` y no se toca hasta que Dave apruebe un diseño. Las pruebas se le enseñan
como artifact privado.

## Pruebas hechas
| Prueba | Carpeta | Página privada |
|---|---|---|
| 01 | `prototipos/01` | https://claude.ai/artifact/LbvZqjYUQN3iXRg5MmUnY7 |
| 02 (la actual) | `prototipos/02` | https://claude.ai/artifact/YbWj7zR1NX3EpySmN7GuTq |

## Lo que ha pedido Dave
- Referencia de estilo: ouiwill.com (proporciones y velocidad). Que sea moderno, ecléctico, vanguardista y muy profesional.
- Le interesan: imágenes que giran al entrar, imagen a toda pantalla, vídeo que crece al bajar, rejilla con mucho aire.
- Find Yourself manda en la portada. Además: Visuals en la portada, Music y Contacto al final.
- Vídeo en los momentos grandes y foto fija en el resto.
- **Elegido el 29/12/2026: fondo oscuro y entrada líquida al videoclip.** La 02 ya solo tiene eso (la imagen que crece queda
  de reserva para navegadores sin WebGL).

## Medido en la referencia (pantalla de 1440 px)
Márgenes y separación de 20 px; bloques grandes 20:11; parejas 10:11; transiciones de 0,4 a 0,6 s con curva
de arranque y frenada fuertes; el scroll se asienta en unos 0,5 s.

## Idea de la prueba 02: los anchos se reparten
Título y email con letra variable (Archivo) que se ensancha bajo el cursor; Part I/II/III cambian el fondo de la
portada; siete franjas que se abren; Part II cortada en dos y Part III en tres; contacto sobre naranja #ff4a1c.
Efecto líquido acortado a 3,5 s (en la web actual, 6,6 s).

## Clips de Artgrid (siguiente paso)
Carpeta privada "artgrid" en el Drive de Dave. Son todos, o casi todos, de **Part II** (aún sin terminar) y se usan
**solo como ejemplo**. No importa que falten algunos de la lista original.

| Clip en Drive | Hueco en `02/media/clips/` |
|---|---|
| 6564693 bailarina bajo el agua | `agua` |
| 6338697 tela, danza | `tela` |
| 6512760 bailarina, proyector | `proyector` |
| 51471 televisión con nieve | `tele` |
| 603797 ojo que se abre | `ojo` |
| 760352 llamas (nuevo) | propuesta: `abertura` |
| 693785 sol, espacio (nuevo) | propuesta: `nube` |

- **Bloqueo:** el conector de Drive solo baja archivos de menos de 10 MB y estos pesan entre 40 y 275 MB. Se le ha pedido
  a Dave que suba versiones ligeras a la misma carpeta: 8 a 10 s, 1280 x 720, H.264, unos 6000 kbps, sin audio.
- Comprobado el 29/12/2026 a las 16:41 UTC: en la carpeta siguen solo los siete originales pesados; las ligeras no han llegado
  (ni están en otra carpeta del Drive).
- Al llegar: sustituir cada `<hueco>.mp4` y su `<hueco>.jpg` (primer fotograma). Actualizar los nombres en `scenes` (`02/site.js`)
  y repasar los repartos: Part III usa ahora `agua`, y Visuals usa `ojo`, `tele` y `proyector`.
- **No subir los clips a este repositorio: es público.** Solo en el artifact privado.
- Sin confirmar: si la licencia permite sacar fotogramas sueltos. Preguntar a Artgrid antes de publicar la web.

Las escenas actuales de `02/media/clips` son provisionales, generadas con código; no son de Artgrid.

## Pendiente de Dave
- Versiones ligeras de los clips.
- Si se puede enseñar algo de Part II antes de su estreno.
- Logo en SVG (el PNG actual mide 367 x 50 y se ve borroso en grande).
- Probar la 02 en un móvil real: solo se ha probado con navegador automático (1440 x 810 y 390 x 844).
