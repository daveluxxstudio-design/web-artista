/* Contacto: redes + formulario (web3forms si hay clave; si no, abre el correo). */
(function () {
  const SITE = window.SITE || {};
  const I18N = window.I18N;
  const email = SITE.email || 'info@daveluxx.com';
  const mail = document.getElementById('mail');
  mail.href = 'mailto:' + email;
  mail.textContent = email;

  const names = { spotify: 'Spotify', instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', youtube: 'YouTube', qobuz: 'Qobuz' };
  const list = document.getElementById('socials');
  const s = SITE.socials || {};
  Object.keys(names).forEach(k => {
    if (!s[k]) return;
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = s[k]; a.target = '_blank'; a.rel = 'noopener';
    a.innerHTML = '<span></span><span aria-hidden="true">↗</span>';
    a.firstChild.textContent = names[k];
    li.appendChild(a); list.appendChild(li);
  });
  document.getElementById('socials-wrap').hidden = !list.children.length;

  const form = document.getElementById('form');
  const msg = document.getElementById('form-msg');
  const btn = form.querySelector('.send');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form));
    if (data.botcheck) return;
    if (!SITE.web3formsKey) {
      msg.textContent = I18N.t('form.mailto');
      const body = data.message + '\n\n— ' + data.name + ' <' + data.email + '>';
      location.href = 'mailto:' + email + '?subject=' + encodeURIComponent('Web — ' + data.name) + '&body=' + encodeURIComponent(body);
      return;
    }
    btn.disabled = true;
    const label = btn.querySelector('span');
    label.textContent = I18N.t('form.sending');
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: SITE.web3formsKey, subject: 'daveluxx.com — ' + data.name, from_name: 'daveluxx.com', name: data.name, email: data.email, message: data.message, botcheck: '' })
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || j.success === false) throw new Error('send');
      form.reset();
      msg.textContent = I18N.t('form.ok');
    } catch (err) {
      msg.textContent = I18N.t('form.err') + ' ' + email;
    } finally {
      btn.disabled = false;
      label.textContent = I18N.t('form.send');
    }
  });
})();
