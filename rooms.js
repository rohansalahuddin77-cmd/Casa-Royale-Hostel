/* rooms.js - room filter, budget slider and sorting on rooms.html
   Reads ?type=double&budget=13000 from the address (sent by the home-page room finder). */
(function () {
  'use strict';
  var CR = window.CR, $ = CR.$, $all = CR.$all;
  var grid = $('#room-grid'); if (!grid) return;
  var cards = $all('.room-card', grid), chips = $all('#type-chips .chip'), budget = $('#budget'), sort = $('#sort');
  var count = $('#results-count'), empty = $('#empty-state'), reset = $('#reset-filters'), rows = $all('#compare tbody tr');
  var state = { type: 'all', max: Number(budget.max), sort: 'default' };
  var order = cards.slice(); /* original order = "Recommended" */

  function apply() {
    var shown = 0;
    cards.forEach(function (c) {
      var ok = (state.type === 'all' || c.getAttribute('data-type') === state.type) && Number(c.getAttribute('data-price')) <= state.max;
      c.hidden = !ok; if (ok) shown++;
    });
    var list = order.slice();
    if (state.sort === 'price-asc') list.sort(function (a, b) { return a.getAttribute('data-price') - b.getAttribute('data-price'); });
    if (state.sort === 'price-desc') list.sort(function (a, b) { return b.getAttribute('data-price') - a.getAttribute('data-price'); });
    if (state.sort === 'beds') list.sort(function (a, b) { return b.getAttribute('data-beds') - a.getAttribute('data-beds'); });
    list.forEach(function (c) { grid.appendChild(c); });
    count.textContent = 'Showing ' + shown + ' of ' + cards.length + ' rooms';
    empty.hidden = shown !== 0;
    rows.forEach(function (r) { r.classList.toggle('best', state.type !== 'all' && r.getAttribute('data-type') === state.type); });
  }
  function setType(t) {
    state.type = t;
    chips.forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-type') === t ? 'true' : 'false'); });
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { setType(c.getAttribute('data-type')); apply(); }); });
  budget.addEventListener('input', function () { state.max = Number(budget.value); apply(); });
  sort.addEventListener('change', function () { state.sort = sort.value; apply(); });
  reset.addEventListener('click', function () {
    setType('all'); budget.value = budget.max; budget.dispatchEvent(new Event('input')); sort.value = 'default'; state.sort = 'default'; apply();
  });

  /* start from the address, e.g. rooms.html?type=double&budget=13000 */
  var params = new URLSearchParams(window.location.search);
  var t = params.get('type'); if (t && ['single', 'double', 'triple'].indexOf(t) !== -1) setType(t);
  var b = Number(params.get('budget'));
  if (b >= Number(budget.min) && b <= Number(budget.max)) { budget.value = b; state.max = b; budget.dispatchEvent(new Event('input')); }
  apply();
})();
