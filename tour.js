/* tour.js - 360-degree panorama viewer written with plain WebGL (no library)
   How it works: each room is one equirectangular image (2:1). A full-screen quad is drawn and a fragment
   shader turns every screen pixel into a viewing direction (using yaw, pitch and field of view), converts
   it to longitude/latitude and reads the matching texel from the image. Door hotspots are HTML buttons
   whose screen position is calculated with the same maths.
   Controls: drag / arrow keys = look, wheel / pinch / + - = zoom, F = full screen, buttons below the view. */
(function () {
  'use strict';
  var CR = window.CR, DATA = window.CR_TOUR, els = CR.$all('.pano');
  if (!DATA || !els.length) return;
  var RAD = Math.PI / 180;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function icon(n) { n = n.split('-').map(function (p) { return p.charAt(0).toUpperCase() + p.slice(1); }).join(''); return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + DATA.icons[n] + '</svg>'; }

  /* ---- shaders ---- */
  var VS = 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.0,1.0);}';
  var FS = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n' +
    'varying vec2 v;uniform sampler2D t;uniform float yaw,pitch,tf,asp;' +
    'void main(){vec3 r=vec3(v.x*tf*asp,v.y*tf,1.0);' +                       /* ray through this pixel (camera space) */
    'float cp=cos(pitch),sp=sin(pitch);float y1=r.y*cp+r.z*sp;float z1=-r.y*sp+r.z*cp;' +   /* tilt up/down */
    'float cy=cos(yaw),sy=sin(yaw);float x2=r.x*cy+z1*sy;float z2=-r.x*sy+z1*cy;' +        /* turn left/right */
    'float lon=atan(x2,z2);float lat=atan(y1,length(vec2(x2,z2)));' +                        /* direction -> longitude, latitude */
    'gl_FragColor=texture2D(t,vec2(lon/6.2831853+0.5,lat/3.1415927+0.5));}';

  function loadScript(src, cb) { var s = document.createElement('script'); s.src = src; s.onload = function () { cb(true); }; s.onerror = function () { cb(false); }; document.head.appendChild(s); }

  function Viewer(el) {
    this.el = el; this.id = el.id; this.yaw = 0; this.pitch = 0; this.fov = 75; this.vy = 0; this.vp = 0; this.dirty = true;
    this.auto = false; this.spot = null; this.history = []; this.hot = []; this.ptrs = {}; this.drag = false; this.visible = true; this.lastYaw = 999; this.token = 0;
    this.canvas = document.createElement('canvas');
    this.gl = this.canvas.getContext('webgl') || this.canvas.getContext('experimental-webgl');
    if (!this.gl || !this.initGL()) { el.setAttribute('data-mode', 'fallback'); return; }
    el.insertBefore(this.canvas, el.firstChild);
    el.setAttribute('tabindex', '0'); el.style.touchAction = 'none';
    this.buildUI(); this.bind(); this.resize();
    var self = this;
    this.canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); });
    this.canvas.addEventListener('webglcontextrestored', function () { self.initGL(); if (self.spot) self.load(self.spot, true); });
    el.setAttribute('data-mode', 'webgl');
  }
  Viewer.prototype.initGL = function () {
    var gl = this.gl;
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; }
    var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS); if (!vs || !fs) return false;
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
    gl.useProgram(pr); this.prog = pr;
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.u = { yaw: gl.getUniformLocation(pr, 'yaw'), pitch: gl.getUniformLocation(pr, 'pitch'), tf: gl.getUniformLocation(pr, 'tf'), asp: gl.getUniformLocation(pr, 'asp') };
    this.tex = gl.createTexture(); this.hasTex = false; return true;
  };
  Viewer.prototype.upload = function (img) {
    var gl = this.gl;
    try {
      gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this.hasTex = true; return true;
    } catch (e) { return false; }   /* SecurityError when the page is opened from file:// */
  };

  /* ---- user interface built by script ---- */
  Viewer.prototype.buildUI = function () {
    var self = this, el = this.el, fb = CR.$('.pano-fallback', el); if (fb) fb.remove();
    this.title = document.createElement('div'); this.title.className = 'pano-title'; el.appendChild(this.title);
    this.hint = document.createElement('div'); this.hint.className = 'pano-hint'; this.hint.innerHTML = icon('move') + ' Drag to look around'; el.appendChild(this.hint);
    this.layer = document.createElement('div'); el.appendChild(this.layer);
    var bar = document.createElement('div'); bar.className = 'pano-bar'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Viewer controls');
    function btn(name, label, fn, pressed) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'icon-btn'; b.setAttribute('aria-label', label); b.title = label; b.innerHTML = icon(name);
      if (pressed !== undefined) b.setAttribute('aria-pressed', pressed ? 'true' : 'false');
      b.addEventListener('click', function (e) { e.stopPropagation(); fn(b); }); bar.appendChild(b); return b;
    }
    this.autoBtn = btn('rotate-cw', 'Auto-rotate', function (b) { self.setAuto(!self.auto); }, false);
    btn('zoom-out', 'Zoom out', function () { self.zoom(8); }); btn('zoom-in', 'Zoom in', function () { self.zoom(-8); });
    btn('refresh-cw', 'Reset view', function () { self.reset(); }); btn('maximize', 'Full screen', function () { self.fullscreen(); });
    el.appendChild(bar);
  };
  Viewer.prototype.setAuto = function (on) { this.auto = on && !CR.reduced; this.autoBtn.setAttribute('aria-pressed', this.auto ? 'true' : 'false'); };
  Viewer.prototype.zoom = function (d) { this.fov = clamp(this.fov + d, 40, 100); this.dirty = true; };
  Viewer.prototype.reset = function () { var s = DATA.spots[this.spot]; this.yaw = (s ? s.yaw : 0) * RAD; this.pitch = 0; this.fov = 75; this.vy = this.vp = 0; this.dirty = true; };
  Viewer.prototype.fullscreen = function () {
    var el = this.el, d = document;
    if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); }
    else { var f = el.requestFullscreen || el.webkitRequestFullscreen; if (f) f.call(el); }
  };
  Viewer.prototype.touched = function () { this.hint.classList.add('gone'); };

  /* ---- input: pointer drag, pinch, wheel, keyboard ---- */
  Viewer.prototype.bind = function () {
    var self = this, el = this.el, last = null, pinch = 0;
    el.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.pano-bar') || e.target.closest('.hotspot')) return;
      el.setPointerCapture(e.pointerId); self.ptrs[e.pointerId] = { x: e.clientX, y: e.clientY }; self.drag = true; el.classList.add('dragging'); el.focus({ preventScroll: true });
      last = { x: e.clientX, y: e.clientY, t: e.timeStamp }; self.vy = self.vp = 0; self.touched();
      var ids = Object.keys(self.ptrs); if (ids.length === 2) pinch = Math.hypot(self.ptrs[ids[0]].x - self.ptrs[ids[1]].x, self.ptrs[ids[0]].y - self.ptrs[ids[1]].y);
    });
    el.addEventListener('pointermove', function (e) {
      if (!self.ptrs[e.pointerId]) return; self.ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(self.ptrs);
      if (ids.length === 2) {   /* pinch zoom */
        var d = Math.hypot(self.ptrs[ids[0]].x - self.ptrs[ids[1]].x, self.ptrs[ids[0]].y - self.ptrs[ids[1]].y);
        if (pinch) self.fov = clamp(self.fov * pinch / d, 40, 100); pinch = d; self.dirty = true; return;
      }
      var k = self.fov / el.clientHeight * RAD, dx = e.clientX - last.x, dy = e.clientY - last.y, dt = Math.max(e.timeStamp - last.t, 1);
      self.yaw -= dx * k; self.pitch += dy * k; self.vy = -dx * k / dt * 1000; self.vp = dy * k / dt * 1000;
      last = { x: e.clientX, y: e.clientY, t: e.timeStamp }; self.dirty = true;
    });
    function up(e) {
      delete self.ptrs[e.pointerId]; if (!Object.keys(self.ptrs).length) { self.drag = false; el.classList.remove('dragging'); }
      if (e.timeStamp - (last ? last.t : 0) > 80) self.vy = self.vp = 0;   /* no fling if the pointer stopped before release */
    }
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', function (e) {   /* zoom only while the viewer has focus, so the page still scrolls normally */
      if (document.activeElement !== el && !e.ctrlKey) return;
      e.preventDefault(); self.zoom(e.deltaY * 0.04); self.touched();
    }, { passive: false });
    el.addEventListener('keydown', function (e) {
      var k = e.key, used = true;
      if (k === 'ArrowLeft') self.yaw -= 6 * RAD; else if (k === 'ArrowRight') self.yaw += 6 * RAD;
      else if (k === 'ArrowUp') self.pitch += 5 * RAD; else if (k === 'ArrowDown') self.pitch -= 5 * RAD;
      else if (k === '+' || k === '=') self.zoom(-6); else if (k === '-' || k === '_') self.zoom(6);
      else if (k === 'f' || k === 'F') self.fullscreen(); else if (k === '0' || k === 'Home') self.reset();
      else used = false;
      if (used) { e.preventDefault(); self.dirty = true; self.touched(); }
    });
    function fsChange() { var on = document.fullscreenElement === el || document.webkitFullscreenElement === el; el.classList.toggle('fs', on); window.setTimeout(function () { self.resize(); }, 60); }
    document.addEventListener('fullscreenchange', fsChange); document.addEventListener('webkitfullscreenchange', fsChange);
    window.addEventListener('resize', function () { self.resize(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { self.visible = en[0].isIntersecting; self.dirty = true; }).observe(el);
    window.requestAnimationFrame(function (ts) { self.tick(ts); });
  };
  Viewer.prototype.resize = function () {
    var dpr = Math.min(window.devicePixelRatio || 1, 2), w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return;
    this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr); this.gl.viewport(0, 0, this.canvas.width, this.canvas.height); this.dirty = true;
  };

  /* ---- drawing and animation ---- */
  Viewer.prototype.draw = function () {
    var gl = this.gl; if (!this.hasTex) return;
    this.pitch = clamp(this.pitch, -85 * RAD, 85 * RAD);
    gl.uniform1f(this.u.yaw, this.yaw); gl.uniform1f(this.u.pitch, this.pitch);
    gl.uniform1f(this.u.tf, Math.tan(this.fov * RAD / 2)); gl.uniform1f(this.u.asp, this.canvas.width / this.canvas.height);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  Viewer.prototype.project = function (yawDeg, pitchDeg) {   /* world direction -> pixel position, or null if behind the camera */
    var lon = yawDeg * RAD, lat = pitchDeg * RAD, dx = Math.sin(lon) * Math.cos(lat), dy = Math.sin(lat), dz = Math.cos(lon) * Math.cos(lat);
    var cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    var x1 = dx * cy - dz * sy, z1 = dx * sy + dz * cy, y2 = dy * cp - z1 * sp, z2 = dy * sp + z1 * cp;
    if (z2 <= 0.05) return null;
    var tf = Math.tan(this.fov * RAD / 2), w = this.el.clientWidth, h = this.el.clientHeight;
    return { x: (x1 / z2 / (tf * w / h) * 0.5 + 0.5) * w, y: (0.5 - y2 / z2 / tf * 0.5) * h };
  };
  Viewer.prototype.placeHotspots = function () {
    for (var i = 0; i < this.hot.length; i++) {
      var h = this.hot[i], p = this.project(h.data.yaw, h.data.pitch);
      if (!p || p.x < -40 || p.y < -40 || p.x > this.el.clientWidth + 40 || p.y > this.el.clientHeight + 40) { h.node.hidden = true; }
      else { h.node.hidden = false; h.node.style.left = p.x + 'px'; h.node.style.top = p.y + 'px'; }
    }
  };
  Viewer.prototype.tick = function (ts) {
    var self = this, dt = Math.min((ts - (this.last || ts)) / 1000, 0.1); this.last = ts;
    if (this.visible && !document.hidden) {
      if (!this.drag) {
        if (Math.abs(this.vy) > 0.002 || Math.abs(this.vp) > 0.002) { this.yaw += this.vy * dt; this.pitch += this.vp * dt; var f = Math.pow(0.03, dt); this.vy *= f; this.vp *= f; this.dirty = true; }
        else if (this.auto) { this.yaw += 0.075 * dt; this.dirty = true; }
      }
      if (this.dirty) {
        this.dirty = false; this.draw(); this.placeHotspots();
        var deg = this.yaw / RAD; if (Math.abs(deg - this.lastYaw) > 0.4) { this.lastYaw = deg; document.dispatchEvent(new CustomEvent('pano:view', { detail: { id: this.id, yaw: deg } })); }
      }
    }
    window.requestAnimationFrame(function (t) { self.tick(t); });
  };

  /* ---- loading a room ---- */
  Viewer.prototype.load = function (key, fromBack) {
    var s = DATA.spots[key], self = this; if (!s || !this.gl) return;
    if (this.spot && !fromBack && key !== this.spot) this.history.push(this.spot);
    var token = ++this.token; this.spot = key; this.el.setAttribute('data-spot', key); this.canvas.style.opacity = '0.35';
    this.title.textContent = s.title;
    function done(img) {
      if (token !== self.token) return;
      if (!self.upload(img)) { self.failed(key); return; }
      self.reset(); self.canvas.style.opacity = '1'; self.setHotspots(s); self.dirty = true; self.sync(key);
    }
    var img = new Image();
    img.onload = function () {
      if (self.upload(img)) { done(img); return; }
      /* direct upload blocked (page opened from file://): load the same panorama from a base64 script instead */
      loadScript('panos/data/' + key + '.js', function (ok) {
        var d = window.CR_PANO && window.CR_PANO[key]; if (!ok || !d) { self.failed(key); return; }
        var im2 = new Image(); im2.onload = function () { done(im2); }; im2.onerror = function () { self.failed(key); }; im2.src = d;
      });
    };
    img.onerror = function () { self.failed(key); };
    img.src = s.pano;
  };
  Viewer.prototype.failed = function (key) {   /* last resort: plain scrollable image */
    this.el.setAttribute('data-mode', 'fallback'); this.canvas.remove(); var s = DATA.spots[key];
    var d = document.createElement('div'); d.className = 'pano-fallback'; var im = document.createElement('img'); im.src = s.pano; im.alt = 'Panorama of the ' + s.title.toLowerCase() + '. Scroll sideways to look around.'; d.appendChild(im); this.el.appendChild(d);
  };
  Viewer.prototype.setHotspots = function (s) {
    var self = this; this.layer.innerHTML = ''; this.hot = [];
    s.hot.forEach(function (h) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'hotspot'; b.setAttribute('aria-label', 'Go to ' + h.label.replace('Next: ', ''));
      b.innerHTML = '<span class="dot">' + icon('arrow-right') + '</span><span class="lbl"></span>'; b.lastChild.textContent = h.label;
      b.addEventListener('click', function (e) { e.stopPropagation(); self.go(h.to); });
      self.layer.appendChild(b); self.hot.push({ node: b, data: h });
    });
  };
  Viewer.prototype.go = function (to) {
    if (to === 'back') { this.load(this.history.pop() || DATA.order[0], true); } else { this.load(to); }
    this.touched();
  };
  /* keep the rest of the page (buttons, info card, floor plan, address bar) in step with the viewer */
  Viewer.prototype.sync = function (key) {
    var s = DATA.spots[key], id = this.id;
    CR.$all('[data-pano-for="' + id + '"] [data-spot]').forEach(function (b) {
      var on = b.getAttribute('data-spot') === key; if (b.classList.contains('chip')) b.setAttribute('aria-pressed', on ? 'true' : 'false'); else b.setAttribute('aria-current', on ? 'true' : 'false');
    });
    if (id === 'pano') {
      var set = function (i, t) { var n = document.getElementById(i); if (n) n.textContent = t; };
      set('tour-name', s.title); set('tour-sub', s.sub); set('tour-desc', s.desc); set('tour-size', s.size);
      var a = document.getElementById('tour-enquire'); if (a) a.setAttribute('href', s.enquire);
      try { window.history.replaceState(null, '', '#' + key); } catch (e) { /* ignore */ }
    }
    document.dispatchEvent(new CustomEvent('pano:change', { detail: { key: key, id: id } }));
  };

  /* ---- start every viewer on the page ---- */
  els.forEach(function (el) {
    var started = false, v = null;
    function start() {
      if (started) return; started = true; v = new Viewer(el); if (!v.gl || el.getAttribute('data-mode') !== 'webgl') return;
      var first = el.getAttribute('data-spot');
      if (el.id === 'pano') { var h = window.location.hash.replace('#', ''); if (DATA.spots[h]) first = h; }
      v.load(first); if (el.id === 'home-pano') v.setAuto(true);
      CR.$all('[data-pano-for="' + el.id + '"] [data-spot]').forEach(function (b) { b.addEventListener('click', function () { v.history = []; v.load(b.getAttribute('data-spot')); v.touched(); }); });
      if (el.id === 'pano') {
        document.addEventListener('plan:select', function (e) { v.history = []; v.load(e.detail.key); v.touched(); });
        window.addEventListener('hashchange', function () { var k = window.location.hash.replace('#', ''); if (DATA.spots[k] && k !== v.spot) v.load(k); });
      }
    }
    if (el.id === 'pano' || !('IntersectionObserver' in window)) start();
    else { var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '300px' }); io.observe(el); }
  });
})();
