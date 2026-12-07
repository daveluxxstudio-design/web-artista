/* Textos ES / FR. Los elementos con data-i18n="clave" se traducen solos. */
(function () {
  const T = {
    es: {
      'meta.home': 'Dave Luxx — Find Yourself',
      'meta.visuals': 'Visuales — Dave Luxx',
      'meta.contact': 'Contacto — Dave Luxx',
      'meta.desc': 'Dave Luxx — artista, productor musical e ingeniero de sonido. Find Yourself, Part. I.',
      'nav.visuals': 'Visuales',
      'nav.contact': 'Contacto',
      'nav.home': 'Inicio',
      'soon': 'Próximamente',
      'close': 'Cerrar',
      'listen': 'Escuchar en',
      'unmute': 'Activar sonido',
      'play': 'Reproducir',
      'visuals.title': 'Visuales',
      'visuals.lead': 'Teasers, videoclips y trabajo audiovisual.',
      'visuals.empty': 'Nuevos trabajos muy pronto.',
      'contact.title': 'Contacto',
      'contact.lead': 'Colaboraciones, producción, prensa o cualquier otra cosa: escríbeme.',
      'contact.email': 'Email',
      'contact.follow': 'Sígueme',
      'form.name': 'Nombre',
      'form.email': 'Email',
      'form.message': 'Mensaje',
      'form.send': 'Enviar',
      'form.sending': 'Enviando…',
      'form.ok': 'Gracias, mensaje enviado. Te responderé pronto.',
      'form.err': 'No se pudo enviar. Escríbeme directamente a',
      'form.mailto': 'Se abrirá tu programa de correo para enviar el mensaje.',
      'consent.text': 'Uso cookies de análisis (Google Analytics) para saber cuánta gente visita la web. ¿Lo permites?',
      'consent.yes': 'Aceptar',
      'consent.no': 'Rechazar',
      'notfound': 'Esta página no existe.',
      'back': 'Volver al inicio'
    },
    fr: {
      'meta.home': 'Dave Luxx — Find Yourself',
      'meta.visuals': 'Visuels — Dave Luxx',
      'meta.contact': 'Contact — Dave Luxx',
      'meta.desc': 'Dave Luxx — artiste, producteur et ingénieur du son. Find Yourself, Part. I.',
      'nav.visuals': 'Visuels',
      'nav.contact': 'Contact',
      'nav.home': 'Accueil',
      'soon': 'Bientôt',
      'close': 'Fermer',
      'listen': 'Écouter sur',
      'unmute': 'Activer le son',
      'play': 'Lire',
      'visuals.title': 'Visuels',
      'visuals.lead': 'Teasers, clips et travail audiovisuel.',
      'visuals.empty': 'De nouveaux projets très bientôt.',
      'contact.title': 'Contact',
      'contact.lead': 'Collaborations, production, presse ou autre : écrivez-moi.',
      'contact.email': 'Email',
      'contact.follow': 'Suivez-moi',
      'form.name': 'Nom',
      'form.email': 'Email',
      'form.message': 'Message',
      'form.send': 'Envoyer',
      'form.sending': 'Envoi…',
      'form.ok': 'Merci, message envoyé. Je vous réponds très vite.',
      'form.err': "L'envoi a échoué. Écrivez-moi directement à",
      'form.mailto': 'Votre logiciel de messagerie va s’ouvrir pour envoyer le message.',
      'consent.text': "J'utilise des cookies de mesure d'audience (Google Analytics) pour savoir combien de personnes visitent le site. Vous acceptez ?",
      'consent.yes': 'Accepter',
      'consent.no': 'Refuser',
      'notfound': "Cette page n'existe pas.",
      'back': "Retour à l'accueil"
    }
  };

  function detect() {
    try { const s = localStorage.getItem('lang'); if (s === 'es' || s === 'fr') return s; } catch (e) {}
    const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'es'];
    for (const l of langs) {
      const p = String(l).toLowerCase().slice(0, 2);
      if (p === 'fr') return 'fr';
      if (p === 'es') return 'es';
    }
    return 'es';
  }

  const I18N = {
    lang: detect(),
    t(key) { return (T[this.lang] && T[this.lang][key]) || T.es[key] || key; },
    apply(root) {
      const r = root || document;
      document.documentElement.lang = this.lang;
      r.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = this.t(el.dataset.i18n); });
      r.querySelectorAll('[data-i18n-attr]').forEach(el => {
        el.dataset.i18nAttr.split(',').forEach(pair => {
          const [attr, key] = pair.split(':');
          el.setAttribute(attr.trim(), this.t(key.trim()));
        });
      });
      const tk = document.body && document.body.dataset.titleKey;
      if (tk) document.title = this.t(tk);
      const md = document.querySelector('meta[name="description"]');
      if (md) md.setAttribute('content', this.t('meta.desc'));
      document.querySelectorAll('[data-lang]').forEach(b => {
        const on = b.dataset.lang === this.lang;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      document.dispatchEvent(new CustomEvent('langchange', { detail: this.lang }));
    },
    set(lang) {
      if (lang !== 'es' && lang !== 'fr') return;
      this.lang = lang;
      try { localStorage.setItem('lang', lang); } catch (e) {}
      this.apply();
    }
  };
  document.documentElement.lang = I18N.lang;
  window.I18N = I18N;
})();
