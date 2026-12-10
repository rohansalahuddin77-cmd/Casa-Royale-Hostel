/* faq.js - FAQ accordion helpers on rules.html: live search, topic filter, expand/collapse all */
(function () {
  'use strict';
  var CR = window.CR, $ = CR.$, $all = CR.$all;
  var list = $('#faq-list'); if (!list) return;
  var items = $all('details.faq', list), search = $('#faq-search'), chips = $all('#faq-chips .chip');
  var count = $('#faq-count'), empty = $('#faq-empty'), state = { q: '', cat: 'all' };

  function apply() {
    var q = state.q.trim().toLowerCase(), shown = 0;
    items.forEach(function (d) {
      var okCat = state.cat === 'all' || d.getAttribute('data-cat') === state.cat;
      var okText = q === '' || d.textContent.toLowerCase().indexOf(q) !== -1;
      d.hidden = !(okCat && okText);
      if (!d.hidden) { shown++; if (q !== '') d.open = true; }
    });
    count.textContent = 'Showing ' + shown + ' of ' + items.length + ' questions';
    empty.hidden = shown !== 0;
  }
  search.addEventListener('input', function () { state.q = search.value; apply(); });
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      state.cat = c.getAttribute('data-cat');
      chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
      apply();
    });
  });
  $('#faq-open').addEventListener('click', function () { items.forEach(function (d) { if (!d.hidden) d.open = true; }); });
  $('#faq-close').addEventListener('click', function () { items.forEach(function (d) { d.open = false; }); });
  apply();
})();
