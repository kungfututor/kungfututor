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
    var B = f.avatar.B, n = 48, best = -1e9, bt = 0, bd = 7, bp = 'RightHand', h0;
    api.pose(f, 0, 0, 0); h0 = api.wpos(B.Hips).x;
    for (var i = 1; i < n; i++) {
      var t = f.total * 0.85 * i / n; api.pose(f, t, 0, 0);
      STRIKERS.forEach(function (s) { var b = B[s[0]]; if (!b) return; var v = api.wpos(b); if (v.y < 0.14) return; var x = v.x - h0; if (x > best) { best = x; bt = t; bd = s[1]; bp = s[0]; } });
    }
    it.impact = bt; it.reach = best + 0.05; it.dmg = bd; it.part = bp; it.total = f.total; it.from = 0; it.to = f.total;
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
    if (f.i === 0 && shake > 0) shake -= dt;
  }
  function guarded(d) { return d.act && d.items.def.indexOf(d.act) >= 0 && d.at > d.act.total * 0.12 && d.at < d.act.total * 0.8; }
  function strike(a, d, it) {
    var dist = Math.abs(d.x - a.x);
    if (dist > it.reach + HALF + 0.08 || dist < it.reach - 0.55) return;
    var pb = a.avatar.B[it.part], pv = pb ? api.wpos(pb) : null, spot = { x: pv ? (pv.x + d.x) / 2 : d.x, y: pv ? Math.max(0.5, pv.y) : 1.35, z: pv ? pv.z : 0 };
    if (guarded(d)) { sparks(spot, '#FFFFFF', 6, 0.6); pop(d.act.name + ' · ' + P('擋住', 'blocked'), spot, '#C98A12'); if (a.i === 0) stats.blocked++; d.kick += dir(a) * 0.06; sfx('block'); showStats(); return; }
    var now = performance.now(); a.combo = now - a.lastHit < 1600 ? a.combo + 1 : 1; a.lastHit = now;
    d.hp -= it.dmg; d.flash = 220; d.kick += dir(a) * 0.14;
    pop(it.name + (a.combo > 1 ? ' ×' + a.combo : ''), spot, a.i ? '#FF7A2E' : '#29E3FF'); sfx(it.dmg >= 9 ? 'heavy' : 'hit');
    sparks(spot, a.i ? '#FF8A3D' : '#3FE8FF', it.dmg >= 9 ? 16 : 10, it.dmg >= 9 ? 1.2 : 0.85); shake = it.dmg >= 9 ? 220 : 110;
    if (a.i === 0) { stats.hits++; stats.best = Math.max(stats.best, a.combo); }
    if (d.hp <= 0) {
      if (mode === 'dummy') { d.hp = 100; pop(P('體力回滿', 'Full health again'), { x: d.x, y: 1.9 }, '#555'); }
      else { d.hp = 0; endRound(a, 'ko'); }
    }
    showStats();
  }
  function endRound(w, why) {
    if (over) return; over = true; sfx('bell'); if (w) w.wins++;
    var done = F.some(function (f) { return f.wins >= 2; });
    banner = { text: why === 'ko' ? 'K.O.' : P('時間到', 'Time'), sub: w ? (done ? P('{n} 贏得比賽！', '{n} wins the match!') : P('{n} 贏得這一回合', '{n} wins the round')).replace('{n}', who(w)) : P('平手', 'Draw'),
      until: done ? Infinity : performance.now() + 2800, next: !done, hold: true };
  }
  function who(f) { return f.i ? P('紅衣', 'Red') : P('白衣', 'Cream'); }
  function artName(f) { return f.art && api.LIB[f.art.lib] ? api.LIB[f.art.lib][0] : ''; }
  function newRound() {
    F.forEach(function (f) { f.x = f.i ? 1.1 : -1.1; f.hp = 100; f.kick = 0; f.flash = 0; play(f, f.items.idle); });
    timer = ROUND_S * 1000; over = false; pops.length = 0;
    var n = F[0].wins + F[1].wins + 1;
    banner = { text: mode === 'dummy' ? P('自由練習', 'Free practice') : F[0].wins === 1 && F[1].wins === 1 ? P('最後一回合', 'Final round') : P('第 {n} 回合', 'Round {n}').replace('{n}', n), until: performance.now() + 1400, hold: true, fight: mode !== 'dummy' };
  }
  function newMatch() { F.forEach(function (f) { f.wins = 0; }); stats = { hits: 0, best: 0, blocked: 0 }; newRound(); showStats(); }

  // ---- drawing ----
  var V = null, poseMs = 0, camMid = 0, shake = 0;
  var SP = [], spTex = null;
  function sparks(at, col, n, size) {
    if (!spTex) { var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); spTex = new THREE.CanvasTexture(c); }
    var now = performance.now();
    for (var k = 0; k <= n; k++) {
      var s = SP.filter(function (q) { return !q.live; })[0];
      if (!s) { s = { o: new THREE.Sprite(new THREE.SpriteMaterial({ map: spTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })) }; api.scene.add(s.o); SP.push(s); }
      var big = k === 0, a = Math.random() * Math.PI * 2, e = (Math.random() - 0.3) * 1.6, sp = 1.5 + Math.random() * 2.5;
      s.live = true; s.born = now; s.life = big ? 260 : 380 + Math.random() * 220; s.big = big; s.size = big ? 1.1 * size : (0.12 + Math.random() * 0.12) * size;
      s.p = new THREE.Vector3(at.x, at.y, at.z || 0); s.v = big ? new THREE.Vector3() : new THREE.Vector3(Math.cos(a) * sp * 0.6, Math.sin(e) * sp, Math.sin(a) * sp * 0.6);
      s.o.material.color.set(big ? '#FFFFFF' : col); s.o.visible = true;
    }
  }
  function stepSparks(now) {
    SP.forEach(function (s) {
      if (!s.live) return; var k = (now - s.born) / s.life; if (k >= 1) { s.live = false; s.o.visible = false; return; }
      var t = (now - s.born) / 1000; s.o.position.copy(s.p).addScaledVector(s.v, t); s.o.position.y -= 2.5 * t * t;
      var sc = s.big ? s.size * (0.4 + k) : s.size * (1 - k); s.o.scale.set(sc, sc, 1); s.o.material.opacity = 1 - k;
    });
  }
  function pop(text, at, col) { pops.push({ text: text, x: at.x, y: at.y, col: col, born: performance.now() }); }
  function render(now) {
    var t0 = performance.now();
    F.forEach(function (f) { var it = f.act, x = f.x - (it.move ? dir(f) * it.h0 : 0); api.pose(f, f.at, f.i ? Math.PI : 0, x); });
    poseMs = poseMs * 0.9 + (performance.now() - t0) * 0.1;
    F.forEach(tint);
    var mid = (F[0].x + F[1].x) / 2, dx = (mid - camMid) * 0.08, C = api.controls;   // the view follows the fight; drag to turn round it
    camMid += dx; C.target.x += dx; api.camera.position.x += dx; C.update();
    stepSparks(now);
    var cam = api.camera, sh = shake > 0 ? shake / 220 * 0.035 : 0, ox = (Math.random() - 0.5) * sh, oy = (Math.random() - 0.5) * sh;
    cam.position.x += ox; cam.position.y += oy;
    api.renderer.render(api.scene, cam);
    cam.position.x -= ox; cam.position.y -= oy;
    hud(now);
  }
  function tint(f) {
    var on = f.flash > 0;
    if (on === !!f.lit) return; f.lit = on;
    f.avatar.rig.traverse(function (o) { if (o.isMesh && o.material && o.material.emissive) { o.material.emissive.set(on ? '#B01E12' : '#000000'); o.material.emissiveIntensity = on ? 0.55 : 0; } });
  }
  function hud(now) {
    F.forEach(function (f) { var w = Math.max(0, f.hp) + '%'; $('hp' + f.i).style.width = w; $('hg' + f.i).style.width = w; $('w' + f.i).textContent = mode === 'dummy' ? '' : '★'.repeat(f.wins) + '☆'.repeat(2 - f.wins); $('nm' + f.i).textContent = who(f) + ' · ' + artName(f); });
    $('clock').textContent = mode === 'dummy' ? '∞' : Math.ceil(timer / 1000);
    var box = api.box, W = box.clientWidth, H = box.clientHeight, html = '';
    pops = pops.filter(function (p) { return now - p.born < 1100; });
    pops.forEach(function (p) {
      V = V || new THREE.Vector3(); V.set(p.x, p.y + (now - p.born) / 1100 * 0.35, 0).project(api.camera);
      var x = (V.x + 1) / 2 * W, y = (1 - V.y) / 2 * H, a = 1 - Math.max(0, (now - p.born - 700) / 400);
      html += '<span style="left:' + x.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px;opacity:' + a.toFixed(2) + ';color:' + p.col + '">' + esc(p.text) + '</span>';
    });
    $('pops').innerHTML = html;
    var b = $('banner'); if (banner) { b.hidden = false; b.firstChild.textContent = banner.text; $('bsub').textContent = banner.sub || ''; b.lastChild.hidden = banner.until !== Infinity; } else b.hidden = true;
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
      if (banner && banner.until !== Infinity && now > banner.until) { var nx = banner.next, fi = banner.fight; banner = null; if (nx) newRound(); else if (fi) { banner = { text: P('開打！', 'Fight!'), until: now + 700 }; sfx('bell'); } }
      var hold = banner && banner.hold && banner.until - now > 600;
      if (!hold) { update(F[0], F[1], dt); update(F[1], F[0], dt); }
      var d = F[1].x - F[0].x; if (d < GAP) { var c = (GAP - d) / 2; F[0].x -= c; F[1].x += c; }
      if (mode !== 'dummy' && !over && !hold) { timer -= dt; if (timer <= 0) { timer = 0; endRound(F[0].hp === F[1].hp ? null : F[0].hp > F[1].hp ? F[0] : F[1], 'time'); } }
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
  var ICON = {
    fist: '<rect x="6" y="3" width="3.4" height="6" rx="1.7"/><rect x="10" y="2.4" width="3.4" height="6.4" rx="1.7"/><rect x="14" y="3" width="3.4" height="6" rx="1.7"/><path d="M4.5 10.5q0-2.5 2.5-2.5h10.5q2.5 0 2.5 2.5v3.5q0 7-7 7h-2q-6.5 0-6.5-6.5z"/>',
    kick: '<path d="M8 2h5l.8 9.2 6.6 4.6q1.6 1.6-.6 3.2H10q-3 0-3-3z"/>',
    joint: '<path d="M3 19.5 10.5 5l3.6 1.8L9.2 16H21v4.5H4z"/>',
    head: '<circle cx="12" cy="8.5" r="5.5"/><path d="M4.5 21q7.5-8 15 0z"/>',
    guard: '<path d="M12 2l8 3v6.5q0 7-8 10.5-8-3.5-8-10.5V5z"/>' };
  function iconOf(x, isDef) { if (isDef) return 'guard'; var p = x.part || ''; return /Toe/.test(p) ? 'kick' : /Head/.test(p) ? 'head' : /ForeArm|Leg/.test(p) ? 'joint' : 'fist'; }
  function pad() {
    var it = F[0].items, h = '', n = it.act.length;
    it.act.forEach(function (x, j) { var d = j >= it.atk.length; h += '<button type="button" class="g-act' + (d ? ' def' : '') + (j === 0 ? ' big' : '') + '" data-t="act' + j + '" aria-label="' + esc(x.name) + '"><i><svg viewBox="0 0 24 24">' + ICON[iconOf(x, d)] + '</svg></i><span>' + esc(x.name) + '</span></button>'; });
    var el = $('padAct'); el.innerHTML = h; el.style.setProperty('--cols', n <= 4 ? 2 : n <= 9 ? 3 : 4);
    [].forEach.call(el.querySelectorAll('button'), bindPad);
  }
  // the joystick: drag right to step in, left to step back (the cream fighter faces right)
  function stick() {
    var el = $('gstick'), kn = $('gknob'), id = null, cx = 0;
    function set(dx) { var r = el.clientWidth * 0.3; dx = Math.max(-r, Math.min(r, dx)); kn.style.transform = 'translateX(' + dx + 'px)'; touch.fwd = dx > r * 0.3; touch.back = dx < -r * 0.3; }
    el.addEventListener('pointerdown', function (e) { e.preventDefault(); id = e.pointerId; try { el.setPointerCapture(id); } catch (er) {} var b = el.getBoundingClientRect(); cx = b.left + b.width / 2; set(e.clientX - cx); });
    el.addEventListener('pointermove', function (e) { if (e.pointerId === id) set(e.clientX - cx); });
    var off = function (e) { if (e.pointerId !== id) return; id = null; set(0); };
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off);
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
    cam.fov = 36; cam.updateProjectionMatrix(); C.maxDistance = 9;
    // the fight takes place on a street of old shophouses (the lab's round floor and its circle mark are hidden)
    api.scene.traverse(function (o) { if (!o.isMesh || !o.geometry) return; var g = o.geometry.type; if (g === 'RingGeometry' || g === 'CircleGeometry') o.visible = false; });
    street();
    fillArts();
    $('busy').hidden = false;
    setTimeout(function () {
      prepArt(F[0], artOf($('art0').value)); prepArt(F[1], artOf($('art1').value));
      $('busy').hidden = true; pad(); keyList(); api.resize(); homeCam(); faces(); setMode('cpu'); requestAnimationFrame(loop);
    }, 30);
    addEventListener('keydown', function (e) {
      if (!GAMEKEYS.has(e.code) || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      e.preventDefault(); if (e.repeat) return;
      if (e.code === 'KeyP') { togglePause(); return; }
      down.add(e.code); fresh.add(e.code);
    });
    addEventListener('keyup', function (e) { down.delete(e.code); });
    addEventListener('blur', function () { down.clear(); });
    addEventListener('resize', function () { api.resize(); homeCam(); });
    document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement) $('lab-stage').classList.remove('fs-fake'); setTimeout(function () { api.resize(); homeCam(); }, 60); });
    stick();
    $('gpause').addEventListener('click', togglePause); $('mResume').addEventListener('click', togglePause);
    $('mRestart').addEventListener('click', function () { $('restart').click(); });
    $('gfull').addEventListener('click', function () { full(!isFull()); }); $('full').addEventListener('click', function () { full(true); });
    $('mFull').addEventListener('click', function () { full(false); togglePause(); });
    [].forEach.call(document.querySelectorAll('[data-mode]'), function (b) { b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); }); });
    $('pause').addEventListener('click', togglePause);
    $('restart').addEventListener('click', function () { paused = false; $('pause').textContent = P('暫停', 'Pause'); newMatch(); });
    $('sound').addEventListener('click', function () { snd = !snd; this.textContent = snd ? P('聲音：開', 'Sound on') : P('聲音：關', 'Sound off'); this.setAttribute('aria-pressed', snd ? 'true' : 'false'); });
    $('view').addEventListener('click', homeCam);
    // used by the tests: read both fighters, play any move, measure feet
    window.SPAR_TEST = { F: F, ARTS: ARTS, view: function (x, y, z) { cam.position.set(x, y, z); C.update(); }, items: function (i) { return F[i].items; }, ms: function () { return poseMs; },
      play: function (i, kind, j) { play(F[i], kind === 'act' ? F[i].items.act[j] : F[i].items[kind]); },
      setArt: function (i, id) { prepArt(F[i], artOf(id)); }, mode: setMode, place: function (a, b) { F[0].x = a; F[1].x = b; },
      poseAt: function (i, kind, t) { var f = F[i], it = f.items[kind]; api.prep(f, it.m, it.c); var x = f.x - (it.move ? dir(f) * it.h0 : 0); api.pose(f, t, f.i ? Math.PI : 0, x); var B = f.avatar.B, r = {}; ['LeftToeBase', 'RightToeBase'].forEach(function (n) { var v = api.wpos(B[n]); r[n] = [v.x, v.y, v.z]; }); return r; } };
  }
  function togglePause() { paused = !paused; $('pause').textContent = paused ? P('繼續', 'Resume') : P('暫停', 'Pause'); $('mFull').hidden = !isFull(); }
  // full screen: the stage fills the screen (phones that cannot do real full screen get the same look)
  function isFull() { return !!document.fullscreenElement || $('lab-stage').classList.contains('fs-fake'); }
  function full(on) {
    var el = $('lab-stage');
    if (on) {
      var r = el.requestFullscreen ? el.requestFullscreen() : null;
      if (r && r.then) r.then(function () { try { screen.orientation.lock('landscape').catch(function () {}); } catch (e) {} }).catch(function () { el.classList.add('fs-fake'); api.resize(); homeCam(); });
      else { el.classList.add('fs-fake'); }
    } else { if (document.fullscreenElement) document.exitFullscreen(); el.classList.remove('fs-fake'); }
    setTimeout(function () { api.resize(); homeCam(); }, 60);
  }
  // the side view, pulled back on narrow screens so both fighters fit
  function homeCam() {
    var cam = api.camera, C = api.controls, a = cam.aspect || 1.6, d = a >= 1.5 ? 5.4 : Math.min(7.4, 5.4 * Math.pow(1.5 / a, 0.9));
    cam.fov = Math.min(62, Math.max(36, 2 * Math.atan(2.6 / d / a) * 180 / Math.PI)); cam.updateProjectionMatrix();
    cam.position.set(camMid, 1.45, d); C.target.set(camMid, 1.0, 0); C.update();
  }
  // a face picture of each fighter for the top bar, taken from the 3D model itself
  function faces() {
    var R = api.renderer, cv = R.domElement, pc = new THREE.PerspectiveCamera(22, cv.width / cv.height, 0.05, 20);
    F.forEach(function (f) {
      api.pose(f, 0, f.i ? Math.PI : 0, f.x);
      var h = api.wpos(f.avatar.B.Head), s = f.i ? -1 : 1;
      pc.position.set(h.x + s * 0.62, h.y + 0.06, 0.32); pc.lookAt(h.x, h.y + 0.07, 0);
      R.render(api.scene, pc);
      var m = Math.min(cv.width, cv.height), o = document.createElement('canvas'); o.width = o.height = 128;
      o.getContext('2d').drawImage(cv, (cv.width - m) / 2, (cv.height - m) / 2, m, m, 0, 0, 128, 128);
      try { $('face' + f.i).style.backgroundImage = 'url(' + o.toDataURL('image/jpeg', 0.85) + ')'; } catch (e) {}
    });
  }
  // ---- the street: old shophouses on both sides, so the fight looks right from every angle ----
  function street() {
    var S = api.scene, T = THREE, M = {}, mat = function (c) { return M[c] || (M[c] = new T.MeshStandardMaterial({ color: c, roughness: 0.9 })); };
    function box(w, h, d, c, x, y, z, g) { var m = new T.Mesh(new T.BoxGeometry(w, h, d), typeof c === 'string' ? mat(c) : c); m.position.set(x, y, z); (g || S).add(m); return m; }
    function cyl(r1, r2, h, c, x, y, z, g) { var m = new T.Mesh(new T.CylinderGeometry(r1, r2, h, 14), mat(c)); m.position.set(x, y, z); (g || S).add(m); return m; }
    function tex(w, h, draw) { var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
    S.background = tex(4, 256, function (g, w, h) { var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5FA8DC'); gr.addColorStop(0.55, '#A9D3EE'); gr.addColorStop(1, '#F3E3C4'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    S.fog = new T.Fog('#D9E4E8', 16, 42);
    var road = tex(256, 256, function (g, w, h) { g.fillStyle = '#5E6166'; g.fillRect(0, 0, w, h); for (var i = 0; i < 2600; i++) { var v = 80 + Math.random() * 40 | 0; g.fillStyle = 'rgb(' + v + ',' + v + ',' + (v + 4) + ')'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
    road.wrapS = road.wrapT = T.RepeatWrapping; road.repeat.set(16, 10);
    var ground = new T.Mesh(new T.PlaneGeometry(64, 40), new T.MeshStandardMaterial({ map: road, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; S.add(ground);
    for (var x = -30; x < 30; x += 2.4) { [-1.7, 1.7].forEach(function (z) { var l = box(1.2, 0.01, 0.1, '#EDE7D6', x, 0.005, z); l.receiveShadow = true; }); }
    [[-3.6, -1], [3.6, 1]].forEach(function (p) { var pv = box(64, 0.16, 2.4, '#B9B0A2', 0, 0.08, p[0] - p[1] * 1.0); pv.receiveShadow = true; box(64, 0.18, 0.18, '#8F877B', 0, 0.09, p[0] + p[1] * 0.2); });
    var WALL = ['#EFE3C8', '#CFE3D6', '#E8C27A', '#D98B6A', '#A9C8DE', '#F2D0C2', '#E0D3A8', '#BFD6C2'];
    var SIGNS = [['茶館', 'TEA'], ['麵', 'NOODLES'], ['武館', 'KUNG FU'], ['藥', 'HERBS'], ['包', 'BAO'], ['布', 'CLOTH'], ['功夫', 'KUNGFU TUTOR'], ['餅', 'CAKES'], ['書', 'BOOKS'], ['果', 'FRUIT']];
    function sign(a) { return new T.MeshStandardMaterial({ roughness: 0.8, map: tex(256, 96, function (g, w, h) { g.fillStyle = '#7A1E16'; g.fillRect(0, 0, w, h); g.strokeStyle = '#E8B84A'; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#F5D27A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 44px serif'; g.fillText(a[0], w / 2, 38); g.font = 'bold 18px sans-serif'; g.fillText(a[1], w / 2, 76); }) }); }
    function row(zFront, face, seed) {
      var g = new T.Group(); g.rotation.y = face > 0 ? 0 : Math.PI; g.position.z = zFront; S.add(g);
      for (var i = 0, x = -24; x < 24; i++) {
        var w = 3 + ((i * 7 + seed) % 4) * 0.4, h = 5.5 + ((i * 5 + seed) % 4) * 0.9, c = WALL[(i + seed) % WALL.length], cx = x + w / 2;
        box(w, h, 2.4, c, cx, h / 2, -1.2, g);                                        // the house
        box(w + 0.3, 0.25, 2.9, '#4A3A33', cx, h + 0.12, -1.1, g);                    // the eave
        box(w - 0.6, 2.3, 0.1, '#2E2A28', cx, 1.15, 0.01, g);                          // shop opening
        var aw = box(w - 0.3, 0.08, 1.1, ['#C8402E', '#2E5E4E', '#C98A12', '#3E6FA8'][(i + seed) % 4], cx, 2.75, 0.45, g); aw.rotation.x = 0.28;
        var sg = box(Math.min(2.4, w - 0.8), 0.7, 0.08, sign(SIGNS[(i + seed) % SIGNS.length]), cx, 3.45, 0.06, g);
        for (var fl = 0; fl < Math.floor((h - 3.6) / 1.6); fl++) for (var k = -1; k <= 1; k += 2) {
          var wy = 4.6 + fl * 1.6, wx = cx + k * w * 0.24;
          box(0.75, 0.95, 0.06, '#5A7F96', wx, wy, 0.02, g); box(0.9, 0.08, 0.16, '#F4EEE0', wx, wy - 0.52, 0.06, g);
          box(0.34, 0.95, 0.05, '#2E5E4E', wx - 0.56, wy, 0.04, g); box(0.34, 0.95, 0.05, '#2E5E4E', wx + 0.56, wy, 0.04, g);
        }
        if ((i + seed) % 3 === 0) { cyl(0.28, 0.25, 0.8, '#E2752C', cx - w * 0.3, 0.4 + 0.16, 0.9, g); cyl(0.28, 0.25, 0.8, '#E2752C', cx - w * 0.3 + 0.62, 0.4 + 0.16, 0.95, g); }
        if ((i + seed) % 4 === 1) { box(0.7, 0.6, 0.7, '#A57A4A', cx + w * 0.3, 0.46, 0.9, g); box(0.5, 0.45, 0.5, '#B98C58', cx + w * 0.3, 0.98, 0.9, g); }
        if ((i + seed) % 5 === 2) { cyl(0.22, 0.18, 0.5, '#8A5A3A', cx + w * 0.35, 0.41, 0.8, g); var pl = new T.Mesh(new T.SphereGeometry(0.42, 12, 10), mat('#4E8A4A')); pl.position.set(cx + w * 0.35, 0.95, 0.8); g.add(pl); }
        x += w;
      }
      // lantern strings and poles along the pavement
      for (var px = -17.5; px <= 21; px += 7) {
        cyl(0.07, 0.09, 6, '#3B3B3B', px, 3, 1.6, g);
        for (var q = 0; q < 6; q++) { var lx = px + 0.8 + q; var ly = 4.6 - Math.sin((q + 0.5) / 6 * Math.PI) * 0.5; var ln = new T.Mesh(new T.SphereGeometry(0.17, 12, 10), new T.MeshStandardMaterial({ color: '#D8261E', emissive: '#7A0E08', emissiveIntensity: 0.6, roughness: 0.6 })); ln.scale.y = 1.25; ln.position.set(lx, ly, 1.6); g.add(ln); box(0.12, 0.05, 0.12, '#E8B84A', lx, ly + 0.22, 1.6, g); }
      }
    }
    row(-4.9, 1, 0); row(11.2, -1, 3);
    // hills and a temple roof far away down the street
    [[-32, 0, 9], [32, 0, 9]].forEach(function (p) { var hl = new T.Mesh(new T.ConeGeometry(9, p[2], 6), mat('#8FAE9C')); hl.position.set(p[0], p[2] / 2 - 0.5, p[1]); S.add(hl); });
  }
})();
