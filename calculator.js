/* calculator.js - monthly cost estimator on rooms.html
   Inputs: room type, months (1-12, validated), meal plan, wash service, AC charge.
   Output: monthly total, breakdown and a link that carries the choices to the enquiry form. */
(function () {
  'use strict';
  var CR = window.CR, $ = CR.$;
  var form = $('#calc-form'); if (!form) return;
  var months = $('#calc-months'), meals = $('#calc-meals'), wash = $('#calc-wash'), ac = $('#calc-ac');
  var err = $('#calc-months-err'), total = $('#calc-monthly'), dl = $('#calc-breakdown'), link = $('#calc-enquire');

  /* Validate the months box. Returns {ok, n, msg}. Boundary values: 1 and 12 are valid, 0 and 13 are not. */
  function checkMonths() {
    var v = months.value.trim();
    if (v === '') return { ok: false, msg: 'Enter the number of months (1 to 12).' };
    var n = Number(v);
    if (!isFinite(n) || n % 1 !== 0) return { ok: false, msg: 'Use a whole number, for example 6.' };
    if (n < 1) return { ok: false, msg: 'The stay must be at least 1 month.' };
    if (n > 12) return { ok: false, msg: 'The estimator covers up to 12 months.' };
    return { ok: true, n: n };
  }
  function row(label, value, cls) { return '<div' + (cls ? ' class="' + cls + '"' : '') + '><dt>' + label + '</dt><dd>' + value + '</dd></div>'; }

  function update() {
    var m = checkMonths();
    err.textContent = m.ok ? '' : m.msg;
    months.setAttribute('aria-invalid', m.ok ? 'false' : 'true');
    if (!m.ok) { total.textContent = '-'; dl.innerHTML = ''; link.setAttribute('aria-disabled', 'true'); link.removeAttribute('href'); return; }
    var room = form.querySelector('input[name="room"]:checked').value;
    var e = CR.estimate({ room: room, months: m.n, meals: meals.value, wash: wash.checked, ac: ac.checked });
    total.textContent = CR.money(e.monthly);
    var html = row('Rent (' + CR.LABELS.room[room].toLowerCase() + ')', CR.money(e.rent));
    if (e.meals) html += row('Meals', CR.money(e.meals));
    if (e.wash) html += row('Wash-and-iron service', CR.money(e.wash));
    if (e.ac) html += row('Air-conditioner charge', CR.money(e.ac));
    html += row('Admission fee (once)', CR.money(e.admission)) + row('Security deposit (refundable)', CR.money(e.deposit));
    html += row('To pay on arrival', CR.money(e.first), 'big') + row('Total for ' + m.n + ' month' + (m.n === 1 ? '' : 's') + ' (without deposit)', CR.money(e.stay));
    dl.innerHTML = html;
    var q = new URLSearchParams({ room: room, months: String(m.n), meals: meals.value });
    if (wash.checked) q.set('wash', '1');
    if (ac.checked) q.set('ac', '1');
    link.removeAttribute('aria-disabled'); link.setAttribute('href', 'enquiry.html?' + q.toString());
  }
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  update();
})();
