{
  // Paste the deployed Google Apps Script web app URL here to save enquiries to Sheets.
  const FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxezY9lo5mZDDZNmI6EVDHjQ4Id0LHS4gZHdIuxBKiFhZXS3Ig-FjprI1a1wzZya0ffig/exec';
  const EMAIL = 'info@onexadvisors.com', WA = '971500005499';

  document.querySelectorAll('.menu').forEach(b => {
    const n = b.nextElementSibling;
    const set = open => { n.classList.toggle('open', open); b.setAttribute('aria-expanded', open); };
    b.addEventListener('click', () => set(!n.classList.contains('open')));
    n.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && n.classList.contains('open')) { set(false); b.focus(); } });
  });

  document.querySelectorAll('.tabs').forEach(t => {
    const tabs = [...t.querySelectorAll('[role=tab]')], panels = [...t.querySelectorAll('.panel')];
    const pick = i => { tabs.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; }); panels.forEach((p, k) => p.hidden = k !== i); };
    tabs.forEach((b, i) => {
      b.addEventListener('click', () => pick(i));
      b.addEventListener('keydown', e => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!step) return;
        const n = (i + step * (getComputedStyle(t).direction === 'rtl' ? -1 : 1) + tabs.length) % tabs.length; pick(n); tabs[n].focus();
      });
    });
    pick(0);
  });

  document.querySelectorAll('form[data-enquiry]').forEach(f => {
    const want = new URLSearchParams(location.search).get('service');
    if (want) { const o = [...f.elements.service.options].find(o => o.dataset.slug === want); if (o) o.selected = true; }
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f)), out = f.querySelector('.out');
      if (d.website) return; // hidden field, filled only by bots
      const text = `Name: ${d.name}\nCompany: ${d.company || '-'}\nEmail: ${d.email}\nPhone: ${d.phone || '-'}\nService: ${d.service}\n\n${d.message}`;
      const mail = `mailto:${EMAIL}?subject=${encodeURIComponent('Website enquiry: ' + d.service)}&body=${encodeURIComponent(text)}`;
      out.hidden = false;
      out.querySelector('pre').textContent = text;
      out.querySelector('[data-mail]').href = mail;
      out.querySelector('[data-wa]').href = `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
      const status = out.querySelector('[data-save-status]');
      if (FORM_ENDPOINT) {
        status.textContent = 'Saving your enquiry to the contact sheet…';
        try {
          await fetch(FORM_ENDPOINT, {
            method: 'POST',
            mode: 'no-cors',
            body: new URLSearchParams(d)
          });
          status.textContent = 'The save request was sent to Google Sheets. Choose email or WhatsApp below to send your enquiry.';
          f.reset();
          alert('Your enquiry has been submitted successfully.');
        } catch (error) {
          status.textContent = 'Google Sheets could not be reached. Your enquiry is still ready to send by email or WhatsApp.';
          console.error('Could not send enquiry to Google Sheets.', error);
        }
      } else {
        status.textContent = 'Google Sheets is not connected yet. Your enquiry is ready to send by email or WhatsApp.';
      }
      out.focus();
    });
  });
}
