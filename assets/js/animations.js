/* ==========================================================================
   Pacific Breeze Cleaning — selective motion (GSAP + ScrollTrigger + Lenis)
   Only transform / opacity / clip-path are animated.
   If GSAP is missing, or the visitor prefers reduced motion, nothing is hidden
   and no animation runs: all content stays visible and usable.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function bail() { root.classList.remove('js-anim'); }

  if (reduce || !window.gsap || !window.ScrollTrigger) { bail(); return; }

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);
  window.__pbcAnimOk = true; // cancels the failsafe timer in <head>

  var q = function (sel, ctx) { return [].slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Lenis smooth scrolling (single scroll engine, driven by GSAP's ticker) ---------- */
  var lenis = null;
  if (window.Lenis && window.matchMedia('(pointer: fine)').matches) {
    // Touch devices keep native momentum scrolling; Lenis is for pointer devices.
    try {
      lenis = new window.Lenis({ duration: 1.1, easing: function (t) { return 1 - Math.pow(1 - t, 3); }, smoothWheel: true, anchors: false });
      window.PBC = window.PBC || {};
      window.PBC.lenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    } catch (err) { lenis = null; }
  }

  /* ---------- Hero intro ---------- */
  var heroText = q('[data-hero]');
  var heroMedia = q('[data-hero-media]');
  var tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.1 });
  // Once an element finishes, GSAP's inline styles are cleared and `.is-revealed` lifts the CSS "before" state.
  var done = function (els) { [].concat(els).forEach(function (el) { el.classList.add('is-revealed'); }); };
  tl.to(heroText, { opacity: 1, y: 0, duration: 0.9, stagger: 0.11, clearProps: 'transform,opacity', onComplete: function () { done(heroText); } }, 0);
  if (heroMedia.length) {
    tl.to(heroMedia, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power4.inOut', clearProps: 'clipPath', onComplete: function () { done(heroMedia); } }, 0.1);
  }

  /* ---------- Scroll reveals ---------- */
  q('[data-reveal]:not([data-reveal="mask"])').forEach(function (el) {
    gsap.to(el, {
      opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', clearProps: 'transform,opacity', onComplete: function () { done(el); },
      scrollTrigger: { trigger: el, start: 'top 90%', once: true }
    });
  });

  // Image mask reveals (clip-path wipe)
  q('[data-reveal="mask"]').forEach(function (el, i) {
    gsap.to(el, {
      clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power3.inOut', delay: (i % 3) * 0.08, clearProps: 'clipPath', onComplete: function () { done(el); },
      scrollTrigger: { trigger: el, start: 'top 90%', once: true }
    });
  });

  // Staggered groups (service cards, why-us items, steps) — batched so each row cascades
  ScrollTrigger.batch('[data-stagger]', {
    start: 'top 90%',
    once: true,
    onEnter: function (batch) {
      gsap.to(batch, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.12, clearProps: 'transform,opacity', onComplete: function () { done(batch); } });
    }
  });

  /* ---------- Subtle image parallax (transform only) ---------- */
  q('[data-parallax]').forEach(function (box) {
    var img = q('img', box)[0];
    if (!img) return;
    var isHero = box.closest && box.closest('.hero');
    gsap.fromTo(img, { yPercent: -6, scale: 1.14 }, {
      yPercent: 6, scale: 1.14, ease: 'none',
      scrollTrigger: { trigger: box, start: isHero ? 'top top' : 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  /* ---------- SVG line drawing ---------- */
  q('[data-draw]').forEach(function (path, i) {
    var inHero = path.closest && path.closest('.hero');
    var inSteps = path.closest && path.closest('.steps');
    if (inHero) {
      gsap.to(path, { strokeDashoffset: 0, duration: 2.4, ease: 'power2.out', delay: 0.4 + i * 0.25 });
    } else if (inSteps) {
      gsap.to(path, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.steps', start: 'top 75%', end: 'bottom 60%', scrub: 0.6 } });
    } else {
      gsap.to(path, { strokeDashoffset: 0, duration: 2, ease: 'power2.out', delay: i * 0.15, scrollTrigger: { trigger: path.closest('svg'), start: 'top 85%', once: true } });
    }
  });

  /* Layout can shift when fonts / images settle: refresh trigger positions once everything has loaded */
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
