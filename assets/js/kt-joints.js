/* KungfuTutor home page: the joint map you can tap. A dot or a joint name lights that joint up on both bodies, and the stickman bends it
 * through the average range people have.
 * Dot numbers: left body = Microsoft Kinect v2 JointType 0-24, right body = OpenPose COCO keypoints 0-17 (both bodies face the reader).
 * Degrees: CDC Normal Joint Range of Motion Study, ages 20-44, means for women / men; it covers the elbow, shoulder, hip, knee and ankle only. */
(function (w, d) {
  'use strict';
  var box = d.getElementById('jmap'), K = w.KTFigure, KT = w.KT;
  if (!box || !K || !KT) return;
  var $ = function (i) { return d.getElementById(i); }, T = function (p) { return KT.pick(p[0], p[1]); };
  // [map 0 = left body / 1 = right body, number, x, y in the picture, joint, side, finer name]
  var NOSE = ['鼻', 'Nose'], EYE = ['眼', 'Eye'], EAR = ['耳', 'Ear'], TIP = ['指尖', 'Fingertip'], THUMB = ['拇指', 'Thumb'];
  var DOTS = [[0, 0, 443, 394, 'spine'], [0, 1, 443, 306, 'spine'], [0, 20, 443, 186, 'spine'], [0, 2, 443, 151, 'neck'], [0, 3, 443, 97, 'head'],
    [0, 4, 510, 190, 'shoulder', 'l'], [0, 5, 607, 217, 'elbow', 'l'], [0, 6, 674, 214, 'wrist', 'l'], [0, 7, 725, 212, 'hand', 'l'], [0, 21, 786, 216, 'hand', 'l', TIP], [0, 22, 750, 223, 'hand', 'l', THUMB],
    [0, 8, 375, 190, 'shoulder', 'r'], [0, 9, 270, 217, 'elbow', 'r'], [0, 10, 203, 215, 'wrist', 'r'], [0, 11, 148, 212, 'hand', 'r'], [0, 23, 91, 216, 'hand', 'r', TIP], [0, 24, 122, 223, 'hand', 'r', THUMB],
    [0, 12, 489, 393, 'hip', 'l'], [0, 13, 489, 560, 'knee', 'l'], [0, 14, 489, 717, 'ankle', 'l'], [0, 15, 525, 738, 'foot', 'l'],
    [0, 16, 396, 393, 'hip', 'r'], [0, 17, 396, 560, 'knee', 'r'], [0, 18, 396, 717, 'ankle', 'r'], [0, 19, 373, 738, 'foot', 'r'],
    [1, 0, 1174, 106, 'head', '', NOSE], [1, 14, 1148, 62, 'head', 'r', EYE], [1, 15, 1201, 62, 'head', 'l', EYE], [1, 16, 1133, 97, 'head', 'r', EAR], [1, 17, 1214, 97, 'head', 'l', EAR], [1, 1, 1174, 184, 'neck'],
    [1, 2, 1106, 190, 'shoulder', 'r'], [1, 3, 992, 214, 'elbow', 'r'], [1, 4, 861, 213, 'wrist', 'r'], [1, 5, 1241, 190, 'shoulder', 'l'], [1, 6, 1357, 214, 'elbow', 'l'], [1, 7, 1492, 212, 'wrist', 'l'],
    [1, 8, 1128, 383, 'hip', 'r'], [1, 9, 1128, 556, 'knee', 'r'], [1, 10, 1128, 699, 'ankle', 'r'], [1, 11, 1220, 383, 'hip', 'l'], [1, 12, 1220, 556, 'knee', 'l'], [1, 13, 1220, 699, 'ankle', 'l']];
  // fwd / back: the movement's words, the women's and the men's mean in degrees
  var J = {
    head: { n: ['頭與臉', 'Head and face'], at: 'head' }, neck: { n: ['頸', 'Neck'], at: 'sh' }, spine: { n: ['脊椎', 'Spine'], at: 'mid' },
    shoulder: { n: ['肩', 'Shoulder'], at: 'shN', fwd: [['手臂向前抬高', 'Raise the arm forward'], 172, 169] },
    elbow: { n: ['肘', 'Elbow'], at: 'eN', fwd: [['彎曲手肘', 'Bend the elbow'], 150, 145] },
    wrist: { n: ['腕', 'Wrist'], at: 'hN' }, hand: { n: ['手與手指', 'Hand and fingers'], at: 'hN' },
    hip: { n: ['髖關節', 'Hip joint'], at: 'hipN', fwd: [['大腿向前抬高', 'Lift the thigh forward'], 134, 130], back: [['大腿向後伸', 'Move the thigh back'], 18, 17] },
    knee: { n: ['膝', 'Knee'], at: 'kN', fwd: [['彎曲膝蓋', 'Bend the knee'], 142, 138] },
    ankle: { n: ['踝', 'Ankle'], at: 'aN', fwd: [['腳尖向上勾', 'Pull the toes up'], 14, 13], back: [['腳尖向下壓', 'Point the toes down'], 62, 55] },
    foot: { n: ['腳', 'Foot'], at: 'tN' }
  };
  var now = 'knee', dot = null, v = 0, run = 0, seen = false, calm = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var chips = $('jm-names'), over = $('jm-dots'), fig = $('jm-fig'), r = $('jm-bend');
  var lo = function () { return J[now].back ? -J[now].back[1] : 0; }, hi = function () { return J[now].fwd ? J[now].fwd[1] : 0; };

  Object.keys(J).forEach(function (k) {
    var b = d.createElement('button'); b.type = 'button'; b.dataset.j = k; b.addEventListener('click', function () { choose(k, null); }); chips.appendChild(b);
  });
  function rings() {
    over.innerHTML = DOTS.map(function (q) {
      var on = q[4] === now;
      return '<circle cx="' + q[2] + '" cy="' + q[3] + '" r="' + (q === dot ? 30 : on ? 24 : 15) + '" class="' + (q === dot ? 'tap' : on ? 'on' : '') + '"/>';
    }).join('');
  }
  // the standing figure with one joint moved by a degrees
  function pose(a) {
    var p = { x: 200, y: 150, lift: 0, t: 0, h: 0, su: 0, sl: 6, fu: -4, fl: 2, tu: 0, tl: 0, bu: 0, bl: 0, ftN: 90, ftF: 90, s: 0 };
    if (now === 'shoulder') { p.su = a; p.sl = a; }
    if (now === 'elbow') p.sl = a;
    if (now === 'hip' || now === 'ankle') { p.su = -22; p.sl = -10; p.fu = -22; p.fl = -10; }      // arms back, out of the picture's way
    if (now === 'hip') { p.tu = a; p.tl = a > 0 ? a * 0.1 : a; p.ftN = p.tl + 90; }
    if (now === 'knee') { p.tl = -a; p.ftN = 90 - a; }
    if (now === 'ankle') { p.tu = 55; p.tl = 0; p.ftN = 90 + a; }
    return p;
  }
  function draw() {
    var m = J[now], p = pose(v), o = { groundY: 241, scale: 1, cx: 200, ankleClamp: false }, q = K.solve(p, o), at = m.at === 'mid' ? { x: q.hip.x, y: (q.hip.y + q.sh.y) / 2 } : q[m.at], h = '';
    var z = now === 'ankle' ? [190, 158, 90, 90] : now === 'shoulder' ? [84, 14, 234, 234] : [96, 40, 208, 208];                      // a close look for the small ankle movement
    fig.setAttribute('viewBox', z.join(' '));
    h += '<path d="M0 241H420" stroke="#0B1C30" stroke-width="1.2"/>' + K.mannequin(q, p, 1, K.PAL.main, K.PAL.far, true);
    if (m.fwd) {
      var from = { shoulder: 0, elbow: 0, hip: 0, knee: 0, ankle: 90 }[now], sgn = now === 'knee' ? -1 : 1, R = now === 'ankle' ? 17 : 30, dir = function (a, L) { a *= Math.PI / 180; return (at.x + L * Math.sin(a)).toFixed(1) + ' ' + (at.y + L * Math.cos(a)).toFixed(1); };
      h += '<path d="M' + at.x + ' ' + at.y + 'L' + dir(from, R * 1.45) + '" stroke="#5C6B81" stroke-dasharray="2 3"/>';
      if (Math.abs(v) > 0.5) h += '<path d="M' + dir(from, R) + 'A' + R + ' ' + R + ' 0 0 ' + (sgn * v > 0 ? 0 : 1) + ' ' + dir(from + sgn * v, R) + '" fill="none" stroke="#DC3A20" stroke-width="2.4" stroke-linecap="round"/>';
    }
    h += '<circle cx="' + at.x + '" cy="' + at.y + '" r="' + (now === 'ankle' ? 5.5 : 9) + '" fill="none" stroke="#DC3A20" stroke-width="2"/>';
    fig.innerHTML = h;
    if (m.fwd) {
      var way = v < 0 ? m.back : m.fwd;
      $('jm-way').textContent = T(way[0]); $('jm-deg').textContent = Math.abs(Math.round(v)) + '°';
      r.value = Math.round(v); r.style.setProperty('--v', (v - lo()) / (hi() - lo()) * 100 + '%');
    }
  }
  function words() {
    var m = J[now], side = { l: T(['左側', 'Left side']), r: T(['右側', 'Right side']) };
    [].forEach.call(chips.children, function (b) { b.textContent = T(J[b.dataset.j].n); b.setAttribute('aria-pressed', b.dataset.j === now); });
    $('jm-name').textContent = T(m.n);
    var tap = dot ? [dot[1], dot[6] ? T(dot[6]) : T(m.n), side[dot[5]]] : [];
    $('jm-tap').textContent = tap.filter(function (x) { return x !== undefined; }).join(' · ');
    $('jm-has').hidden = !m.fwd; $('jm-none').hidden = !!m.fwd;
    $('jm-rows').innerHTML = [m.fwd, m.back].filter(Boolean).map(function (x) { return '<tr><th scope="row">' + T(x[0]) + '</th><td>' + x[1] + '°</td><td>' + x[2] + '°</td></tr>'; }).join('');
  }
  function show() { r.min = lo(); r.max = hi(); r.setAttribute('aria-label', T(J[now].n)); rings(); words(); draw(); }
  function choose(k, q) { now = k; dot = q; v = 0; show(); if (J[k].fwd && !calm) demo(); }
  // one slow sweep: to the far end, back through the other way, and rest at half
  function demo() {
    var me = ++run, stops = [0, hi(), 0].concat(J[now].back ? [lo(), 0] : [], [hi() / 2]), i = 0, t0 = 0;
    (function step(t) {
      if (me !== run) return;
      if (!t0 && t) t0 = t;
      var a = stops[i], b = stops[i + 1], len = Math.max(500, Math.abs(b - a) * 9), k = t0 ? Math.min(1, (t - t0) / len) : 0;
      v = a + (b - a) * (k * k * (3 - 2 * k)); draw();
      if (k >= 1) { i++; t0 = 0; if (i >= stops.length - 1) return; }
      w.requestAnimationFrame(step);
    })(0);
  }
  r.addEventListener('input', function () { run++; v = +r.value; draw(); });
  // a finger is wider than a dot: the nearest dot to the tap counts
  function near(e) {
    var b = over.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 1600, y = (e.clientY - b.top) / b.height * 759, best = null, far = 110;
    DOTS.forEach(function (q) { var g = Math.hypot(q[2] - x, q[3] - y); if (g < far) { far = g; best = q; } });
    return best;
  }
  over.addEventListener('click', function (e) { var q = near(e); if (q) choose(q[4], q); });
  over.addEventListener('pointermove', function (e) { over.style.cursor = near(e) ? 'pointer' : ''; });
  KT.onLang(function () { words(); draw(); });
  show();
  if (calm) { v = hi() / 2; draw(); }
  else if ('IntersectionObserver' in w) new IntersectionObserver(function (e, me) { if (e[0].isIntersecting && !seen) { seen = true; me.disconnect(); if (!run) demo(); } }, { threshold: 0.5 }).observe(fig);
})(window, document);
