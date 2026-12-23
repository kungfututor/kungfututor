/* Ice hockey — 6 lessons: skating stance and stride, stickhandling, wrist shot, slap shot, passing and receiving, the poke check.
 * One skater is drawn in side view (the engine draws one figure); the puck carrier / receiver in the last two lessons is not drawn.
 * Not taught here: goalkeeping, faceoffs, power play and team play, a real body check (see the IIHF text in the page rules; the legal-check
 * definition is quoted, no body-check motion is drawn because it needs two players).
 *
 * SOURCES OPENED (every technique point and rule comes from one of these; the wording is our own):
 *  IIHF Official Rule Book 2024/25 (copy on del-2.org) — Rule 1.2 rink 60 m long, 26 to 30 m wide; Rules 2.1/2.2 goal 122 cm high, 183 cm wide;
 *       Rule 10.1 stick shaft at most 163 cm, blade height 5.0 to 7.6 cm, blade curve at most 1.9 cm; Rule 13 puck 7.62 cm across, 2.54 cm thick;
 *       Appendix II definition of a legal body check (an opponent who has the puck; with the hip or body from the front, diagonally from the front
 *       or straight from the side; trunk only; above the knees and at or below the shoulders; to separate the opponent from the puck);
 *       Rules 41-43 (boarding, charging, checking from behind); Rule 79 (hand pass); Rules 60 and 80 (high-sticking, shoulder height).
 *  Hockey Canada "Coach 1 - Skills and Key Teaching Points" (v1.1, 2022, cdn.hockeycanada.ca) — basic stance (feet shoulder width, knees and ankles
 *       flexed about 45 degrees, upper body about 45 degrees forward, weight on the balls of the feet, head up, stick blade flat on the ice);
 *       forward stride (push out to the side with the foot turned out about 35-40 degrees, glide knee flexed beyond the toe, low circular recovery);
 *       puckhandling (top hand at the end of the stick, lower hand 20-30 cm down, V of thumb and forefinger up the shaft, roll the wrists, puck in
 *       the middle of the blade, push the puck slightly ahead); passing and receiving (sweep pass: weight back then forward, blade square to the
 *       target, low follow-through; receive with the blade flat on the ice, give with the wrists to cushion); wrist shot (hands wider, puck behind
 *       the back skate, bend the trunk and shift the weight from back to front leg, snap the wrists).
 *  Hockey Canada "Teaching Checking: A Progressive Approach" — four steps (position and angling, stick checks, body contact, body checking);
 *       angling steers the carrier towards the boards or outside; poke check: strong ready stance, elbow tucked, top hand only, quick straight
 *       extension when the carrier is in range, stay balanced (players often lunge and lose position).
 *  USA Hockey shooting drills document (sportngin "M. Shooting Master", 2004) — wrist shot: puck at the heel of the blade, lower hand pushes forward,
 *       top hand pulls back, the puck rolls along the blade, finish with the stick pointing at the target; knee bend and weight transfer matter.
 *  howtohockey.com "How to take a slap shot" (a third-party coaching site, NOT a federation: used only for the slap shot lesson) — lower hand at
 *       least halfway down the shaft, feet shoulder width with knees bent, puck a little ahead of and just behind the front skate, the blade hits the
 *       ice 3-5 in (about 8-13 cm) behind the puck so the stick flexes, weight to the front leg, a low follow-through gives a low shot.
 * NOTE: the slap shot drawing puts the lower hand about 56 units (40 percent) down the shaft, not halfway, because the drawn arm cannot reach further.
 * ASSUMPTIONS: the drawn shaft (142 units = 1.35 m), blade length (26 units) and boot / blade shape; the wrist angles (worked out from the
 *  stick angle) and the exact knee, hip and trunk angles of each pose (the sources say "about 45 degrees"); how far apart the hands are in the
 *  wrist and slap shots; the height of the backswing; a side view of a shot that in real life is taken with the chest turned to the target;
 *  the puck is shown on the ice at the middle of the blade in handling and passing.
 * HOW IT IS DRAWN. 0.0095 m per unit. Skates, ice and pose helpers are shared with the skating page code; pose keys that are not in kt-figure.js:
 *  ra (stick angle), ba (blade angle), px/ph (puck position), pk (puck on the blade, 0..1), pd (where along the blade the puck sits).
 */
(function (w) {
  'use strict';
  /* ======== shared drawing kit (the same block sits in the skating, ice-hockey and curling files) ======== */
  var KF = w.KTFigure, S = KF.S, C = S.col, D2R = Math.PI / 180, GY = 214, CX = 210, WARN = [];
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function P(o, l, a) { return { x: o.x + l * Math.sin(a * D2R), y: o.y + l * Math.cos(a * D2R) }; }
  function dist(a, b) { return Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)); }
  function ik(base, tgt, L1, L2, bend) {                       // same two-bone solver as kt-figure.js
    var dx = tgt.x - base.x, dy = tgt.y - base.y, d = Math.sqrt(dx * dx + dy * dy);
    d = Math.max(Math.abs(L1 - L2) + 0.01, Math.min(L1 + L2 - 0.01, d));
    var a0 = Math.atan2(dx, dy) / D2R, c = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d);
    var ua = a0 + bend * Math.acos(Math.max(-1, Math.min(1, c))) / D2R;
    var mid = P(base, L1, ua);
    return [ua, Math.atan2(tgt.x - mid.x, tgt.y - mid.y) / D2R];
  }
  function pick(zh, en) { return (w.KT && w.KT.pick) ? w.KT.pick(zh, en) : en; }

  /* ---------- the skate: boot, holder and blade, drawn from the foot (units: 0.0095 m) ----------
     The foot line (ankle -> toe, 10 units) is the sole; the sole pad is 3.2 units below it, the holder 4.8 more, so a skate standing flat has
     its ankle 8 units above the ice. Blade lengths are drawn sizes (assumption): figure 22, hockey 20, speed 34 units. */
  var ANKH = 8;
  var KIND = { fig: { s0: -5, s1: 17 }, hockey: { s0: -5, s1: 15.5 }, curl: { s0: -6, s1: 16 }, speed: { s0: -9, s1: 25 } };
  /* ankle placement so that the lowest point of the blade touches the ice at x = cx (fa = foot angle, 90 flat; toes down < 90) */
  function iceFoot(cx, fa, kind) {
    var K = KIND[kind], cs = Math.cos(fa * D2R), sn = Math.sin(fa * D2R), v0 = cs * K.s0 + sn * ANKH, v1 = cs * K.s1 + sn * ANKH;
    if (Math.abs(v0 - v1) < 0.05) return [cx, ANKH, fa];
    var low = v1 > v0 ? K.s1 : K.s0, v = Math.max(v0, v1);
    return [cx - (sn * low - cs * ANKH), v, fa];
  }
  function flat(x) { return [x, ANKH, 90]; }
  /* a blade seen end-on (front view) tilted by phi (+ = top towards +x): the lower corner touches the ice at x = cx */
  function edgeFoot(cx, phi) {
    var fa = 90 - phi, cs = Math.cos(fa * D2R), sn = Math.sin(fa * D2R), best = -1e9, bs = 0, bd = 0;
    [[5, ANKH], [8, ANKH]].forEach(function (q) { var v = cs * q[0] + sn * q[1]; if (v > best) { best = v; bs = q[0]; bd = q[1]; } });
    return [cx - (sn * bs - cs * bd), best, fa];
  }

  /* ---------- a pose from world positions (x along the ice, h = height above the ice) ----------
     o.hip = [x, h]   or   [x, 'sit', ext, 'n'|'f'|'b']  (hip height from the standing foot with the leg stretched to ext * 88 units)
     o.n / o.f = [ankle x, ankle h, foot angle] (near / far foot)
     o.hn / o.hf = [x, h] hand targets   or   o.arm = [su, sl, fu, fl] angles
     o.face = 1 (default), -1 (turned round) or in between (half-way through a turn): positions stay in the figure's own frame, the engine mirrors / squeezes the figure about the hips */
  function fig(o) {
    var face = o.face === undefined ? 1 : o.face, hx = o.hip[0], hh = o.hip[1], tag = o.tag || '?';
    function lx(x) { return x; }                                  // positions are in the figure's own frame (ahead = +x); the engine mirrors / squeezes the whole figure by `face`
    if (hh === 'sit') {
      var ext = o.hip[2], wh = o.hip[3] || 'n', calc = function (ft) { var dx = hx - ft[0]; return ft[1] + Math.sqrt(Math.max(1, Math.pow(88 * ext, 2) - dx * dx)); };
      hh = wh === 'f' ? calc(o.f) : wh === 'b' ? Math.min(calc(o.n), calc(o.f)) : calc(o.n);
    }
    var p = { x: hx, y: GY - hh, t: o.t || 0, h: o.hd || 0, face: face, kbN: o.kn || 1, kbF: o.kf || 1 };
    var hip = { x: hx, y: GY - hh }, hwv = o.hw || 0, swv = o.sw || 0, lT = o.lT === undefined ? 1 : o.lT;
    if (o.hw !== undefined) { p.hw = hwv; p.sw = swv; p.lT = lT; }
    [['N', o.n], ['F', o.f]].forEach(function (q) {
      var ft = q[1], sd = q[0], hp = { x: hx + (sd === 'N' ? hwv : -hwv), y: GY - hh }, tg = { x: lx(ft[0]), y: GY - ft[1] };
      var d = dist(hp, tg); if (d > 87.6 * (lT + 1) / 2 + (lT < 1 ? 0 : 0)) WARN.push(tag + ' leg ' + sd + ' too long ' + d.toFixed(1));
      p['f' + sd] = tg; p['ft' + sd] = ft[2];
    });
    var sh = P(hip, 58, 180 - p.t);
    if (o.hn || o.hf) {
      [['N', o.hn], ['F', o.hf]].forEach(function (q) {
        if (!q[1]) return;
        var tg = { x: lx(q[1][0]), y: GY - q[1][1] }, sp = { x: sh.x + (q[0] === 'N' ? 1 : -1) * swv * Math.cos(p.t * D2R), y: sh.y };
        var d = dist(sp, tg); if (d > 57.7) WARN.push(tag + ' arm ' + q[0] + ' too far ' + d.toFixed(1));
        p['h' + q[0]] = tg;
      });
    }
    if (o.arm) { p.su = o.arm[0]; p.sl = o.arm[1]; p.fu = o.arm[2]; p.fl = o.arm[3]; }
    ['wN', 'wF', 'hsN', 'hsF', 'bsN', 'bsF', 'fv'].forEach(function (k) { if (o[k] !== undefined) p[k] = o[k]; });
    if (o.x) for (var k in o.x) p[k] = o.x[k];
    return p;
  }
  function F(d, p, c) { var f = { d: d, p: p }; if (c) f.c = c; return f; }
  function hold(fr, d) { var last = fr[fr.length - 1]; fr.push({ d: d || 60, p: m(last.p) }); return fr; }

  /* ---------- drawing a skate ---------- */
  var BOOT = { curl: ['#E8EAEE', '#3A3F4E'], fig: ['#F7F7F4', '#3A3F4E'], hockey: ['#2A2E38', '#12141A'], speed: ['#E9ECF1', '#3A3F4E'] };
  function skateSvg(p, sd, kind, sc, gy, far) {
    var hwv = p.hw || 0, base = { x: p.x + (sd === 'N' ? hwv : -hwv), y: p.y }, LT = 44 * (typeof p.lT === 'number' ? p.lT : 1), tg = p['f' + sd];
    if (!tg) return '';
    var face = typeof p.face === 'number' ? p.face : 1;
    function W(q) { var xw = p.x + (q.x - p.x) * face; return { x: CX + (xw - CX) * sc, y: gy + (q.y - gy) * sc }; }
    var r = ik(base, tg, LT, 44, p['kb' + sd] || 1), kn = P(base, LT, r[0]), an = P(kn, 44, r[1]);
    var fa = typeof p['ft' + sd] === 'number' ? p['ft' + sd] : r[1] + 90, dl = fa - (r[1] + 90); dl -= 360 * Math.round(dl / 360); dl = dl < -60 ? -60 : dl > 40 ? 40 : dl; fa = r[1] + 90 + dl;
    var cs = Math.cos(fa * D2R), sn = Math.sin(fa * D2R), bs = typeof p['bs' + sd] === 'number' ? p['bs' + sd] : 1, bc = BOOT[kind], col = far ? '#7B8190' : '#5D6475', steel = far ? '#B4BAC6' : '#8E96A6', out = '';
    var uv = { x: kn.x - an.x, y: kn.y - an.y }, ul = Math.sqrt(uv.x * uv.x + uv.y * uv.y) || 1; uv = { x: uv.x / ul, y: uv.y / ul };
    var fn = { x: -uv.y, y: uv.x }; if (fn.x < 0) fn = { x: -fn.x, y: -fn.y };                      // the way the toes point from the shin (front of the leg)
    function Q(s, d) { return W({ x: an.x + sn * s * bs - cs * d, y: an.y + cs * s + sn * d }); }
    function A(up, fw) { return W({ x: an.x + uv.x * up + fn.x * fw, y: an.y + uv.y * up + fn.y * fw }); }
    if (p.fv > 0.5) {                                                                                  // front view: the boot and the blade seen end-on
      var c0 = Q(6.5, 0), shaft = A(15, 0), wd = 5.4 * sc;
      out += S.line(shaft, c0, bc[1], wd * 2 + 2.4) + S.line(shaft, c0, bc[0], wd * 2);
      out += S.line(Q(1, 3.7), Q(12, 3.7), bc[1], 2.2 * sc + 1.4) + S.line(Q(1, 3.7), Q(12, 3.7), bc[0], 2.2 * sc);
      out += S.line(Q(6.5, 4), Q(6.5, 7), col, 2.2 * sc);
      var k1 = Q(5, 7.2), k2 = Q(8, 7.2);
      out += S.line(k1, k2, steel, 1.7 * sc);
      var lo = (Q(5, 8).y > Q(8, 8).y) ? Q(5, 8) : Q(8, 8);
      if (lo.y > gy - 2.2 * sc) out += S.circle(lo, 1.5 * sc, C.red, 'none', 0);                       // the edge that is on the ice
      return out;
    }
    var top = (kind === 'speed' || kind === 'curl') ? 12 : 19;
    var boot = [Q(-6, 3.8), Q(17.5, 3.8), Q(17.8, -1.8), Q(11, -5), A(8, 6.2), A(top, 5.4), A(top, -5.2), A(6, -6), Q(-6.2, -1), Q(-6, 3.8)];
    out += S.poly(boot, bc[1], 1.6, bc[0]);
    if (kind !== 'speed') out += S.poly([A(top - 2, 5.4), A(top - 2, -5.2)], bc[1], 0.8);
    if (kind === 'curl') {                                                        // the far foot is the sliding shoe (a light slider sole), the near foot the gripper (dark rubber sole)
      var sl = sd === 'F' && !(p.gf > 0.5);
      out += S.poly([Q(-6.2, 3.8), Q(16.6, 3.8), Q(16.6, ANKH), Q(-6.2, ANKH), Q(-6.2, 3.8)], sl ? '#7FA7C4' : '#12141A', 1, sl ? '#CFE3F1' : '#2A2E38');
    } else if (kind === 'fig') {
      out += S.line(Q(0, 3.9), Q(0, 7.2), col, 1.4 * sc + 0.3) + S.line(Q(12, 3.9), Q(12, 7.2), col, 1.4 * sc + 0.3);
      out += S.poly([Q(-5, 7.2), Q(13, 7.2), Q(15.6, 6.6), Q(17, 5.2)], steel, 1.7 * sc) + S.line(Q(15, 6.4), Q(17, 8), steel, 1.3 * sc);
    } else if (kind === 'hockey') {
      out += S.poly([Q(-1.5, 3.9), Q(14.5, 3.9), Q(14.5, 6.6), Q(-1.5, 6.6), Q(-1.5, 3.9)], '#12141A', 1, '#2A2E38');
      out += S.poly([Q(-5, 7.3), Q(15.5, 7.3)], steel, 1.7 * sc);
    } else {
      out += S.line(Q(2, 3.9), Q(2, 7), col, 1.3 * sc + 0.3) + S.line(Q(17, 3.9), Q(17, 7), col, 1.3 * sc + 0.3);
      out += S.poly([Q(-9, 7.3), Q(23, 7.3), Q(25.6, 6.5)], steel, 1.7 * sc);
    }
    return out;
  }
  function skates(p, kind, c) { return skateSvg(p, 'F', kind, c.scale, c.gy, true) + skateSvg(p, 'N', kind, c.scale, c.gy, false); }
  function iceSvg(c, dist_, flip) {
    var gy = c.gy, s = S.rect(0, gy, 420, 60, '#EAF4FB') + S.line({ x: 0, y: gy }, { x: 420, y: gy }, C.ink, 2.5, ' stroke-linecap="butt"');
    if (dist_) {
      var off = (((c.phase || 0) * dist_) % 26 + 26) % 26;
      for (var x = -off; x < 440; x += 26) s += S.line({ x: x, y: gy + 7 }, { x: x - 15, y: gy + 11 }, '#C3D3DF', 1.5);
    }
    return s;
  }
  function wrapA(a) { while (a > 180) a -= 360; while (a <= -180) a += 360; return a; }
  function clampW(v) { return Math.max(-70, Math.min(80, v)); }
  /* ---------- the stick (units: 0.0095 m): shaft 142 units drawn (about 1.35 m, under the IIHF 163 cm limit), blade 26 units long and 6 high (the IIHF
     blade height is 5.0-7.6 cm; the blade length is a drawn size, assumption). The two hands are placed on the shaft: hf = top hand (the left
     hand of a right-handed shooter, the far hand), hn = lower hand (the near hand). ---------- */
  var SHAFT = 142, BLH = 6, BLL = 26;
  /* spec = { Hx, Hh, gl, one, ap }: where the heel of the blade is (x, height above the ice), how far apart the hands are, one = top hand only,
     ap = preferred shaft angle. The hands are found so that both reach (the arm reaches 58 units at most; 52 is used) and the shaft ends at the heel. */
  function armBad(S0, pt) {                                           // an arm pose outside the human range (shoulder below -95, elbow bent more than 140) or a hand too close
    var r = ik({ x: S0.x, y: GY - S0.h }, { x: pt[0], y: GY - pt[1] }, 30, 28, -1), ua = wrapA(r[0]), fl = wrapA(r[1] - r[0]);
    return (ua + S0.t < -96) || Math.abs(fl) > 142 || (fl < -10 && ua >= -25 && ua <= 75) ? 1 : 0;
  }
  function armEase(S0, pt) {                                           // a small cost for arms that are very folded or swung far behind, so the legal pose with the most room is chosen
    var r = ik({ x: S0.x, y: GY - S0.h }, { x: pt[0], y: GY - pt[1] }, 30, 28, -1), ua = wrapA(r[0]), fl = wrapA(r[1] - r[0]);
    return 0.5 * Math.max(0, Math.abs(fl) - 80) + 0.5 * Math.max(0, -(ua + S0.t) - 50);
  }
  function solveStick(S0, spec) {
    var ex = spec.Hx, eh = (spec.Hh || 0) + BLH, ap = spec.ap === undefined ? 55 : spec.ap, k0 = spec.k || 1, all = null;
    for (var kk = k0; kk >= 0.45; kk -= 0.05) {                       // if the stick cannot reach with the arms legal, it is allowed to tilt towards the viewer (drawn shorter)
      var LS = SHAFT * kk, best = null;
      for (var a = -120; a <= 120; a += 1) {
        var s = Math.sin(a * D2R), c = Math.cos(a * D2R), Tx = ex - LS * s, Th = eh + LS * c;
        var Lx = Tx + spec.gl * s, Lh = Th - spec.gl * c;
        var dT = Math.sqrt(Math.pow(Tx - S0.x, 2) + Math.pow(Th - S0.h, 2)), dL = spec.one ? 0 : Math.sqrt(Math.pow(Lx - S0.x, 2) + Math.pow(Lh - S0.h, 2));
        var worst = Math.max(dT, dL), score = (worst > 56.5 ? 1000 + worst : 0) + (Th > S0.h + 10 ? 600 + Th : 0) + 800 * armBad(S0, [Tx, Th]) + (spec.one ? 0 : 800 * armBad(S0, [Lx, Lh])) + armEase(S0, [Tx, Th]) + (spec.one ? 0 : armEase(S0, [Lx, Lh])) + (spec.wt || 0.3) * Math.abs(a - ap);
        if (!best || score < best.score) best = { score: score, a: a, hf: [Tx, Th], hn: [Lx, Lh], k: kk };
      }
      if (!all || best.score < all.score) all = best;
      if (best.score < 600) break;
    }
    if (all.score >= 600) WARN.push((spec.tag || '?') + ' stick: no legal arm pose, hands ' + Math.round(all.hf[0]) + ',' + Math.round(all.hf[1]) + ' score ' + Math.round(all.score));
    return all;
  }
  /* a pose with the stick: o = fig options (hip, n, f, t, hd ...), st = spec, q = extra keys (ba blade angle, px/ph/pk puck) */
  function hk(o, st, q) {
    var p0 = fig(o), sh = P({ x: p0.x, y: p0.y }, 58, 180 - p0.t), S0 = { x: sh.x, h: GY - sh.y, t: p0.t };
    var sol = solveStick(S0, m(st, { tag: o.tag }));
    var p = fig(m(o, st.one ? { hf: sol.hf, hsF: 'grip' } : { hn: sol.hn, hf: sol.hf, hsN: 'grip', hsF: 'grip' }));
    ['N', 'F'].forEach(function (sd) {
      var tg = p['h' + sd]; if (!tg) return;
      var r = ik(sh, tg, 30, 28, -1);
      p['w' + sd] = clampW(wrapA(sol.a - r[1]));
    });
    if (st.one) { delete p.hN; p.su = 18; p.sl = 38; p.hsN = 'relaxed'; p.wN = 0; }
    p.spec = JSON.stringify({ o: o, st: st, q: q || {} });
    p.sk = sol.k; p.so = st.one ? 1 : 0; p.ra = sol.a; p.ba = 90; p.pk = 0; p.px = 9999; p.ph = 1.35; p.pd = 13;
    if (q) for (var k in q) p[k] = q[k];
    return p;
  }
  /* in-between frames: the specs of two neighbouring frames are mixed and the stick is solved again, so the hands stay on the stick all the way */
  function lerpV(a, b, k) {
    if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * k;
    if (Array.isArray(a) && Array.isArray(b)) return a.map(function (v, i) { return lerpV(v, b[i], k); });
    if (a && b && typeof a === 'object' && typeof b === 'object') { var o = {}; for (var q in a) o[q] = q in b ? lerpV(a[q], b[q], k) : a[q]; for (q in b) if (!(q in a)) o[q] = b[q]; return o; }
    return k < 0.5 ? a : b;
  }
  function smooth(frames, n) {
    var out = [], lin = 'lin';
    for (var i = 0; i < frames.length; i++) {
      var A = frames[i], B = frames[i + 1];
      if (!B || !A.p.spec || !B.p.spec || A.p.spec === B.p.spec) { out.push(A); continue; }
      var sa = JSON.parse(A.p.spec), sb = JSON.parse(B.p.spec), dd = A.d / (n + 1), a2 = { d: dd, p: A.p, e: lin }; if (A.c) a2.c = A.c; out.push(a2);
      for (var j = 1; j <= n; j++) {
        var k = j / (n + 1), o = lerpV(sa.o, sb.o, k), st = lerpV(sa.st, sb.st, k), q = lerpV(sa.q, sb.q, k);
        st.one = k < 0.5 ? sa.st.one : sb.st.one; st.ap = A.p.ra + (B.p.ra - A.p.ra) * k; st.wt = 4;
        if (A.p.ra * B.p.ra < 0) st.gl = st.gl * (0.3 + 0.7 * Math.abs(2 * k - 1));              // the stick swings through upright: the hands come together     // keep the same way of holding the stick from frame to frame
        out.push({ d: dd, p: hk(o, st, q), e: lin });
      }
    }
    return out;
  }

  /* ---------- 1. skating stance and stride ---------- */
  function stanceClip() {
    var Nx = 214;
    function pose(tag, hx, ext, f, o, T, gl) {
      var st = { Hx: T.hx, Hh: 0, gl: gl || 24 };
      return hk(m({ tag: tag, hip: [hx, 'sit', ext, 'n'], n: flat(Nx), f: f, t: 40, hd: -26 }, o || {}), st, { pd: 13 });
    }
    var T = { hx: 335, h: 98 };
    var a = pose('is1', 206, 0.84, flat(198), { hip: [206, 'sit', 0.84, 'b'] }, T);
    var b = pose('is2', 214, 0.8, flat(190), {}, T);
    var c = pose('is3', 212, 0.8, iceFoot(168, 60, 'hockey'), {}, T);
    var d = pose('is4', 210, 0.8, [150, 22, 84], {}, T);
    var e = pose('is5', 208, 0.8, [184, 14, 92], {}, T);
    return { dist: 0, frames: hold([
      F(560, a, cap('準備姿勢：雙腳和肩同寬，膝蓋和腳踝彎約 45 度，上身前傾約 45 度，重心在腳掌前面，抬頭，球桿的刀片平放在冰上', 'Ready stance: feet shoulder width, knees and ankles flexed about 45 degrees, the upper body about 45 degrees forward, weight on the balls of the feet, head up, the stick blade flat on the ice')),
      F(480, b, cap('起步：重心移到一隻腳上，這隻腳的膝蓋彎到腳尖前面', 'Start a stride: move the weight over one skate and let its knee bend out beyond the toes')),
      F(480, c, cap('另一隻腳朝側面蹬出去（冰刀轉開約 35 到 40 度），蹬到腿伸直', 'Push the other skate out to the side (the foot turned out about 35 to 40 degrees) until the leg is straight')),
      F(420, d, cap('蹬完的腳離開冰面一點點', 'The pushing skate leaves the ice by a small amount')),
      F(480, e, cap('腳貼近冰面、繞一個低低的圓圈收回來，再回到準備姿勢', 'Bring the foot back round in a low circle close to the ice and return to the ready stance'))], 60) };
  }

  /* ---------- 2. stickhandling (side view) ---------- */
  function handleClip() {
    function pose(tag, hx, Hx, Th, gl, o, q) {
      var st = { Hx: Hx, Hh: 0, gl: gl };
      return hk(m({ tag: tag, hip: [hx, 'sit', 0.84, 'b'], n: flat(hx + 8), f: flat(hx - 8), t: 38, hd: -24 }, o || {}), st, q || { pk: 1, pd: 13 });
    }
    var a = pose('hd1', 208, 340, 98, 26);
    var b = pose('hd2', 208, 318, 98, 26);
    var c = pose('hd3', 208, 296, 98, 26);
    var d = pose('hd4', 208, 346, 98, 26, {}, { pk: 0, px: 384, ph: 1.35, pd: 13 });
    var e = pose('hd5', 208, 338, 98, 26);
    return { dist: 120, frames: hold([
      F(560, a, cap('握法：上面那隻手握在球桿的頂端，下面那隻手往下約 20 到 30 公分，大拇指和食指之間的 V 形貼著桿身往上；球放在刀片的中間', 'Grip: the top hand at the end of the stick, the lower hand 20 to 30 cm down, the V between thumb and forefinger pointing up the shaft; the puck in the middle of the blade')),
      F(520, b, cap('用手腕把刀片往回帶，把球拉近身體；眼睛抬起看前面', 'Roll the wrists to bring the blade back and the puck in close to the body, eyes up')),
      F(520, c, cap('球再往回收，保持在刀片的中間', 'Pull it a little further in, keeping it in the middle of the blade')),
      F(480, d, cap('再把球輕輕往前推出去一點點，讓球保持在伸手可及的前方', 'Then push the puck slightly ahead, so it stays just in front of you and within reach')),
      F(480, e, cap('跟上去，把球接回刀片中間', 'Skate on to it and take it back onto the middle of the blade'))], 60) };
  }

  /* ---------- 3. wrist shot ---------- */
  function wristClip() {
    function pose(tag, hx, Hx, ap, gl, o, q, Hh, kk) {
      var st = { Hx: Hx, Hh: Hh || 0, gl: gl, ap: ap, k: kk || 1 };   // (k written out in every pose, so the stick shortens step by step instead of all at once)
      return hk(m({ tag: tag, hip: [hx, 'sit', 0.84, 'b'], n: flat(hx + 12), f: flat(hx - 10), t: 34, hd: -22 }, o || {}), st, q);
    }
    var a = pose('ws1', 206, 172, -38, 40, { n: flat(226), f: flat(196) }, { pk: 1, pd: 3 });
    var b = pose('ws2', 194, 168, -48, 30, { n: flat(216), f: flat(182), t: 30 }, { pk: 1, pd: 3 });
    var c = pose('ws3', 206, 238, 0, 22, { n: flat(226), f: flat(196), t: 34 }, { pk: 1, pd: 12 }, 0, 0.75);
    var d = pose('ws4', 214, 296, 38, 30, { n: flat(232), f: flat(200), t: 38 }, { pk: 1, pd: 22, ba: 70 });
    var e = pose('ws5', 214, 340, 55, 40, { n: flat(232), f: flat(200), t: 36 }, { pk: 0, px: 410, ph: 20, pd: 22, ba: 50 }, 34);
    return { dist: 0, shot: true, frames: hold([
      F(560, a, cap('準備：雙手分開握桿，球在球桿刀片的根部，放在身體後面，膝蓋彎曲', 'Set up: hands wider apart on the stick, the puck at the heel of the blade behind the body, knees bent')),
      F(520, b, cap('把球拉到後面，重心移到後腳，上身彎下去', 'Draw the puck back, shift the weight onto the back leg and bend the trunk')),
      F(480, c, cap('重心從後腳移到前腳；下面的手往前推，上面的手往回拉，球貼著刀片滾過去', 'Move the weight from the back leg to the front leg; the lower hand pushes forward, the top hand pulls back, and the puck rolls along the blade')),
      F(420, d, cap('用手腕把球彈出去，刀片轉過來', 'Snap the wrists and turn the blade over as the puck leaves')),
      F(520, e, cap('隨揮：球桿指向目標', 'Finish with the stick pointing at the target'))], 60) };
  }

  /* ---------- 4. slap shot ---------- */
  function slapClip() {
    function pose(tag, hx, Hx, Hh, o, q) {
      return hk(m({ tag: tag, hip: [hx, 'sit', 0.78, 'b'], n: flat(hx + 18), f: flat(hx - 16), t: 34, hd: -22 }, o || {}), { Hx: Hx, Hh: Hh, gl: (o && o.gl) || 56, ap: 50 }, q);
    }
    var a = pose('sl1', 206, 296, 0, {}, { pk: 0, px: 336, ph: 1.35 });
    var b = pose('sl2', 200, 292, 62, { t: 30, hd: -18 }, { pk: 0, px: 336, ph: 1.35 });
    var c = pose('sl3', 210, 306, 30, { t: 34 }, { pk: 0, px: 336, ph: 1.35 });
    var d = pose('sl4', 214, 312, 0, { t: 36 }, { pk: 1, pd: 24 });
    var e = pose('sl5', 216, 326, 14, { t: 34, gl: 44 }, { pk: 0, px: 440, ph: 4, ba: 40 });
    return { dist: 0, shot: true, frames: hold([
      F(560, a, cap('準備：下面的手握得很低（教練網站說至少在桿身一半以下），雙腳和肩同寬、膝蓋彎，球在前腳前面一點點', 'Set up: the lower hand well down the shaft (the coaching site says at least halfway), feet shoulder width, knees bent, the puck a little ahead of the front skate')),
      F(520, b, cap('把球桿舉起來（球桿不要舉過肩膀）', 'Raise the stick (keep it from going above shoulder height)')),
      F(480, c, cap('往下揮，重心往前腳移過去', 'Swing down, moving the weight onto the front leg')),
      F(420, d, cap('刀片在球後面約 8 到 13 公分處先打到冰面，讓球桿彎曲，再把球掃出去', 'The blade hits the ice about 8 to 13 cm behind the puck so the stick bends, then sweeps the puck away')),
      F(520, e, cap('低低地隨揮：隨揮低，球就飛得低', 'Follow through low: a low finish keeps the shot low'))], 60) };
  }

  /* ---------- 5. passing and receiving ---------- */
  function passClip() {
    function pose(tag, hx, Hx, Th, gl, o, q) {
      var st = { Hx: Hx, Hh: 0, gl: gl };
      return hk(m({ tag: tag, hip: [hx, 'sit', 0.84, 'b'], n: flat(hx + 12), f: flat(hx - 10), t: 34, hd: -22 }, o || {}), st, q);
    }
    var a = pose('pa1', 196, 252, 70, 34, { n: flat(212), f: flat(184), t: 30 }, { pk: 1, pd: 13 });
    var b = pose('pa2', 208, 290, 84, 36, { n: flat(226), f: flat(196) }, { pk: 1, pd: 13 });
    var c = pose('pa3', 214, 328, 70, 34, { n: flat(232), f: flat(200), t: 36 }, { pk: 0, px: 410, ph: 1.35 });
    var d = pose('pa4', 206, 336, 92, 28, { t: 38 }, { pk: 0, px: 438, ph: 1.35 });
    var e = pose('pa5', 206, 338, 92, 28, { t: 38 }, { pk: 0, px: 372, ph: 1.35 });
    var f = pose('pa6', 204, 312, 92, 28, { t: 38 }, { pk: 1, pd: 13 });
    return { dist: 0, frames: hold([
      F(560, a, cap('掃傳：球放在刀片上，重心先放在後腳', 'Sweep pass: the puck on the blade, the weight on the back foot')),
      F(480, b, cap('重心往前腳移，刀片對著目標的方向，把球掃過去', 'Move the weight to the front foot and sweep the puck along with the blade square to the target')),
      F(480, c, cap('低低地隨揮，刀片指向目標，球離開', 'Follow through low with the blade pointing at the target; the puck is gone')),
      F(560, d, cap('接球：刀片平放在冰上、對著來球，雙手放鬆', 'Receiving: the blade flat on the ice facing the pass, the hands soft')),
      F(420, e, cap('球碰到刀片的一刻，用手腕往後「讓」一點，緩衝掉力量', 'As the puck meets the blade, give with the wrists to cushion it')),
      F(480, f, cap('把球收在刀片中間，抬頭看場上', 'Keep the puck in the middle of the blade and look up the ice'))], 60) };
  }

  /* ---------- 6. checking basics: the poke check (a one-person drawing: the puck carrier is not drawn) ---------- */
  function checkClip() {
    function pose(tag, hx, Hx, Th, gl, o, q, one) {
      var st = { Hx: Hx, Hh: 0, gl: gl, one: !!one };
      return hk(m({ tag: tag, hip: [hx, 'sit', 0.84, 'b'], n: flat(hx + 12), f: flat(hx - 10), t: 34, hd: -22 }, o || {}), st, q);
    }
    function oneHand(p) { delete p.hN; p.su = 18; p.sl = 38; p.hsN = 'relaxed'; p.wN = 0; return p; }
    var a = pose('ck1', 204, 300, 98, 26, {}, { pk: 0, px: 392, ph: 1.35 });
    var b = oneHand(pose('ck2', 200, 282, 92, 26, { t: 38 }, { pk: 0, px: 392, ph: 1.35 }, true));
    var c = oneHand(pose('ck3', 212, 372, 84, 26, { n: flat(228), f: flat(196), t: 36 }, { pk: 0, px: 385, ph: 1.35 }, true));
    var d = oneHand(pose('ck4', 214, 372, 84, 26, { n: flat(228), f: flat(196), t: 36 }, { pk: 0, px: 424, ph: 1.35 }, true));
    var e = pose('ck5', 204, 306, 98, 26, {}, { pk: 0, px: 440, ph: 1.35 });
    return { dist: 0, check: true, frames: hold([
      F(560, a, cap('防守準備：站穩，上身前傾，球桿放在冰上；先用身體的位置（斜著擋住對手的路線）逼對手往邊板或外側走', 'Ready: a strong stance, the stick on the ice; first use your position (angling) to steer the puck carrier towards the boards or the outside')),
      F(520, b, cap('手肘收緊，只用上面那隻手握桿，把球桿收到身前', 'Tuck the elbow, keep only the top hand on the stick and draw it in towards the body')),
      F(380, c, cap('對手進入範圍時，球桿快速向前伸直，用刀片把球撥走', 'When the carrier comes into range, extend the stick quickly and straight out and poke the puck away')),
      F(380, d, cap('撥走之後球離開對手', 'The puck is knocked off the carrier\'s stick')),
      F(560, e, cap('馬上把球桿收回來、雙手握好，保持平衡（不要撲過去、不要失去位置）', 'Bring the stick straight back, both hands on it, and stay balanced (do not lunge or lose your position)'))], 60) };
  }

  /* ---------- stick and puck ---------- */
  function stickSvg(J, p, sc, gy) {
    var d = { x: J.hN.x - J.hF.x, y: J.hN.y - J.hF.y }, l = Math.sqrt(d.x * d.x + d.y * d.y) || 1; d = { x: d.x / l, y: d.y / l };
    if ((p.so || 0) > 0.5) d = { x: Math.sin(p.ra * D2R), y: Math.cos(p.ra * D2R) };                // one hand on the stick: the angle comes from the pose
    var knob = { x: J.hF.x - d.x * 3 * sc, y: J.hF.y - d.y * 3 * sc }, sk = typeof p.sk === 'number' ? p.sk : 1, end = { x: J.hF.x + d.x * (SHAFT * sk - 2) * sc, y: J.hF.y + d.y * (SHAFT * sk - 2) * sc };
    var ba = typeof p.ba === 'number' ? p.ba : 90, bd = { x: Math.sin(ba * D2R), y: Math.cos(ba * D2R) }, up = { x: bd.y, y: -bd.x };
    var hb = { x: end.x - up.x * BLH * sc, y: end.y - up.y * BLH * sc }, tb = { x: hb.x + bd.x * BLL * sc, y: hb.y + bd.y * BLL * sc };
    var tt = { x: tb.x + up.x * (BLH - 1.2) * sc, y: tb.y + up.y * (BLH - 1.2) * sc };
    var svg = S.line(knob, end, '#7A5320', 3.4 * sc + 1) + S.line(knob, end, '#C99A4E', 3.4 * sc) + S.line(knob, { x: knob.x + d.x * 10 * sc, y: knob.y + d.y * 10 * sc }, '#22252E', 3.4 * sc);
    svg += S.poly([hb, tb, tt, end], '#12141A', 1.2, '#2A2E38');
    return { svg: svg, hb: hb, bd: bd, up: up };
  }
  function puckSvg(p, st, sc, gy) {
    var pk = Math.max(0, Math.min(1, p.pk || 0)), pd = typeof p.pd === 'number' ? p.pd : 13;
    var wx = CX + ((p.px === undefined ? 300 : p.px) - CX) * sc, wy = gy - (p.ph === undefined ? 1.35 : p.ph) * sc;
    var bx = st.hb.x + st.bd.x * pd * sc, by = st.hb.y + st.bd.y * pd * sc - 1.35 * sc * (st.up.y < 0 ? 1 : 0);
    var x = wx * (1 - pk) + bx * pk, y = wy * (1 - pk) + by * pk;
    return S.rect(x - 4 * sc, y - 1.35 * sc, 8 * sc, 2.7 * sc, '#12141A', '#FFFFFF', 0.9);
  }

  function makeClip(s) {
    var spec = ({ stance: stanceClip, handle: handleClip, wrist: wristClip, slap: slapClip, pass: passClip, check: checkClip })[s.id]();
    spec.frames = smooth(spec.frames, 6);
    if (WARN.length) { if (w.console) w.console.warn('ice-hockey-data:', WARN.join('; ')); WARN.length = 0; }
    return {
      scale: 0.8, cx: CX, base: { x: 200, face: 1, sk: 1, so: 0, bsN: 1, bsF: 1, fv: 0, ra: 55, ba: 90, pk: 0, px: 9999, ph: 1.35, pd: 13 }, ground: false, advance: 0, labelAt: [120, 26], still: 0.3, frames: spec.frames,
      props: function (J, c) {
        var p = c.pose, back = iceSvg(c, spec.dist), hud = '';
        var st = stickSvg(J, p, c.scale, c.gy), fr = st.svg + puckSvg(p, st, c.scale, c.gy);
        back += skates(p, 'hockey', c);
        if (spec.shot) hud += S.text(404, 62, pick('目標 →', 'to the target →'), { size: 11, fill: C.red, anchor: 'end' });
        if (spec.check) hud += S.text(404, 62, pick('對手的球（對手沒有畫出來）→', 'the carrier\'s puck (the carrier is not drawn) →'), { size: 11, fill: C.red, anchor: 'end' });
        return { back: back, front: fr, hud: hud };
      }
    };
  }

  var LIST = [
    { id: 'stance', n: 1, zh: '滑行姿勢與蹬冰', py: 'Skating Stance and Stride', en: 'Skating Stance and Stride',
      type: { zh: '基礎 · 滑行', en: 'Basics · Skating' }, muscles: { zh: '大腿、臀部、小腿、核心', en: 'Thighs, glutes, calves, core' },
      equip: { zh: '冰球鞋、頭盔（有面罩）、手套、球桿、護具', en: 'Hockey skates, helmet with a visor or cage, gloves, stick, pads' }, dose: { zh: '繞場 6 圈，教練在旁邊', en: '6 laps of the rink with a coach nearby' },
      tags: { zh: ['膝蓋彎約 45 度', '往側邊蹬'], en: ['Knees flexed about 45°', 'Push out to the side'] },
      note: { zh: '雙腳和肩同寬 · 膝蓋彎 · 抬頭 · 刀片放在冰上', en: 'FEET SHOULDER WIDTH · KNEES BENT · HEAD UP · BLADE ON THE ICE' },
      how: { zh: '基本姿勢：雙腳和肩同寬，膝蓋和腳踝彎約 45 度，上身往前傾約 45 度，重心放在腳掌前面，頭抬起來，球桿的刀片平放在冰面上。蹬冰時，重心先移到一隻腳上，這隻腳的膝蓋彎到腳尖的前面；另一隻腳往側邊蹬出去，冰刀轉開大約 35 到 40 度，蹬直之後，腳離開冰面，貼著冰繞一個低低的圓圈收回來。動畫畫的是側面，所以蹬出去的冰刀看起來比較短。',
        en: 'The basic stance: feet shoulder width apart, knees and ankles flexed about 45 degrees, the upper body about 45 degrees forward, the weight on the balls of the feet, the head up and the stick blade flat on the ice. To stride, move the weight over one skate and let its knee bend out beyond the toes. The other skate pushes out to the side with the foot turned out about 35 to 40 degrees; once the leg is straight the foot leaves the ice and comes back round in a low circle close to the ice. The animation is a side view, so the pushing blade looks short.' },
      mistakes: { zh: '站得太直；重心在腳跟；低頭看冰；蹬的方向是正後方；收腳時把腳抬得很高（我們的整理，來源只寫了正確做法）。', en: 'Standing too tall; weight on the heels; looking down at the ice; pushing straight back; swinging the recovering foot high (our reading: the source describes the right way, not the faults).' },
      practice: { zh: '先扶著圍板站成基本姿勢 30 秒，再慢慢滑，每蹬一步都在腦中數「蹬、滑、收」。', en: 'Hold the boards and stand in the stance for 30 seconds, then glide slowly, counting push, glide, recover on every stride.' },
      use: { zh: '所有的冰球動作——傳球、射門、防守——都建立在穩定的滑行上。', en: 'Every hockey skill, passing, shooting and defending, is built on a steady stride.' },
      bars: [['平衡', 'Balance', 88], ['推力', 'Push', 82], ['姿勢', 'Posture', 85], ['敏捷', 'Agility', 78]] },

    { id: 'handle', n: 2, zh: '運球', py: 'Stickhandling', en: 'Stickhandling',
      type: { zh: '控球', en: 'Puck control' }, muscles: { zh: '前臂、手腕、核心、腿', en: 'Forearms, wrists, core, legs' },
      equip: { zh: '球桿、冰球、標誌盤', en: 'Stick, puck, cones' }, dose: { zh: '3 組 × 1 分鐘', en: '3 sets of 1 minute' },
      tags: { zh: ['球在刀片中間', '抬頭看場上'], en: ['Puck in the middle of the blade', 'Head up'] },
      note: { zh: '上手在桿頂 · 下手往下 20 到 30 公分 · 手腕要鬆', en: 'TOP HAND AT THE END · LOWER HAND 20-30 CM DOWN · SOFT WRISTS' },
      how: { zh: '上面那隻手握在球桿的最頂端，下面那隻手大約往下 20 到 30 公分，大拇指和食指之間的 V 形貼著桿身往上。球放在刀片的中間；用手腕來回轉動刀片，球拉近身體，再輕輕往前推出去一點點，讓球一直在伸手可及的範圍內，眼睛看著場上。球其實是左右移動的（從身體的一側到另一側），側面看不到這個動作，所以這個動畫只畫出「拉近、往前推」。',
        en: 'The top hand grips the very end of the stick and the lower hand sits about 20 to 30 cm further down, with the V between thumb and forefinger pointing up the shaft. The puck stays in the middle of the blade; the wrists roll the blade to bring the puck in close and then push it a little ahead, so it is always within reach while your eyes stay up. In a real game the puck also moves from side to side across the body, which cannot be seen from the side, so this animation shows only the pull-in and the push ahead.' },
      mistakes: { zh: '一直低頭看球；手握太緊；球推得太遠；雙手併在一起（我們的整理）。', en: 'Staring at the puck; gripping too tight; pushing the puck too far; hands together at the top (our reading).' },
      practice: { zh: '站著不動練手腕：球在刀片中間，左右轉動刀片 30 秒，再邊滑邊做；請同伴舉手指，你抬頭說出數字。', en: 'Stand still and roll the wrists with the puck in the middle of the blade for 30 seconds, then do it on the move; a partner shows fingers and you call the number with your head up.' },
      use: { zh: '運球讓你在移動中保住球，還能隨時傳球或射門。', en: 'Stickhandling lets you keep the puck while moving, and pass or shoot at any moment.' },
      bars: [['控球', 'Puck control', 90], ['手眼協調', 'Hand-eye', 85], ['視野', 'Vision', 82], ['平衡', 'Balance', 80]] },

    { id: 'wrist', n: 3, zh: '腕射', py: 'Wrist Shot', en: 'Wrist Shot',
      type: { zh: '射門', en: 'Shooting' }, muscles: { zh: '腿、核心、肩膀、前臂', en: 'Legs, core, shoulders, forearms' },
      equip: { zh: '球桿、冰球、頭盔、手套', en: 'Stick, puck, helmet, gloves' }, dose: { zh: '4 組 × 10 次，朝球網或擋板射', en: '4 sets of 10, at a net or a rebound board' },
      tags: { zh: ['重心從後腳到前腳', '手腕彈出去'], en: ['Weight back to front', 'Snap the wrists'] },
      note: { zh: '球在刀片根部 · 重心後到前 · 彈手腕', en: 'PUCK AT THE HEEL · WEIGHT BACK TO FRONT · SNAP THE WRISTS' },
      how: { zh: '雙手分開握桿，球放在刀片的根部、身體後面，膝蓋彎曲。把球拉到後面，上身彎下去，重心先放在後腳。接著重心移到前腳，下面的手往前推、上面的手往回拉（上面那隻手的大拇指最後停在靠近下面那隻手的手肘的位置），球就貼著刀片滾過去。最後用手腕把球彈出去，球桿指向目標。重點是膝蓋彎和重心轉移，不是只用手臂。動畫以側面畫出，真實的射門身體會更朝向目標一些。',
        en: 'Hold the stick with the hands wider apart, the puck at the heel of the blade behind the body, and the knees bent. Draw the puck back, bend the trunk and start with the weight on the back leg. Then move the weight onto the front leg while the lower hand pushes forward and the top hand pulls back (the top thumb ends up near the lower elbow), so the puck rolls along the blade. Finally snap the wrists and finish with the stick pointing at the target. The keys are the knee bend and the weight transfer, not just the arms. The animation is drawn from the side; in a real shot the chest is turned more towards the target.' },
      mistakes: { zh: '只用手臂；重心留在後腳；球離開刀片太早；隨揮沒有指向目標（我們的整理）。', en: 'Using only the arms; leaving the weight on the back foot; letting the puck leave the blade too early; a finish that does not point at the target (our reading).' },
      practice: { zh: '先在地板上用塑膠球練「拉、推、彈、指」四個動作；再到冰上，先近距離對著擋板。', en: 'Practise the four actions pull, push, snap, point on the floor with a plastic ball first; then on the ice start close to a rebound board.' },
      use: { zh: '腕射出手快、準確，是比賽中最常用的射門。', en: 'The wrist shot is quick and accurate, and is the most-used shot in a game.' },
      bars: [['準確度', 'Accuracy', 85], ['重心轉移', 'Weight transfer', 88], ['速度', 'Quickness', 82], ['力量', 'Power', 75]] },

    { id: 'slap', n: 4, zh: '大力射門', py: 'Slap Shot', en: 'Slap Shot',
      type: { zh: '射門', en: 'Shooting' }, muscles: { zh: '腿、核心轉體、肩膀、前臂', en: 'Legs, core rotation, shoulders, forearms' },
      equip: { zh: '球桿、冰球、頭盔、手套', en: 'Stick, puck, helmet, gloves' }, dose: { zh: '3 組 × 8 次，朝擋板，旁邊不要有人', en: '3 sets of 8 at a rebound board, with nobody near' },
      tags: { zh: ['先打冰、桿子彎曲', '低隨揮'], en: ['Hit the ice first, flex the stick', 'Low finish'] },
      note: { zh: '下手握低 · 球桿不過肩 · 先打冰', en: 'LOWER HAND WELL DOWN · STICK BELOW SHOULDER · HIT ICE FIRST' },
      how: { zh: '下面的手要握在桿身下面很低的位置（教練網站說至少在一半以下；動畫裡手臂的長度只允許畫到大約五成），雙腳和肩同寬、膝蓋彎，球放在前腳前面一點點。把球桿舉起來，往下揮，重心移到前腳。刀片在球後面約 8 到 13 公分處先打到冰面，讓球桿彎曲，再把球掃出去，然後低低地隨揮：隨揮低，球就飛得低。注意球桿不要舉過肩膀：國際冰球總會（IIHF）的高桿規則是以肩膀的高度為準。這一課的步驟來自一個教練網站（不是協會），標準姿勢細節請以教練的指導為準。',
        en: 'The lower hand goes well down the shaft (the coaching website says at least halfway; the drawn arm length only allows about 40 percent), the feet are shoulder width apart with the knees bent, and the puck sits a little ahead of the front skate. Raise the stick, swing down and move the weight onto the front leg. (The drawing raises the stick in front of the body; the sources give no backswing details, so none are drawn.) The blade hits the ice about 8 to 13 cm behind the puck so the stick bends, then sweeps the puck away, and you finish low: a low follow-through keeps the shot low. Keep the stick from rising above the shoulders; the IIHF high-sticking rules use shoulder height as their reference. The steps of this lesson come from a coaching website (not a federation), so follow your coach for the finer points.' },
      mistakes: { zh: '球桿舉得太高（危險）；沒有先打冰、直接打球；重心留在後腳；周圍有人（我們的整理）。', en: 'A backswing that is too high, which is dangerous; hitting the puck without hitting the ice first; the weight staying on the back foot; people nearby (our reading).' },
      practice: { zh: '先不放球練揮桿路線；再對著擋板打，確定周圍沒有人。', en: 'Rehearse the swing path without a puck; then shoot at a rebound board after checking that nobody is nearby.' },
      use: { zh: '大力射門的力量大，是在比賽中從遠處射門的方式。', en: 'The slap shot has power and is how players shoot from a distance in a game.' },
      bars: [['力量', 'Power', 88], ['時機', 'Timing', 82], ['重心轉移', 'Weight transfer', 85], ['準確度', 'Accuracy', 68]] },

    { id: 'pass', n: 5, zh: '傳球與接球', py: 'Passing and Receiving', en: 'Passing and Receiving',
      type: { zh: '傳球', en: 'Passing' }, muscles: { zh: '腿、髖部、手臂、手腕', en: 'Legs, hips, arms, wrists' },
      equip: { zh: '球桿、冰球、同伴', en: 'Stick, puck, a partner' }, dose: { zh: '4 組 × 10 次，距離 5 到 10 公尺', en: '4 sets of 10 passes at 5 to 10 m' },
      tags: { zh: ['刀片對著目標', '手腕緩衝'], en: ['Blade square to the target', 'Soft wrists to cushion'] },
      note: { zh: '重心後到前 · 刀片對正 · 接球手要軟', en: 'WEIGHT BACK TO FRONT · BLADE SQUARE · SOFT HANDS' },
      how: { zh: '掃傳：球放在刀片上，重心先在後腳，再移到前腳，刀片對著目標的方向把球掃過去，低低地隨揮。接球：刀片平放在冰上、對著來球，球碰到刀片時，用手腕往後「讓」一點，緩衝力量，再把球收在刀片中間，抬頭看場上。這個動畫只畫一個人，傳球的對象和來球的人沒有畫出來。',
        en: 'Sweep pass: the puck on the blade, the weight starts on the back foot and moves to the front foot as the blade, square to the target, sweeps the puck along, finishing low. To receive, put the blade flat on the ice facing the pass; as the puck meets the blade give with the wrists to cushion it, keep it in the middle of the blade and look up the ice. The drawing has one player only: the partner who gets the pass and the player who sends it are not drawn.' },
      mistakes: { zh: '手握得很硬、球彈走；刀片不對著來球；只用手臂傳球、重心不動；隨揮太高（我們的整理）。', en: 'Stiff hands that let the puck bounce off; a blade not facing the pass; passing with the arms only; a high finish (our reading).' },
      practice: { zh: '和同伴相距 5 公尺來回傳，每次接球先停好再傳；慢慢拉遠。', en: 'Pass back and forth with a partner 5 m away, stopping every puck before passing it; move back gradually.' },
      use: { zh: '傳球與接球讓隊伍在移動中保住球，是團隊打法的基礎。', en: 'Passing and receiving keep the puck moving in the team and are the base of team play.' },
      bars: [['準確度', 'Accuracy', 88], ['手感', 'Soft hands', 85], ['重心轉移', 'Weight transfer', 82], ['時機', 'Timing', 80]] },

    { id: 'check', n: 6, zh: '防守基礎：撥球', py: 'Checking Basics: The Poke Check', en: 'Checking Basics: The Poke Check',
      type: { zh: '防守', en: 'Defence' }, muscles: { zh: '腿、肩膀、手臂、核心', en: 'Legs, shoulders, arms, core' },
      equip: { zh: '球桿、頭盔、護具；教練在場', en: 'Stick, helmet, pads; a coach on the ice' }, dose: { zh: '先慢速，每組 5 次，兩人一組', en: 'Slowly first, sets of 5 in pairs' },
      tags: { zh: ['手肘收緊', '快速伸出、馬上收回'], en: ['Elbow tucked', 'Quick out, quick back'] },
      note: { zh: '先站好位置 · 只用上手 · 不要撲上去', en: 'GET IN POSITION · TOP HAND ONLY · DO NOT LUNGE' },
      how: { zh: '加拿大冰球協會把防守分成四步：站位和逼迫、撥球、身體接觸、身體撞擊。這一課只講撥球。先用身體的位置（斜著擋住對手的路線，叫「逼迫」）讓對手往邊板或外側走。準備好之後，站穩，手肘收緊，只用上面那隻手握桿；當持球的人進入範圍，球桿快速向前伸直，用刀片把球撥走，然後馬上把球桿收回來、雙手握好，保持平衡。常見的錯誤是撲上去、失去位置。國際冰球總會（IIHF）規定合法的身體撞擊只能針對持球的對手，用髖或身體從前面、斜前面或側面，只用軀幹，高度在膝蓋以上、肩膀以下；這一課沒有畫撞擊，因為需要兩個人，也要先學好前面的步驟。',
        en: 'Hockey Canada teaches checking in four steps: position and angling, stick checks, body contact, body checking. This lesson covers only the stick check. First use your position (angling, getting between the carrier and the middle) to steer the opponent towards the boards or the outside. Then, in a strong stance with the elbow tucked and only the top hand on the stick, extend the stick quickly and straight out when the carrier comes into range, poke the puck away, and bring the stick straight back with both hands on it, staying balanced. The usual mistake is to lunge and lose position. The IIHF only allows a legal body check against an opponent who has the puck, with the hip or body from the front, diagonally from the front or straight from the side, using the trunk only, above the knees and at or below the shoulders. A body check is not drawn here because it takes two players and comes after the earlier steps.' },
      mistakes: { zh: '撲上去、失去位置；兩隻手都伸出去；從背後或把球桿舉高（會被判罰）；在還沒有學好之前就練身體撞擊（我們的整理；IIHF 規則 43 禁止從背後撞擊）。', en: 'Lunging and losing position; extending with both hands; checking from behind or with the stick high (both penalised); trying body contact before the earlier steps (our reading; IIHF Rule 43 prohibits checking from behind).' },
      practice: { zh: '兩人一組慢速練習：同伴拿球慢慢滑，你站好位置、收手肘、單手伸出再收回；一定要有教練在旁邊。', en: 'In pairs at walking pace: your partner carries the puck slowly while you set your position, tuck the elbow, extend one-handed and recover; always with a coach on the ice.' },
      use: { zh: '撥球是在一對一時拿回球權的方法，也是學習更多防守技術的第一步。', en: 'The poke check wins the puck back in a one-on-one and is the first step to the rest of defence.' },
      bars: [['站位', 'Positioning', 85], ['時機', 'Timing', 85], ['平衡', 'Balance', 85], ['自制', 'Discipline', 82]] }
  ];

  w.ICEHOCKEY = { LIST: LIST, makeClip: makeClip };
})(window);
