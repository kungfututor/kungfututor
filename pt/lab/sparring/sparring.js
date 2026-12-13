/* KungfuTutor Sparring — two 3D fighters (the cream instructor and the red partner) that fight with the moves the lessons teach.
 * Owner's rule: every movement of the fight follows the art as taught. Nothing here draws a pose: every stance, step, strike and
 * defence is the art's own lesson clip, posed by the 3D Lab engine (lab/3d/lab3d.js, loaded with window.LAB3D_SPAR set), so
 * floor contact and joint limits are exactly as in the lab.
 * - Each art brings every lesson move that one person can do alone. Moves that need a partner holding you or being held
 *   (clinch, takedowns, ground work, grab releases, catching a kick) and stick work are left out.
 * - Moving: an art with a footwork lesson uses it (boxing: step and drag, lead foot first going in, rear foot first going out).
 *   Other arts step in their own guard: the hips are carried forward or back and the engine's step planner moves the feet.
 * - When a strike lands is measured on the 3D body: the moment a fist, foot, elbow, knee or the head reaches furthest forward,
 *   and how far it reaches then. All text is KT.pick pairs. */
(function () {
  var KT = window.KT, P = function (zh, en) { return KT.pick(zh, en); };
  // stance: a lesson clip that loops in the guard; ready: else wait in the first frame of this move (the Wing Chun stance lesson
  // opens from feet together, so its punch's ready position is the guard). walk: a footwork lesson [clip, in: [from, to] ms, out: [from, to] ms].
  var ARTS = [
    { id: 'wingchun', lib: 'WINGCHUN', ready: 'punch', atk: ['punch', 'chain', 'kick'], def: ['tan', 'bong', 'fuk', 'pak'] },
    { id: 'kungfu', lib: 'STRIKES', ready: 'punch', atk: ['punch', 'palm', 'snap', 'heel', 'stretch'], def: [] },   // (the side kick lesson is drawn from the front: in 3D it goes out sideways)
    { id: 'boxing', lib: 'BOXING', stance: 'stance', atk: ['jab', 'cross', 'onetwo', 'hook', 'upper'], def: ['parry', 'slip', 'weave'], walk: ['footwork', [0, 800], [800, 1500]] },
    { id: 'muaythai', lib: 'MUAYTHAI', stance: 'stance', atk: ['jab', 'cross', 'teep', 'kick', 'lowkick', 'elbow', 'knee'], def: ['check'] },
    { id: 'taekwondo', lib: 'TAEKWONDO', stance: 'stance', atk: ['punch', 'front', 'bandal', 'cut', 'side', 'axe', 'head', 'back', 'hook'], def: [] },
    { id: 'lethwei', lib: 'LETHWEI', stance: 'stance', atk: ['straight', 'hook', 'elbow', 'headbutt', 'kick', 'push', 'flyknee'], def: ['cover'] },
    { id: 'mma', lib: 'MMA', stance: 'stance', atk: ['onetwo', 'overhand', 'lowkick'], def: [] },
    { id: 'krav', lib: 'KRAV', stance: 'stance', atk: ['burst', 'kick'], def: ['inside', 'outside'] },
    { id: 'selfdef', lib: 'SELFDEF', stance: 'fence', atk: ['palm', 'hammer', 'elbow', 'kick'], def: ['cover'] }
  ];
  var STRIKERS = [['RightHand', 6], ['LeftHand', 6], ['RightToeBase', 10], ['LeftToeBase', 10], ['RightForeArm', 9], ['LeftForeArm', 9], ['RightLeg', 9], ['LeftLeg', 9], ['Head', 8]];
  var KEYS = [
    { back: ['KeyA'], fwd: ['KeyD'], act: [['Digit1'], ['Digit2'], ['Digit3'], ['Digit4'], ['Digit5'], ['Digit6'], ['Digit7'], ['Digit8'], ['Digit9'], ['Digit0'], ['Minus'], ['Equal']] },
    { back: ['ArrowRight'], fwd: ['ArrowLeft'], act: [['Numpad1', 'KeyU'], ['Numpad2', 'KeyI'], ['Numpad3', 'KeyO'], ['Numpad4', 'KeyJ'], ['Numpad5', 'KeyK'], ['Numpad6', 'KeyL'], ['Numpad7', 'KeyM'], ['Numpad8', 'Comma'], ['Numpad9', 'Period'], ['Numpad0', 'Slash'], ['NumpadDecimal', 'Semicolon'], ['NumpadAdd', 'Quote']] }
  ];
  var KEYNAME = [['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='], ['1 / U', '2 / I', '3 / O', '4 / J', '5 / K', '6 / L', '7 / M', '8 / ,', '9 / .', '0 / /', '. / ;', "+ / '"]];
  var SPEED = 1.3, STEP = 22, HALF = 0.2, EDGE = 2.6, GAP = 0.5, ROUND_S = 90;
  var $ = function (id) { return document.getElementById(id); };
  var api, THREE, F = [], mode = 'cpu', paused = false, over = false, banner = null, timer = 0, stats = { hits: 0, best: 0, blocked: 0 }, last = 0, pops = [];
  var down = new Set(), fresh = new Set(), touch = {}, touchFresh = new Set();

  window.LAB3D_SPAR = function (a) { api = a; THREE = a.THREE; boot(); };

  function moveOf(lib, key) { return api.MOVES.filter(function (m) { return m.lib === lib && m.key === key && !m.holds && !m.onThem && !m.carry && !m.onBack; })[0]; }
  function copy(o) { var r = {}, k; for (k in o) r[k] = o[k]; return r; }
  // a short clip from the art's guard: the hips carried dx lesson units; the engine plans the steps
  function stepClip(base, p0, dx, id) {
    var x = typeof p0.x === 'number' ? p0.x : (base.base && base.base.x) || 200, a = copy(p0), b = copy(p0); a.x = x; b.x = x + dx;
    return { id: id, base: base.base, cx: base.cx, scale: base.scale, frames: [{ d: 260, p: a }, { d: 260, p: b }] };
  }
  function holdClip(base, p0, id) { var a = copy(p0), b = copy(p0); return { id: id, base: base.base, cx: base.cx, scale: base.scale, frames: [{ d: 900, p: a }, { d: 900, p: b }] }; }
  function hipAt(f, t) { return (api.joints(f, t).hip.x - f.x0) * api.K; }

  // measure a strike on the 3D body (fighter at the origin, facing +x): when a striking part is furthest forward, and how far
  function study(f, it) {
    api.prep(f, it.m, it.c);
    var B = f.avatar.B, n = 48, best = -1e9, bt = 0, bd = 7, h0;
    api.pose(f, 0, 0, 0); h0 = api.wpos(B.Hips).x;
    for (var i = 1; i < n; i++) {
      var t = f.total * 0.85 * i / n; api.pose(f, t, 0, 0);
      STRIKERS.forEach(function (s) { var b = B[s[0]]; if (!b) return; var v = api.wpos(b); if (v.y < 0.14) return; var x = v.x - h0; if (x > best) { best = x; bt = t; bd = s[1]; } });
    }
    it.impact = bt; it.reach = best + 0.05; it.dmg = bd; it.total = f.total; it.from = 0; it.to = f.total;
  }
  function prepArt(f, art) {
    f.art = art; var a = art, items = { atk: [], def: [] };
    var sm = a.stance && moveOf(a.lib, a.stance), rm = moveOf(a.lib, a.ready || a.atk[0]);
    if (sm) { api.prep(f, sm); if (f.mode === 'front') sm = null; }
    var gm = sm || rm; api.prep(f, gm); var gclip = f.clip, p0 = gclip.frames[0].p;
    items.idle = sm ? { m: sm, loop: true } : { m: rm, c: holdClip(gclip, p0, a.id + '-ready'), loop: true };
    api.prep(f, items.idle.m, items.idle.c); items.idle.total = f.total; items.idle.to = f.total;
    var wm = a.walk && moveOf(a.lib, a.walk[0]);
    if (wm) {                                                // the art's own footwork lesson, split into going in and going out
      [['fwd', a.walk[1]], ['back', a.walk[2]]].forEach(function (w) {
        var it = { m: wm, from: w[1][0], to: w[1][1], move: 1, name: api.name(wm) }; api.prep(f, wm);
        it.h0 = hipAt(f, it.from); it.h1 = hipAt(f, it.to); items[w[0]] = it;
      });
    } else {
      [['fwd', STEP], ['back', -STEP]].forEach(function (w) {
        var it = { m: gm, c: stepClip(gclip, p0, w[1], a.id + '-' + w[0]), move: 1 }; api.prep(f, it.m, it.c);
        it.from = 0; it.to = f.total / 2; it.h0 = 0; it.h1 = w[1] * api.K; items[w[0]] = it;
      });
    }
    a.atk.forEach(function (k) { var m = moveOf(a.lib, k); if (!m) return; var it = { m: m, name: api.name(m) }; study(f, it); items.atk.push(it); });
    a.def.forEach(function (k) { var m = moveOf(a.lib, k); if (!m) return; var it = { m: m, name: api.name(m) }; api.prep(f, m); it.total = f.total; it.from = 0; it.to = f.total; items.def.push(it); });
    items.act = items.atk.concat(items.def);
    f.items = items; play(f, items.idle);
  }
  function play(f, it) { f.act = it; f.at = it.from || 0; f.hitDone = false; api.prep(f, it.m, it.c); }
  function dir(f) { return f.i ? -1 : 1; }
  function mk(i, av) { return { i: i, avatar: av, flip: false, x: i ? 1.1 : -1.1, hp: 100, wins: 0, flash: 0, kick: 0, combo: 0, lastHit: -1e9, cool: 800, items: null }; }

  function input(i) {
    var k = KEYS[i], o = { act: -1 }, has = function (c) { return c.some(function (x) { return down.has(x); }); };
    o.fwd = has(k.fwd); o.back = has(k.back);
    k.act.forEach(function (c, j) { if (c.some(function (x) { return fresh.has(x); })) o.act = j; });
    if (i === 0) { if (touch.fwd) o.fwd = true; if (touch.back) o.back = true; touchFresh.forEach(function (s) { var m = /^act(\d+)$/.exec(s); if (m) o.act = +m[1]; }); }
    return o;
  }
  function ai(me, op, dt) {
    var o = { act: -1 }, d = Math.abs(op.x - me.x), A = me.items.atk, D = me.items.def;
    if (op.act && op.act.reach && D.length && Math.random() < 0.012 * dt / 16) { o.act = A.length + (Math.random() * D.length | 0); return o; }
    var fits = A.map(function (it, j) { return [j, it]; }).filter(function (x) { return d <= x[1].reach + HALF + 0.05 && d >= x[1].reach - 0.35; });
    me.cool -= dt;
    if (fits.length && me.cool <= 0) { o.act = fits[Math.random() * fits.length | 0][0]; me.cool = 500 + Math.random() * 900; return o; }
    var far = Math.max.apply(null, A.map(function (it) { return it.reach; }));
    if (d > far + HALF) o.fwd = true; else if (d < 0.75 && Math.random() < 0.02) o.back = true;
    return o;
  }

  function update(f, op, dt) {
    if (f.act.loop) {
      var o = mode === '2p' || f.i === 0 ? input(f.i) : mode === 'cpu' ? ai(f, op, dt) : {};
      if (over) o = {};
      if (o.act >= 0 && f.items.act[o.act]) play(f, f.items.act[o.act]);
      else if (o.fwd && Math.abs(op.x - f.x) > GAP + 0.25) play(f, f.items.fwd);
      else if (o.back && Math.abs(f.x) < EDGE - 0.25) play(f, f.items.back);
    }
    var it = f.act;
    f.at += dt * (it.loop ? 1 : SPEED);
    if (it.loop && f.at >= it.total) f.at -= it.total;
    if (it.reach !== undefined && !f.hitDone && f.at >= it.impact) { f.hitDone = true; strike(f, op, it); }
    if (!it.loop && f.at >= it.to) {
      if (it.move) f.x += dir(f) * (it.h1 - it.h0);
      play(f, f.items.idle);
    }
    if (f.kick) { var s = Math.sign(f.kick) * Math.min(Math.abs(f.kick), dt * 0.0012); f.x += s; f.kick -= s; }
    f.x = Math.max(-EDGE, Math.min(EDGE, f.x));
    if (f.flash > 0) f.flash -= dt;
  }
  function guarded(d) { return d.act && d.items.def.indexOf(d.act) >= 0 && d.at > d.act.total * 0.12 && d.at < d.act.total * 0.8; }
  function strike(a, d, it) {
    var dist = Math.abs(d.x - a.x);
    if (dist > it.reach + HALF + 0.08 || dist < it.reach - 0.55) return;
    var spot = { x: d.x, y: 1.35 };
    if (guarded(d)) { pop(d.act.name + ' · ' + P('擋住', 'blocked'), spot, '#C98A12'); if (a.i === 0) stats.blocked++; d.kick += dir(a) * 0.06; sfx('block'); showStats(); return; }
    var now = performance.now(); a.combo = now - a.lastHit < 1600 ? a.combo + 1 : 1; a.lastHit = now;
    d.hp -= it.dmg; d.flash = 220; d.kick += dir(a) * 0.14;
    pop(it.name + (a.combo > 1 ? ' ×' + a.combo : ''), spot, a.i ? '#C8402E' : '#2E5E4E'); sfx(it.dmg >= 9 ? 'heavy' : 'hit');
    if (a.i === 0) { stats.hits++; stats.best = Math.max(stats.best, a.combo); }
    if (d.hp <= 0) {
      if (mode === 'dummy') { d.hp = 100; pop(P('體力回滿', 'Full health again'), { x: d.x, y: 1.9 }, '#555'); }
      else { d.hp = 0; endRound(a); }
    }
    showStats();
  }
  function endRound(w) {
    if (over) return; over = true; sfx('bell'); if (w) w.wins++;
    var done = F.some(function (f) { return f.wins >= 2; });
    banner = { text: w ? (done ? P('{n} 贏得比賽！', '{n} wins the match!') : P('{n} 贏得這一回合', '{n} wins the round')).replace('{n}', who(w)) : P('平手', 'Draw'), until: done ? Infinity : performance.now() + 2600, next: !done, hold: true };
  }
  function who(f) { return f.i ? P('紅衣', 'Red') : P('白衣', 'Cream'); }
  function newRound() {
    F.forEach(function (f) { f.x = f.i ? 1.1 : -1.1; f.hp = 100; f.kick = 0; f.flash = 0; play(f, f.items.idle); });
    timer = ROUND_S * 1000; over = false; pops.length = 0;
    banner = { text: mode === 'dummy' ? P('自由練習', 'Free practice') : P('第 {n} 回合', 'Round {n}').replace('{n}', F[0].wins + F[1].wins + 1), until: performance.now() + 1400, hold: true };
  }
  function newMatch() { F.forEach(function (f) { f.wins = 0; }); stats = { hits: 0, best: 0, blocked: 0 }; newRound(); showStats(); }

  // ---- drawing ----
  var V = null, poseMs = 0, camMid = 0;
  function pop(text, at, col) { pops.push({ text: text, x: at.x, y: at.y, col: col, born: performance.now() }); }
  function render(now) {
    var t0 = performance.now();
    F.forEach(function (f) { var it = f.act, x = f.x - (it.move ? dir(f) * it.h0 : 0); api.pose(f, f.at, f.i ? Math.PI : 0, x); });
    poseMs = poseMs * 0.9 + (performance.now() - t0) * 0.1;
    F.forEach(tint);
    var mid = (F[0].x + F[1].x) / 2, dx = (mid - camMid) * 0.08, C = api.controls;   // the view follows the fight; drag to turn round it
    camMid += dx; C.target.x += dx; api.camera.position.x += dx; C.update();
    api.renderer.render(api.scene, api.camera);
    hud(now);
  }
  function tint(f) {
    var on = f.flash > 0;
    if (on === !!f.lit) return; f.lit = on;
    f.avatar.rig.traverse(function (o) { if (o.isMesh && o.material && o.material.emissive) { o.material.emissive.set(on ? '#B01E12' : '#000000'); o.material.emissiveIntensity = on ? 0.55 : 0; } });
  }
  function hud(now) {
    F.forEach(function (f) { $('hp' + f.i).style.width = Math.max(0, f.hp) + '%'; $('w' + f.i).textContent = mode === 'dummy' ? '' : '●'.repeat(f.wins) + '○'.repeat(2 - f.wins); });
    $('clock').textContent = mode === 'dummy' ? '∞' : Math.ceil(timer / 1000);
    var box = api.box, W = box.clientWidth, H = box.clientHeight, html = '';
    pops = pops.filter(function (p) { return now - p.born < 1100; });
    pops.forEach(function (p) {
      V = V || new THREE.Vector3(); V.set(p.x, p.y + (now - p.born) / 1100 * 0.35, 0).project(api.camera);
      var x = (V.x + 1) / 2 * W, y = (1 - V.y) / 2 * H, a = 1 - Math.max(0, (now - p.born - 700) / 400);
      html += '<span style="left:' + x.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px;opacity:' + a.toFixed(2) + ';color:' + p.col + '">' + esc(p.text) + '</span>';
    });
    $('pops').innerHTML = html;
    var b = $('banner'); if (banner) { b.hidden = false; b.firstChild.textContent = banner.text; b.lastChild.hidden = banner.until !== Infinity; } else b.hidden = true;
    $('paused').hidden = !paused;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function showStats() {
    $('stats').textContent = mode === 'dummy' ? P('命中 {a} · 最佳連擊 {b} · 被擋 {c}', 'Hits {a} · best combo {b} · blocked {c}').replace('{a}', stats.hits).replace('{b}', stats.best).replace('{c}', stats.blocked)
      : P('回合：白衣 {a}，紅衣 {b}', 'Rounds: Cream {a}, Red {b}').replace('{a}', F[0].wins).replace('{b}', F[1].wins);
  }
  function loop(now) {
    var dt = last ? Math.min(now - last, 50) : 0; last = now;
    if (!paused && F[0].items && F[1].items) {
      if (banner && banner.until !== Infinity && now > banner.until) { var nx = banner.next; banner = null; if (nx) newRound(); }
      var hold = banner && banner.hold && banner.until - now > 600;
      if (!hold) { update(F[0], F[1], dt); update(F[1], F[0], dt); }
      var d = F[1].x - F[0].x; if (d < GAP) { var c = (GAP - d) / 2; F[0].x -= c; F[1].x += c; }
      if (mode !== 'dummy' && !over && !hold) { timer -= dt; if (timer <= 0) { timer = 0; endRound(F[0].hp === F[1].hp ? null : F[0].hp > F[1].hp ? F[0] : F[1]); } }
    }
    fresh.clear(); touchFresh.clear();
    if (F[0].items && F[1].items) render(now);
    requestAnimationFrame(loop);
  }

  // ---- sound ----
  var AC = null, snd = true;
  function sfx(k) {
    if (!snd) return;
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return; }
    var n = AC.currentTime, S = { hit: [0.12, 700, 0.3], heavy: [0.2, 380, 0.4], block: [0.07, 2600, 0.2], bell: [0.9, 1800, 0.12] }[k];
    if (k === 'bell') { var o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = 1320; g.gain.setValueAtTime(0.18, n); g.gain.exponentialRampToValueAtTime(0.001, n + S[0]); o.connect(g).connect(AC.destination); o.start(n); o.stop(n + S[0]); return; }
    var len = AC.sampleRate * S[0] | 0, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    var s = AC.createBufferSource(), fl = AC.createBiquadFilter(), gg = AC.createGain(); fl.type = 'bandpass'; fl.frequency.value = S[1]; gg.gain.value = S[2];
    s.buffer = buf; s.connect(fl).connect(gg).connect(AC.destination); s.start(n);
  }

  // ---- page controls ----
  function artOf(id) { return ARTS.filter(function (x) { return x.id === id; })[0]; }
  function fillArts() {
    [0, 1].forEach(function (i) {
      var sel = $('art' + i); sel.innerHTML = '';
      ARTS.forEach(function (a) { if (!window[a.lib] || !api.LIB[a.lib]) return; var o = document.createElement('option'); o.value = a.id; o.textContent = api.LIB[a.lib][0]; sel.appendChild(o); });
      sel.value = i ? 'muaythai' : 'wingchun';
      sel.addEventListener('change', function () { setArt(i, sel.value); });
    });
  }
  function setArt(i, id) {
    var a = artOf(id); if (!a) return;
    $('busy').hidden = false;
    setTimeout(function () { prepArt(F[i], a); $('busy').hidden = true; if (i === 0) pad(); keyList(); newMatch(); }, 30);
  }
  function pad() {
    var it = F[0].items, h = '';
    it.act.forEach(function (x, j) { h += '<button type="button"' + (j >= it.atk.length ? ' class="def"' : '') + ' data-t="act' + j + '">' + esc(x.name) + '</button>'; });
    $('padAct').innerHTML = h;
    [].forEach.call(document.querySelectorAll('#padAct button'), bindPad);
  }
  function keyList() {
    [0, 1].forEach(function (i) {
      var it = F[i].items, h = '<li><kbd>' + (i ? '←' : 'D') + '</kbd> ' + P('前進', 'step in') + ' · <kbd>' + (i ? '→' : 'A') + '</kbd> ' + P('後退', 'step back') + (it.fwd.name ? ' <small>(' + esc(it.fwd.name) + ')</small>' : '') + '</li>';
      it.act.forEach(function (x, j) { h += '<li><kbd>' + KEYNAME[i][j] + '</kbd> ' + esc(x.name) + (j >= it.atk.length ? ' <small>' + P('（防守）', '(defence)') + '</small>' : '') + '</li>'; });
      $('keys' + i).innerHTML = h;
      $('link' + i).href = api.LIB[F[i].art.lib][1];
    });
  }
  function bindPad(b) {
    var k = b.getAttribute('data-t');
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); if (k === 'fwd' || k === 'back') touch[k] = true; else touchFresh.add(k); b.classList.add('dn'); });
    var off = function () { if (k === 'fwd' || k === 'back') touch[k] = false; b.classList.remove('dn'); };
    b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
  }
  function setMode(m) {
    mode = m;
    [].forEach.call(document.querySelectorAll('[data-mode]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-mode') === m ? 'true' : 'false'); });
    newMatch();
  }
  var GAMEKEYS = new Set([].concat.apply([], KEYS.map(function (k) { return [].concat(k.back, k.fwd, [].concat.apply([], k.act)); })).concat(['KeyP']));
  function boot() {
    F = [mk(0, api.AVS.instructor), mk(1, api.AVS.partner)];
    var cam = api.camera, C = api.controls;
    cam.position.set(0, 1.2, 4.5); cam.fov = 36; cam.updateProjectionMatrix(); C.target.set(0, 0.92, 0); C.update();
    // a wide training floor: the lab's round floor made larger, its circle mark hidden
    api.scene.traverse(function (o) { if (!o.isMesh || !o.geometry) return; var g = o.geometry.type; if (g === 'RingGeometry') o.visible = false; if (g === 'CircleGeometry') { o.scale.setScalar(3); o.material.color.set('#E6DCCB'); } });
    if (api.scene.fog) { api.scene.fog.near = 9; api.scene.fog.far = 22; }
    fillArts();
    $('busy').hidden = false;
    setTimeout(function () {
      prepArt(F[0], artOf($('art0').value)); prepArt(F[1], artOf($('art1').value));
      $('busy').hidden = true; pad(); keyList(); api.resize(); setMode('cpu'); requestAnimationFrame(loop);
    }, 30);
    addEventListener('keydown', function (e) {
      if (!GAMEKEYS.has(e.code) || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      e.preventDefault(); if (e.repeat) return;
      if (e.code === 'KeyP') { togglePause(); return; }
      down.add(e.code); fresh.add(e.code);
    });
    addEventListener('keyup', function (e) { down.delete(e.code); });
    addEventListener('blur', function () { down.clear(); });
    addEventListener('resize', function () { api.resize(); });
    [].forEach.call(document.querySelectorAll('#padMove button'), bindPad);
    [].forEach.call(document.querySelectorAll('[data-mode]'), function (b) { b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); }); });
    $('pause').addEventListener('click', togglePause);
    $('restart').addEventListener('click', function () { paused = false; $('pause').textContent = P('暫停', 'Pause'); newMatch(); });
    $('sound').addEventListener('click', function () { snd = !snd; this.textContent = snd ? P('聲音：開', 'Sound on') : P('聲音：關', 'Sound off'); this.setAttribute('aria-pressed', snd ? 'true' : 'false'); });
    $('view').addEventListener('click', function () { cam.position.set(camMid, 1.2, 4.5); C.target.set(camMid, 0.92, 0); C.update(); });
    // used by the tests: read both fighters, play any move, measure feet
    window.SPAR_TEST = { F: F, ARTS: ARTS, items: function (i) { return F[i].items; }, ms: function () { return poseMs; },
      play: function (i, kind, j) { play(F[i], kind === 'act' ? F[i].items.act[j] : F[i].items[kind]); },
      setArt: function (i, id) { prepArt(F[i], artOf(id)); }, mode: setMode, place: function (a, b) { F[0].x = a; F[1].x = b; },
      poseAt: function (i, kind, t) { var f = F[i], it = f.items[kind]; api.prep(f, it.m, it.c); var x = f.x - (it.move ? dir(f) * it.h0 : 0); api.pose(f, t, f.i ? Math.PI : 0, x); var B = f.avatar.B, r = {}; ['LeftToeBase', 'RightToeBase'].forEach(function (n) { var v = api.wpos(B[n]); r[n] = [v.x, v.y, v.z]; }); return r; } };
  }
  function togglePause() { paused = !paused; $('pause').textContent = paused ? P('繼續', 'Resume') : P('暫停', 'Pause'); }
})();
