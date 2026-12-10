/* main.js - features shared by every page of the Casa Royale Hostel website
   Team Nexus, CSC-114, Bahria University Islamabad.
   1 helpers  2 price table  3 mobile menu  4 dark-mode switch  5 back-to-top
   6 copy buttons  7 animated counters  8 reveal on scroll  9 range outputs */
(function () {
  'use strict';
  var root = document.documentElement;

  /* ---- 1. Small helpers shared with the other scripts (namespace CR) ---- */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  var CR = window.CR = window.CR || {};
  CR.$ = $; CR.$all = $all;
  CR.reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  CR.money = function (n) { return 'PKR ' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  CR.store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* storage blocked: ignore */ } }
  };
  CR.toast = function (msg) {
    var old = $('.toast'); if (old) old.remove();
    var t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t); window.setTimeout(function () { t.remove(); }, 2400);
  };

  /* ---- 2. Sample price table (PKR). One place, used by the estimator and the enquiry form ---- */
  CR.PRICES = { room: { single: 15000, double: 12500, triple: 11000 }, meals: { none: 0, breakfast: 6000, two: 11000, three: 15000 }, wash: 2000, ac: 3000, admission: 5000 };
  CR.LABELS = { room: { single: 'Single room', double: 'Double-sharing room', triple: 'Triple-sharing room' }, meals: { none: 'No meals', breakfast: 'Breakfast only', two: 'Lunch and dinner', three: 'All three meals' } };
  /* estimate({room, months, meals, wash, ac}) -> numbers used on screen and in the email */
  CR.estimate = function (o) {
    var P = CR.PRICES, rent = P.room[o.room] || 0, meals = P.meals[o.meals] || 0, wash = o.wash ? P.wash : 0, ac = o.ac ? P.ac : 0;
    var monthly = rent + meals + wash + ac;
    return { rent: rent, meals: meals, wash: wash, ac: ac, monthly: monthly, admission: P.admission, deposit: rent, first: P.admission + rent + monthly, stay: P.admission + monthly * o.months, months: o.months };
  };

  /* ---- 3. Mobile menu (hamburger) ---- */
  var navBtn = $('#nav-toggle'), nav = $('#site-nav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    navBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    navBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (navBtn && nav) {
    navBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); navBtn.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth > 980) setMenu(false); });
  }

  /* ---- 4. Dark-mode switch (remembers the choice in localStorage) ---- */
  var themeBtn = $('#theme-toggle');
  function applyTheme(t, save) {
    root.setAttribute('data-theme', t);
    if (save) CR.store.set('cr-theme', t);
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
      themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }
  }
  var saved = CR.store.get('cr-theme');
  var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved || (prefersDark ? 'dark' : 'light'), false);
  if (themeBtn) themeBtn.addEventListener('click', function () { applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true); });

  /* ---- 5. Back-to-top button ---- */
  var top = $('#to-top');
  if (top) {
    window.addEventListener('scroll', function () { top.hidden = window.pageYOffset < 700; }, { passive: true });
    top.addEventListener('click', function () { window.scrollTo(0, 0); var s = $('.skip'); if (s) s.focus(); });
  }

  /* ---- 6. Copy-to-clipboard buttons: <button data-copy="text"> ---- */
  CR.copy = function (text, okMsg) {
    function done() { CR.toast(okMsg || 'Copied to clipboard'); }
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(done, fallback); } else { fallback(); }
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { CR.toast('Press Ctrl+C to copy'); }
      ta.remove();
    }
  };
  $all('[data-copy]').forEach(function (b) { b.addEventListener('click', function () { CR.copy(b.getAttribute('data-copy')); }); });

  /* ---- 7. Animated counters: <strong data-count="11"> counts up when scrolled into view ---- */
  var counters = $all('[data-count]');
  function runCounter(el) {
    var end = Number(el.getAttribute('data-count')), start = null, dur = 1100;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * eased);
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }
  /* ---- 8. Reveal-on-scroll for feature cards ---- */
  var reveals = $all('.reveal');
  if ('IntersectionObserver' in window && !CR.reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        if (en.target.hasAttribute('data-count')) runCounter(en.target); else en.target.classList.add('in');
        io.unobserve(en.target);
      });
    }, { threshold: 0.25 });
    counters.forEach(function (c) { io.observe(c); });
    reveals.forEach(function (r) { io.observe(r); });
  } else { reveals.forEach(function (r) { r.classList.add('in'); }); }

  /* ---- 9. Range sliders with an <output for="id"> show their value as PKR ---- */
  $all('output[for]').forEach(function (out) {
    var input = document.getElementById(out.getAttribute('for'));
    if (!input || input.type !== 'range') return;
    function show() { out.textContent = CR.money(Number(input.value)); }
    input.addEventListener('input', show); show();
  });
})();
