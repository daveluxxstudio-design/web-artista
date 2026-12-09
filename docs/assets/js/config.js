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
  web3formsKey: 'fe5a7e78-d9c4-464f-abd7-9e4c386a7d70',

  /* Redes y plataformas (perfil del artista) */
  socials: {
    spotify:   'https://open.spotify.com/artist/2Z2d63JvxqFrLA74XohiTU',
    instagram: 'https://www.instagram.com/daveluxx/',
    facebook:  'https://www.facebook.com/DaveLuxx/',
    tiktok:    'https://www.tiktok.com/@daveluxx',
    youtube:   'https://www.youtube.com/@daveluxx',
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
    I:   { youtube: 'FT1fv6r9qnA', releaseAt: '', listen: { Spotify: 'https://open.spotify.com/track/1q3smR29ZIkJgTtKOH427N', Qobuz: '' } },
    II:  { youtube: '',            releaseAt: '', listen: { Spotify: '', Qobuz: '' } },
    III: { youtube: '',            releaseAt: '', listen: { Spotify: '', Qobuz: '' } }
  },

  /* Visuals: trabajos audiovisuales (YouTube). El primero de la lista sale primero. */
  visuals: [
    { youtube: 'FT1fv6r9qnA', title: 'Find Yourself — Part. I', year: '2026', kind: { es: 'Videoclip', fr: 'Clip' } },
    { youtube: 'E7kdaTAVVTw', title: 'Teaser 1', year: '', kind: 'Teaser' },
    { youtube: 'PztCrDT-lzA', title: 'Teaser 2', year: '', kind: 'Teaser' }
  ]
};
