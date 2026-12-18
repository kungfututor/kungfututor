/* Skateboarding (Olympic street and park) — 6 lessons: stance and pushing off, riding and turning, the ollie, the kickflip,
 * dropping in on a ramp, the 50-50 grind on a ledge.
 *
 * SOURCES (opened in this session; technique wording is our own):
 *  - SurferToday "How to push on a skateboard": regular / goofy stance, lead foot between the middle and the nose and just
 *    behind the front trucks over the bolts, weight on the front foot, push with the rear foot, rear leg ends fully extended behind,
 *    then bring the back foot onto the deck and turn the chest across the board.
 *  - SurferToday "How to kickturn on a skateboard": back foot on the tail, front foot over the bolts, lift the front wheels slightly,
 *    shoulders and head lead the turn, knees bent.
 *  - Red Bull "How to ollie on a skateboard": back foot in the middle of the tail, front foot just behind the middle of the board but
 *    before the front bolts; press the tail down fast; the front foot slides up towards the nose; board level at the top;
 *    land with bent knees.
 *  - SurferToday "How to kickflip on a skateboard" and Wikipedia "Kickflip": an ollie in which the board makes one full turn about
 *    its long axis, started by a flick of the front foot; both feet go back on the board as it nears flat to stop the spin.
 *  - MasterClass "How to drop in on a skateboard ramp" and Wikipedia "Dropping in": tail on the coping with the wheels over the edge,
 *    back foot on the tail, front foot on, lean forward and commit; weight must move to the front foot as the front wheels reach the wall.
 *  - SurferToday "How to do a 50-50 grind on a skateboard", MasterClass "How to boardslide a handrail" and Wikipedia "Grind
 *    (skateboarding)": roll in at a slight angle, ollie up, both trucks lock on the edge, feet over the bolts, low stance, weight slightly
 *    forward, press the tail and lift the nose to come off.
 *  - Wikipedia "Skateboarding": decks about 7.25 to 8 in (180-200 mm) wide and 30 to 32 in (760-810 mm) long.
 *  - Rules / judging (IOC pages on olympics.com, which report World Skate rules): "How the scoring for skateboarding street will work at
 *    Paris 2024" and "What are the differences between park and street skateboarding?" and the interview with World Skate head
 *    street judge Garrett Hill. (worldskate.org itself refused automated access, so the rulebook PDF was NOT opened.)
 *
 * HOW IT IS DRAWN. 0.0095 m per unit. Board 84 units long, 21 wide, 4 wheels of 5.7 units diameter on trucks 38.8 units apart (wheel
 * size, wheelbase, truck height = assumptions of a typical street setup). The board is a small 3D model turned by roll (br, about its
 * long axis), pitch (bp, nose up) and yaw (bw) and drawn from the side, so a kickflip really shows the board turning edge-on
 * and a kick turn really shows it foreshortening. Feet are placed on the deck surface in the board's own frame, so they stay on
 * it while it tilts; in the air phase of the kickflip they are honestly OFF the board (only there). The rider stands sideways on a
 * real board, chest to the camera, shoulders along the board: that is the front view of the engine (hw / sw). Pushing off is
 * drawn in profile (the rider faces the way he rolls). In a front view the thigh points at the camera, so it is drawn shorter (lT).
 * Pose keys for props (all have defaults in base): bx bh = board centre x and height above the ground; bp br bw = pitch / roll /
 * yaw; bd = lean of the deck on its trucks; bs = steering of the trucks.
 * 3D Lab hints: board centre (bx, bh); wheels roll with s.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  var sin = function (a) { return Math.sin(a * D2R); }, cos = function (a) { return Math.cos(a * D2R); };

  /* ---------- the board (board frame: u along it, nose +; v across it, towards the camera +; w up) ---------- */
  var GY = 214, CX = 210;
  var HALF = 42, KICK0 = 33.6, KICK = 15, HT = 0.65, HWID = 10.5, TRK = 19.4, WHEEL_R = 2.85, WHEEL_V = 8, AXLE_W = -6.25, FOOT = 3.0;
  var BH0 = 9.2;                                    // board centre above the ground when all four wheels roll on it

  function top(u) {                                 // the standing surface along the board: height w and slope (deg)
    var a = Math.min(Math.abs(u), HALF);
    if (a <= KICK0) return { w: HT, s: 0 };
    return { w: HT + (a - KICK0) * Math.tan(KICK * D2R), s: u > 0 ? KICK : -KICK };
  }
  /* board frame -> world offset from the board centre (x right, y UP, z towards the viewer): roll, then pitch, then yaw */
  function bt(p, u, v, w_, flat) {
    var ph = (p.br || 0) * D2R, th = (p.bp || 0) * D2R, ps = flat ? 0 : (p.bw || 0) * D2R;
    var v1 = v * Math.cos(ph) - w_ * Math.sin(ph), w1 = v * Math.sin(ph) + w_ * Math.cos(ph);
    var x1 = u * Math.cos(th) - w1 * Math.sin(th), y1 = u * Math.sin(th) + w1 * Math.cos(th);
    return { x: x1 * Math.cos(ps) + v1 * Math.sin(ps), y: y1, z: -x1 * Math.sin(ps) + v1 * Math.cos(ps) };
  }
  /* board centre so that board point (pu, pw) rests at world (px, 0) when pitched by th */
  function pivot(th, pu, pw, px) { return { bx: px - (pu * cos(th) - pw * sin(th)), bh: -(pu * sin(th) + pw * cos(th)) }; }
  /* board centre so that the rear wheel touches the ground (at height g0) at x0, pitched by th and turned by yaw about that wheel */
  function onRear(th, yaw, x0, g0) {
    var x1 = -TRK * cos(th) - AXLE_W * sin(th);
    return { bx: x0 - x1 * cos(yaw), bh: (g0 || 0) + WHEEL_R + TRK * sin(th) - AXLE_W * cos(th) };
  }

  /* ---------- the rider ---------- */
  /* a foot: { u, up, tilt } on the deck at u (pad centred there, `up` above it);  { gx, gh, a } placed in the world (ankle x, height, angle);
     { dx, dy, a } placed relative to the board centre in world axes. Returns the ankle and the foot angle. */
  function footPos(b, f) {
    if (f.u !== undefined) {
      var T = top(f.u), s = T.s * D2R, d = { x: Math.cos(s), y: Math.sin(s) }, n = { x: -Math.sin(s), y: Math.cos(s) }, up = FOOT + (f.up || 0);
      var cu = f.u + n.x * up, cw = T.w + n.y * up;
      var a = bt(b, cu - 5 * d.x, 0, cw - 5 * d.y), t = bt(b, cu + 5 * d.x, 0, cw + 5 * d.y);
      var ang = Math.abs(cos(b.bw || 0)) > 0.3 ? Math.atan2(t.x - a.x, -(t.y - a.y)) / D2R : (cos(b.bw || 0) < 0 ? -1 : 1) * (90 + (b.bp || 0) + T.s);
      return { x: b.bx + a.x, y: b.bh + a.y, a: ang + (f.tilt || 0) };
    }
    if (f.gx !== undefined) return { x: f.gx, y: f.gh === undefined ? FOOT : f.gh, a: f.a === undefined ? 90 : f.a };
    return { x: b.bx + f.dx, y: b.bh + f.dy, a: f.a === undefined ? 90 : f.a };
  }
  /* a foot standing on the ground with the toes planted at toe-x: flat (a = 90) or heel raised */
  function planted(xToe, a) { a = a === undefined ? 90 : a; return { gx: xToe - 10 * sin(a), gh: FOOT + Math.max(0, 10 * cos(a)), a: a }; }

  var ARMS = [38, 62, -38, -62];
  /* b = board state (bx bh bp br bw bd bs s); o = body: ff front foot (near), fb back foot (far), hh hip height above the mean
     ankle height, turn 0 (profile) .. 1 (front view), lT thigh foreshortening, t torso lean, h head, arms [su sl fu fl] */
  function rider(b, o) {
    var turn = o.turn === undefined ? 1 : o.turn, psi = b.bw || 0, wide = Math.abs(cos(psi)), face = cos(psi) < -0.001 ? -1 : 1;
    var fN = footPos(b, o.ff), fF = footPos(b, o.fb);
    var hx = o.hipX !== undefined ? b.bx + o.hipX : (fN.x + fF.x) / 2 + (o.hx || 0);
    var hy = o.hipY !== undefined ? o.hipY : (fN.y + fF.y) / 2 + o.hh;
    var A = o.arms || ARMS, lTv = o.lT === undefined ? 1 : o.lT, reach = 44 + 44 * lTv - 0.8, hwv = 9 * turn * wide;
    if (o.hipY === undefined) {                    // keep the hips where both legs can still reach the feet
      [[fN, hwv], [fF, -hwv]].forEach(function (q) {
        var dx = hx + q[1] - q[0].x, mx = q[0].y + Math.sqrt(Math.max(1, reach * reach - dx * dx));
        if (hy > mx) hy = mx;
      });
    }
    function loc(x) { return face < 0 ? 2 * hx - x : x; }
    var p = m(b, {
      x: hx, y: GY - hy, t: o.t || 0, h: o.h || 0, hw: 9 * turn * wide, sw: 16 * turn * wide, lT: o.lT === undefined ? 1 : o.lT,
      su: A[0], sl: A[1], fu: A[2], fl: A[3], fN: { x: loc(fN.x), y: GY - fN.y }, fF: { x: loc(fF.x), y: GY - fF.y },
      ftN: face < 0 ? -fN.a : fN.a, ftF: face < 0 ? -fF.a : fF.a, kbN: 1, kbF: 1, face: face, wN: o.wN || 0, wF: o.wF || 0, hsN: o.hsN || 'relaxed', hsF: o.hsF || 'relaxed'
    });
    return p;
  }
  var B0 = { bx: CX, bh: BH0, bp: 0, br: 0, bw: 0, bd: 0, bs: 0, s: 0 };
  function bs(o) { return m(B0, o || {}); }
  /* K(d, ...) is a key pose that is REACHED in d ms; arr() turns that into the engine's frame lengths (time spent going on to the next key) */
  function arr(fr) { var d0 = fr.map(function (f) { return f.d; }), n = fr.length; fr.forEach(function (f, i) { f.d = d0[(i + 1) % n]; }); return fr; }
  function K(d, b, o, cz, ce) { var f = { d: d, p: rider(b, o) }; if (cz) f.c = cap(cz, ce); return f; }
  var RIDE = { ff: { u: 19 }, fb: { u: -19 }, hh: 77, lT: 0.8, turn: 1 };
  var OLLIE_STANCE = { ff: { u: 9 }, fb: { u: -36 } };

  /* ---------- the picture of the board ---------- */
  function boardSvg(p, X, Y, sc, rollA) {
    var pcs = [];
    function P3(u, v, w_, lean) {
      var q = p;
      if (lean && p.bd) {                            // the deck leans on its trucks (about an axis 5 units under the deck)
        var f = p.bd * D2R, dv = v, dw = w_ + 5;
        v = dv * Math.cos(f) - dw * Math.sin(f); w_ = dv * Math.sin(f) + dw * Math.cos(f) - 5;
      }
      var r = bt(q, u, v, w_);
      return { x: X(p.bx + r.x), y: Y(p.bh + r.y), z: r.z };
    }
    function hull(pts) {
      pts = pts.slice().sort(function (a, b) { return a.x - b.x || a.y - b.y; });
      function cr(o, a, b) { return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x); }
      var lo = [], up = [], i;
      for (i = 0; i < pts.length; i++) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], pts[i]) <= 0) lo.pop(); lo.push(pts[i]); }
      for (i = pts.length - 1; i >= 0; i--) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], pts[i]) <= 0) up.pop(); up.push(pts[i]); }
      lo.pop(); up.pop(); return lo.concat(up);
    }
    var kt = Math.tan(KICK * D2R);
    [[-KICK0, KICK0, 0, 0, 0], [KICK0, HALF, 0, (HALF - KICK0) * kt, KICK], [-KICK0, -HALF, 0, (HALF - KICK0) * kt, -KICK]].forEach(function (sl) {
      var u0 = sl[0], u1 = sl[1], w0 = sl[2], w1 = sl[3], k = sl[4], i, c = [], tp = [], bt_ = [];
      [-HWID, HWID].forEach(function (v) { [[u0, w0], [u1, w1]].forEach(function (e) {
        c.push(P3(e[0], v, e[1] + HT, true), P3(e[0], v, e[1] - HT, true));
      }); });
      var nT = bt(p, -sin(k), 0, cos(k)), vis = nT.z > 0;
      tp = [P3(u0, -HWID, w0 + HT, true), P3(u1, -HWID, w1 + HT, true), P3(u1, HWID, w1 + HT, true), P3(u0, HWID, w0 + HT, true)];
      bt_ = [P3(u0, -HWID, w0 - HT, true), P3(u1, -HWID, w1 - HT, true), P3(u1, HWID, w1 - HT, true), P3(u0, HWID, w0 - HT, true)];
      var z = 0; c.forEach(function (q) { z += q.z; });
      var g = S.poly(hull(c).concat([hull(c)[0]]), '#8A6A3A', 1, '#D9B77A');
      g += S.poly(tp.concat([tp[0]]), '#20242E', vis ? 1 : 1.3, vis ? '#2B2F3A' : 'none');
      if (!vis) g += S.poly(bt_.concat([bt_[0]]), '#B3261E', 1, '#D92D20');
      pcs.push({ z: z / 8, g: g });
    });
    var st = (p.bs || 0) * D2R;
    [1, -1].forEach(function (tr) {
      var h0 = P3(tr * TRK, -8.5, AXLE_W, false), h1 = P3(tr * TRK, 8.5, AXLE_W, false);
      var bp0 = [P3(tr * TRK - 4.5, 0, -HT, true), P3(tr * TRK + 4.5, 0, -HT, true), P3(tr * TRK + 1.8, 0, AXLE_W + 1.2, false), P3(tr * TRK - 1.8, 0, AXLE_W + 1.2, false)];
      pcs.push({ z: 0.05, g: S.poly(bp0.concat([bp0[0]]), '#6B7180', 1, '#9AA0AC') + S.line(h0, h1, '#6B7180', 2.2) });
      [1, -1].forEach(function (sd) {
        var du = sd * WHEEL_V * Math.sin(st) * tr, c = P3(tr * TRK + du, sd * WHEEL_V, AXLE_W, false);
        var n = bt(p, 0, 1, 0), nz = Math.abs(n.z), ry = Math.max(0.5, WHEEL_R * nz * (sc || 1)), rx = WHEEL_R * (sc || 1);
        var ang = Math.atan2(n.x, n.y) / D2R;
        var g = '<ellipse cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" rx="' + rx.toFixed(2) + '" ry="' + ry.toFixed(2) + '" transform="rotate(' + ang.toFixed(1) + ' ' + c.x.toFixed(1) + ' ' + c.y.toFixed(1) + ')" fill="' + (sd > 0 ? '#F4F5F7' : '#C9CDD6') + '" stroke="#3A3F4E" stroke-width="1"/>';
        var a = -rollA, tk = P3(tr * TRK + du + WHEEL_R * 0.72 * Math.cos(a), sd * WHEEL_V, AXLE_W + WHEEL_R * 0.72 * Math.sin(a), false);
        if (nz > 0.3) g += S.line(c, tk, '#3A3F4E', 1);
        pcs.push({ z: sd * WHEEL_V * Math.cos((p.br || 0) * D2R) * 0.2 + sd * 0.3, g: g });
      });
    });
    pcs.sort(function (a, b) { return a.z - b.z; });
    return pcs.map(function (q) { return q.g; }).join('');
  }

  /* ---------- 1. stance and pushing off ---------- */
  function pushClip() {
    var T = { turn: 0, lT: 1, t: 12, hh: 72 };
    var FF = { u: 17 };
    var armsPush = [48, 78, -40, -30];
    function gfoot(s0, gx0, s, a) {                // a planted foot: the ground (and the toes on it) moves back by s - s0
      var xt = gx0 + 10 - (s - s0); return planted(xt, a);
    }
    var s = 0, fr = [];
    fr.push(K(700, bs({ s: 0 }), m(RIDE, { arms: [30, 50, -30, -50] }), '先找出自己的站姿：左腳在前叫「常規腳」，右腳在前叫「反腳」', 'Find your stance: left foot forward is "regular", right foot forward is "goofy"'));
    // turn to face forward, front foot over the front bolts, back foot down on the ground beside the board
    var b1 = bs({ s: 0 });
    fr.push(K(700, b1, m(T, { ff: FF, fb: gfoot(0, CX + 4, 0, 90), hipX: 8, arms: armsPush }), '前腳放在前輪螺絲上方，背對地面的腳踩在地上；重心放在前腳', 'Front foot over the front bolts, back foot on the ground beside the board; weight on the front foot'));
    // push 1: foot planted, ground scrolls back, leg straightens and the heel rises
    var b2 = bs({ s: 46 });
    fr.push(K(560, b2, m(T, { ff: FF, fb: gfoot(0, CX + 4, 46, 52), hipX: 8, arms: armsPush }), '用後腳向後蹬地，後腿最後完全伸直', 'Push the ground back with the rear foot until the rear leg is fully straight'));
    // swing the foot forward (knee up), then plant it again
    var b3 = bs({ s: 66 });
    fr.push(K(300, b3, m(T, { ff: FF, fb: { gx: CX - 22, gh: 22, a: 60 }, hipX: 8, arms: armsPush })));
    var b4 = bs({ s: 84 });
    fr.push(K(260, b4, m(T, { ff: FF, fb: gfoot(84, CX + 4, 84, 90), hipX: 8, arms: armsPush }), '腳再放回地面，第二次蹬地', 'Plant the foot again for a second push'));
    var b5 = bs({ s: 124 });
    fr.push(K(560, b5, m(T, { ff: FF, fb: gfoot(84, CX + 4, 124, 52), hipX: 8, arms: armsPush })));
    // back foot comes up onto the deck, the chest turns across the board
    fr.push(K(420, bs({ s: 150 }), m(T, { ff: FF, fb: { u: -19, up: 14, tilt: -14 }, hipX: 6, arms: armsPush, turn: 0.4 }), '板子在動了，把後腳平順地放上板面', 'The board is rolling: bring the back foot smoothly onto the deck'));
    fr.push(K(560, bs({ s: 180 }), m(RIDE, { arms: [34, 56, -34, -56] }), '胸口轉向側面，雙腳橫放在板上，膝蓋微彎', 'Turn the chest across the board, feet across the deck, knees soft'));
    fr.push(K(500, bs({ s: 220 }), m(RIDE, { arms: [34, 56, -34, -56] })));
    return arr(fr);
  }

  /* ---------- 2. riding and turning ---------- */
  function rideClip() {
    var fr = [], a0 = [34, 56, -34, -56];
    fr.push(K(600, bs({ s: 0 }), m(RIDE, { arms: a0 }), '低姿勢滑行：膝蓋微彎，雙手在身體兩側保持平衡', 'Roll in a low stance: knees soft, arms out for balance'));
    fr.push(K(260, bs({ s: 40 }), m(RIDE, { arms: a0 })));
    // lean: the deck tilts on the trucks and the trucks steer
    fr.push(K(520, bs({ s: 90, bd: 11, bs: 7 }), m(RIDE, { hh: 74, hx: 2, t: -3, arms: [44, 62, -26, -50] }), '想轉彎：把重心壓向板子的一側，板面在輪軸上傾斜，板子就轉過去', 'To steer, lean your weight to one edge: the deck tilts on its trucks and the board curves that way'));
    fr.push(K(520, bs({ s: 140, bd: 11, bs: 7 }), m(RIDE, { hh: 74, hx: 2, t: -3, arms: [44, 62, -26, -50] })));
    fr.push(K(520, bs({ s: 190, bd: -11, bs: -7 }), m(RIDE, { hh: 74, hx: -2, t: 3, arms: [26, 50, -44, -62] }), '換邊：往另一邊壓，板子往另一邊轉', 'Switch sides: lean the other way and the board curves back'));
    fr.push(K(420, bs({ s: 230, bd: 0, bs: 0 }), m(RIDE, { arms: a0 })));
    // kick turn: press the tail, lift the nose, pivot on the back wheels
    var x0 = CX - 30, th = 12;
    function kt(yaw, extra) { var o = onRear(th, yaw, x0); return bs(m({ bx: o.bx, bh: o.bh, bp: th, bw: yaw, s: 232 }, extra || {})); }
    fr.push(K(520, kt(0), m(RIDE, { ff: { u: 17 }, fb: { u: -30 }, hh: 70, hx: -4, t: -4, arms: [20, 50, -20, -50] }), '小迴轉：後腳壓板尾，前輪微微抬起', 'Kick turn: press the tail down and lift the front wheels a little'));
    [45, 90, 135, 180].forEach(function (yaw, i) {
      var o = onRear(th, yaw, x0);
      fr.push(K(i === 1 ? 70 : 260, bs({ bx: o.bx, bh: o.bh, bp: th, bw: yaw, s: 232 }), m(RIDE, { ff: { u: 17 }, fb: { u: -30 }, hh: 70, hx: 0, t: 0, turn: 1, arms: [20, 50, -20, -50] }),
        i === 0 ? '肩膀和頭先轉向要去的方向，板子繞後輪轉半圈' : undefined, i === 0 ? 'Shoulders and head lead; the board swings round on its back wheels' : undefined));
      if (i === 1) { var o2 = onRear(th, 91, x0); fr.push(K(30, bs({ bx: o2.bx, bh: o2.bh, bp: th, bw: 91, s: 232 }), m(RIDE, { ff: { u: 17 }, fb: { u: -30 }, hh: 70, hx: 0, arms: [20, 50, -20, -50] }))); }
    });
    var og = onRear(0, 180, x0);
    fr.push(K(380, bs({ bx: og.bx, bh: BH0, bp: 0, bw: 180, s: 232 }), m(RIDE, { arms: a0 }), '前輪放下，朝新方向滑走', 'Set the front wheels down and roll away the new way'));
    fr.push(K(450, bs({ bx: og.bx, bh: BH0, bp: 0, bw: 180, s: 260 }), m(RIDE, { arms: a0 })));
    return arr(fr);
  }

  /* ---------- 3. the ollie ---------- */
  function ollieClip() {
    var fr = [], A0 = [30, 50, -30, -50];
    function st(o) { return m(OLLIE_STANCE, o); }
    fr.push(K(500, bs({ s: 0 }), m(RIDE, { arms: A0 }), '滑行中，膝蓋微彎', 'Rolling along with soft knees'));
    fr.push(K(420, bs({ s: 30 }), m(st({ hh: 77, lT: 0.8, turn: 1 }), { arms: A0 }), '後腳踩在板尾中間，前腳在板子中段偏後、前輪螺絲之前', 'Back foot on the middle of the tail; front foot just behind the middle, in front of the front bolts'));
    fr.push(K(420, bs({ s: 60 }), m(st({ hh: 60, lT: 0.55, t: 4 }), { arms: [-10, 25, -50, -40] }), '蹲低，重心放在後腳', 'Crouch and load your weight on the back foot'));
    // pop: tail to the ground, nose up
    var pp = pivot(20, -HALF, 1.6, CX - 18);
    fr.push(K(110, bs({ bx: pp.bx, bh: pp.bh, bp: 20, s: 85 }), m(st({ hh: 66, lT: 0.72, t: 2 }), { arms: [30, 40, -60, -60] }), '用力快速把板尾壓向地面：板尾一碰地，板頭就翹起', 'Snap the tail down hard and fast: it hits the ground and the nose flips up'));
    // jump, front foot slides up
    var j1 = bs({ bx: CX - 14, bh: 30, bp: 32, s: 108 });
    fr.push(K(150, j1, m({ ff: { u: 22 }, fb: { u: -33 }, hh: 74, lT: 0.82, t: 0, hx: -9 }, { arms: [70, 80, -55, -60] }), '同時跳起，前腳順著板面往板頭滑', 'Jump as the front foot slides up the board towards the nose'));
    var j2 = bs({ bx: CX - 10, bh: 41, bp: 8, s: 126 });
    fr.push(K(160, j2, m({ ff: { u: 20 }, fb: { u: -22 }, hh: 54, lT: 0.45, t: 0 }, { arms: [55, 70, -55, -70] }), '最高點：前腳把板子壓平，雙腳收腿，板子保持水平', 'At the top the front foot levels the board; draw the knees up and keep it flat'));
    fr.push(K(150, bs({ bx: CX - 6, bh: 36, bp: 0, s: 142 }), m({ ff: { u: 19 }, fb: { u: -19 }, hh: 56, lT: 0.45, t: 0 }, { arms: [50, 68, -50, -68] })));
    fr.push(K(170, bs({ bx: CX, bh: BH0 + 2, bp: 0, s: 160 }), m(RIDE, { hh: 56, lT: 0.45, arms: A0 }), '雙腳回到前後輪螺絲上方，板子平平落地', 'Both feet over the bolts, the board comes down flat'));
    fr.push(K(300, bs({ s: 178 }), m(RIDE, { hh: 62, lT: 0.55, arms: A0 }), '落地時膝蓋彎曲吸收衝擊，然後滑走', 'Bend the knees to soak up the landing, then roll away'));
    fr.push(K(500, bs({ s: 215 }), m(RIDE, { arms: A0 })));
    return arr(fr);
  }

  /* ---------- 4. the kickflip ---------- */
  function flipClip() {
    var fr = [], A0 = [30, 50, -30, -50];
    function st(o) { return m(OLLIE_STANCE, o); }
    fr.push(K(500, bs({ s: 0 }), m(RIDE, { arms: A0 }), '先學好 ollie 再學翻板；滑行中', 'Learn the ollie first; roll along'));
    fr.push(K(420, bs({ s: 30 }), m({ ff: { u: 6 }, fb: { u: -36 }, hh: 77, lT: 0.8 }, { arms: A0 }), '前腳稍微斜放在板子中段，腳趾靠近板邊', 'Set the front foot a little angled in the middle, toes near the edge'));
    fr.push(K(380, bs({ s: 60 }), m({ ff: { u: 6 }, fb: { u: -36 }, hh: 60, lT: 0.55, t: 4 }, { arms: [-10, 25, -50, -40] })));
    var pp = pivot(20, -HALF, 1.6, CX - 18);
    fr.push(K(110, bs({ bx: pp.bx, bh: pp.bh, bp: 20, s: 85 }), m({ ff: { u: 6 }, fb: { u: -36 }, hh: 66, lT: 0.72 }, { arms: [30, 40, -60, -60] }), '像 ollie 一樣用力壓板尾', 'Pop the tail just like an ollie'));
    fr.push(K(150, bs({ bx: CX - 14, bh: 30, bp: 28, br: 40, s: 108 }), m({ ff: { u: 18, up: 3 }, fb: { u: -33 }, hh: 74, lT: 0.82, hx: -9 }, { arms: [70, 80, -55, -60] }), '前腳斜著往板頭、板邊外側刷出（「彈」），板子沿長軸開始轉', 'The front foot slides up and flicks off the outer edge; the board starts to spin along its long axis'));
    // in the air: feet really off the board, board turns one full turn
    function air(bh, bp, br, s, fdx, fdy, bdx, bdy, hh) {
      return bs({ bx: CX - 8, bh: bh, bp: bp, br: br, s: s });
    }
    var airs = [[40, 8, 130, 126], [45, 0, 220, 140], [43, 0, 310, 154]];
    airs.forEach(function (a, i) {
      var b = air(a[0], a[1], a[2], a[3]);
      fr.push(K(i === 0 ? 150 : 140, b, { ff: { dx: 14, dy: 17 + (i === 0 ? 0 : -2), a: 100 }, fb: { dx: -12, dy: 19 + (i === 0 ? 0 : -2), a: 60 }, hipY: b.bh + 62 + (i === 1 ? 4 : 0), lT: 0.45, turn: 1, t: 0, arms: [60, 72, -60, -72] },
        i === 0 ? '板子在空中翻一整圈，雙腳留在板子上方（這一瞬間腳確實離開板子）' : i === 2 ? '看著板子轉回來，準備用腳接住' : undefined,
        i === 0 ? 'The board turns once in the air while your feet stay above it (for this moment the feet really are off the board)' : i === 2 ? 'Watch it come round and get ready to catch it' : undefined));
    });
    fr.push(K(130, bs({ bx: CX - 4, bh: 36, bp: 0, br: 355, s: 168 }), { ff: { u: 19, up: 7 }, fb: { u: -19, up: 7 }, hh: 62, lT: 0.5, arms: [50, 68, -50, -68] }, '板子轉回平的時候，雙腳回到板子上把它「壓住」', 'As it comes back flat, put both feet on the bolts and stop the spin'));
    fr.push(K(160, bs({ bx: CX, bh: BH0 + 2, bp: 0, br: 360, s: 184 }), m(RIDE, { hh: 56, lT: 0.45, arms: A0 })));
    fr.push(K(300, bs({ bx: CX, bh: BH0, br: 360, s: 200 }), m(RIDE, { hh: 62, lT: 0.55, arms: A0 }), '落地時屈膝，然後滑走', 'Bend the knees on landing and roll away'));
    fr.push(K(500, bs({ bx: CX, bh: BH0, br: 360, s: 240 }), m(RIDE, { arms: A0 })));
    return arr(fr);
  }

  /* ---------- 5. dropping in ---------- */
  var RAMP = { H: 95, R: 252, X0: 120 };                       // 0.9 m high, about 2.4 m radius transition, coping at x = X0
  var RAMP_PHI = Math.acos((RAMP.R - RAMP.H) / RAMP.R);
  function rampAt(k) {                                         // k 0..1 down the curve: position and the slope angle
    var a = RAMP_PHI * (1 - k);                                // angle from the bottom
    return { x: RAMP.X0 + RAMP.R * (Math.sin(RAMP_PHI) - Math.sin(a)) * 1, y: RAMP.R * (1 - Math.cos(a)), ang: -a / D2R };
  }
  function dropClip() {
    var fr = [], A0 = [30, 50, -30, -50];
    var CH = RAMP.H + 3.8;                                        // the top of the coping
    var rr = onRear(-3, 0, RAMP.X0 - 27, RAMP.H);                 // rear wheels on the platform, front wheels out over the edge
    var base = bs({ bx: rr.bx, bh: rr.bh, bp: -3, s: 0 });
    fr.push(K(600, bs({ bx: RAMP.X0 - 80, bh: RAMP.H + BH0 }), m(RIDE, { arms: A0, hh: 78 }), '先在平台上站好', 'Stand on the platform first'));
    fr.push(K(700, base, m({ ff: { gx: RAMP.X0 - 52, gh: RAMP.H + FOOT, a: 90 }, fb: { u: -30 }, hh: 77, lT: 0.9, t: 0, hipX: -26 }, { arms: [20, 40, -50, -60] }), '把板尾壓在邊緣（coping）上，前輪懸在斜坡外；後腳踩尾巴、重量在後腳', 'Tail on the edge (the coping), front wheels hanging out over the slope; back foot on the tail with your weight on it'));
    fr.push(K(500, base, m({ ff: { u: 17, up: 6 }, fb: { u: -30 }, hh: 70, lT: 0.7, t: 8, hipX: -14 }, { arms: [55, 70, -40, -50] }), '前腳放上板面，身體往前傾', 'Bring the front foot on and lean forward'));
    // 2 nose tips down over the coping
    var a1 = pivot(-24, 6, -HT, RAMP.X0); a1.bh += CH;
    fr.push(K(260, bs({ bx: a1.bx, bh: a1.bh, bp: -24, s: 0 }), m({ ff: { u: 17 }, fb: { u: -30 }, hh: 66, lT: 0.65, t: 16, hipX: -8 }, { arms: [70, 80, -30, -40] }), '果斷地壓下去，前輪碰到斜坡，馬上把重心移到前腳', 'Commit: the front wheels meet the slope; move your weight onto the front foot at once'));
    // 3 down the curve
    [0.12, 0.35, 0.65, 0.92].forEach(function (k, i) {
      var r = rampAt(k), a = r.ang, cx_ = r.x - sin(a) * BH0, cy_ = r.y + cos(a) * BH0;
      fr.push(K(i === 0 ? 300 : 260, bs({ bx: cx_, bh: cy_, bp: a, s: 0 }), m({ ff: { u: 17 }, fb: { u: -19 }, hh: 70 - i * 3, lT: 0.7, t: 14 - i * 3, hipX: 0 }, { arms: [60, 70, -50, -60] }),
        i === 0 ? '身體保持向前，肩膀在板子上方，順著弧形斜坡滑下' : i === 3 ? '到了底部彎膝壓住，把速度帶走' : undefined,
        i === 0 ? 'Keep the body forward, shoulders over the board, and roll down the curve' : i === 3 ? 'At the bottom bend the knees and ride out the speed' : undefined));
    });
    var fl = rampAt(1);
    fr.push(K(420, bs({ bx: fl.x + 22, bh: BH0, bp: 0, s: 0 }), m(RIDE, { arms: A0, hh: 74 })));
    return arr(fr);
  }

  /* ---------- 6. the 50-50 grind on a ledge ---------- */
  var LEDGE = { x0: 190, x1: 330, h: 42 };                        // 0.4 m ledge, 1.3 m long here (not to scale in length)
  function grindClip() {
    var fr = [], A0 = [30, 50, -30, -50];
    var gh = LEDGE.h + 1.2 - AXLE_W;                              // board centre when the hangers sit on the edge
    fr.push(K(500, bs({ bx: 60, bh: BH0, s: 0 }), m(RIDE, { arms: A0 }), '先帶一點速度，稍微斜著朝矮牆邊滑過去', 'Roll in with medium speed at a slight angle to the ledge'));
    fr.push(K(300, bs({ bx: 95, bh: BH0, s: 0 }), m(OLLIE_STANCE, { hh: 60, lT: 0.55, t: 4, arms: [-10, 25, -50, -40] }), '蹲低，擺好 ollie 的腳位', 'Crouch into your ollie stance'));
    var pp = pivot(18, -HALF, 1.6, 118);
    fr.push(K(110, bs({ bx: pp.bx, bh: pp.bh, bp: 18, s: 0 }), m(OLLIE_STANCE, { hh: 66, lT: 0.6, arms: [30, 40, -60, -60] }), 'Ollie 起跳：高度要超過矮牆邊', 'Ollie up high enough to clear the edge'));
    fr.push(K(190, bs({ bx: 150, bh: LEDGE.h + 24, bp: 22, s: 0 }), m({ ff: { u: 22 }, fb: { u: -33 }, hh: 70, lT: 0.6 }, { arms: [70, 80, -55, -60] })));
    fr.push(K(190, bs({ bx: 188, bh: gh + 8, bp: 3, s: 0 }), m({ ff: { u: 19 }, fb: { u: -19 }, hh: 54, lT: 0.45 }, { arms: [55, 70, -55, -70] }), '板子在邊緣上方壓平，雙腳在前後輪螺絲上方', 'Level above the edge with both feet over the bolts'));
    fr.push(K(160, bs({ bx: 214, bh: gh, bp: 0, s: 0 }), m({ ff: { u: 19 }, fb: { u: -19 }, hh: 62, lT: 0.52 }, { arms: [50, 68, -50, -68] }), '前後兩個輪軸（truck）同時落在邊緣上鎖住', 'Both trucks land on the edge together and lock in'));
    fr.push(K(500, bs({ bx: 250, bh: gh, bp: 0, s: 0 }), m({ ff: { u: 19 }, fb: { u: -19 }, hh: 64, lT: 0.55 }, { arms: [46, 64, -46, -64] }), '壓低姿勢、重心稍微在前，沿著邊緣滑', 'Stay low with your weight slightly forward and slide along the edge'));
    fr.push(K(500, bs({ bx: 296, bh: gh, bp: 0, s: 0 }), m({ ff: { u: 19 }, fb: { u: -19 }, hh: 64, lT: 0.55 }, { arms: [46, 64, -46, -64] })));
    fr.push(K(220, bs({ bx: 330, bh: gh + 1, bp: 10, s: 0 }), m({ ff: { u: 18 }, fb: { u: -26 }, hh: 60, lT: 0.52, t: -4 }, { arms: [40, 60, -60, -70] }), '到邊緣盡頭：輕壓板尾、抬起板頭，滑出去', 'At the end press the tail, lift the nose and slide off'));
    fr.push(K(260, bs({ bx: 350, bh: gh - 12, bp: 4, s: 0 }), m({ ff: { u: 19 }, fb: { u: -19 }, hh: 58, lT: 0.5 }, { arms: [50, 68, -50, -68] })));
    fr.push(K(260, bs({ bx: 372, bh: BH0, bp: 0, s: 0 }), m(RIDE, { hh: 62, lT: 0.55, arms: A0 }), '落地時膝蓋彎曲，然後滑走', 'Land with bent knees and roll away'));
    fr.push(K(500, bs({ bx: 400, bh: BH0, bp: 0, s: 0 }), m(RIDE, { arms: A0 })));
    return arr(fr);
  }

  function clipsFor(id) {
    return id === 'push' ? pushClip() : id === 'ride' ? rideClip() : id === 'ollie' ? ollieClip() : id === 'flip' ? flipClip() : id === 'dropin' ? dropClip() : grindClip();
  }

  /* ---------- scenery ---------- */
  function rampSvg(X, Y, sc) {
    var pts = [], i, n = 28;
    pts.push({ x: X(RAMP.X0 - 220), y: Y(RAMP.H) }); pts.push({ x: X(RAMP.X0), y: Y(RAMP.H) });
    for (i = 0; i <= n; i++) { var r = rampAt(i / n); pts.push({ x: X(r.x), y: Y(r.y) }); }
    pts.push({ x: X(RAMP.X0 + RAMP.R * Math.sin(RAMP_PHI) + 260), y: Y(0) });
    var poly = pts.concat([{ x: X(RAMP.X0 + RAMP.R * Math.sin(RAMP_PHI) + 260), y: Y(-20) }, { x: X(RAMP.X0 - 220), y: Y(-20) }]);
    var g = S.poly(poly.concat([poly[0]]), '#6B7180', 1, '#C9CDD6');
    g += S.poly(pts, C.ink, 2.4);
    g += S.circle({ x: X(RAMP.X0 + 1), y: Y(RAMP.H + 1.2) }, 2.6 * sc, '#8A90A0', C.ink, 1);   // the coping (a steel pipe on the lip)
    return g;
  }
  function ledgeSvg(X, Y, sc) {
    var g = S.rect(X(LEDGE.x0), Y(LEDGE.h), (LEDGE.x1 - LEDGE.x0) * sc, LEDGE.h * sc, '#C9CDD6', C.ink, 1.6);
    g += S.line({ x: X(LEDGE.x0), y: Y(LEDGE.h) }, { x: X(LEDGE.x1), y: Y(LEDGE.h) }, '#8A90A0', 2.6);          // the steel edge
    return g;
  }

  function makeClip(s, view, level, lang) {
    var F = clipsFor(s.id), id = s.id, scale = id === 'dropin' ? 0.66 : id === 'grind' ? 0.8 : id === 'flip' ? 0.92 : 0.98;
    var base = { x: CX, y: GY - 90, bx: CX, bh: BH0, bp: 0, br: 0, bw: 0, bd: 0, bs: 0, s: 0, hw: 9, sw: 16, lT: 1, face: 1, kbN: 1, kbF: 1,
      ftN: 90, ftF: 90, fN: { x: CX + 14, y: GY - 3.6 }, fF: { x: CX - 24, y: GY - 3.6 }, wN: 0, wF: 0, hsN: 'relaxed', hsF: 'relaxed' };
    var still = id === 'dropin' || id === 'grind';
    return {
      scale: scale, base: base, cx: CX, ground: !still, ticks: !still, advance: still ? 0 : 90, labelAt: [330, 28], still: 0.3, frames: F,
      props: function (J, c) {
        var sc = c.scale, gy = c.gy, p = c.pose, back = '', X = function (x) { return CX + (x - CX) * sc; }, Y = function (h) { return gy - h * sc; };
        if (id === 'dropin') { back += S.line({ x: 0, y: gy }, { x: 420, y: gy }, C.ink, 2.5); back += rampSvg(X, Y, sc); }
        if (id === 'grind') { back += S.line({ x: 0, y: gy }, { x: 420, y: gy }, C.ink, 2.5); back += ledgeSvg(X, Y, sc); }
        back += boardSvg(p, X, Y, sc, (c.s || 0) / WHEEL_R);
        return { back: back, front: '', hud: '' };
      }
    };
  }

  /* ---------- the six lessons ---------- */
  var LIST = [
    { id: 'push', n: 1, zh: '站姿與蹬地起步', py: 'Stance and Pushing Off', en: 'Stance and Pushing Off',
      type: { zh: '基礎', en: 'Basics' }, muscles: { zh: '腿、核心、平衡', en: 'Legs, core, balance' },
      equip: { zh: '滑板、安全帽、護膝護肘', en: 'Skateboard, helmet, knee and elbow pads' }, dose: { zh: '每次 10 分鐘，每次蹬 3–5 下', en: '10 minutes, 3–5 pushes at a time' },
      tags: { zh: ['重心在前腳', '後腿蹬直'], en: ['Weight on the front foot', 'Rear leg fully straight'] },
      note: { zh: '找站姿 · 前腳在前 · 蹬地 · 後腳上板', en: 'FIND YOUR STANCE · FRONT FOOT · PUSH · STEP ON' },
      how: { zh: '先找出自己的站姿：慣用的前腳在左叫「常規腳」，在右叫「反腳」。把前腳放在板面前段、前輪螺絲上方，腳尖略斜向前，前膝微彎，上身稍微前傾，重心放在前腳。後腳踩地蹬出：腳只負責把板子推出去，不要用它撐住身體。蹬完時後腿會完全伸直在身後。板子滑動後，把後腳順勢放上板尾，胸口轉向側面，雙腳橫放，膝蓋微彎。速度慢了就再蹬一兩下。',
        en: 'First find your stance: if your natural front foot is the left one you are "regular", if it is the right one you are "goofy". Put the front foot on the front part of the deck over the front bolts, toes angled a little forward, front knee soft, body leaning slightly forward and your weight on that foot. Push with the back foot: it only pushes the board away, it must not hold you up. At the end of the push the rear leg is fully straight behind you. Once the board rolls, bring the back foot smoothly onto the deck, turn your chest across the board, feet across the deck, knees soft. Slowing down? Push once or twice more.' },
      mistakes: { zh: '重心壓在後腳（板子會溜掉）；一次蹬太用力、太快；後腳放上板時停頓；蹬地時站太直。', en: 'Weight on the back foot (the board shoots away); one huge fast push; pausing when the back foot goes on; standing too upright while pushing.' },
      practice: { zh: '先在平坦的地面，前腳在板上、後腳走路式慢慢蹬，練到又長又順；再練把後腳放上板。', en: 'On flat ground, front foot on the board, walk it along with long smooth pushes; then practise bringing the back foot on.' },
      use: { zh: '起步與保持速度是所有技巧的基礎；街式和公園賽的每一段路線都靠它連接。', en: 'Pushing is the base of every trick; it also links the lines in street and park runs.' },
      bars: [['平衡', 'Balance', 90], ['腿力', 'Leg strength', 70], ['協調', 'Coordination', 80], ['安全', 'Safety', 85]] },

    { id: 'ride', n: 2, zh: '滑行與轉彎', py: 'Riding and Turning', en: 'Riding and Turning',
      type: { zh: '基礎', en: 'Basics' }, muscles: { zh: '腿、核心、腳踝', en: 'Legs, core, ankles' },
      equip: { zh: '滑板、安全帽、護具', en: 'Skateboard, helmet, pads' }, dose: { zh: '每邊 5 次轉彎 + 5 次小迴轉', en: '5 turns each side + 5 kick turns' },
      tags: { zh: ['壓板邊轉彎', '肩膀帶頭'], en: ['Lean on an edge to turn', 'Shoulders lead'] },
      note: { zh: '低姿勢 · 壓邊轉彎 · 小迴轉 · 肩膀帶頭', en: 'LOW STANCE · LEAN TO STEER · KICK TURN' },
      how: { zh: '滑行時雙腳橫放在前後輪螺絲上方，膝蓋微彎，雙手放在身體兩側保持平衡。轉彎不是轉腳，而是把重心壓向板子的一邊：板面在輪軸上傾斜，輪軸隨之轉向，板子就走出一條弧線。想要急轉彎就做「小迴轉」：後腳壓板尾，前輪微微抬起，肩膀和頭先轉向要去的方向，板子繞著後輪轉過去，再把前輪放下滑走。',
        en: 'Roll with both feet across the deck over the bolts, knees soft, arms out at your sides. You do not turn by twisting your feet; you steer by leaning your weight onto one edge: the deck tilts on its trucks, the trucks steer, and the board follows a curve. For a sharp turn use a kick turn: press the tail with the back foot so the front wheels lift a little, lead with your shoulders and head, swing the board round on its back wheels, then set the front wheels down and roll away.' },
      mistakes: { zh: '站太直、膝蓋僵硬；前輪抬太高（會往後摔）；只轉腳不轉肩膀；轉彎時看地上。', en: 'Standing stiff and tall; lifting the front wheels too high (you slip backwards); turning only the feet; looking at the ground.' },
      practice: { zh: '在平地做 S 形轉彎，左右各 5 次；再在原地練習小迴轉。', en: 'Carve S-shapes on flat ground, 5 each way; then practise the kick turn standing nearly still.' },
      use: { zh: '公園賽的路線全靠轉彎和控速串起來，小迴轉也是在碗池邊緣常用的動作。', en: 'Park lines are joined by turns and speed control, and the kick turn is used constantly on ramp edges.' },
      bars: [['平衡', 'Balance', 88], ['控制', 'Control', 85], ['膝蓋彈性', 'Knee flex', 75], ['協調', 'Coordination', 80]] },

    { id: 'ollie', n: 3, zh: 'Ollie（跳板）', py: 'Ollie', en: 'The Ollie',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '腿、腳踝、核心', en: 'Legs, ankles, core' },
      equip: { zh: '滑板、安全帽、護具', en: 'Skateboard, helmet, pads' }, dose: { zh: '先原地 20 次，再滑行 20 次', en: '20 stationary, then 20 rolling' },
      tags: { zh: ['壓尾、滑腳、壓平', '膝蓋接著落地'], en: ['Pop, slide, level', 'Bend the knees to land'] },
      note: { zh: '後腳壓尾 · 前腳滑向板頭 · 壓平 · 落地', en: 'POP · SLIDE · LEVEL · LAND' },
      how: { zh: '後腳放在板尾中間，前腳放在板子中段偏後、前輪螺絲之前。蹲低，把重量放在後腳，然後又快又用力地把板尾壓到地面：板尾一碰地，板頭就會翹起。就在這一刻跳起來，前腳順著板面往板頭滑，這個滑動會把板子帶平。到了最高點把膝蓋收起，板子保持水平，雙腳回到前後輪螺絲上方，然後彎膝落地，滑走。',
        en: 'Put the back foot in the middle of the tail, and the front foot just behind the middle of the board but in front of the front bolts. Crouch and load your weight on the back foot, then press the tail to the ground hard and fast: when it hits, the nose flips up. At that moment jump and slide the front foot up the board towards the nose; the slide levels the board out. At the top draw your knees up and keep the board flat, bring both feet over the bolts, then land with bent knees and roll away.' },
      mistakes: { zh: '壓板尾太慢（跳不高）；肩膀轉向落地方向；前腳沒有滑；落地時僵直。', en: 'A slow pop (no height); shoulders turning towards the landing; no front-foot slide; landing stiff-legged.' },
      practice: { zh: '先練壓尾，壓完踏下板子，重複；再練「壓尾 + 前腳滑」；最後才加上跳起。', en: 'Practise the pop alone and step off; then pop and slide; add the jump last. Start slowly on smooth, flat ground.' },
      use: { zh: 'Ollie 是街式和公園賽幾乎所有技巧的起點：跳上矮牆、扶手、越過台階都靠它。', en: 'The ollie starts nearly every street and park trick: onto ledges and rails, over gaps.' },
      bars: [['爆發力', 'Power', 80], ['協調', 'Coordination', 90], ['平衡', 'Balance', 85], ['安全', 'Safety', 75]] },

    { id: 'flip', n: 4, zh: 'Kickflip（踢翻）', py: 'Kickflip', en: 'The Kickflip',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '腳踝、腿、協調', en: 'Ankles, legs, coordination' },
      equip: { zh: '滑板、安全帽、護具', en: 'Skateboard, helmet, pads' }, dose: { zh: '先穩穩做 Ollie，再練 10 次踢腳', en: 'A solid ollie first, then 10 flicks' },
      tags: { zh: ['先把 Ollie 做好', '用前腳「彈」'], en: ['A good ollie first', 'Flick with the front foot'] },
      note: { zh: 'Ollie · 前腳往外彈 · 板子翻一圈 · 腳接住', en: 'OLLIE · FLICK · ONE TURN · CATCH' },
      how: { zh: 'Kickflip 就是一個 Ollie，只是板子要沿著長軸轉一整圈。壓尾後前腳不是直直往前滑，而是斜著往板頭、再往板邊外側「彈」出去，板子就會開始翻。板子在空中翻轉時，雙腳留在上方，眼睛看著板子；等它快要轉回平的時候，用腳（先後腳、再前腳）把它壓回來，停住旋轉，彎膝落地。要先能穩穩跳起至少約 15–30 公分，板子才有時間轉。',
        en: 'A kickflip is an ollie in which the board makes one full turn along its long axis. After the pop the front foot does not slide straight forward: it slides up at an angle and then flicks off the outer edge, which starts the board spinning. While it turns, your feet stay above it and your eyes follow the board; when it comes round nearly flat, put your feet back on it to stop the spin and land with bent knees. You need an ollie that is reliably high (about 15–30 cm) so the board has time to turn.' },
      mistakes: { zh: '彈腳太用力（板子飛走）；彈腳時把腳往後拉；太早或太晚踩回板子；沒有跳夠高。', en: 'A huge flick (the board flies off); pulling the foot back as you flick; catching too early or too late; not jumping high enough.' },
      practice: { zh: '先做 500 個穩定的 Ollie 再說；再原地練「腳彈板子翻身」，板子在地上翻；最後滑行試。', en: 'Do hundreds of steady ollies first; then flick the board over on the ground standing still; try rolling last.' },
      use: { zh: 'Kickflip 是最有名的街式動作，是各種翻板組合的基礎，在街式賽的「單招」階段常被用來衝高分。', en: 'The best-known street trick and the base of many flip combinations; often used in the street "best trick" phase.' },
      bars: [['協調', 'Coordination', 95], ['時機', 'Timing', 92], ['爆發力', 'Power', 75], ['安全', 'Safety', 70]] },

    { id: 'dropin', n: 5, zh: '從斜坡落下（Drop-in）', py: 'Dropping In', en: 'Dropping In',
      type: { zh: '公園', en: 'Park' }, muscles: { zh: '腿、核心、膽量', en: 'Legs, core, nerve' },
      equip: { zh: '滑板、安全帽、護膝護肘護腕', en: 'Skateboard, helmet, knee, elbow and wrist pads' }, dose: { zh: '從小斜坡開始，每個高度 5 次', en: '5 drops at each height, starting small' },
      tags: { zh: ['重心快移到前腳', '向前傾，別怕'], en: ['Weight to the front foot fast', 'Lean forward, commit'] },
      note: { zh: '尾巴在邊上 · 前腳放上 · 往前傾 · 滑下', en: 'TAIL ON THE EDGE · FRONT FOOT · LEAN IN · ROLL' },
      how: { zh: '站在平台邊，把板子放在邊緣（coping，邊上的鋼管）上：板尾和後輪在平台上，前輪伸出斜坡外，後腳踩在板尾上穩住板子。把前腳放上板面，身體往前傾，果斷地往下推：當前輪碰到斜坡面時，重心要馬上移到前腳，肩膀在板子上方，順著弧形斜坡滑下去。如果重心留在後腳，就會往後摔。先從很小的斜坡開始練。',
        en: 'Stand on the platform and put the board on the edge (the coping, the steel pipe on the lip): the tail and rear wheels on the deck, the front wheels out over the slope, your back foot on the tail holding it. Bring the front foot onto the board, lean forward and commit: as the front wheels meet the slope move your weight onto the front foot at once, shoulders over the board, and roll down the curve. If your weight stays on the back foot you will fall backwards. Start on a very small ramp.' },
      mistakes: { zh: '重心停在後腳；猶豫不前（板子卡在邊上）；身體往後仰；沒有戴護具。', en: 'Weight stuck on the back foot; hesitating so the board hangs; leaning back; no pads.' },
      practice: { zh: '先在平地練「重心從後腳換到前腳」；再從低矮的小斜坡開始，漸漸加高。', en: 'Practise the weight shift from back to front foot on flat ground; then drop from a very low ramp and go higher slowly.' },
      use: { zh: '公園賽（碗池和斜坡）每一趟都由 Drop-in 開始，把高度變成速度。', en: 'Every park run starts with a drop-in: height turns into speed.' },
      bars: [['膽量', 'Nerve', 85], ['平衡', 'Balance', 85], ['腿力', 'Leg strength', 70], ['安全', 'Safety', 75]] },

    { id: 'grind', n: 6, zh: '50-50 磨板（矮牆）', py: '50-50 Grind', en: 'The 50-50 Grind',
      type: { zh: '街式', en: 'Street' }, muscles: { zh: '腿、核心、平衡', en: 'Legs, core, balance' },
      equip: { zh: '滑板、安全帽、護具、打蠟的矮牆', en: 'Skateboard, helmet, pads, a waxed low ledge' }, dose: { zh: '每個高度 5 次，先從路緣石開始', en: '5 at each height, starting with a curb' },
      tags: { zh: ['兩個輪軸同時鎖上', '重心稍微在前'], en: ['Both trucks lock on together', 'Weight slightly forward'] },
      note: { zh: 'Ollie 上去 · 兩個輪軸鎖住 · 壓低滑 · 壓尾下來', en: 'OLLIE UP · LOCK BOTH TRUCKS · SLIDE LOW · OFF' },
      how: { zh: '「50-50」就是前後兩個輪軸（truck）一起磨在邊緣上，左邊兩顆輪子在邊的一側，右邊兩顆在另一側。用中等速度、稍微斜著朝矮牆滑過去，擺好 Ollie 的站姿，Ollie 到比邊緣更高，讓兩個輪軸正好落在邊上並用輪子的內側「鎖住」。腳踩在前後輪螺絲上方，保持低姿勢、重心稍微在前，沿邊滑出去。到了盡頭輕壓板尾、抬起板頭，滑出邊緣、落地滑走。先從低矮的路緣石開始，不要一開始就上扶手。',
        en: 'In a 50-50 both trucks grind on the edge together: two wheels on one side of the obstacle and two on the other. Roll in at medium speed and at a slight angle, set up your ollie stance and ollie high enough to clear the edge, so both trucks land on it and lock in against the sides of the wheels. Keep your feet over the bolts, stay low with your weight slightly forward and slide along. At the end press the tail, lift the nose and slide off, then land and roll away. Start on a low, waxed curb, not a rail.' },
      mistakes: { zh: '跳得不夠高（輪軸卡住邊緣）；落在輪軸的錯誤一側；重心在後；太快想上扶手。', en: 'Not high enough (the trucks catch the edge); landing on the wrong part of the trucks; weight back; jumping to rails too soon.' },
      practice: { zh: '先在路緣石練「Ollie 上去站在邊上」（軸停 axle stall），再練滑一小段。', en: 'First ollie up and stall on a curb (an axle stall), then slide a short way.' },
      use: { zh: '街式賽的路線中，磨板和滑板在矮牆與扶手上非常常見，是路線的主要內容。', en: 'Grinds and slides on ledges and rails fill most of a street run.' },
      bars: [['平衡', 'Balance', 90], ['控制', 'Control', 85], ['膽量', 'Nerve', 78], ['安全', 'Safety', 70]] }
  ];

  w.SKATEBOARD = { LIST: LIST, makeClip: makeClip, bt: bt, top: top, footPos: footPos, GY: GY, CX: CX, RAMP: RAMP, LEDGE: LEDGE, BH0: BH0 };
})(window);
