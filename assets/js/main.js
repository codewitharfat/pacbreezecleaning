/* ==========================================================================
   Pacific Breeze Cleaning — core behaviour (vanilla JS, no dependencies
   other than Bootstrap's bundle for Offcanvas / Dropdown / Collapse).
   Everything here works without GSAP or Lenis.
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var win = window;
  var header = doc.getElementById('siteHeader');
  var menuEl = doc.getElementById('mainMenu');
  var reduceMotion = win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Shared API for animations.js (Lenis registers itself here) */
  var PBC = (win.PBC = win.PBC || { lenis: null });

  function headerOffset() {
    return header ? Math.round(header.getBoundingClientRect().height) - 8 : 0;
  }

  /* ---------- Header scroll state ---------- */
  var ticking = false;
  function updateHeader() {
    ticking = false;
    if (header) header.classList.toggle('is-scrolled', (win.scrollY || doc.documentElement.scrollTop) > 24);
  }
  function onScroll() {
    if (!ticking) { ticking = true; win.requestAnimationFrame(updateHeader); }
  }
  win.addEventListener('scroll', onScroll, { passive: true });
  updateHeader();

  /* ---------- Smooth anchor navigation ---------- */
  function scrollToTarget(target, hash) {
    if (!target) return;
    var offset = -headerOffset();
    if (PBC.lenis) {
      PBC.lenis.scrollTo(target, { offset: offset, duration: 1.2 });
    } else {
      var top = target.getBoundingClientRect().top + (win.scrollY || 0) + offset;
      win.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    // Keep the URL and keyboard focus in sync for accessibility.
    if (hash && win.history && win.history.pushState) {
      try { win.history.pushState(null, '', hash); } catch (e) { /* file:// etc. */ }
    }
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
  }

  function goToHash(hash) {
    if (!hash || hash === '#') return false;
    if (hash === '#top') {
      if (PBC.lenis) PBC.lenis.scrollTo(0, { duration: 1.2 });
      else win.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      return true;
    }
    var target = doc.getElementById(hash.slice(1));
    if (!target) return false;
    scrollToTarget(target, hash);
    return true;
  }

  doc.addEventListener('click', function (e) {
    var link = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
    var hash = link.getAttribute('href');
    if (!hash || hash === '#' || link.hasAttribute('data-bs-toggle')) return; // dropdown toggle, not a destination
    var inMenu = menuEl && menuEl.contains(link) && menuEl.classList.contains('show');
    var target = hash === '#top' ? doc.body : doc.getElementById(hash.slice(1));
    if (!target) return;
    e.preventDefault();
    if (inMenu && win.bootstrap) {
      // Close the mobile menu first, then scroll once the page is free to move again.
      menuEl.addEventListener('hidden.bs.offcanvas', function once() {
        menuEl.removeEventListener('hidden.bs.offcanvas', once);
        goToHash(hash);
      });
      win.bootstrap.Offcanvas.getOrCreateInstance(menuEl).hide();
    } else {
      goToHash(hash);
    }
  });

  /* Lenis must pause while the offcanvas menu is open (it locks body scroll) */
  if (menuEl) {
    menuEl.addEventListener('show.bs.offcanvas', function () { if (PBC.lenis) PBC.lenis.stop(); });
    menuEl.addEventListener('hidden.bs.offcanvas', function () { if (PBC.lenis) PBC.lenis.start(); });
  }

  /* ---------- Active nav link for on-page anchors ---------- */
  var navAnchors = [].slice.call(doc.querySelectorAll('.navbar-nav a.nav-link[href^="#"]'));
  if ('IntersectionObserver' in win && navAnchors.length) {
    var map = {};
    navAnchors.forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      if (id && id !== 'top') map[id] = a;
    });
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var a = map[en.target.id];
        if (!a) return;
        if (en.isIntersecting) {
          navAnchors.forEach(function (n) { n.removeAttribute('aria-current'); });
          a.setAttribute('aria-current', 'true');
        } else {
          a.removeAttribute('aria-current');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = doc.getElementById(id); if (s) navIO.observe(s); });
  }

  /* ---------- Mobile action bar: hide while the quote form is on screen ---------- */
  var bar = doc.getElementById('mobileBar');
  var contact = doc.getElementById('contact');
  if (bar && contact && 'IntersectionObserver' in win) {
    new IntersectionObserver(function (entries) {
      bar.classList.toggle('is-hidden', entries[0].isIntersecting);
    }, { threshold: 0.15 }).observe(contact);
  }

  /* ---------- Footer year ---------- */
  var yr = doc.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ======================================================================
     Quote form — accessible client-side validation.
     Delivery is backend-ready: set data-endpoint on the <form> to a real
     form service/URL (see README). Until then the form NEVER claims to have
     been sent; it opens a pre-filled email draft the visitor must send.
     ====================================================================== */
  var form = doc.getElementById('quoteForm');
  if (!form) return;

  var statusEl = doc.getElementById('quoteStatus');
  var dateInput = form.elements.date;
  if (dateInput) {
    var t = new Date();
    dateInput.min = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2);
  }

  var rules = {
    name: function (v) { return v.trim().length < 2 ? 'Please enter your full name.' : ''; },
    email: function (v) {
      if (!v.trim()) return 'Please enter your email address.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address, like name@example.com.';
    },
    phone: function (v) {
      if (!v.trim()) return 'Please enter your phone number.';
      var digits = v.replace(/\D/g, '');
      return digits.length >= 10 && digits.length <= 15 && /^[\d\s()+.\-xext]+$/i.test(v) ? '' : 'Please enter a valid phone number, like (510) 555-0123.';
    },
    service: function (v) { return v ? '' : 'Please select a cleaning service.'; },
    location: function (v) { return v.trim().length < 3 ? 'Please enter your city or ZIP code.' : ''; },
    date: function (v) {
      if (!v) return '';
      return dateInput && dateInput.min && v < dateInput.min ? 'Please choose today or a future date.' : '';
    }
  };

  function setError(field, msg) {
    var err = doc.getElementById(field.id + '-err');
    if (!err) return;
    if (msg) {
      err.textContent = msg; err.hidden = false; field.setAttribute('aria-invalid', 'true');
    } else {
      err.textContent = ''; err.hidden = true; field.removeAttribute('aria-invalid');
    }
  }
  function validateField(field) {
    var rule = rules[field.name];
    if (!rule) return true;
    var msg = rule(field.value || '');
    setError(field, msg);
    return !msg;
  }

  form.addEventListener('blur', function (e) {
    if (e.target.name && rules[e.target.name] && (e.target.value || e.target.hasAttribute('aria-invalid'))) validateField(e.target);
  }, true);
  form.addEventListener('input', function (e) {
    if (e.target.hasAttribute && e.target.hasAttribute('aria-invalid')) validateField(e.target);
  });

  function setStatus(kind, html) {
    statusEl.className = 'quote-form__status' + (kind ? ' is-' + kind : '');
    statusEl.innerHTML = html || '';
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    setStatus('', '');

    var firstInvalid = null;
    ['name', 'email', 'phone', 'service', 'location', 'date'].forEach(function (n) {
      var f = form.elements[n];
      if (f && !validateField(f) && !firstInvalid) firstInvalid = f;
    });
    if (firstInvalid) {
      setStatus('error', 'Please fix the highlighted fields and try again.');
      firstInvalid.focus();
      return;
    }
    if (form.elements.website && form.elements.website.value) return; // honeypot: silently drop bots

    var data = {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      phone: form.elements.phone.value.trim(),
      service: form.elements.service.value,
      location: form.elements.location.value.trim(),
      date: form.elements.date.value,
      message: form.elements.message.value.trim()
    };
    var endpoint = (form.getAttribute('data-endpoint') || '').trim();
    var btn = form.querySelector('button[type="submit"]');

    if (endpoint) {
      // Backend / form service path (Formspree, Netlify, custom PHP, etc.)
      btn.disabled = true;
      setStatus('info', 'Sending your request…');
      fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); })
        .then(function () { form.reset(); setStatus('success', '<strong>Thank you, ' + esc(data.name.split(' ')[0]) + '.</strong> Your quote request has been sent. We will be in touch soon.'); })
        .catch(function () { setStatus('error', 'Sorry, we could not send your request. Please call <a href="tel:+15106313550">(510) 631-3550</a> or email <a href="mailto:admin@pacbreezecleaning.com">admin@pacbreezecleaning.com</a>.'); })
        .then(function () { btn.disabled = false; statusEl.focus(); });
      return;
    }

    // No backend configured: open a pre-filled email draft. The visitor must still press Send.
    var lines = [
      'Name: ' + data.name, 'Email: ' + data.email, 'Phone: ' + data.phone, 'Service: ' + data.service,
      'City / ZIP: ' + data.location, 'Preferred date: ' + (data.date || 'Not specified'), '', 'Additional requirements:', data.message || '—'
    ];
    var href = 'mailto:admin@pacbreezecleaning.com?subject=' + encodeURIComponent('Quote request: ' + data.service) + '&body=' + encodeURIComponent(lines.join('\n'));
    setStatus('info', '<strong>One more step.</strong> Your email app should open with your request filled in. Please press Send to deliver it. Nothing has been sent yet. If nothing opens, <a href="' + href + '">open the email draft</a> or call <a href="tel:+15106313550">(510) 631-3550</a>.');
    statusEl.focus();
    win.location.href = href;
  });
})();
