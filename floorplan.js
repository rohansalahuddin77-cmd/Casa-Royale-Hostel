/* floorplan.js - interactive floor plan (about.html and tour.html)
   about.html: select a room -> details card.  tour.html: select a room -> the 360 viewer jumps there,
   and the orange wedge on the plan shows the direction you are looking in. */
(function () {
  'use strict';
  var CR = window.CR, $ = CR.$, $all = CR.$all, DATA = window.CR_TOUR;
  var plan = $('#plan'); if (!plan || !DATA) return;
  var mode = plan.getAttribute('data-mode'), rooms = $all('.room', plan), cone = $('#plan-cone'), info = $('#plan-info');

  function mark(key) {
    rooms.forEach(function (r) { var on = r.getAttribute('data-room') === key; r.classList.toggle('active', on); r.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  function showInfo(key) {
    var s = DATA.spots[key]; if (!s || !info) return;
    info.innerHTML = '';
    var h = document.createElement('h3'); h.textContent = s.title;
    var b = document.createElement('p'); b.className = 'mb-0'; var badge = document.createElement('span'); badge.className = 'badge amber'; badge.textContent = s.sub; b.appendChild(badge);
    var dl = document.createElement('dl'); dl.className = 'keys'; var dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = 'Size'; dd.textContent = s.size; dl.appendChild(dt); dl.appendChild(dd);
    var p = document.createElement('p'); p.textContent = s.desc;
    var a = document.createElement('a'); a.className = 'btn btn-primary btn-sm'; a.href = 'tour.html#' + key; a.textContent = 'View in 360°';
    [h, b, dl, p, a].forEach(function (n) { info.appendChild(n); });
  }
  function choose(r) {
    var key = r.getAttribute('data-room');
    if (mode === 'tour') { document.dispatchEvent(new CustomEvent('plan:select', { detail: { key: key } })); }
    else { mark(key); showInfo(key); }
  }
  rooms.forEach(function (r) {
    r.addEventListener('click', function () { choose(r); });
    r.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(r); } });
  });
  /* tour mode: follow the viewer */
  var cx = 0, cy = 0;
  document.addEventListener('pano:change', function (e) {
    var key = e.detail.key; mark(key);
    var r = plan.querySelector('.room[data-room="' + key + '"]');
    if (r && cone) { cx = Number(r.getAttribute('data-cx')); cy = Number(r.getAttribute('data-cy')); cone.hidden = false; cone.setAttribute('transform', 'translate(' + cx + ' ' + cy + ')'); }
  });
  document.addEventListener('pano:view', function (e) {
    if (cone && !cone.hidden) cone.setAttribute('transform', 'translate(' + cx + ' ' + cy + ') rotate(' + e.detail.yaw.toFixed(1) + ')');
  });
})();
