/* form.js - enquiry form validation (enquiry.html)
   Rules (one function per field, each returns an error message or ""):
     fullname 3-60 chars, letters/space/.'-   | email: valid format, max 80
     phone: Pakistani mobile 03XX-XXXXXXX or +92 3XX XXXXXXX | room: required
     movein: today .. today+365 days | months: optional, whole number 1-12
     message: 10-300 characters (live counter) | consent: must be ticked
   Errors appear under each field (aria-live) and in a summary on submit. Nothing is sent to a server:
   after validation the page builds a mailto: link so the visitor sends the email from their own device. */
(function () {
  'use strict';
  var CR = window.CR, $ = CR.$, $all = CR.$all;
  var form = $('#enquiry-form'); if (!form) return;
  var EMAIL = 'casahostel347@gmail.com';
  var IDS = ['fullname', 'email', 'phone', 'room', 'movein', 'months', 'message', 'consent'];
  var LABEL = { fullname: 'Full name', email: 'Email', phone: 'Mobile number', room: 'Room type', movein: 'Move-in date', months: 'Length of stay', message: 'Message', consent: 'Agreement' };
  var touched = {};

  /* ---- date helpers (local time, so "today" is the visitor's today) ---- */
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var limit = new Date(today.getTime()); limit.setDate(limit.getDate() + 365);
  $('#movein').min = iso(today); $('#movein').max = iso(limit);

  /* ---- validation rules ---- */
  var RULES = {
    fullname: function (v) {
      v = v.trim();
      if (!v) return 'Please enter your full name.';
      if (v.length < 3) return 'Your name needs at least 3 characters.';
      if (v.length > 60) return 'Your name can have at most 60 characters.';
      if (!/^[A-Za-z][A-Za-z .'\-]*$/.test(v)) return 'Use letters, spaces, full stops, hyphens or apostrophes only.';
      return '';
    },
    email: function (v) {
      v = v.trim();
      if (!v) return 'Please enter your email address.';
      if (v.length > 80) return 'Your email can have at most 80 characters.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Enter a valid email, for example name@example.com.';
      return '';
    },
    phone: function (v) {
      var d = v.replace(/[\s\-]/g, '');
      if (!d) return 'Please enter your mobile number.';
      if (!/^(\+92|0)3\d{9}$/.test(d)) return 'Use a Pakistani mobile number such as 0300-1234567 or +92 300 1234567.';
      return '';
    },
    room: function (v) { return v ? '' : 'Please choose a room type.'; },
    movein: function (v) {
      if (!v) return 'Please choose your preferred move-in date.';
      var p = v.split('-'); if (p.length !== 3) return 'Enter a valid date.';
      var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
      if (isNaN(d.getTime())) return 'Enter a valid date.';
      if (d < today) return 'The move-in date cannot be in the past.';
      if (d > limit) return 'Choose a date within the next 12 months.';
      return '';
    },
    months: function (v) {
      v = v.trim(); if (v === '') return '';
      var n = Number(v);
      if (!isFinite(n) || n % 1 !== 0) return 'Use a whole number of months.';
      if (n < 1 || n > 12) return 'Length of stay must be between 1 and 12 months.';
      return '';
    },
    message: function (v) {
      var n = v.trim().length;
      if (n === 0) return 'Please write a short message.';
      if (n < 10) return 'Write at least 10 characters (you have ' + n + ').';
      if (n > 300) return 'Keep the message to 300 characters or fewer.';
      return '';
    },
    consent: function (v, el) { return el.checked ? '' : 'Please tick the box to continue.'; }
  };
  CR.formRules = RULES; /* exposed so the rules can be unit-tested */

  function field(id) { return document.getElementById(id); }
  function validate(id) {
    var el = field(id), msg = RULES[id](el.value, el), wrap = el.closest('.field'), out = document.getElementById(id + '-err');
    out.textContent = msg;
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    wrap.classList.toggle('invalid', !!msg);
    wrap.classList.toggle('valid', !msg && (el.value.trim() !== '' || el.checked));
    return msg;
  }
  IDS.forEach(function (id) {
    var el = field(id), ev = (el.tagName === 'SELECT' || el.type === 'checkbox' || el.type === 'date') ? 'change' : 'input';
    el.addEventListener('blur', function () { touched[id] = true; validate(id); });
    el.addEventListener(ev, function () { if (touched[id]) validate(id); });
  });

  /* ---- live character counter for the message ---- */
  var msg = field('message'), counter = $('#message-count');
  function count() { var n = msg.value.length; counter.textContent = n + ' / 300'; counter.classList.toggle('over', n > 300); }
  msg.addEventListener('input', count); count();

  /* ---- prefill from the cost estimator: enquiry.html?room=double&months=6&meals=two&wash=1&ac=1 ---- */
  var q = new URLSearchParams(window.location.search), est = null;
  if (['single', 'double', 'triple'].indexOf(q.get('room')) !== -1) field('room').value = q.get('room');
  var mo = Number(q.get('months'));
  if (mo >= 1 && mo <= 12 && mo % 1 === 0) { field('months').value = mo; }
  if (q.get('room') && mo) {
    est = CR.estimate({ room: q.get('room'), months: mo || 1, meals: q.get('meals') || 'none', wash: q.get('wash') === '1', ac: q.get('ac') === '1' });
    if (CR.PRICES.room[q.get('room')]) {
      var box = $('#estimate-box');
      box.textContent = 'Estimate from the Rooms page: ' + CR.LABELS.room[q.get('room')] + ', ' + mo + ' month' + (mo === 1 ? '' : 's') + ', ' + (CR.LABELS.meals[q.get('meals')] || 'no meals').toLowerCase() + ', about ' + CR.money(est.monthly) + ' per month. It will be added to your email.';
      box.hidden = false;
    } else { est = null; }
  }

  /* ---- submit ---- */
  var summary = $('#error-summary'), list = $('#error-list'), success = $('#success');
  function text() {
    var v = function (id) { return field(id).value.trim(); };
    var lines = ['Enquiry for Casa Royale Hostel', '', 'Name: ' + v('fullname'), 'Email: ' + v('email'), 'Mobile: ' + v('phone'),
      'Room type: ' + CR.LABELS.room[v('room')], 'Preferred move-in date: ' + v('movein')];
    if (v('months')) lines.push('Length of stay: ' + v('months') + ' month(s)');
    if (est) lines.push('Estimated monthly cost: ' + CR.money(est.monthly) + ' (sample prices)');
    lines.push('', 'Message:', v('message'));
    return lines;
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var errors = [];
    IDS.forEach(function (id) { touched[id] = true; var m = validate(id); if (m) errors.push({ id: id, msg: m }); });
    if (errors.length) {
      list.innerHTML = '';
      errors.forEach(function (er) {
        var li = document.createElement('li'), a = document.createElement('a');
        a.href = '#' + er.id; a.textContent = LABEL[er.id] + ': ' + er.msg;
        a.addEventListener('click', function (ev) { ev.preventDefault(); field(er.id).focus(); });
        li.appendChild(a); list.appendChild(li);
      });
      summary.hidden = false; summary.focus(); return;
    }
    summary.hidden = true;
    var d = new Date(), ref = 'CR-' + d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2) + '-' + String(Math.floor(1000 + Math.random() * 9000));
    var lines = text(); lines.push('', 'Reference: ' + ref);
    $('#ok-name').textContent = field('fullname').value.trim().split(/\s+/)[0];
    $('#ok-ref').textContent = ref;
    var ul = $('#ok-summary'); ul.innerHTML = '';
    [['Room type', CR.LABELS.room[field('room').value]], ['Move-in date', field('movein').value], ['Mobile', field('phone').value.trim()], ['Email', field('email').value.trim()]].forEach(function (p) {
      var li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('strong');
      a.textContent = p[0]; b.textContent = p[1]; li.appendChild(a); li.appendChild(b); ul.appendChild(li);
    });
    $('#ok-mail').setAttribute('href', 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Hostel enquiry ' + ref) + '&body=' + encodeURIComponent(lines.join('\n')));
    $('#ok-copy').onclick = function () { CR.copy(lines.join('\n'), 'Enquiry text copied'); };
    form.hidden = true; success.hidden = false; success.focus(); window.scrollTo(0, success.getBoundingClientRect().top + window.pageYOffset - 100);
  });
  /* ---- reset buttons ---- */
  function clearState() {
    touched = {}; $all('.field', form).forEach(function (f) { f.classList.remove('valid', 'invalid'); });
    $all('.error', form).forEach(function (p) { p.textContent = ''; }); IDS.forEach(function (id) { field(id).setAttribute('aria-invalid', 'false'); });
    summary.hidden = true; window.setTimeout(count, 0);
  }
  form.addEventListener('reset', clearState);
  $('#ok-reset').addEventListener('click', function () { form.reset(); success.hidden = true; form.hidden = false; clearState(); field('fullname').focus(); });
})();
