/* Surfing (Olympic shortboard) — 5 lessons: paddling prone, the pop-up, the stance and riding along the wave, the bottom turn,
 * the cutback.
 *
 * SOURCES (opened in this session; technique wording is our own):
 *  - SurferToday "How to paddle on a surfboard": lie centred with the stringer along the body, nose slightly above the water and toes
 *    barely off the tail; chest up, back arched, look forward; legs together and feet out of the water; shoulder high as the hand
 *    enters the water, bend the arm reaching forward, pull underwater in an S-curve; alternate arms (windmill); too far back = the board
 *    bogs, too far forward = it pearls (dives); match the speed of the wave with the last strokes.
 *  - SurferToday "How to pop up fast on a surfboard": lie on the belly on the stringer, hands to the rails about where the ribs are,
 *    push up and swing the feet under the body through the space, twist the hips so the dominant foot goes forward, both feet land
 *    together along the centre line mid-board, shoulders forward, knees bent, back straight, arms up for balance, eyes ahead not down.
 *  - SurferToday "How to adopt a proper surfing stance": natural stance by the fall-forward test (the leg that catches you is the
 *    front leg); beginners keep a low stance, feet about shoulder-width apart, knees bent, hands near the rails or waist level; feet over the
 *    stringer and centred across the board; too far back bogs the board; front foot pointing sideways, not at the nose.
 *  - SurferToday "How to do a bottom turn in surfing": take off steep and late, low stance with bent knees, feet centred over the
 *    stringer, press on the toes so the rail bites, delay the turn as long as you can without losing speed, then climb the face; do not lean
 *    too far forward (frontside) or the rail digs.
 *  - SurferToday "How to do a cutback in surfing": drive off the bottom, pick the spot, shift weight from toe side to heel side with the
 *    back foot, front foot controls the rail-to-rail change, look over the shoulder and keep the nose from burying, an S-shaped line on
 *    the wave face at speed on a diagonal face; it brings you back to the breaking part of the wave (the power source).
 *  - Wikipedia "Surfing": modern shortboards (three-fin thruster) are usually about 180-210 cm (6 to 7 ft) long; a bottom turn is made
 *    at the bottom or middle of the face; a cutback turns back towards the breaking wave.
 *  - Rules / judging: ISA Rule Book December 2024 (isasurf.org): judging criteria, 0.1-10 scale, heat counts, priority and
 *    interference penalties (chapter pages 38-39, 11.x), leash policy.
 *
 * HOW IT IS DRAWN. 0.0095 m per unit. Board 210 units long (2.0 m, within the shortboard range above), 55 wide, 7.9 thick, with
 * rocker (nose 13, tail 6 units: assumption) and three fins. The board is a small 3D model, so paddling and the pop-up are drawn from
 * the side (profile) and the three riding lessons from the beach looking at the face of the wave (the face is a plane tilted
 * about 48 degrees; the board's heading turns inside that plane, so a cutback really turns the board right round and
 * a bottom turn really goes down then up the face). The rider stands sideways on the board with the shoulders along it:
 * from the beach the chest points at the wave, so the picture shows the surfer's back (the engine's front view, hw / sw).
 * Wave heights and tilt are drawn, not measured. Pose keys for props (all have defaults in base): bx bh = board centre x and height of the
 * board's underside centre; bp pitch (profile) ; ba tilt of the wave face; bw heading inside the face; br rail roll; wa wave
 * height and wx its position (profile scenes); s scroll of the water texture.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  var sin = function (a) { return Math.sin(a * D2R); }, cos = function (a) { return Math.cos(a * D2R); };
  var GY = 214, CX = 210, TILT = 48, FOOT = 3.0;

  /* ---------- the board (board frame: u along it, nose +; v across it, towards the viewer +; w up from the underside centre) ---------- */
  var H2 = 105, WMAX = 27.5;
  function rock(u) { var a = Math.abs(u) / H2; return u > 0 ? 13 * Math.pow(a, 2.2) : 6 * Math.pow(a, 2.2); }
  function thick(u) { return 1.4 + 6.5 * (1 - Math.pow(Math.abs(u) / H2, 1.8)); }
  function zb(u) { return rock(u); }
  function zt(u) { return rock(u) + thick(u); }
  function half(u) { var a = Math.abs(u) / H2; return WMAX * Math.pow(Math.max(0, 1 - Math.pow(a, u > 0 ? 2 : 2.6)), u > 0 ? 0.62 : 0.5); }
  function top(u) { var e = 0.5; return { w: zt(u), s: Math.atan2(zt(u + e) - zt(u - e), 2 * e) / D2R }; }

  /* board frame -> world offset (x right, y UP, z to the viewer): roll (br) about the long axis, heading (bw) about the deck normal,
     tilt of the wave face (ba) about the x axis, then pitch (bp) about z */
  function bt(p, u, v, w_) {
    var rr = (p.br || 0) * D2R, hd = (p.bw || 0) * D2R, ta = (p.ba || 0) * D2R, th = (p.bp || 0) * D2R;
    var v0 = v * Math.cos(rr) - w_ * Math.sin(rr), w0 = v * Math.sin(rr) + w_ * Math.cos(rr);
    var u1 = u * Math.cos(hd) - v0 * Math.sin(hd), v1 = u * Math.sin(hd) + v0 * Math.cos(hd);
    var v2 = v1 * Math.cos(ta) - w0 * Math.sin(ta), w2 = v1 * Math.sin(ta) + w0 * Math.cos(ta);
    return { x: u1 * Math.cos(th) - w2 * Math.sin(th), y: u1 * Math.sin(th) + w2 * Math.cos(th), z: v2 };
  }

  /* ---------- the water ---------- */
  function surf(x, A, X0, W) { return A / (1 + Math.exp((x - X0) / W)); }       // profile scenes: a swell higher behind (left) and lower ahead
  /* board resting on the water in profile: centre x, wave height A, face centre X0, softness W */
  function onWave(bx, A, X0, W) {
    var y = surf(bx, A, X0, W), e = 1, sl = (surf(bx + e, A, X0, W) - surf(bx - e, A, X0, W)) / (2 * e), th = Math.atan(sl) / D2R;
    return { bx: bx, bh: y - 2.6 / cos(th), bp: th, wa: A, wx: X0 };
  }

  /* ---------- the rider ---------- */
  function footPos(b, f) {
    if (f.u !== undefined) {
      var T = top(f.u), s = T.s * D2R, d = { x: Math.cos(s), y: Math.sin(s) }, n = { x: -Math.sin(s), y: Math.cos(s) }, up = FOOT + (f.up || 0);
      var cu = f.u + n.x * up, cw = T.w + n.y * up;
      var a = bt(b, cu - 5 * d.x, 0, cw - 5 * d.y), t = bt(b, cu + 5 * d.x, 0, cw + 5 * d.y);
      var pd = Math.sqrt((t.x - a.x) * (t.x - a.x) + (t.y - a.y) * (t.y - a.y));
      var ang = pd > 4 ? Math.atan2(t.x - a.x, -(t.y - a.y)) / D2R : (cos(b.bw || 0) < 0 ? -1 : 1) * (90 + (b.bp || 0) + T.s);
      return { x: b.bx + a.x, y: b.bh + a.y, a: ang + (f.tilt || 0) };
    }
    return { x: b.bx + f.dx, y: b.bh + f.dy, a: f.a === undefined ? 90 : f.a };
  }
  var ARMS = [38, 62, -38, -62];
  function rider(b, o) {
    var turn = o.turn === undefined ? 1 : o.turn, psi = b.bw || 0, wide = Math.abs(cos(psi)), face = cos(psi) < -0.001 ? -1 : 1;
    var fN = footPos(b, o.ff), fF = footPos(b, o.fb);
    /* an ankle only bends about 40 degrees from square: where the face is steep the foot is held at that limit (small gap under the toe) */
    var sg = face < 0 ? -1 : 1; fN.a = sg * Math.max(62, Math.min(100, sg * fN.a)); fF.a = sg * Math.max(62, Math.min(100, sg * fF.a));
    var hx = o.hipX !== undefined ? b.bx + o.hipX : (fN.x + fF.x) / 2 + (o.hx || 0);
    var hy = o.hipY !== undefined ? o.hipY : (fN.y + fF.y) / 2 + o.hh;
    var A = o.arms || ARMS, lTv = o.lT === undefined ? 1 : o.lT, reach = 44 + 44 * lTv - 0.8, hwv = 9 * turn * wide;
    if (o.hipY === undefined) {
      [[fN, hwv], [fF, -hwv]].forEach(function (q) {
        var dx = hx + q[1] - q[0].x, mx = q[0].y + Math.sqrt(Math.max(1, reach * reach - dx * dx));
        if (hy > mx) hy = mx;
      });
    }
    function loc(x) { return face < 0 ? 2 * hx - x : x; }
    return m(b, {
      x: hx, y: GY - hy, t: o.t || 0, h: o.h || 0, hw: hwv, sw: 16 * turn * wide, lT: lTv,
      su: A[0], sl: A[1], fu: A[2], fl: A[3], fN: { x: loc(fN.x), y: GY - fN.y }, fF: { x: loc(fF.x), y: GY - fF.y },
      ftN: face < 0 ? -fN.a : fN.a, ftF: face < 0 ? -fF.a : fF.a, kbN: 1, kbF: 1, face: face, wN: o.wN || 0, wF: o.wF || 0, hsN: o.hsN || 'relaxed', hsF: o.hsF || 'relaxed'
    });
  }
  /* a rider lying or kneeling on the board seen from the side: hip (u, up above the deck), torso angle tb from the deck's upright
     (90 = flat along the deck), head tb+h; hands / feet as points on the board frame { u, up } (ankle) with foot angle a relative to the deck */
  function prone(b, o) {
    function W(q) { var T = top(q.u), r = bt(b, q.u, 0, T.w + q.up); return { x: b.bx + r.x, y: b.bh + r.y }; }
    var hip = W(o.hip), pit = b.bp || 0, turn = o.turn === undefined ? 0 : o.turn;
    var p = m(b, { x: hip.x, y: GY - hip.y, t: o.tb - pit, h: o.h || 0, hw: 9 * turn, sw: 16 * turn, lT: o.lT === undefined ? 1 : o.lT, face: 1, kbN: 1, kbF: 1,
      wN: o.wN || 0, wF: o.wF || 0, hsN: o.hsN || 'relaxed', hsF: o.hsF || 'relaxed' });
    var A = o.arms;
    if (o.handN) { var hN = W(o.handN); p.hN = { x: hN.x, y: GY - hN.y }; p.su = 40; p.sl = 60; }
    if (o.handF) { var hF = W(o.handF); p.hF = { x: hF.x, y: GY - hF.y }; p.fu = -40; p.fl = -60; }
    if (A) { p.su = A[0]; p.sl = A[1]; p.fu = A[2]; p.fl = A[3]; }
    var fa = W(o.ffN), fb = W(o.ffF);
    p.fN = { x: fa.x, y: GY - fa.y }; p.fF = { x: fb.x, y: GY - fb.y };
    p.ftN = o.ffN.a - pit; p.ftF = o.ffF.a - pit;
    return p;
  }
  var B0 = { bx: CX, bh: 0, bp: 0, br: 0, bw: 0, ba: 0, wa: 0, wx: CX, s: 0 };
  function bs(o) { return m(B0, o || {}); }
  /* K(d, ...) is a key pose REACHED in d ms; arr() turns it into the engine's frame lengths (time going on to the next key) */
  function arr(fr) { var d0 = fr.map(function (f) { return f.d; }), n = fr.length; fr.forEach(function (f, i) { f.d = d0[(i + 1) % n]; }); return fr; }
  function K(d, b, o, cz, ce, side) { var f = { d: d, p: side ? prone(b, o) : rider(b, o) }; if (cz) f.c = cap(cz, ce); return f; }

  /* ---------- the picture of the board ---------- */
  function boardSvg(p, X, Y) {
    var N = 30, us = [], i, pcs = [];
    for (i = 0; i <= N; i++) us.push(-H2 + 2 * H2 * i / N);
    function P3(u, v, w_) { var r = bt(p, u, v, w_); return { x: X(p.bx + r.x), y: Y(p.bh + r.y), z: r.z }; }
    function strip(a, b) { return a.concat(b.slice().reverse()); }
    function meanZ(pts) { var z = 0; pts.forEach(function (q) { z += q.z; }); return z / pts.length; }
    var topP = us.map(function (u) { return P3(u, half(u), zt(u)); }), topM = us.map(function (u) { return P3(u, -half(u), zt(u)); });
    var botP = us.map(function (u) { return P3(u, half(u), zb(u)); }), botM = us.map(function (u) { return P3(u, -half(u), zb(u)); });
    var faces = [
      { n: [0, 0, 1], pts: strip(topP, topM), fill: '#F7F2E7', st: '#6B6454' },
      { n: [0, 0, -1], pts: strip(botP, botM), fill: '#C9BFA6', st: '#6B6454' },
      { n: [0, 1, 0], pts: strip(topP, botP), fill: '#E9E2D0', st: '#6B6454' },
      { n: [0, -1, 0], pts: strip(topM, botM), fill: '#DAD3BF', st: '#6B6454' }];
    faces.forEach(function (f) {
      var nz = bt(p, f.n[0], f.n[1], f.n[2]).z;
      if (nz > 0.001) pcs.push({ z: meanZ(f.pts), g: S.poly(f.pts.concat([f.pts[0]]), f.st, 1.1, f.fill) });
    });
    // the stringer line down the deck, and three fins under the tail
    var sp = us.map(function (u) { return P3(u, 0, zt(u) + 0.2); });
    if (bt(p, 0, 0, 1).z > 0.05) pcs.push({ z: 0.01, g: S.poly(sp, '#B7AD93', 1) });
    [[-61, 0], [-50, 16], [-50, -16]].forEach(function (f) {
      var u0 = f[0], v = f[1], a = P3(u0 + 12, v, zb(u0 + 12)), b = P3(u0, v, zb(u0)), c = P3(u0 + 2, v, zb(u0) - 11);
      pcs.push({ z: v * 0.2 - 0.5, g: S.poly([a, b, c, a], '#3A3F4E', 1, '#6B7180') });
    });
    pcs.sort(function (a, b) { return a.z - b.z; });
    return pcs.map(function (q) { return q.g; }).join('');
  }

  /* ---------- the sea scenes ---------- */
  function seaProfile(p, X, Y, sc, cxs) {                 // side view: the water line with a swell, depth lines moving back
    var A = p.wa, X0 = p.wx, W = 62, pts = [], x, px;
    for (px = -4; px <= 424; px += 6) { x = CX + (px - CX) / sc; pts.push({ x: px, y: Y(surf(x, A, X0, W)) }); }
    var fill = pts.concat([{ x: 424, y: 262 }, { x: -4, y: 262 }]);
    var g = S.poly(fill.concat([fill[0]]), 'none', 0, 'rgba(120,180,225,0.30)');
    g += S.poly(pts, '#2F7BD8', 2.2);
    [14, 30, 48].forEach(function (d, k) {
      var q = pts.map(function (t) { return { x: t.x, y: t.y + d * sc }; });
      var off = (((p.s || 0) * sc * (0.6 + 0.2 * k)) % 22 + 22) % 22;
      g += S.poly(q, 'rgba(47,123,216,0.45)', 1.2, 'none', ' stroke-dasharray="9 13" stroke-dashoffset="' + off.toFixed(1) + '"');
    });
    return g;
  }
  var FACE = { x0: -40, h0: 300, x1: 480, h1: 110 };          // the lip: from the high breaking part (left) down the shoulder (right)
  function lipH(x) { return FACE.h0 + (FACE.h1 - FACE.h0) * (x - FACE.x0) / (FACE.x1 - FACE.x0); }
  function seaFace(p, X, Y, sc) {                          // the wave seen from the beach
    var pts = [], i, g = '';
    for (i = 0; i <= 28; i++) { var x = FACE.x0 + (FACE.x1 - FACE.x0) * i / 28; pts.push({ x: X(x), y: Y(lipH(x)) }); }
    var base = [{ x: X(FACE.x1), y: Y(0) }, { x: X(FACE.x0), y: Y(0) }];
    g += S.poly(pts.concat(base).concat([pts[0]]), 'none', 0, '#BFE3F2');
    // face lines running down the wave, drifting with s
    var off = ((p.s || 0) * 0.5) % 40;
    for (i = -2; i < 14; i++) {
      var xa = i * 40 - off, ha = lipH(xa), hb = 0;
      g += S.line({ x: X(xa), y: Y(Math.max(8, ha - 6)) }, { x: X(xa - 22), y: Y(hb + 4) }, 'rgba(47,123,216,0.35)', 1.2);
    }
    g += S.poly(pts, '#2F7BD8', 2.4);
    // whitewater behind (left) the surfer
    var foam = '';
    for (i = 0; i < 9; i++) { var fx = -30 + i * 20, fh = Math.max(14, lipH(fx) - 20 - ((i * 37) % 50)); foam += S.circle({ x: X(fx), y: Y(fh) }, 10 * sc + (i % 3) * 3, '#FFFFFF', '#CFE3EE', 1); }
    g += foam;
    g += S.line({ x: 0, y: Y(0) }, { x: 420, y: Y(0) }, '#2F7BD8', 2.2);
    return g;
  }
  function pathLine(F, X, Y) {                             // the surfer's line on the face, dotted
    var pts = [];
    F.forEach(function (f) { pts.push({ x: X(f.p.bx), y: Y(f.p.bh) }); });
    return S.poly(pts, 'rgba(217,45,32,0.7)', 1.4, 'none', ' stroke-dasharray="2 5"');
  }

  /* ---------- 1. paddling ---------- */
  var SP = { A: 0, X0: 230, W: 62 };
  function paddleClip() {
    var fr = [], b0 = bs({ bx: CX - 10, bh: -2.6, bp: 0 });
    // stroke positions of a hand (board frame: u along the board, up above the deck)
    var ENTRY = { u: 84, up: -2 }, MID = { u: 52, up: -9 }, FINISH = { u: 14, up: -6 }, REC = { u: 56, up: 30 };
    function pose(bb, n, f, cz, ce, d, tbx) {
      return K(d || 300, bb, { hip: { u: -6, up: 11 }, tb: 62, h: 28, handN: n, handF: f, ffN: { u: -88, up: 9, a: -30 }, ffF: { u: -90, up: 8, a: -30 }, lT: 1 }, cz, ce, true);
    }
    fr.push(pose(bs({ bx: CX - 10, bh: -2.6 + 0.8, bp: 1.5, s: 0 }), REC, FINISH, '趴在板子正中央，板頭微微翹出水面，腳尖剛好到板尾；挺胸、背微弓、眼睛看前方', 'Lie in the middle of the board, nose just above the water and toes barely off the tail; chest up, back arched, eyes forward', 700));
    var seq = [[ENTRY, FINISH], [MID, REC], [FINISH, ENTRY], [REC, MID]], s = 0;
    for (var cyc = 0; cyc < 2; cyc++) seq.forEach(function (q, i) {
      s += 22;
      fr.push(pose(bs({ bx: CX - 10, bh: -2.6 + 0.8, bp: 1.5, s: s }), q[0], q[1],
        cyc === 0 && i === 0 ? '手掌微微合攏，肩膀抬高，手臂彎曲向前伸，再入水' : cyc === 0 && i === 1 ? '在水下劃出 S 形，一路推到臀部旁，用整條手臂推水' : cyc === 0 && i === 2 ? '兩手輪流，像風車；一隻手出水時另一隻手入水' : undefined,
        cyc === 0 && i === 0 ? 'Cup the hand slightly, shoulder high, bend the arm reaching forward and enter the water' : cyc === 0 && i === 1 ? 'Pull in an S-curve underwater, all the way back to the hip, pushing with the whole arm' : cyc === 0 && i === 2 ? 'Alternate arms like a windmill: one arm leaves the water as the other enters' : undefined, 260));
    });
    // a swell lifts the tail: stroke harder
    [[20, ENTRY, FINISH], [38, MID, REC], [56, FINISH, ENTRY]].forEach(function (q, i) {
      s += 30;
      var ow = onWave(CX - 10, q[0], 150, 62);
      fr.push(pose(bs(m(ow, { bh: ow.bh + 0.8, s: s })), q[1], q[2], i === 0 ? '浪從後面抬起板尾時，要更用力、更快地划，把速度提到和浪一樣' : undefined, i === 0 ? 'When the wave lifts the tail from behind, paddle harder and faster to match its speed' : undefined, 260));
    });
    return arr(fr);
  }

  /* ---------- 2. the pop-up (on the face of a small wave, from the side) ---------- */
  var WV = { A: 95, X0: CX + 5, W: 62 };
  function popClip() {
    var fr = [], ow = onWave(CX, WV.A, WV.X0, WV.W), b = function (s) { return bs(m(ow, { s: s })); };
    var HR = { u: 38, up: 0 };
    fr.push(K(600, b(0), { hip: { u: -6, up: 11 }, tb: 62, h: 28, handN: { u: 84, up: -2 }, handF: { u: 14, up: -6 }, ffN: { u: -88, up: 9, a: -30 }, ffF: { u: -90, up: 8, a: -30 } },
      '趴在板子正中央，隨浪划水，浪把你推起來', 'Lie centred on the board and paddle; the wave starts to lift and push you', true));
    fr.push(K(420, b(20), { hip: { u: -6, up: 11 }, tb: 66, h: 24, handN: HR, handF: { u: 32, up: 0 }, ffN: { u: -88, up: 9, a: -30 }, ffF: { u: -90, up: 8, a: -30 } },
      '雙手移到板邊（肋骨的位置）抓牢', 'Both hands to the rails, about where your ribs are, and grip', true));
    fr.push(K(300, b(32), { hip: { u: -14, up: 30 }, tb: 62, h: 22, handN: { u: 38, up: 0 }, handF: { u: 32, up: 0 }, ffN: { u: -84, up: 9, a: -30 }, ffF: { u: -88, up: 8, a: -30 } },
      '雙手撐起，把臀部抬離板子', 'Push up with both hands and lift the hips off the board', true));
    fr.push(K(260, b(44), { hip: { u: -4, up: 44 }, tb: 46, h: 20, handN: { u: 38, up: 0 }, handF: { u: 32, up: 0 }, ffN: { u: 8, up: 14, a: 20 }, ffF: { u: -40, up: 10, a: 0 } },
      '同時把雙腳從身體下面甩上來，扭腰讓慣用腳在前', 'In one move swing both feet up under your body, twisting the hips so the dominant foot goes forward', true));
    fr.push(K(300, b(56), { hip: { u: -4, up: 48 }, tb: 38, h: 12, arms: [60, 74, -44, -60], ffN: { u: 24, up: 3, a: 0 }, ffF: { u: -34, up: 3, a: 0 }, lT: 0.8, turn: 0.45 },
      '兩腳同時踩在板子中線上，雙手離開板邊，向前傾', 'Both feet land together on the centre line, hands leave the rails, lean forward', true));
    fr.push(K(420, b(70), m({ ff: { u: 26 }, fb: { u: -36 }, hh: 62, lT: 0.62, turn: 1, arms: [58, 70, -52, -64] }), '站穩：雙腳與肩同寬、膝蓋彎曲、背挺直，眼睛看前方不要看腳', 'Up and set: feet about shoulder-width, knees bent, back straight, eyes ahead, not down at your feet'));
    fr.push(K(560, b(95), m({ ff: { u: 26 }, fb: { u: -36 }, hh: 66, lT: 0.7, turn: 1, arms: [50, 66, -46, -62] })));
    return arr(fr);
  }

  /* ---------- 3–5: from the beach, riding the face ---------- */
  function face(bx, bh, psi, o) { return bs(m({ bx: bx, bh: bh, bw: psi, ba: TILT, br: 0 }, o || {})); }
  var RIDE = { ff: { u: 26 }, fb: { u: -36 } };
  function rideClip() {
    var fr = [], A1 = [60, 72, -46, -62];
    function ride(s, bh, hh, lT, arms, cz, ce, d, t) { return K(d || 500, face(CX, bh, 0, { s: s }), m(RIDE, { hh: hh, lT: lT, arms: arms, t: t || 0 }), cz, ce); }
    fr.push(ride(0, 150, 66, 0.66, [48, 66, -48, -66], '預備：雙腳在板子中線上，與肩同寬，前腳朝側面（不要朝板頭），膝蓋彎曲', 'Ready: feet on the centre line, shoulder-width apart, front foot pointing sideways, not at the nose, knees bent', 700));
    fr.push(ride(60, 150, 62, 0.62, A1, '身體放低，雙手靠近板邊或腰部高度，眼睛看浪前進的方向', 'Stay low, hands near the rails or waist level, eyes down the line of the wave', 500, 4));
    fr.push(ride(130, 151, 72, 0.76, [70, 84, -58, -72], '站太後面板尾會下沉變慢；重心要在板子中央', 'Standing too far back sinks the tail and slows you: keep your weight over the middle of the board', 520, 3));
    fr.push(ride(200, 149, 60, 0.6, A1, '膝蓋一彎一伸，像在板上「打氣」，就能加速', 'Bend and extend the knees to pump the board and gain speed', 480, 6));
    fr.push(ride(270, 151, 72, 0.76, [70, 84, -58, -72], '', '', 480, 3));
    fr.push(ride(340, 150, 66, 0.66, [48, 66, -48, -66], '', '', 560));
    return arr(fr);
  }

  /* a path on the face: start (x, h), headings psis, each step `st` long inside the face plane */
  function pathFrames(x, h, list) {
    var out = [], prev = list[0][0];
    list.forEach(function (q, i) {
      var psi = q[0], st = q[1], sec = i ? (prev + psi) / 2 : psi;
      if (i) { x += st * cos(sec); h += st * sin(sec) * sin(TILT); }
      out.push({ x: x, h: h, psi: psi, o: q[2] });
      prev = psi;
    });
    return out;
  }
  function turnClip(kind) {
    var fr = [], list, st = 26;
    if (kind === 'bottom') list = [[-52, 0], [-46, 26], [-32, 24], [-12, 22], [6, 20], [24, 24], [40, 26], [52, 26]];
    else list = [[6, 0], [10, 20], [40, 20], [80, 16], [120, 14], [160, 14], [186, 16], [172, 14], [130, 14], [90, 14], [50, 16], [18, 20], [6, 22]];
    var pts = pathFrames(kind === 'bottom' ? 70 : 90, kind === 'bottom' ? 205 : 96, list);
    var cs = kind === 'bottom' ? [
      ['先從浪頂比較陡、比較晚的地方起乘，身體放低', 'Take off steep and late from higher up the face, body low'],
      ['順著浪壁往下衝', 'Drive down the face'],
      ['膝蓋彎得更深，腳掌均勻踩在板子中線', 'Bend the knees deeper, feet centred on the stringer'],
      ['腳尖壓板，讓板邊（rail）咬進水裡', 'Press on the toes so the rail bites the water'],
      ['盡量晚一點才轉，不要失去速度', 'Delay the turn as long as you can without losing speed'],
      ['轉過去後往浪壁上方爬', 'Climb the face out of the turn'],
      ['抬起身體，準備做下一個動作', 'Rise out of the crouch for the next move'],
      ['在浪壁上順著浪走', 'Run along the face']] : [
      ['先在浪壁上帶著速度順浪走，浪面是斜的', 'Run at speed along a diagonal part of the face'],
      ['從底部蹬出，眼睛找要回切的位置', 'Drive off the bottom and spot where you will cut back'],
      ['後腳把重量從腳尖換到腳跟', 'Shift weight from the toe side to the heel side with the back foot'],
      ['前腳負責控制板邊轉換，速度不能掉', 'Use the front foot to control the change from rail to rail without losing speed'],
      ['轉頭、肩膀越過肩看浪的方向，板頭不要插進水', 'Look over the shoulder and keep the nose from burying'],
      ['板子轉回朝向破浪的部分（浪的動力來源）', 'The board swings back towards the breaking part of the wave, the power source'],
      ['順著浪壁朝破浪處滑回去', 'Run back along the face towards the breaking part'],
      ['放開板邊，決定接下來要做什麼', 'Release the rail once you have decided what to do next'],
      ['再把板頭轉回順浪方向，畫出 S 形的下半部', 'Turn the nose back along the wave, drawing the second half of the S'],
      ['', ''], ['', ''], ['順著浪壁恢復速度', 'Run on along the face'], ['', '']];
    pts.forEach(function (q, i) {
      var low = kind === 'bottom' ? (i === 2 || i === 3 || i === 4) : (i >= 3 && i <= 8);
      var hh = low ? 60 : 68, lT = low ? 0.62 : 0.7, c = cs[i] || ['', ''];
      var lean = kind === 'bottom' ? (i < 2 ? 8 : i < 5 ? 14 : 4) : 5;
      var rr = kind === 'bottom' ? (i === 3 || i === 4 || i === 5 ? -14 : 0) : (i >= 3 && i <= 6 ? 12 : i >= 7 && i <= 9 ? -10 : 0);
      var q2 = face(q.x, q.h, q.psi, { br: rr, s: i * 40 });
      fr.push(K(i ? 460 : 650, q2, m(RIDE, { hh: hh, lT: lT, t: lean, arms: low ? [50, 70, -62, -74] : [58, 72, -52, -66] }), c[0] || undefined, c[1] || undefined));
    });
    return arr(fr);
  }

  function clipsFor(id) { return id === 'paddle' ? paddleClip() : id === 'popup' ? popClip() : id === 'ride' ? rideClip() : id === 'bottom' ? turnClip('bottom') : turnClip('cut'); }

  function makeClip(s, view, level, lang) {
    var id = s.id, F = clipsFor(id), side = id === 'paddle' || id === 'popup', scale = side ? (id === 'paddle' ? 0.74 : 0.6) : 0.55;
    var base = { x: CX, y: GY - 100, bx: CX, bh: 0, bp: 0, br: 0, bw: 0, ba: 0, wa: 0, wx: CX, s: 0, hw: 0, sw: 0, lT: 1, face: 1, kbN: 1, kbF: 1,
      ftN: 90, ftF: 90, fN: { x: CX, y: GY - 3 }, fF: { x: CX, y: GY - 3 }, wN: 0, wF: 0, hsN: 'relaxed', hsF: 'relaxed' };
    return {
      scale: scale, base: base, cx: CX, ground: false, ticks: false, advance: side ? 0 : 0, labelAt: [330, 28], still: 0.3, frames: F,
      props: function (J, c) {
        var sc = c.scale, gy = c.gy, p = c.pose, back = '', front = '', X = function (x) { return CX + (x - CX) * sc; }, Y = function (h) { return gy - h * sc; };
        if (side) {
          back += boardSvg(p, X, Y);
          front += seaProfile(p, X, Y, sc);
        } else {
          back += seaFace(p, X, Y, sc);
          back += pathLine(F, X, Y);
          back += boardSvg(p, X, Y);
        }
        return { back: back, front: front, hud: '' };
      }
    };
  }

  /* ---------- the five lessons ---------- */
  var LIST = [
    { id: 'paddle', n: 1, zh: '趴姿划水', py: 'Paddling', en: 'Paddling Prone',
      type: { zh: '基礎', en: 'Basics' }, muscles: { zh: '肩膀、上背、核心', en: 'Shoulders, upper back, core' },
      equip: { zh: '衝浪板、板繩（leash）、浪板蠟', en: 'Surfboard, leash, wax' }, dose: { zh: '每次 5 分鐘連續划，休息後再做', en: '5-minute blocks of steady paddling' },
      tags: { zh: ['板頭微微翹起', '雙手輪流'], en: ['Nose just up', 'Alternate arms'] },
      note: { zh: '趴中央 · 挺胸 · 入水 · S 形划水', en: 'CENTRED · CHEST UP · ENTER · S-PULL' },
      how: { zh: '趴在板子正中央，讓板子平平地浮在水上，板頭剛好微微翹出水面，腳尖剛好在板尾邊。太靠後板子會拖水變慢，太靠前板頭會鑽進水裡。挺胸、背微弓、眼睛看前方，雙腿併攏、腳不要碰水。手掌微微合攏，肩膀抬高，手臂彎曲向前伸，入水後在水下劃出一個 S 形，一路推到臀部旁，再換另一隻手，像游自由式。看到浪來了要提早開始划，浪把你抬起來時最後幾下要最用力，讓板速跟上浪速。',
        en: 'Lie in the middle of the board so it floats flat, with the nose just above the water and your toes barely off the tail. Too far back and the board drags; too far forward and the nose dives. Chest up, back arched, eyes forward, legs together and feet out of the water. Cup the hands slightly, keep the shoulder high and bend the arm reaching forward; after it enters, pull in an S-curve underwater all the way to the hip, then switch arms, like front crawl. Start paddling early when a wave comes, and make the last strokes the hardest as it lifts you, so you match its speed.' },
      mistakes: { zh: '躺太後面或太前面；兩手同時划；手臂伸直拖水；低頭看水；浪來了才開始划。', en: 'Lying too far back or forward; stroking with both arms together; straight-arm splashing; looking down; starting too late.' },
      practice: { zh: '在平靜的水裡，先找到板子的平衡點，再連續划 20 下，數數看板子直線前進了多少。', en: 'In calm water, find the balance point first, then paddle 20 strokes and see how straight the board goes.' },
      use: { zh: '衝浪「七成是在划水」；划得好才能到浪點、搶到浪。', en: 'Surfing is mostly paddling; good paddling gets you to the peak and onto waves.' },
      bars: [['肩膀耐力', 'Shoulder endurance', 85], ['協調', 'Coordination', 75], ['平衡', 'Balance', 80], ['安全', 'Safety', 80]] },

    { id: 'popup', n: 2, zh: '起乘（Pop-up）', py: 'Pop-up', en: 'The Pop-up',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '胸、肩、核心、腿', en: 'Chest, shoulders, core, legs' },
      equip: { zh: '衝浪板、板繩', en: 'Surfboard, leash' }, dose: { zh: '岸上先做 20 次，再下水', en: '20 on the beach first, then in the water' },
      tags: { zh: ['一個動作站起來', '眼睛看前方'], en: ['One smooth move', 'Eyes ahead'] },
      note: { zh: '雙手撐板邊 · 腳甩上來 · 兩腳同時落下', en: 'HANDS ON RAILS · FEET UNDER · LAND TOGETHER' },
      how: { zh: '先在岸上練。趴在板子中線上，浪把你推起來時，雙手移到板邊、大約肋骨的位置抓牢。接著同一個動作裡：雙手撐起，臀部離開板面，雙腳從身體下面甩上來，同時扭腰，讓慣用腳在前。兩腳要同時落在板子中線上，大約在板子中段，雙手離開板邊，肩膀朝前、身體前傾，膝蓋彎曲、背挺直，雙手張開保持平衡。眼睛看前方，不要低頭看腳。',
        en: 'Practise on the beach first. Lie on the centre line; as the wave starts to push you, move both hands to the rails about where your ribs are and grip. Then in one motion push up so the hips leave the board and swing both feet up under your body, twisting the hips so your dominant foot goes forward. Both feet should land together on the centre line, around the middle of the board, hands off the rails, shoulders forward, knees bent, back straight, arms out for balance. Look ahead, not down at your feet.' },
      mistakes: { zh: '先跪一邊膝蓋再站（太慢）；雙手放太前面；腳沒有落在中線上（板子翻掉）；低頭看腳。', en: 'Kneeling first (too slow); hands too far forward; feet off the centre line (the board tips); looking down.' },
      practice: { zh: '在沙灘或地板上，每天做 20 次，直到不用想就能做完；再下水。', en: 'On the sand or the floor, do about 20 a day until you can do it without thinking, then go in the water.' },
      use: { zh: '起乘的速度決定你能不能趕上浪；站得越快，越能留在浪的動力區。', en: 'The faster the pop-up, the more of the wave you keep.' },
      bars: [['爆發力', 'Power', 80], ['協調', 'Coordination', 85], ['核心', 'Core', 85], ['平衡', 'Balance', 80]] },

    { id: 'ride', n: 3, zh: '站姿與順浪', py: 'Stance and Riding', en: 'Stance and Riding the Wave',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '腿、核心、腳踝', en: 'Legs, core, ankles' },
      equip: { zh: '衝浪板、板繩', en: 'Surfboard, leash' }, dose: { zh: '每道浪盡量順著走一段', en: 'Ride along each wave as far as you can' },
      tags: { zh: ['低姿勢', '重心在板子中央'], en: ['Stay low', 'Weight over the middle'] },
      note: { zh: '雙腳在中線 · 膝蓋彎 · 眼看前方', en: 'FEET ON THE CENTRE LINE · KNEES BENT · LOOK AHEAD' },
      how: { zh: '先找出自己的站姿：站直雙腳併攏，輕輕向前倒，用來接住自己的腳就是前腳（左腳在前是常規腳，右腳在前是反腳）。初學者要放低姿勢：雙腳大約與肩同寬、在板子中線上，前腳朝向側面而不是朝著板頭，膝蓋彎曲吸收浪面的震動，雙手靠近板邊或腰部高度。站太靠板尾，板子會下沉變慢；站在板子中段，板子才會順。眼睛看浪前進的方向。',
        en: 'First find your natural stance: stand with your feet together and fall forward; the foot that catches you is your front foot (left foot forward is regular, right foot forward is goofy). Beginners ride low: feet about shoulder-width apart on the centre line, front foot pointing sideways rather than at the nose, knees bent to absorb the bumps, hands near the rails or at waist level. Stand too far back and the tail sinks and you slow; over the middle the board runs freely. Look where the wave is going.' },
      mistakes: { zh: '站太直、膝蓋僵硬；雙腳太靠近或太靠後；前腳朝著板頭（左右就控制不了）；「蹲馬桶」式膝蓋往外翻。', en: 'Standing tall and stiff; feet too close together or too far back; the front foot pointing at the nose (no side-to-side control); knees pushed apart.' },
      practice: { zh: '在陸地上用滑板或平衡板練習站姿；在小浪上只練「站穩、順浪走」，不急著轉彎。', en: 'Practise the stance on land (skateboard or balance board); on small waves focus only on standing and running along before any turns.' },
      use: { zh: '所有轉彎都從穩的站姿開始；比賽中的「速度、力量和流暢」也由此而來。', en: 'Every turn starts from a steady stance; speed, power and flow in judging begin here.' },
      bars: [['平衡', 'Balance', 90], ['控制', 'Control', 80], ['腿力', 'Leg strength', 70], ['安全', 'Safety', 80]] },

    { id: 'bottom', n: 4, zh: '底轉', py: 'Bottom Turn', en: 'The Bottom Turn',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '腿、核心', en: 'Legs, core' },
      equip: { zh: '衝浪板、板繩', en: 'Surfboard, leash' }, dose: { zh: '每道浪一次，先在小浪上練', en: 'One per wave, on small waves first' },
      tags: { zh: ['腳尖壓板邊', '晚一點再轉'], en: ['Press the toes', 'Turn late'] },
      note: { zh: '往下衝 · 蹲低 · 板邊咬水 · 往上爬', en: 'DROP · CROUCH · RAIL BITES · CLIMB' },
      how: { zh: '底轉是浪底（浪壁最下面、最慢的地方）的一個轉彎，是其他動作的起點。盡量在陡一點、晚一點的地方起乘，往浪壁下衝。放低姿勢，膝蓋彎曲，雙腳在板子中線上，腳尖輕輕、穩定地壓板，讓板邊（rail）咬進水裡。轉彎要盡量晚，只要不失去速度。轉過去之後，就沿著浪壁往上爬，接著可以加速、做回切或其他動作。不要把身體太往前傾（面向浪時），否則板邊會卡進水而摔倒。',
        en: 'The bottom turn is a turn made at the bottom of the wave face where it is slowest, and it starts almost every other move. Take off as steep and late as you can and drive down the face. Stay low with bent knees and your feet centred on the stringer; steadily press on the toes so the rail bites the water. Delay the turn as long as you can without losing speed. Once you are round, climb the face: pump for speed, cut back or go on to the next move. Don\'t lean too far forward (when facing the wave) or the rail digs in and you fall.' },
      mistakes: { zh: '太早轉（失去速度）；站太直；身體太往前（板邊卡水）；轉完不往上走，直直往岸邊。', en: 'Turning too early and losing speed; standing tall; leaning too far forward and digging the rail; not climbing after the turn.' },
      practice: { zh: '先在陸地上用滑板練下坡、壓低、換方向；在小浪上每道浪練一個底轉。', en: 'On land, practise the crouch and direction change on a skateboard; on small waves, one bottom turn per wave.' },
      use: { zh: '好的底轉讓你有速度，評審看的「速度、力量和流暢」大多由它而來。', en: 'A good bottom turn gives you the speed that the judges\' "speed, power and flow" depends on.' },
      bars: [['控制', 'Control', 85], ['腿力', 'Leg strength', 80], ['時機', 'Timing', 85], ['安全', 'Safety', 70]] },

    { id: 'cut', n: 5, zh: '回切（Cutback）', py: 'Cutback', en: 'The Cutback',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '腿、核心、肩膀轉動', en: 'Legs, core, shoulder rotation' },
      equip: { zh: '衝浪板、板繩', en: 'Surfboard, leash' }, dose: { zh: '先在斜、快的浪壁上每道浪一次', en: 'One per wave on a diagonal, fast face' },
      tags: { zh: ['S 形路線', '看肩後方'], en: ['An S-shaped line', 'Look over the shoulder'] },
      note: { zh: '往下蹬 · 重心換腳跟 · 回到浪的動力區', en: 'DRIVE · TOE TO HEEL · BACK TO THE POWER' },
      how: { zh: '回切是在浪壁上畫一個 S 形的轉彎，把你帶回快要破的地方（浪的動力來源）。要在夠快、斜斜的浪壁上做：太陡會摔，太平太慢會失去浪。先從浪底蹬出去，眼睛找要回切的位置；用後腳把重心從腳尖換到腳跟，前腳控制板邊從一邊換到另一邊，速度不能掉；頭和肩膀越過肩膀看轉向的地方，小心別讓板頭插進水。轉過去後放開板邊，決定接下來要做什麼。',
        en: 'The cutback is an S-shaped turn drawn on the face that brings you back to the breaking part of the wave, the power source. Do it at speed on a diagonal face: too steep and you fall, too flat and slow and you lose the wave. Drive off the bottom and pick where you will cut back; use the back foot to shift weight from the toe side to the heel side while the front foot controls the change from rail to rail without losing speed; look over your shoulder and keep the nose from burying. When you are round, release the rail and decide what comes next.' },
      mistakes: { zh: '在太陡的浪壁上回切；速度不夠；板頭插進水；只轉手不轉身體。', en: 'Cutting back on a vertical wall; not enough speed; burying the nose; turning only the arms, not the body.' },
      practice: { zh: '先練好底轉，再在小而斜的浪上慢慢加大回切的弧度。', en: 'Master the bottom turn first, then make the cutback arc bigger on small diagonal waves.' },
      use: { zh: '回切讓你回到有力量的地方，是比賽中「動作多樣、流暢」的基本一環。', en: 'It puts you back in the power of the wave and is a staple of varied, flowing scoring rides.' },
      bars: [['控制', 'Control', 85], ['時機', 'Timing', 85], ['腿力', 'Leg strength', 75], ['協調', 'Coordination', 85]] }
  ];

  w.SURFING = { LIST: LIST, makeClip: makeClip, bt: bt, top: top, footPos: footPos, GY: GY, CX: CX, TILT: TILT };
})(window);
