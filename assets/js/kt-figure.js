/*!
 * KungfuTutor Figure Engine — kt-figure.js
 * Original code written for KungfuTutor.com. No third-party assets.
 *
 * A 2D side-view stick figure, posed with joint angles and played as a
 * looping keyframe clip. Every sport / kung fu technique on the site is a
 * "clip": a list of poses + an optional props() painter (sled, ball, rower…).
 *
 * Angle convention (degrees, absolute, not relative to parent):
 *   0 = limb points straight down, +90 = points forward (the way the figure
 *   faces, +x), 180 = straight up, -90 = points backwards.
 * Torso angle t: 0 = upright, +ve = leaning forward.
 *
 * Pose keys
 *   x, y        hip position. If y is omitted the figure is auto-placed on
 *               the ground (lowest joint touches the floor) and `lift` raises it.
 *   t, h        torso lean, extra head tilt
 *   su, sl      near arm: upper arm, forearm      (fu, fl = far arm)
 *   tu, tl      near leg: thigh, shin             (bu, bl = far leg)
 *   hN, hF      optional hand targets {x,y} (solved with 2-bone IK)
 *   fN, fF      optional foot targets {x,y}
 *               Targets are absolute when y is given, else relative to the hip.
 *   s           ground scroll (px) — makes travelling moves look like travel
 *   face        1 = faces +x (default), -1 = turned round (mirrored about the hip);
 *               tweening between them squeezes the figure, which reads as a turn
 *   any other numeric key is interpolated and handed to props() as ctx.pose
 * KTFigure.balance(pose) / balanceClip(frames): move the hips over the standing foot (see below).
 */
(function (w) {
  'use strict';
  var D2R = Math.PI / 180;
  var DIM = { torso: 58, neck: 17, head: 11, upper: 30, fore: 28, thigh: 44, shin: 44, foot: 10 };
  var BASE = { x: 200, lift: 0, t: 0, h: 0, su: 8, sl: 14, fu: -8, fl: -2, tu: 3, tl: 0, bu: -3, bl: 0, s: 0 };
  var COL = { ink: '#191D28', far: '#8F95A3', red: '#D92D20', jade: '#059669', paper: '#FFFFFF', line: '#191D28' };
  var VB = { w: 420, h: 260 };

  function P(o, L, a) { return { x: o.x + L * Math.sin(a * D2R), y: o.y + L * Math.cos(a * D2R) }; }
  function ang(a, b) { return Math.atan2(b.x - a.x, b.y - a.y) / D2R; }

  function ik(base, tgt, L1, L2, bend) {
    var dx = tgt.x - base.x, dy = tgt.y - base.y;
    var d = Math.sqrt(dx * dx + dy * dy);
    d = Math.max(Math.abs(L1 - L2) + 0.01, Math.min(L1 + L2 - 0.01, d));
    var a0 = Math.atan2(dx, dy) / D2R;
    var c = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d);
    var alpha = Math.acos(Math.max(-1, Math.min(1, c))) / D2R;
    var ua = a0 + bend * alpha;
    var mid = P(base, L1, ua);
    return [ua, ang(mid, tgt)];
  }

  function lerpPose(a, b, k) {
    var out = {}, keys = {}, key;
    for (key in a) keys[key] = 1;
    for (key in b) keys[key] = 1;
    for (key in keys) {
      var va = a[key], vb = b[key];
      if (va === undefined) va = vb;
      if (vb === undefined) vb = va;
      if (typeof va === 'number' && typeof vb === 'number') out[key] = va + (vb - va) * k;
      else if (va && vb && typeof va === 'object') out[key] = { x: va.x + (vb.x - va.x) * k, y: va.y + (vb.y - va.y) * k };
      else out[key] = k < 0.5 ? va : vb;
    }
    return out;
  }

  // `freeHands` (per clip): a hand placed on a spot (hN / hF) in one frame and swung by angles in the next. The spot used to be kept
  // to the end of the step and then the arm snapped to its new angles; now the arm leaves the spot (or reaches for it) all the way.
  function freeHands(fr) {
    fr.forEach(function (f, i) {
      var b = fr[(i + 1) % fr.length].p, a = f.o || f.p, o = null, abs = typeof a.y === 'number', hip = { x: a.x, y: abs ? a.y : 0 }, sh = P(hip, DIM.torso, 180 - a.t);
      function near(v, to) { return typeof to === 'number' ? v - 360 * Math.round((v - to) / 360) : v; }
      [['hN', 'su', 'sl'], ['hF', 'fu', 'fl']].forEach(function (k) {
        if (!!a[k[0]] === !!b[k[0]]) return;
        if (!o) { o = {}; for (var q in a) o[q] = a[q]; }
        if (a[k[0]]) {
          var r = ik(sh, abs ? a[k[0]] : { x: hip.x + a[k[0]].x, y: hip.y + a[k[0]].y }, DIM.upper, DIM.fore, -1);
          delete o[k[0]]; o[k[1]] = near(r[0], b[k[1]]); o[k[2]] = near(r[1], b[k[2]]);
        } else {
          var h = P(P(sh, DIM.upper, a[k[1]]), DIM.fore, a[k[2]]);
          o[k[0]] = abs ? h : { x: h.x - hip.x, y: h.y - hip.y };
        }
      });
      if (o) f.o = o;
    });
  }

  function solve(p, o) {
    var abs = typeof p.y === 'number';
    var hip = { x: p.x, y: abs ? p.y : 0 };
    var sh = P(hip, DIM.torso, 180 - p.t);
    var head = P(sh, DIM.neck, 180 - (p.t + p.h));
    // front-view support: hip / shoulder half-widths (0 in side view)
    var hw = p.hw || 0, sw = p.sw || 0, ct = Math.cos(p.t * D2R), stt = Math.sin(p.t * D2R);
    var shN = { x: sh.x + sw * ct, y: sh.y + sw * stt }, shF = { x: sh.x - sw * ct, y: sh.y - sw * stt };
    var hipN = { x: hip.x + hw, y: hip.y }, hipF = { x: hip.x - hw, y: hip.y };
    function T(v) { return abs ? v : { x: hip.x + v.x, y: hip.y + v.y }; }
    // la = apparent forearm length (front-view foreshortening, default 1)
    function arm(base, u, l, tg, la, lu) {
      var LF = DIM.fore * (typeof la === 'number' ? la : 1);
      var LU = DIM.upper * (typeof lu === 'number' ? lu : 1);   // lu = apparent upper-arm length
      if (tg) { var r = ik(base, T(tg), LU, LF, -1); u = r[0]; l = r[1]; }
      var e = P(base, LU, u);
      return { e: e, h: P(e, LF, l) };
    }
    // lT = apparent thigh length (front view foreshortening), kb = knee bend side (+1 forward/out to +x, -1 to -x)
    var LT = DIM.thigh * (typeof p.lT === 'number' ? p.lT : 1);
    // lgN / lgF = apparent length of the whole near / far leg when it points partly at the viewer (a leg hooked out to the side)
    function leg(base, u, l, tg, ft, kb, lg) {
      var g = typeof lg === 'number' ? lg : 1, L1 = LT * g, L2 = DIM.shin * g;
      if (tg) { var r = ik(base, T(tg), L1, L2, kb || 1); u = r[0]; l = r[1]; }
      var k = P(base, L1, u), a = P(k, L2, l);
      // the ankle only bends so far: toes down about 60 deg, toes up about 40 deg from the shin's right angle (clip.ankleClamp = false turns this off)
      var fa = typeof ft === 'number' ? ft : l + 90;
      // seen from the front a foot can point to either side (or at the viewer, drawn downwards): it may turn up to 130 deg from the shin's line both ways
      // (o.frontFeet = false: the 3D Lab's golf moves, tuned with the feet held to the side-view ankle, keep that)
      if (p.hw && !(o && o.frontFeet === false)) { var df = fa - l; df -= 360 * Math.round(df / 360); fa = l + (df < -130 ? -130 : df > 130 ? 130 : df); }
      else if (!o || o.ankleClamp !== false) { var dl = fa - (l + 90); dl -= 360 * Math.round(dl / 360); fa = l + 90 + (dl < -60 ? -60 : dl > 40 ? 40 : dl); }
      return { k: k, a: a, t: P(a, DIM.foot, fa) };
    }
    var aN = arm(shN, p.su, p.sl, p.hN, p.laN, p.luN), aF = arm(shF, p.fu, p.fl, p.hF, p.laF, p.luF);
    var lN = leg(hipN, p.tu, p.tl, p.fN, p.ftN, p.kbN, p.lgN), lF = leg(hipF, p.bu, p.bl, p.fF, p.ftF, p.kbF, p.lgF);
    // A foot standing on its toes (heel raised) has those toes ON the floor, never under it. Poses written with the raised-heel
    // ankle at the flat foot's height pushed the toes below the floor line, and placing the figure on its lowest point then
    // lifted the flat foot off the ground instead. So when the other foot is flat on the floor and this one's toes dip below
    // it, this ankle is raised until the toes are level with the flat foot. The correction fades out as the flat foot leaves the
    // floor (a kick, a step): then this foot simply stands on its toes. (Feet placed by angles, and absolute poses, are left as drawn.)
    if (!abs) {
      [[lN, lF, p.fN, hipN, p.ftN, p.kbN], [lF, lN, p.fF, hipF, p.ftF, p.kbF]].forEach(function (q) {
        var me = q[0], ot = q[1], tg = q[2], drop = me.t.y - me.a.y;
        if (!tg || drop <= 0 || ot.t.y > ot.a.y + 1.5) return;
        var otFloor = Math.max(ot.a.y, ot.t.y), dip = Math.min(drop, me.t.y - otFloor);
        var up = (me.a.y - otFloor - 2.5) / 6.5; up = up < 0 ? 0 : up > 1 ? 1 : up;          // how far the flat foot has left the floor
        var over = dip * (1 - up * up * (3 - 2 * up));
        if (over <= 0.05) return;
        var r = leg(q[3], 0, 0, { x: tg.x, y: tg.y - over }, q[4], q[5]);
        me.k = r.k; me.a = r.a; me.t = r.t;
      });
    }
    var J = { hip: hip, sh: sh, head: head, shN: shN, shF: shF, hipN: hipN, hipF: hipF,
      eN: aN.e, hN: aN.h, eF: aF.e, hF: aF.h,
      kN: lN.k, aN: lN.a, tN: lN.t, kF: lF.k, aF: lF.a, tF: lF.t };
    var n, gy = o.groundY, s = o.scale, cx = o.cx;
    // face: 1 = facing +x (default), -1 = turned round; values in between squeeze the figure (reads as a turn)
    if (typeof p.face === 'number' && p.face !== 1) for (n in J) J[n] = { x: hip.x + (J[n].x - hip.x) * p.face, y: J[n].y };
    if (!abs) {
      var m = -1e9;
      for (n in J) if (n !== 'head') m = Math.max(m, J[n].y);
      var dy = gy - 3 - (p.lift || 0) - m;
      for (n in J) J[n] = { x: J[n].x, y: J[n].y + dy };
    }
    if (s !== 1) for (n in J) J[n] = { x: cx + (J[n].x - cx) * s, y: gy + (J[n].y - gy) * s };
    return J;
  }

  /* ---- steps: a foot that stands on the floor in one frame and stands somewhere else in the next one takes a STEP there.
   * Plain tweening dragged it (often both feet at once) flat over the floor. Now it is lifted in a low arc, and when both feet change
   * place they go one after the other, the foot on the side of the travel first; the hips sink a little if the standing leg gets short.
   * Left alone: travelling ground (s, advance), turning round, jumps, sitting and lying, a foot whose partner is in the air, and moves
   * where the drawing already lifts the foot. Off with clip.steps = false (ice, snow, boards) or new Player(svg, { steps: false }).
   * view(p) gives the solver pose of the figure (the learner, or the partner made by kt-partner.js); face -1 = drawn turned round. */
  function footAt(q, o) {
    var c = {}, k; for (k in q) c[k] = q[k]; c.face = 1; var fl = typeof q.y === 'number' ? o.groundY - 3 : 0;      // the floor: feet placed by coordinates stand 3 above the ground line
    var J = solve(c, { groundY: 3, scale: 1, cx: 0, ankleClamp: o.ankleClamp }), r = { x: J.hip.x, h: fl - J.hip.y };
    ['N', 'F'].forEach(function (sd) {
      var a = J['a' + sd], t = J['t' + sd], kn = J['k' + sd], hp = J['hip' + sd];
      r[sd] = { dx: a.x - J.hip.x, dy: a.y - J.hip.y, tx: t.x - J.hip.x, ft: ang(a, t), down: Math.max(a.y, t.y) > fl - 5.5 && Math.max(a.y, t.y) < fl + 6,
        bend: (kn.x - hp.x) * (a.y - hp.y) - (kn.y - hp.y) * (a.x - hp.x) };
    });
    return r;
  }
  function planSteps(frames, view, o) {
    return frames.map(function (f, i) {
      if (f.slide || f.d < 120) return null;                           // (a very short piece is part of one flowing movement)
      var pa = f.o || f.p, pb = frames[(i + 1) % frames.length].p, a = view(pa), b = view(pb);
      if ((a.s || 0) !== (b.s || 0) || (a.lift || 0) > 1 || (b.lift || 0) > 1 || (typeof a.y === 'number') !== (typeof b.y === 'number')) return null;
      var fa = typeof a.face === 'number' ? a.face : 1, fb = typeof b.face === 'number' ? b.face : 1;
      if (fa !== fb || Math.abs(fa) !== 1) return null;
      var A = footAt(a, o), B = footAt(b, o), plan = { face: fa }, moves = [];
      if (A.h < 34 || B.h < 34 || !B.N.down || !B.F.down || (!A.N.down && !A.F.down)) return null;      // sitting, lying, or a foot in the air
      var land = !A.N.down ? 'N' : !A.F.down ? 'F' : null;                // a kick or knee coming down: that foot lands first, then the standing foot moves
      if (land && f.d < 180) return null;
      var drift = 0;                                                     // how far plain tweening carries a foot off its line on the way (a squat drawn by angles)
      for (var m = 1; m < 4; m++) {
        var M = footAt(view(lerpPose(pa, pb, m / 4)), o); if ((land !== 'N' && !M.N.down) || (land !== 'F' && !M.F.down)) return null;
        if (!land) ['N', 'F'].forEach(function (sd) { var s = A.x + fa * A[sd].dx, e = B.x + fa * B[sd].dx; drift = Math.max(drift, Math.abs(M.x + fa * M[sd].dx - s - (e - s) * m / 4)); });
      }
      var ok = ['N', 'F'].every(function (sd) {
        var u = A[sd], v = B[sd], x0 = A.x + fa * u.dx, x1 = B.x + fa * v.dx, t0 = A.x + fa * u.tx, t1 = B.x + fa * v.tx, big = Math.abs(u.bend) > Math.abs(v.bend) ? u.bend : v.bend;
        if (Math.abs(u.bend) > 200 && Math.abs(v.bend) > 200 && u.bend * v.bend < 0) return false;    // the knee changes sides: leave it as drawn
        var dist = Math.min(Math.abs(x1 - x0), Math.abs(t1 - t0));
        plan[sd] = { x0: x0, x1: x1, y0: u.dy, y1: v.dy, f0: u.ft, f1: u.ft + ((v.ft - u.ft + 540) % 360 + 360) % 360 - 180, kb: big < 0 ? -1 : 1, dist: dist, from: 0, to: 1 };
        if (dist > 5 && sd !== land) moves.push(sd);
        return true;
      });
      plan.rounds = 1; plan.weight = 0; plan.sway = 0;
      if (!ok || (!moves.length && drift < 4)) return null;
      if (land && moves.length) { plan[land].to = 0.55; plan[land].fly = 1; plan[moves[0]].from = 0.5; }
      if (land && !moves.length) return null;
      if (!moves.length) return plan;                                    // nobody steps: both feet are simply held on their spot
      if (moves.length === 2) {
        var way = (plan.N.x1 + plan.F.x1 - plan.N.x0 - plan.F.x0) || 1, N = plan.N, F = plan.F;
        var lead = (N.x0 + N.x1 - F.x0 - F.x1) * way >= 0 ? 'N' : 'F', rear = lead === 'N' ? 'F' : 'N';
        if (Math.abs(way) < 0.35 * (N.dist + F.dist) && N.dist !== F.dist) { lead = N.dist > F.dist ? 'N' : 'F'; rear = lead === 'N' ? 'F' : 'N'; }   // feet that go apart or together
        plan[lead].to = 0.5; plan[rear].from = 0.5;
      }
      // weight shift: only alone (a partner or a fixed grip is held where it is), full from 0.35 s a step
      plan.rounds = moves.length < 2 ? 1 : Math.max(1, Math.min(4, Math.ceil(Math.min(plan.N.dist, plan.F.dist) / 40)));
      var each = f.d / moves.length / plan.rounds, held = typeof pa.ox === 'number' || (typeof a.y === 'number' && (a.hN || a.hF || b.hN || b.hF));
      plan.weight = held || land ? 0 : Math.max(0, Math.min(0.9, (each - 150) / 220)); plan.sway = each * 0.06;
      moves.forEach(function (sd) { plan[sd].up = Math.min(12, 6 + 0.1 * plan[sd].dist / plan.rounds); });
      return plan;
    });
  }
  // the feet at moment k (0..1) of a step, written into the pose under the names in K; the hips first go over the foot that stays
  // (all the way in a slow step, less in a quick one: `weight`), and never further from it than the leg is long
  function takeStep(pose, q, plan, k, K) {
    var r0 = Math.min(plan.rounds - 1, Math.floor(k * plan.rounds)), kr = k * plan.rounds - r0;       // a long way = several steps
    var abs = typeof q.y === 'number', T = {}, sink = 0, X = q.x, stay = [], tw = typeof q.lT === 'number' ? q.lT : 1;
    ['N', 'F'].forEach(function (sd) {
      var g = plan[sd], v = Math.max(0, Math.min(1, (kr - g.from) / (g.to - g.from)));
      if (g.up && g.to - g.from < 1) v = v * v * (3 - 2 * v);
      var air = g.up ? Math.sin(Math.PI * v) : g.fly && v < 1 ? 1 - v : 0, t = T[sd] = { x: g.x0 + (g.x1 - g.x0) * (r0 + v) / plan.rounds, dy: g.y0 + (g.y1 - g.y0) * (g.fly ? v : k), up: g.fly ? (air ? 1e-6 : 0) : air > 1e-6 ? g.up * air : 0, air: air, ft: g.f0 + (g.f1 - g.f0) * (r0 + v) / plan.rounds, kb: g.kb };
      t.L = (DIM.thigh * tw + DIM.shin) * (typeof q['lg' + sd] === 'number' ? q['lg' + sd] : 1) - 0.4; t.off = plan.face * (sd === 'N' ? 1 : -1) * (q.hw || 0);
      if (!t.up) stay.push(t);
    });
    if (stay.length === 1) {
      var st = stay[0], air = Math.max(T.N.air, T.F.air); X += Math.max(-plan.sway, Math.min(plan.sway, (st.x + 3 * plan.face - X) * plan.weight)) * air * air * (3 - 2 * air);
    }
    stay.forEach(function (t) {                                  // the standing leg: sink a little, then keep the hips within its reach
      var off = Math.abs(t.x - X - t.off), room = Math.sqrt(Math.max(0, t.L * t.L - off * off));
      if (t.dy > room) sink = Math.max(sink, Math.min(6, t.dy - room));
    });
    stay.forEach(function (t) {
      var far = Math.sqrt(Math.max(0, t.L * t.L - (t.dy - sink) * (t.dy - sink))), off = t.x - X - t.off;
      if (Math.abs(off) > far) X += off - (off < 0 ? -far : far);
    });
    if (abs && K.y) pose[K.y] = q.y + sink;
    pose[K.x] = X;
    ['N', 'F'].forEach(function (sd) {
      var t = T[sd], dx = t.x - X, dy = t.dy - t.up - sink, off = dx - t.off, r = Math.sqrt(off * off + dy * dy);
      if (t.up && r > t.L) { dx = t.off + off * t.L / r; dy *= t.L / r; }          // the foot in the air goes no further than the leg
      pose[K['f' + sd]] = { x: plan.face * dx + (abs ? X : 0), y: dy + (abs ? q.y + sink : 0) };
      pose[K['ft' + sd]] = t.ft; pose[K['kb' + sd]] = t.kb;
    });
  }
  // a hand that a pose (placed by coordinates) puts under the floor rests ON it: the arm bends, the hand lies along the mat
  function handsUp(p, o) {
    if (typeof p.y !== 'number') return;
    var gy = o.groundY - 3, J = null;
    [['N', 'su', 'sl', 'lu', 'la'], ['F', 'fu', 'fl', 'lu', 'la']].forEach(function (k) {
      J = J || solve(p, { groundY: o.groundY, scale: 1, cx: p.x, ankleClamp: o.ankleClamp });
      var sh = J['sh' + k[0]], e = J['e' + k[0]], h = J['h' + k[0]], f = typeof p.face === 'number' && p.face < 0 ? -1 : 1;
      if (h.y <= gy + 0.5 || sh.y > gy) return;
      var lu = DIM.upper * (typeof p['lu' + k[0]] === 'number' ? p['lu' + k[0]] : 1), la = DIM.fore * (typeof p['la' + k[0]] === 'number' ? p['la' + k[0]] : 1);
      function X(q) { return { x: p.x + (q.x - p.x) * f, y: q.y }; }
      var el = ang(X(e), X(h)) - ang(X(sh), X(e)); el = ((el + 540) % 360 + 360) % 360 - 180;         // an elbow bends forwards; one drawn clearly the other way (an arm out to the side) keeps its side
      var r = ik(X(sh), { x: X(h).x, y: gy }, lu, la, el < -8 ? 1 : -1), deep = Math.min(1, (h.y - gy) / 4), lie = (Math.sin(r[1] * D2R) < 0 ? -90 : 90) - r[1];
      delete p['h' + k[0]]; p[k[1]] = r[0]; p[k[2]] = r[1];
      lie = ((lie + 540) % 360 + 360) % 360 - 180; p['w' + k[0]] = (p['w' + k[0]] || 0) * (1 - deep) + Math.max(-80, Math.min(80, lie)) * deep;
    });
  }
  var MINE = { fN: 'fN', fF: 'fF', ftN: 'ftN', ftF: 'ftF', kbN: 'kbN', kbF: 'kbF', x: 'x', y: 'y' };
  var OTHER = { fN: 'ofN', fF: 'ofF', ftN: 'oftN', ftF: 'oftF', kbN: 'okbN', kbF: 'okbF', x: 'ox' };
  function self(p) { return p; }

  /* ---- balance: keep the body's weight over the feet it stands on ----
   * balance(pose) returns the same pose with the hips moved along x until the centre of the body's weight sits
   * over the standing foot (or feet). Those feet stay exactly where they were; the trunk, the arms and a leg in
   * the air move with the hips. Poses that are not simply standing come back unchanged: in the air (lift),
   * placed by x and y, half-way through a turn, or with a hand, an elbow, a knee, the hips or the shoulders
   * near the floor.
   * balanceClip(frames) does it for every frame of a clip and then moves the partner (ox) by one amount in ALL
   * frames — the shift of the frame where the strike lands (hit), else the largest — so the partner stands still
   * and the contact the lesson drew still meets. With { partner: 'follow' } the partner moves frame by frame with
   * your hips instead (for a clinch, where you hold them the whole time).
   * Body-mass shares follow the usual anthropometric tables (trunk 50%, head 8%, each leg 16%, each arm 5%). */
  var MASS = [['hip', 'sh', 0.497, 0.5], ['head', 'head', 0.081, 0],
    ['shN', 'eN', 0.028, 0.44], ['eN', 'hN', 0.016, 0.43], ['hN', 'hN', 0.006, 0],
    ['shF', 'eF', 0.028, 0.44], ['eF', 'hF', 0.016, 0.43], ['hF', 'hF', 0.006, 0],
    ['hipN', 'kN', 0.1, 0.43], ['kN', 'aN', 0.0465, 0.43], ['aN', 'tN', 0.0145, 0.5],
    ['hipF', 'kF', 0.1, 0.43], ['kF', 'aF', 0.0465, 0.43], ['aF', 'tF', 0.0145, 0.5]];
  function comX(J) { var c = 0; MASS.forEach(function (g) { c += g[2] * (J[g[0]].x + (J[g[1]].x - J[g[0]].x) * g[3]); }); return c; }
  // where the standing feet carry weight: [from, to] along x, or null when the body is not simply standing
  function support(J) {
    var floor = -1e9, n, lo = 1e9, hi = -1e9, feet = [];
    for (n in J) if (n !== 'head') floor = Math.max(floor, J[n].y);
    if (['hip', 'sh', 'kN', 'kF', 'hN', 'hF', 'eN', 'eF'].some(function (q) { return J[q].y > floor - 6; })) return null;
    ['N', 'F'].forEach(function (sd) {
      var a = J['a' + sd], t = J['t' + sd];
      if (Math.max(a.y, t.y) < floor - 4) return;                          // this foot is in the air
      var d = t.x >= a.x ? 1 : -1, flat = Math.abs(a.y - t.y) < 3.5, along = Math.abs(t.x - a.x) > 3;
      var x1 = flat ? a.x - 5 * d : t.x - 4 * d;                           // the heel, or the ball of a foot standing on its toes
      var x2 = (along ? t.x : a.x + 6 * d) + 8 * d;                        // a little past the drawn toe (real toes are longer)
      lo = Math.min(lo, x1, x2); hi = Math.max(hi, x1, x2); feet.push(sd);
    });
    return feet.length ? { lo: lo, hi: hi, feet: feet } : null;
  }
  function balance(p0, opt) {
    opt = opt || {};
    var p = {}, k, i, J, sup, moved = 0;
    for (k in BASE) p[k] = BASE[k];
    for (k in (opt.base || {})) p[k] = opt.base[k];
    for (k in p0) p[k] = p0[k];
    if (typeof p.y === 'number' || (p.lift || 0) > 2) return p0;
    if (typeof p.face === 'number' && Math.abs(Math.abs(p.face) - 1) > 0.01) return p0;
    var face = p.face < 0 ? -1 : 1, set = {};
    for (i = 0; i < 6; i++) {
      J = solve(p, { groundY: 0, scale: 1, cx: 0 });
      sup = support(J);
      if (!sup) return p0;
      var m = Math.min(6, (sup.hi - sup.lo) * 0.3), c = comX(J), dx = Math.max(sup.lo + m, Math.min(sup.hi - m, c)) - c;
      if (Math.abs(dx) < 0.4) break;
      dx /= 0.9;                                                            // the standing leg stays behind, so the weight moves a little less than the hips
      sup.feet.forEach(function (sd) {
        var key = 'f' + sd, tg = p[key];
        if (!tg) {                                                          // a standing leg given by angles: pin its foot where it is
          var hp = J['hip' + sd], a = J['a' + sd], t = J['t' + sd], kn = J['k' + sd];
          tg = { x: (a.x - J.hip.x) * face, y: a.y - J.hip.y };
          var a0 = Math.atan2((a.x - hp.x) * face, a.y - hp.y), ua = Math.atan2((kn.x - hp.x) * face, kn.y - hp.y), df = ua - a0;
          while (df > Math.PI) df -= 2 * Math.PI; while (df < -Math.PI) df += 2 * Math.PI;
          p['kb' + sd] = df >= 0 ? 1 : -1; set['kb' + sd] = 1;
          if (typeof p['ft' + sd] !== 'number') { p['ft' + sd] = Math.atan2((t.x - a.x) * face, t.y - a.y) / D2R; set['ft' + sd] = 1; }
        }
        p[key] = { x: tg.x - dx * face, y: tg.y }; set[key] = 1;
      });
      p.x += dx; moved += dx;
    }
    if (Math.abs(moved) < 0.4) return p0;
    var out = {};
    for (k in p0) out[k] = p0[k];
    out.x = p.x;
    for (k in set) out[k] = p[k];
    if (opt.partner !== false && typeof out.ox === 'number') out.ox += moved;
    return out;
  }
  function balanceClip(frames, opt) {
    var o = { partner: false, base: opt && opt.base }, ref = 0, best = -1;
    var dxs = frames.map(function (f) { var q = balance(f.p, o), base = (o.base && typeof f.p.x !== 'number') ? o.base.x : f.p.x, d = q === f.p ? 0 : q.x - (typeof base === 'number' ? base : BASE.x); f.p = q; return d; });
    dxs.forEach(function (d, i) { var sc = Math.abs(d) + (frames[i].p.hit > 0.5 ? 1000 : 0); if (d && sc > best) { best = sc; ref = d; } });
    // (opt.partner 'follow': a partner you are holding — a clinch — moves with your hips frame by frame instead)
    var follow = opt && opt.partner === 'follow';
    if (ref) frames.forEach(function (f, i) {
      if (typeof f.p.ox !== 'number') return;
      var q = {}, k; for (k in f.p) q[k] = f.p[k]; q.ox += follow ? dxs[i] : ref; f.p = q;
    });
    return { shifts: dxs, partner: follow ? 'follow' : ref };
  }

  var EASE = {
    io: function (k) { return 0.5 - 0.5 * Math.cos(Math.PI * k); },
    lin: function (k) { return k; },
    out: function (k) { return 1 - (1 - k) * (1 - k); },
    'in': function (k) { return k * k; }
  };

  /* --- tiny SVG string helpers, also used by clip props() painters --- */
  function f(v) { return Math.round(v * 10) / 10; }
  var S = {
    line: function (a, b, col, wd, extra) {
      return '<line x1="' + f(a.x) + '" y1="' + f(a.y) + '" x2="' + f(b.x) + '" y2="' + f(b.y) +
        '" stroke="' + (col || COL.ink) + '" stroke-width="' + (wd || 3) + '" stroke-linecap="round"' + (extra || '') + '/>';
    },
    poly: function (pts, col, wd, fill, extra) {
      var s = pts.map(function (p) { return f(p.x) + ',' + f(p.y); }).join(' ');
      return '<polyline points="' + s + '" fill="' + (fill || 'none') + '" stroke="' + (col || COL.ink) +
        '" stroke-width="' + (wd || 3) + '" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '/>';
    },
    rect: function (x, y, wd, ht, fill, stroke, sw, extra) {
      return '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(wd) + '" height="' + f(ht) + '" fill="' + (fill || 'none') +
        '" stroke="' + (stroke || 'none') + '" stroke-width="' + (sw || 0) + '"' + (extra || '') + '/>';
    },
    circle: function (c, r, fill, stroke, sw, extra) {
      return '<circle cx="' + f(c.x) + '" cy="' + f(c.y) + '" r="' + f(r) + '" fill="' + (fill || 'none') +
        '" stroke="' + (stroke || 'none') + '" stroke-width="' + (sw || 0) + '"' + (extra || '') + '/>';
    },
    text: function (x, y, str, opt) {
      opt = opt || {};
      return '<text x="' + f(x) + '" y="' + f(y) + '" fill="' + (opt.fill || COL.ink) + '" font-size="' + (opt.size || 12) +
        '" font-weight="' + (opt.weight || 700) + '" text-anchor="' + (opt.anchor || 'start') +
        '" font-family="' + (opt.family || "'Wix Madefor Display','Noto Sans TC',sans-serif") + '"' +
        (opt.ls ? ' letter-spacing="' + opt.ls + '"' : '') + '>' + esc(str) + '</text>';
    },
    mid: function (a, b, k) { k = k === undefined ? 0.5 : k; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; },
    col: COL
  };
  /* ---- the KungfuTutor mannequin (the owner's stickman, 18 Dec 2026) ----
   * A hollow ring head, a small neck ball, thin tubes for the limbs, a ball at every joint (shoulder, elbow, wrist, hip, knee, ankle),
   * a forked hand (the wrist splits the hand from the forearm) and a pad for the foot (the ankle-to-toe line is the foot angle).
   * The solver still gives the same points (elbow, hand end, knee, ankle, toe), so balance and contact checks are untouched.
   * The wrist sits 80% of the way from elbow to hand end. An optional pose key wN / wF (degrees) bends the wrist.
   * Turn the balls off with clip.joints = false, KTFigure.joints = false, or ?joints=0 in the address. */
  var JOINTS_ON = !/[?&]joints=0/.test(w.location && w.location.search || '');
  var PAL = {
    main:    { fill: '#F7F8FA', line: '#3A3F4E', ball: '#FFFFFF' },
    far:     { fill: '#DDE0E6', line: '#6E7484', ball: '#EEF0F3' },
    farDark: { fill: '#C2C7D2', line: '#464C5C', ball: '#D5D9E1' },
    opp:     { fill: '#CBD0D9', line: '#737A8B', ball: '#DADEE5' },
    oppFar:  { fill: '#E1E4EA', line: '#9096A4', ball: '#ECEEF2' }
  };
  function rotv(v, deg) { var a = Math.atan2(v.x, v.y) + deg * D2R, L = Math.sqrt(v.x * v.x + v.y * v.y); return { x: L * Math.sin(a), y: L * Math.cos(a) }; }
  function unit(a, b) { var dx = b.x - a.x, dy = b.y - a.y, L = Math.sqrt(dx * dx + dy * dy) || 1; return { x: dx / L, y: dy / L }; }
  function ball(c, r, pal) {
    return S.circle(c, r, pal.ball, pal.line, 1.2) + S.circle({ x: c.x - r * 0.32, y: c.y - r * 0.34 }, r * 0.28, '#fff', 'none', 0, ' opacity="0.95"');
  }
  /* The hand: a palm, a thumb and four fingers of three bones each (knuckle, middle, tip), curled by a named shape.
   * Pose key hsN / hsF picks the shape (names below; default 'relaxed'); wN / wF bends the wrist. Curl always runs the way
   * a human finger folds (towards the palm side = the front of the figure), also when the figure is turned round. */
  var HAND = {
    open:    { fan: 9, c: [0, 0, 0],      th: [40, 0] },
    relaxed: { fan: 5, c: [16, 26, 16],   th: [26, 12] },
    fist:    { fan: 0, c: [88, 100, 62],  th: [26, 12], mass: 1 },
    grip:    { fan: 0, c: [64, 74, 50],   th: [34, 14], mass: 1 },
    blade:   { fan: 0, c: [0, 0, 0],      th: [8, 0] },
    point:   { fan: 0, c: [88, 100, 62],  th: [26, 12], mass: 1, idx: [0, 0, 0] },
    claw:    { fan: 12, c: [40, 42, 32],  th: [32, 22] }
  };
  var FING = [{ l: 0.95, o: -1.5 }, { l: 1, o: -0.5 }, { l: 0.95, o: 0.5 }, { l: 0.78, o: 1.5 }];
  function handParts(wr, d, shape, sc, ks, pal, balls) {
    var H = HAND[shape] || HAND.relaxed, L = sc * 1.65, SEG = [3.4 * L, 2.5 * L, 2 * L], fwd = 8 * L, pe = { x: wr.x + d.x * fwd, y: wr.y + d.y * fwd };
    // the palm side: whichever side of the hand points lower (an arm held out has its palm down), the front when the hand hangs or points up
    var np = rotv(d, 90 * ks), nm = rotv(d, -90 * ks); if (nm.y > np.y + 0.15) ks = -ks;
    var fines = [], jts = [];
    function chain(base, ang0, curls, len, k) {
      var pts = [base], a = ang0, cur = base;
      for (var i = 0; i < 3; i++) {
        a += curls[i] * ks; var v = rotv(d, a);
        cur = { x: cur.x + v.x * SEG[i] * len, y: cur.y + v.y * SEG[i] * len }; pts.push(cur);
      }
      fines.push(pts); if (k !== 'thumb') jts.push(pts.slice(0, 3)); else jts.push(pts.slice(0, 2));
    }
    var n = rotv(d, 90 * ks), spread = H.fan > 0 ? 1.5 * L : 0.4 * L;
    FING.forEach(function (F, i) {
      var base = { x: pe.x + n.x * F.o * spread, y: pe.y + n.y * F.o * spread };
      chain(base, F.o * H.fan * ks, (i === 1 && H.idx) ? H.idx : H.c, F.l, 'f');
    });
    var tb = { x: wr.x + d.x * 2.6 * L + n.x * 1.4 * L, y: wr.y + d.y * 2.6 * L + n.y * 1.4 * L };
    var tp = [tb], ta = H.th[0], tv = rotv(d, ta * ks), tm = { x: tb.x + tv.x * 3 * L, y: tb.y + tv.y * 3 * L }; tp.push(tm);
    var tv2 = rotv(d, (ta + H.th[1]) * ks); tp.push({ x: tm.x + tv2.x * 2.4 * L, y: tm.y + tv2.y * 2.4 * L }); fines.push(tp); jts.push(tp.slice(0, 2));
    var pw = 6.6 * sc, fw = 2.3 * sc, o = '', fl = '', b = '';
    function Q(u, v) { return { x: wr.x + d.x * u * L + n.x * v * L, y: wr.y + d.y * u * L + n.y * v * L }; }
    if (H.mass) {
      /* A closed hand (fist, grip, point): one rounded block = the back of the hand with the three folded fingers; on it the FRONT
       * finger (the index: knuckle, then its first bone running down the front, its second folded back along the bottom) and the thumb
       * lying across the folded fingers, each with a joint disc. Seen from the thumb side, as in the owner's picture of the mannequin fist. */
      var block = [Q(0.3, -1.9), Q(6.8, -2.1), Q(8.4, -1.3), Q(8.7, 0.8), Q(8.3, 3.0), Q(6.6, 3.6), Q(4.2, 3.0), Q(2.4, 2.2), Q(0.3, 1.9), Q(0.3, -1.9)];
      var idx = shape === 'point' ? fines[1] : [Q(7.7, -1.0), Q(8.3, 1.5), Q(5.9, 2.7)];
      var th = shape === 'grip' ? [Q(2.4, 1.4), Q(4.3, 3.0), Q(6.2, 3.7)] : [Q(2.4, 1.4), Q(4.9, 2.9), Q(7.3, 3.4)];
      var cw = 2.3 * sc;
      o += S.line(wr, pe, pal.line, pw + 2.2) + S.poly(block, pal.line, 2.4 * sc + 1.8, pal.line);
      fl += S.line(wr, pe, pal.fill, pw) + S.poly(block, pal.fill, 2.4 * sc, pal.fill);
      [idx, th].forEach(function (pts) { fl += S.poly(pts, pal.line, cw + 1.4) + S.poly(pts, pal.fill, cw); });   // outlined on top of the block fill
      if (balls) [idx[0], idx[1], th[0], th[1]].forEach(function (c) { b += S.circle(c, 0.95 * sc, pal.ball, pal.line, 0.7); });
      return { line: o, fill: fl, balls: b };
    }
    o += S.line(wr, pe, pal.line, pw + 2.2);
    fines.forEach(function (pts) { o += S.poly(pts, pal.line, fw + 1.8); });
    fl += S.line(wr, pe, pal.fill, pw);
    fines.forEach(function (pts) { fl += S.poly(pts, pal.fill, fw); });
    if (balls) jts.forEach(function (arr) { arr.forEach(function (c, i) { b += S.circle(c, (i === 0 ? 1.15 : 0.95) * sc, pal.ball, pal.line, 0.7); }); });
    return { line: o, fill: fl, balls: b };
  }
  // one limb side: the tubes first (outline, then fill), then its balls
  function side(J, pose, sd, pal, sc, balls) {
    var e = J['e' + sd], h = J['h' + sd], k = J['k' + sd], an = J['a' + sd], t = J['t' + sd], sh = J['sh' + sd], hp = J['hip' + sd];
    var tw = 3.7 * sc, ol = tw + 2.2, R = 6.4 * sc, ks = (typeof pose.face === 'number' && pose.face < 0) ? -1 : 1;
    var wr = { x: e.x + (h.x - e.x) * 0.8, y: e.y + (h.y - e.y) * 0.8 };
    var d = unit(e, h), bend = (pose['w' + sd] || 0) * ks; if (bend) d = unit({ x: 0, y: 0 }, rotv(d, bend));
    var hand = handParts(wr, d, pose['hs' + sd], sc, ks, pal, balls);
    var fw = tw * 1.7, uf = unit(an, t), heel = { x: an.x - uf.x * 2.6 * sc, y: an.y - uf.y * 2.6 * sc }, toe = { x: t.x + uf.x * 1.8 * sc, y: t.y + uf.y * 1.8 * sc };
    var out = '', fill = '';
    out += S.poly([hp, k, an], pal.line, ol) + S.line(heel, toe, pal.line, fw + 2.4);
    out += S.poly([sh, e, wr], pal.line, ol) + hand.line;
    fill += S.poly([hp, k, an], pal.fill, tw) + S.line(heel, toe, pal.fill, fw);
    fill += S.poly([sh, e, wr], pal.fill, tw) + hand.fill;
    var bl = '';
    if (balls) [[sh, R], [e, R * 0.92], [wr, R * 0.7], [hp, R], [k, R * 0.92], [an, R * 0.8]].forEach(function (q) { bl += ball(q[0], q[1], pal); });
    return { tubes: out + fill, balls: bl + hand.balls };
  }
  function mannequin(J, pose, sc, palN, palF, balls, headSvgOff) {
    var tw = 3.7 * sc, R = 6.4 * sc, g = '';
    var F = side(J, pose, 'F', palF, sc, balls), N = side(J, pose, 'N', palN, sc, balls);
    g += F.tubes + F.balls + N.tubes;
    var hd = J.head, sh = J.sh, hr = DIM.head * sc, rw = 3.8 * sc, u = unit(hd, sh), nk = { x: hd.x + u.x * hr, y: hd.y + u.y * hr };
    var torso = [J.hipN, J.hipF, J.hip, J.sh, J.shF, J.shN];
    g += S.poly(torso, palN.line, tw + 2.2) + S.line(sh, nk, palN.line, tw * 0.9 + 2.2);
    g += S.poly(torso, palN.fill, tw) + S.line(sh, nk, palN.fill, tw * 0.9);
    g += S.circle(hd, hr, 'none', palN.line, rw + 2.2) + S.circle(hd, hr, 'none', palN.fill, rw);
    if (balls) {
      g += ball(J.hip, R * 0.9, palN) + ball(sh, R * 0.9, palN);
      g += ball({ x: sh.x + (nk.x - sh.x) * 0.5, y: sh.y + (nk.y - sh.y) * 0.5 }, R * 0.62, palN);
    }
    return g + N.balls;
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  /* ------------------------------------------------------------------ */
  // keeps a centred label inside the picture in every language: slide it left, and only if it is wider than the picture make it smaller
  var pen = null;
  function fit(str, size, x, ls) {
    pen = pen || document.createElement('canvas').getContext('2d');
    pen.font = '700 ' + size + "px 'Wix Madefor Display','Noto Sans TC',sans-serif";
    var wide = pen.measureText(str).width + String(str).length * size * ls, room = VB.w - 16;
    var here = Math.min(room, 2 * Math.min(x - 8, VB.w - 8 - x));   // what fits without moving the label
    var k = wide > here ? Math.max(Math.min(0.8, room / wide), here / wide) : 1;
    if (k < 1) { size = Math.floor(size * k * 10) / 10; wide *= k; }
    return { size: size, x: Math.max(8 + wide / 2, Math.min(VB.w - 8 - wide / 2, x)) };
  }
  function Player(svg, opt) {
    opt = opt || {};
    this.svg = svg;
    this.speed = 1;
    this.info = {};
    this.elapsed = 0;
    this.last = 0;
    this.visible = true;
    this.reduced = !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
    this.playing = opt.autoplay !== false && !this.reduced;
    this.onstate = opt.onstate || null;
    this.stepping = opt.steps !== false;
    svg.setAttribute('viewBox', '0 0 ' + VB.w + ' ' + VB.h);
    svg.innerHTML = '';
    this.gWorld = el('g', {}, svg);            // everything that mirrors
    this.gGround = el('g', {}, this.gWorld);
    this.gBack = el('g', {}, this.gWorld);
    this.gFig = el('g', {}, this.gWorld);       // the mannequin is redrawn into this group every frame
    this.gFront = el('g', {}, this.gWorld);
    this.gInfo = el('g', {}, svg);             // labels never mirror
    var self = this;
    this._tick = function (now) { self.frame(now); };
    if ('IntersectionObserver' in w) {
      new IntersectionObserver(function (es) { self.visible = es[0].isIntersecting; }).observe(svg);
    }
    w.requestAnimationFrame(this._tick);
  }

  Player.prototype.load = function (clip) {
    var base = {}, k;
    for (k in BASE) base[k] = BASE[k];
    for (k in (clip.base || {})) base[k] = clip.base[k];
    this.frames = clip.frames.map(function (fr) {
      var p = {}, q;
      for (q in base) p[q] = base[q];
      for (q in fr.p) p[q] = fr.p[q];
      // a partner pose that does not name the far shin (olf) gets its standing value here (leg straight when it is behind); otherwise it would borrow the shin of the
      // next pose that does (lying on the mat) and stand with the knee bent forwards
      if (typeof p.ol === 'number' && typeof p.olf !== 'number') p.olf = p.ol > 0 ? p.ol : p.ol * 0.6;
      var o = null;                                          // `out`: the same pose written another way for the way out of this frame (e.g. lying as -88 instead of 272)
      if (fr.out) { o = {}; for (q in p) o[q] = p[q]; for (q in fr.out) o[q] = fr.out[q]; }
      return { d: fr.d || 400, e: EASE[fr.e || 'io'], p: p, o: o, slide: fr.steps === false };       // steps: false = the feet go together from this frame to the next, as drawn
    });
    if (clip.freeHands) freeHands(this.frames);
    // `travel` (per clip, a number per frame): how far on the body stands in that frame, so that a foot that stays really stays (a step
    // forward goes forward, sitting back moves only the hips). Only where the feet step: the 3D Lab has its own walking and ignores it.
    if (clip.travel && this.stepping) this.frames.forEach(function (fr, i) { var g = clip.travel[Math.min(i, clip.travel.length - 1)]; fr.p.x += g; if (fr.o) fr.o.x += g; });
    this.total = this.frames.reduce(function (a, b) { return a + b.d; }, 0);
    this.clip = clip;
    this.opt = { groundY: clip.groundY || 214, scale: clip.scale || 0.8, cx: clip.cx || base.x, ankleClamp: clip.ankleClamp };
    this.advance = clip.advance || 0;
    var on = this.stepping && clip.steps !== false && clip.ground !== false && !this.advance, other = w.KTPartner && w.KTPartner.pose;
    this.steps = on ? planSteps(this.frames, self, this.opt) : null;
    this.otherSteps = on && other && this.frames.every(function (fr) { return typeof fr.p.ox === 'number'; }) ? planSteps(this.frames, other, this.opt) : null;
    this.elapsed = this.reduced ? (clip.still || 0) * this.total : 0;
    this.drawAt(this.elapsed);
  };

  Player.prototype.setMirror = function (on) {
    this.mirror = !!on;
    if (on) this.gWorld.setAttribute('transform', 'translate(' + VB.w + ',0) scale(-1,1)');
    else this.gWorld.removeAttribute('transform');
  };
  Player.prototype.setInfo = function (info) { this.info = info || {}; if (this.clip) this.drawAt(this.elapsed); };
  Player.prototype.setSpeed = function (s) { this.speed = s; };
  Player.prototype.toggle = function (force) {
    this.playing = typeof force === 'boolean' ? force : !this.playing;
    if (this.onstate) this.onstate(this.playing);
    return this.playing;
  };

  Player.prototype.frame = function (now) {
    var dt = this.last ? Math.min(now - this.last, 64) : 0;
    this.last = now;
    if (this.clip && this.playing && this.visible && !document.hidden) {
      this.elapsed += dt * this.speed;
      this.drawAt(this.elapsed);
    }
    w.requestAnimationFrame(this._tick);
  };

  Player.prototype.poseAt = function (time) {
    var fr = this.frames, n = fr.length, total = this.total;
    var cyc = Math.floor(time / total), tt = time - cyc * total, i = 0, acc = 0;
    while (i < n - 1 && acc + fr[i].d <= tt) { acc += fr[i].d; i++; }
    var k = fr[i].e(Math.min(1, (tt - acc) / fr[i].d));
    var a = fr[i].o || fr[i].p, b = fr[(i + 1) % n].p;
    if (i === n - 1 && this.advance) { var c = {}; for (var q in b) c[q] = b[q]; c.s = b.s + this.advance; b = c; }
    var pose = lerpPose(a, b, k);
    if (this.steps && this.steps[i]) takeStep(pose, pose, this.steps[i], k, MINE);
    if (this.stepping && this.clip.ground !== false) handsUp(pose, this.opt);
    if (this.otherSteps && this.otherSteps[i]) takeStep(pose, w.KTPartner.pose(pose), this.otherSteps[i], k, OTHER);
    return { pose: pose, seg: i, k: k, cycle: cyc, sWorld: cyc * this.advance + pose.s, phase: tt / total };
  };

  Player.prototype.drawAt = function (time) {
    var st = this.poseAt(time), o = this.opt, clip = this.clip;
    var J = solve(st.pose, o);
    var sw = 7.5 * o.scale;
    var jOn = JOINTS_ON && w.KTFigure && w.KTFigure.joints !== false && clip.joints !== false;
    this.gFig.innerHTML = mannequin(J, st.pose, o.scale, PAL.main, clip.farColor ? PAL.farDark : PAL.far, jOn);

    // ground + moving ticks
    var gy = o.groundY, g = '';
    if (clip.ground !== false) {
      g += S.line({ x: 0, y: gy }, { x: VB.w, y: gy }, COL.ink, 2.5, ' stroke-linecap="butt"');
      if (clip.ticks !== false) {
        var step = 26, off = clip.advance ? ((st.sWorld % step) + step) % step : 0;
        for (var x = -off; x < VB.w + step; x += step) g += S.line({ x: x, y: gy + 5 }, { x: x - 6, y: gy + 12 }, '#B9BCC4', 1.5);
      }
    }
    this.gGround.innerHTML = g;

    var ctx = { pose: st.pose, seg: st.seg, k: st.k, phase: st.phase, s: st.sWorld, gy: gy, scale: o.scale, info: this.info, S: S, vb: VB };
    var pr = clip.props ? clip.props(J, ctx) : {};
    this.gBack.innerHTML = pr.back || '';
    this.gFront.innerHTML = (pr.front || '');

    // labels: a = distance (ink), b = load (red), note = rule under the floor
    var inf = this.info, la = clip.labelAt || [330, 70], h = '';
    if (inf.a) { var fa = fit(inf.a, 15, la[0], 0); h += S.text(fa.x, la[1], inf.a, { size: fa.size, anchor: 'middle' }); }
    if (inf.b) { var fb = fit(inf.b, 12, la[0], 0); h += S.text(fb.x, la[1] + 17, inf.b, { size: fb.size, fill: COL.red, anchor: 'middle' }); }
    if (inf.note && clip.ground !== false) h += S.text(VB.w / 2, gy + 34, inf.note, { size: fit(inf.note, 11, VB.w / 2, 0.06).size, fill: COL.red, anchor: 'middle', ls: '0.06em' });
    else if (inf.note) h += S.text(VB.w / 2, VB.h - 10, inf.note, { size: 11, fill: COL.red, anchor: 'middle', ls: '0.06em' });
    if (pr.hud) h += pr.hud;
    this.gInfo.innerHTML = h;

    // ghost trail: the recent path of one joint (e.g. the punching fist)
    if (clip.trail) {
      if (!this._trail || Math.abs(time - (this._tLast || 0)) > 90) this._trail = [];
      this._tLast = time;
      this._trail.push(J[clip.trail]);
      if (this._trail.length > 16) this._trail.shift();
      var tr = '', n = this._trail.length;
      for (var i = 1; i < n; i++) tr += S.line(this._trail[i - 1], this._trail[i], COL.jade, 3, ' opacity="' + f(i / n * 0.8) + '"');
      this.gFront.innerHTML = tr + this.gFront.innerHTML;
    }
  };

  // a range input that follows the animation; dragging it pauses and shows that moment
  Player.prototype.bindScrub = function (input) {
    var self = this;
    input.addEventListener('input', function () {
      if (!self.total) return;
      var cyc = Math.floor(self.elapsed / self.total) * self.total;
      self.toggle(false);
      self.elapsed = cyc + Math.min(+input.value / 1000, 0.9995) * self.total;
      self.drawAt(self.elapsed);
    });
    (function follow() {
      if (self.total) {
        var v = (self.elapsed % self.total) / self.total;
        input.value = Math.round(v * 1000); input.style.setProperty('--v', v * 100 + '%');
      }
      w.requestAnimationFrame(follow);
    })();
  };

  w.KTFigure = { joints: true, mannequin: mannequin, PAL: PAL, jointsOn: function () { return JOINTS_ON && w.KTFigure.joints !== false; }, Player: Player, S: S, DIM: DIM, COL: COL, VB: VB, solve: solve, balance: balance, balanceClip: balanceClip, comX: comX, support: support };
})(window);
