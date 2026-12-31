{
  const EMAIL = 'info@onexadvisors.com', WA = '971500005499';

  if (document.querySelector('img[data-image-key]')) {
    const imageScript = document.createElement('script');
    imageScript.src = new URL('people-images.js', document.currentScript.src).href;
    document.head.append(imageScript);
  }

  document.querySelectorAll('.menu').forEach(b => {
    const n = b.nextElementSibling;
    if (!n.id) n.id = `site-menu-${[...document.querySelectorAll('.menu')].indexOf(b) + 1}`;
    b.setAttribute('aria-controls', n.id);
    const set = open => { n.classList.toggle('open', open); b.setAttribute('aria-expanded', open); };
    b.addEventListener('click', () => set(!n.classList.contains('open')));
    n.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && n.classList.contains('open')) { set(false); b.focus(); } });
  });

  const syncHeader = () => {
    document.querySelectorAll('.head').forEach(header => header.classList.toggle('scrolled', scrollY > 8));
  };
  syncHeader();
  addEventListener('scroll', syncHeader, { passive: true });

  const currentPath = location.pathname === '/' ? '/index.html' : location.pathname;
  document.querySelectorAll('.head nav a[href]').forEach(link => {
    const target = new URL(link.href, location.href);
    if (target.origin === location.origin && target.pathname === currentPath && !link.hasAttribute('aria-current')) {
      link.setAttribute('aria-current', 'page');
    }
  });

  const serviceItems = [
    { slug: 'uae-market-entry', en: 'Business establishment and UAE market entry', ar: 'دخول السوق الإماراتي' },
    { slug: 'government-relations', en: 'Government relations and administrative support', ar: 'العلاقات الحكومية' },
    { slug: 'legal-corporate-coordination', en: 'Legal and corporate advisory coordination', ar: 'التنسيق القانوني والمؤسسي' },
    { slug: 'strategy-management-advisory', en: 'Strategic business and management advisory', ar: 'الاستراتيجية والإدارة' },
    { slug: 'financial-planning', en: 'Financial planning, budgeting and projections', ar: 'التخطيط المالي' },
    { slug: 'tax-accounting-compliance', en: 'Tax, accounting and compliance coordination', ar: 'تنسيق الضرائب والمحاسبة والامتثال' },
    { slug: 'hr-organisation', en: 'HR and organisation advisory', ar: 'استشارات الموارد البشرية والتنظيم المؤسسي' },
    { slug: 'it-consulting', en: 'IT consulting', ar: 'الاستشارات التقنية' },
    { slug: 'digital-transformation-ai', en: 'Digital transformation and AI', ar: 'التحول الرقمي والذكاء الاصطناعي' },
    { slug: 'cybersecurity-data-protection', en: 'Cybersecurity and data protection', ar: 'الأمن السيبراني وحماية البيانات' },
    { slug: 'property-real-estate', en: 'Property and real estate consultancy', ar: 'الاستشارات العقارية' },
    { slug: 'project-development-advisory', en: 'Project consultancy and development advisory', ar: 'استشارات المشاريع والتطوير' },
    { slug: 'fundraising-investment-readiness', en: 'Fundraising and investment readiness', ar: 'الجاهزية الاستثمارية' },
    { slug: 'franchise-expansion', en: 'Franchise expansion', ar: 'الامتياز والتوسع' },
    { slug: 'marketing-growth', en: 'Marketing and growth advisory', ar: 'استشارات التسويق والنمو' },
    { slug: 'business-networking', en: 'Business networking', ar: 'العلاقات التجارية' }
  ];
  const isArabic = document.documentElement.lang.toLowerCase().startsWith('ar');
  const nav = document.querySelector('.head nav');
  const navList = nav && nav.querySelector('ul');
  const addServiceMenu = link => {
    const item = link.closest('li');
    if (!item || item.querySelector('.service-menu')) return;
    item.classList.add('has-service-menu');
    const menuId = `services-menu-${isArabic ? 'ar' : 'en'}`;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'service-toggle';
    toggle.setAttribute('aria-label', isArabic ? 'عرض روابط الخدمات' : 'Show service links');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', menuId);
    toggle.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>';
    const submenu = document.createElement('ul');
    submenu.className = 'service-menu';
    submenu.id = menuId;
    submenu.hidden = true;
    serviceItems.forEach(service => {
      const li = document.createElement('li');
      const anchor = document.createElement('a');
      anchor.href = `${isArabic ? '/ar/' : '/services/'}${service.slug}.html`;
      anchor.textContent = service[isArabic ? 'ar' : 'en'];
      li.append(anchor);
      submenu.append(li);
    });
    link.insertAdjacentElement('afterend', toggle);
    item.append(submenu);
    const setOpen = open => {
      submenu.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
    };
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    item.addEventListener('keydown', event => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
  };

  if (navList) {
    if (isArabic) {
      const servicesItem = document.createElement('li');
      const servicesLink = document.createElement('a');
      servicesLink.href = '/ar.html';
      servicesLink.textContent = 'الخدمات';
      servicesItem.append(servicesLink);
      navList.insertBefore(servicesItem, navList.children[1] || null);
      addServiceMenu(servicesLink);
      if (!nav.querySelector('a[href="/contact.html"]')) {
        const contactItem = document.createElement('li');
        const contactLink = document.createElement('a');
        contactLink.href = '/contact.html';
        contactLink.textContent = 'اتصل بنا';
        contactItem.append(contactLink);
        navList.insertBefore(contactItem, navList.lastElementChild);
      }
    } else {
      const servicesLink = [...navList.querySelectorAll('a[href]')].find(link => {
        const target = new URL(link.href, location.href);
        return target.origin === location.origin && /\/services\.html$/.test(target.pathname);
      });
      if (servicesLink) addServiceMenu(servicesLink);
    }

    nav.querySelectorAll('a[href]').forEach(link => {
      const target = new URL(link.href, location.href);
      if (target.origin === location.origin && target.pathname === currentPath &&
          !(isArabic && link.closest('.has-service-menu')) && !link.hasAttribute('aria-current')) {
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  if (isArabic) {
    const footer = document.querySelector('.foot .w');
    if (footer && !footer.querySelector('.arabic-footer-grid')) {
      const footerNav = document.createElement('nav');
      footerNav.className = 'arabic-footer-grid';
      footerNav.setAttribute('aria-label', 'روابط الموقع');
      footerNav.innerHTML = '<div><h2>الخدمات</h2><ul></ul></div><div><h2>تواصل معنا</h2><ul><li><a href="/ar.html">الرئيسية</a></li><li><a href="/contact.html">اتصل بنا</a></li><li><a href="tel:+971500005499">+971 50 000 5499</a></li><li><a href="mailto:info@onexadvisors.com">info@onexadvisors.com</a></li></ul></div>';
      const serviceList = footerNav.querySelector('ul');
      serviceItems.forEach(service => {
        const li = document.createElement('li');
        const anchor = document.createElement('a');
        anchor.href = `/ar/${service.slug}.html`;
        anchor.textContent = service.ar;
        li.append(anchor);
        serviceList.append(li);
      });
      footer.insertBefore(footerNav, footer.querySelector('.end'));
    }
  }

  const serviceCrumb = document.querySelector('.crumb a[href]');
  const isServiceRoute = /\/(?:services|ar)\/[^/]+\.html$/.test(location.pathname);
  if (isServiceRoute || (serviceCrumb && new URL(serviceCrumb.href, location.href).pathname.endsWith('/services.html'))) {
    document.body.classList.add('service-page');
  }

  const utilities = document.createElement('div');
  utilities.className = 'site-utilities';
  utilities.innerHTML = `<a class="whatsapp-float" href="https://wa.me/${WA}" target="_blank" rel="noopener noreferrer" aria-label="${isArabic ? 'تواصل عبر واتساب' : 'Contact us on WhatsApp'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.7a8.2 8.2 0 0 1-12.1 7.2L3 20l1.2-4.7A8.2 8.2 0 1 1 20 11.7Z" fill="none" stroke="#fff" stroke-width="1.7" stroke-linejoin="round"/><path d="M8.2 7.8c.3-.5.6-.5.9-.5h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4-.1.6l-.5.6c-.2.2-.2.4 0 .6.4.7 1 1.3 1.8 1.8.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.3.3.5 0 .4-.2 1.1-.7 1.4-.4.4-1 .6-1.6.5-1.1-.2-2.4-.9-3.6-2-1.4-1.3-2.2-2.8-2.4-3.8-.2-.7.1-1.3.7-1.6Z" fill="#fff"/></svg></a><button class="back-to-top" type="button" aria-label="${isArabic ? 'العودة إلى الأعلى' : 'Back to top'}" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 14 6-6 6 6M12 8v12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
  document.body.append(utilities);
  const whatsapp = utilities.querySelector('.whatsapp-float');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    whatsapp.classList.add('show-label');
    setTimeout(() => whatsapp.classList.remove('show-label'), 4000);
  }
  const backToTop = utilities.querySelector('.back-to-top');
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  const syncUtilities = () => {
    const atBottom = scrollY > 50 && innerHeight + scrollY >= document.documentElement.scrollHeight - 160;
    utilities.classList.toggle('near-bottom', atBottom);
    backToTop.hidden = scrollY < 500 || atBottom;
  };
  syncUtilities();
  addEventListener('scroll', syncUtilities, { passive: true });
  addEventListener('resize', syncUtilities);

  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const revealTargets = document.querySelectorAll('main>section:not(.hero):not(.top),main>section .cards a,main>section .posts li');
    if (revealTargets.length) {
      document.documentElement.classList.add('has-reveal');
      const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08 });
      revealTargets.forEach(target => {
        target.classList.add('reveal');
        revealObserver.observe(target);
      });
    }
  }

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
      const heading = out.querySelector('strong');
      const submit = f.querySelector('[type=submit]');
      status.textContent = 'Saving your enquiry…';
      heading.textContent = 'Saving your enquiry.';
      submit.disabled = true;
      f.setAttribute('aria-busy', 'true');
      try {
        const response = await fetch('/api/submit-enquiry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(d)
        });
        const result = await response.json();
        if (!response.ok || result.ok !== true) throw new Error(result.error || 'The enquiry could not be saved.');
        status.textContent = 'Your enquiry has been saved. You can also send it by email or WhatsApp.';
        heading.textContent = 'Your enquiry has been submitted successfully.';
        f.reset();
        alert('Your enquiry has been submitted successfully.');
      } catch (error) {
        status.textContent = 'We could not confirm delivery. Your enquiry is still ready to send by email or WhatsApp.';
        heading.textContent = 'Your enquiry could not be saved.';
        console.error('Could not save enquiry to Google Sheets.', error);
      } finally {
        submit.disabled = false;
        f.removeAttribute('aria-busy');
      }
      out.focus();
    });
  });
}
