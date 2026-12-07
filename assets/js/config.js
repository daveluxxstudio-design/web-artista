/*
 * ─────────────────────────────────────────────────────────────
 *  CONFIGURACIÓN DE LA WEB — todo lo editable está aquí.
 *  Deja un campo vacío ('') para que no aparezca en la web.
 * ─────────────────────────────────────────────────────────────
 */
window.SITE = {
  /* Google Analytics 4: ID de medición, empieza por "G-". Vacío = sin Analytics ni aviso de cookies. */
  gaId: 'G-4LB7SFST62',

  /* Email público de contacto */
  email: 'info@daveluxx.com',

  /* Formulario: clave de acceso de web3forms.com (gratis). Vacío = el formulario abre el programa de correo. */
  web3formsKey: '',

  /* Redes y plataformas (perfil del artista) */
  socials: {
    spotify:   '',
    instagram: '',
    facebook:  '',
    tiktok:    '',
    youtube:   '',
    qobuz:     ''
  },

  /*
   * Find Yourself.
   * youtube: ID del vídeo (lo que va después de "watch?v=").
   * releaseAt: opcional, fecha/hora de estreno, p. ej. '2027-01-15T18:00:00+01:00'.
   *            Antes de esa hora sale "Próximamente" aunque ya esté el ID puesto.
   * listen: enlaces "Escuchar en …" que aparecen mientras se ve el videoclip.
   */
  tracks: {
    I:   { youtube: 'PztCrDT-lzA', releaseAt: '', listen: { Spotify: '', Qobuz: '' } },
    II:  { youtube: '',            releaseAt: '', listen: { Spotify: '', Qobuz: '' } },
    III: { youtube: '',            releaseAt: '', listen: { Spotify: '', Qobuz: '' } }
  },

  /* Visuals: trabajos audiovisuales (YouTube). El primero de la lista sale primero. */
  visuals: [
    { youtube: 'PztCrDT-lzA', title: 'Find Yourself — Part. I', year: '2026', kind: { es: 'Videoclip', fr: 'Clip' } }
  ]
};
