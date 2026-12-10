/* gallery.js - photo gallery on facilities.html: category filter + keyboard-friendly lightbox */
(function () {
  'use strict';
  var CR = window.CR, $ = CR.$, $all = CR.$all;
  var gallery = $('#gallery'); if (!gallery) return;
  var items = $all('.gallery-item', gallery), chips = $all('#gal-chips .chip'), count = $('#gal-count');
  var box = $('#lightbox'), img = $('#lb-img'), cap = $('#lb-cap'), btnClose = $('#lb-close'), btnPrev = $('#lb-prev'), btnNext = $('#lb-next');
  var current = 0, lastFocus = null;

  /* ---- category filter ---- */
  function filter(cat) {
    var shown = 0;
    items.forEach(function (it) { var ok = cat === 'all' || it.getAttribute('data-cat') === cat; it.hidden = !ok; if (ok) shown++; });
    chips.forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-cat') === cat ? 'true' : 'false'); });
    count.textContent = 'Showing ' + shown + ' photo' + (shown === 1 ? '' : 's');
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { filter(c.getAttribute('data-cat')); }); });

  /* ---- lightbox ---- */
  function visible() { return items.filter(function (it) { return !it.hidden; }); }
  function show(i) {
    var list = visible(); if (!list.length) return;
    current = (i + list.length) % list.length;
    var it = list[current], text = it.getAttribute('data-caption');
    img.src = it.getAttribute('data-full'); img.alt = text;
    cap.innerHTML = ''; cap.appendChild(document.createTextNode(text));
    var small = document.createElement('small'); small.textContent = (current + 1) + ' of ' + list.length; cap.appendChild(small);
  }
  function open(it) {
    lastFocus = document.activeElement;
    box.hidden = false; document.body.style.overflow = 'hidden';
    show(visible().indexOf(it)); btnClose.focus();
  }
  function close() {
    box.hidden = true; document.body.style.overflow = ''; img.removeAttribute('src');
    if (lastFocus) lastFocus.focus();
  }
  items.forEach(function (it) { it.addEventListener('click', function () { open(it); }); });
  btnClose.addEventListener('click', close);
  btnPrev.addEventListener('click', function () { show(current - 1); });
  btnNext.addEventListener('click', function () { show(current + 1); });
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(current - 1);
    else if (e.key === 'ArrowRight') show(current + 1);
    else if (e.key === 'Tab') { /* keep keyboard focus inside the dialog */
      var f = [btnClose, btnPrev, btnNext], i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  /* swipe left/right on touch screens */
  var x0 = null;
  box.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
  box.addEventListener('pointerup', function (e) {
    if (x0 === null) return; var dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 60) show(current + (dx < 0 ? 1 : -1));
  });
})();
