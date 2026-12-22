/* KungfuTutor home page: a motion-study strip. Five positions of one lesson move (the real side-kick lesson) stand on one ground line;
 * a live figure travels across them and draws the path of the striking heel. All words come from the lesson, so every language works. */
(function (w, d) {
  'use strict';
  var box = d.getElementById('hero-fig'), K = w.KTFigure, KT = w.KT;
  if (!box || !K || !w.STRIKES || !KT) return;
  var $ = function (i) { return d.getElementById(i); };
  var move = w.STRIKES.LIST.filter(function (x) { return x.id === 'side'; })[0], clip = w.STRIKES.makeClip(move, 'side', 1, 'en');
  var pl = new K.Player(d.createElementNS('http://www.w3.org/2000/svg', 'svg'), { autoplay: false });
  pl.load(clip);
  var F = clip.frames, KEYS = [0, F[0].d / 2, F[0].d, F[0].d + F[1].d / 2, F[0].d + F[1].d], N = KEYS.length;
  var small = w.matchMedia('(max-width: 640px)'), calm = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var u = N - 1, playing = false, speed = 0.5, hold = 0, last = 0, seen = true, G;

  function layout() {
    G = small.matches ? { w: 640, h: 330, x0: 78, dx: 112, s: 1.2, gy: 286 } : { w: 1240, h: 316, x0: 128, dx: 232, s: 1.22, gy: 270 };
    box.setAttribute('viewBox', '0 0 ' + G.w + ' ' + G.h);
  }
  function time(v) { var i = Math.min(N - 2, Math.floor(v)); return KEYS[i] + (KEYS[i + 1] - KEYS[i]) * (v - i); }
  function joints(v) { var p = pl.poseAt(time(v)).pose; return { p: p, J: K.solve(p, pl.opt) }; }
  function put(v) { return 'translate(' + (G.x0 + G.dx * v) + ',' + G.gy + ') scale(' + G.s + ') translate(-165,-' + pl.opt.groundY + ')'; }
  function figure(v, op) { var q = joints(v); return '<g opacity="' + op + '" transform="' + put(v) + '">' + K.mannequin(q.J, q.p, pl.opt.scale, K.PAL.main, K.PAL.far, true) + '</g>'; }
  function heel(v) { var a = joints(v).J.aN; return [G.x0 + G.dx * v + (a.x - 165) * G.s, G.gy + (a.y - pl.opt.groundY) * G.s]; }
  function path(to) { var o = ''; for (var v = 0; v <= to + 1e-6; v += 0.05) { var q = heel(v); o += (o ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); } return o; }

  function draw() {
    var now = Math.round(u), h = '', i, x, q = heel(u);
    for (i = 0; i < N; i++) { x = G.x0 + G.dx * i; h += '<path d="M' + x + ' 18V' + G.gy + '" stroke="#B7C8E1" stroke-dasharray="3 5"/>'; }
    h += '<path d="M0 ' + G.gy + 'H' + G.w + '" stroke="#0B1C30" stroke-width="1.5"/>';
    for (i = 0; i < N; i++) if (Math.abs(i - u) > 0.02) h += figure(i, [0.3, 0.38, 0.46, 0.54, 0.62][i]);
    h += '<path d="' + path(N - 1) + '" fill="none" stroke="#DC3A20" stroke-width="1.5" stroke-dasharray="2 6" opacity=".6"/>';
    h += figure(u, 1) + '<path d="' + path(u) + '" fill="none" stroke="#DC3A20" stroke-width="3" stroke-linecap="round"/><circle cx="' + q[0] + '" cy="' + q[1] + '" r="6" fill="#DC3A20"/>';
    for (i = 0; i < N; i++) h += '<text x="' + (G.x0 + G.dx * i) + '" y="' + (G.gy + 28) + '" text-anchor="middle"' + (i === now ? ' class="on"' : '') + '>0' + (i + 1) + '</text>';
    box.innerHTML = h;
    $('strip-no').textContent = (now + 1) + ' / ' + N;
    var r = $('strip-scrub'); r.value = Math.round(u / (N - 1) * 1000); r.style.setProperty('--v', u / (N - 1) * 100 + '%');
    var t = time(u) + 1, acc = 0, cap = null; F.forEach(function (f) { if (acc <= t && f.c) cap = f.c; acc += f.d; });
    if (cap) $('strip-step').textContent = KT.t(cap);
  }
  function state(on) {
    playing = on;
    $('strip-play').setAttribute('aria-label', on ? KT.pick('暫停', 'Pause') : KT.pick('▶ 播放', '▶ Play').replace('▶ ', ''));
    $('strip-play').innerHTML = on ? '<svg viewBox="0 0 16 16"><path d="M4 2h3v12H4zM9 2h3v12H9z"/></svg>' : '<svg viewBox="0 0 16 16"><path d="M4 2l9 6-9 6z"/></svg>';
  }
  function tick(now) {
    var dt = last ? Math.min(now - last, 64) : 0; last = now;
    if (playing && seen && !d.hidden) {
      if (hold > 0) { hold -= dt; if (hold <= 0) u = 0; }
      else { u += dt * speed / 520; if (u >= N - 1) { u = N - 1; hold = 1800; } draw(); }
    }
    w.requestAnimationFrame(tick);
  }
  function go(v) { state(false); hold = 0; u = Math.max(0, Math.min(N - 1, v)); draw(); }
  $('strip-play').addEventListener('click', function () { if (!playing && u >= N - 1) { u = 0; hold = 0; } state(!playing); });
  $('strip-prev').addEventListener('click', function () { go(Math.ceil(u - 1.01)); });
  $('strip-next').addEventListener('click', function () { go(Math.floor(u + 1.01)); });
  $('strip-scrub').addEventListener('input', function () { go(this.value / 1000 * (N - 1)); });
  $('strip-speed').addEventListener('click', function () { speed = speed === 0.25 ? 0.5 : speed === 0.5 ? 1 : 0.25; this.textContent = speed + '×'; });
  if ('IntersectionObserver' in w) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(box);
  function relayout() { layout(); draw(); }
  if (small.addEventListener) small.addEventListener('change', relayout);
  layout();
  KT.onLang(function () { $('strip-name').textContent = KT.name(move); state(playing); draw(); });
  if (!calm) { hold = 1800; state(true); } else state(false);
  draw(); w.requestAnimationFrame(tick);
})(window, document);
