(function (w) {
  'use strict';
  /* ===================== shared snow-sport kit (same code in the three winter pages) ===================== */
  var KF = w.KTFigure, S = KF.S, C = S.col, D2R = Math.PI / 180, G = 214, CX = 210, INK = '#2B2F3A', GR = '#8F95A3';
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function V(x, y) { return { x: x, y: y }; }
  function ss(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function sn(a) { return Math.sin(a * D2R); }
  function cs(a) { return Math.cos(a * D2R); }
  function pick(zh, en) { return (w.KT && w.KT.pick) ? w.KT.pick(zh, en) : en; }
  function unit(a, b) { var dx = b.x - a.x, dy = b.y - a.y, L = Math.sqrt(dx * dx + dy * dy) || 1; return V(dx / L, dy / L); }
  function dist(a, b) { return Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)); }
  function bump(k, a, b, c, d) { return k < a ? 0 : k < b ? ss((k - a) / (b - a)) : k < c ? 1 : k < d ? 1 - ss((k - c) / (d - c)) : 0; }   // rises a..b, holds b..c, falls c..d

  /* ---- the slope: slope coordinates (x along the slope, y = height above the snow). th = degrees the slope falls towards +x ---- */
  function K0(th, ox) { return { th: th, ox: ox == null ? 200 : ox, oy: G }; }
  function W(K, x, y) { var s = sn(K.th), c = cs(K.th); return V(K.ox + x * c + y * s, K.oy + x * s - y * c); }
  function inv(K, p) { var dx = p.x - K.ox, dy = p.y - K.oy, s = sn(K.th), c = cs(K.th); return V(dx * c + dy * s, dx * s - dy * c); }

  /* ---- a foot on a ski (or board): sk = { x: ball of the foot along the slope, z: lift above the snow, p: pitch (tip down +), fr: heel raised (deg) }.
   * The toe of the boot sits on the binding and the ankle follows; eq.st = height of binding + sole above the ski. ---- */
  function footAt(K, sk, eq) {
    var a = sk.Bw ? sk.a : K.th + (sk.p || 0), u = V(cs(a), sn(a)), n = V(sn(a), -cs(a)), B = sk.Bw || W(K, sk.x, sk.z || 0), st = eq.st + 3.2;
    var toe = V(B.x + n.x * st + u.x * 2, B.y + n.y * st + u.y * 2), fa = 90 - a - (sk.fr || 0);
    return { B: B, a: a, ank: V(toe.x - 10 * sn(fa), toe.y - 10 * cs(fa)), ft: fa };
  }

  /* ---- a whole pose. o: hip [x, height] (slope coords) or hipW (world point); t torso lean; h head; fN / fF ski specs (above);
   *      hN / hF where the hands go: {sh:[dx,dy]} from the shoulder, {r:[dx,dy]} from the hip, {s:[x,h]} slope coords, {w:point};
   *      pN / pF the poles {pa: free angle, pl: planted 0..1, ts: snow coordinate of the planted tip, pg: pole angle when planted}; null = no pole.
   *      Everything is written into figure space (ground line at y = 214). ---- */
  function pose(K, o, eq) {
    var hip = o.hipW || W(K, o.hip[0], o.hip[1]), tw = o.t || 0, shp = V(hip.x + 58 * sn(tw), hip.y - 58 * cs(tw));
    var fN = footAt(K, o.fN, eq), fF = footAt(K, o.fF, eq);
    function hand(sp) { if (sp.sh) return V(shp.x + sp.sh[0], shp.y - sp.sh[1]); if (sp.r) return V(hip.x + sp.r[0], hip.y - sp.r[1]); if (sp.s) return W(K, sp.s[0], sp.s[1]); return sp.w; }
    function pole(Ha, pc) {
      if (!pc) return { H: Ha, tip: Ha, on: 0 };
      var LP = eq.LP, pa = pc.pa == null ? -25 : pc.pa, tipF = V(Ha.x + LP * sn(pa), Ha.y + LP * cs(pa)), pl = pc.pl || 0;
      if (pl <= 0) return { H: Ha, tip: tipF, on: 1 };
      var tp = W(K, pc.ts - (o.s || 0), 0), hx = hip.x + pc.hx, dxp = hx - tp.x, Hp = V(hx, tp.y - Math.sqrt(Math.max(4, LP * LP - dxp * dxp)));
      return { H: V(mix(Ha.x, Hp.x, pl), mix(Ha.y, Hp.y, pl)), tip: V(mix(tipF.x, tp.x, pl), mix(tipF.y, tp.y, pl)), on: 1 };
    }
    var PN = pole(hand(o.hN), o.pN), PF = pole(hand(o.hF), o.pF);
    var p = {
      x: hip.x, y: hip.y, t: tw, h: o.h || 0, hN: PN.H, hF: PF.H, fN: fN.ank, fF: fF.ank, ftN: fN.ft, ftF: fF.ft, kbN: o.kbN || 1, kbF: o.kbF || 1,
      wN: o.wN || 0, wF: o.wF || 0, hsN: o.hsN || 'grip', hsF: o.hsF || 'grip',
      bkN: fN.B, bkF: fF.B, saN: fN.a, saF: fF.a, kfN: o.fN.fs == null ? 1 : o.fN.fs, kfF: o.fF.fs == null ? 1 : o.fF.fs,
      tpN: PN.tip, tpF: PF.tip, poN: PN.on, poF: PF.on, s: o.s || 0
    };
    if (o.ex) for (var k in o.ex) p[k] = o.ex[k];
    return p;
  }
  var BASE0 = { hw: 0, sw: 0, lT: 1, bkN: V(0, 0), bkF: V(0, 0), tpN: V(0, 0), tpF: V(0, 0), saN: 0, saF: 0, kfN: 1, kfF: 1, poN: 0, poF: 0, hsN: 'grip', hsF: 'grip', wN: 0, wF: 0, kbN: 1, kbF: 1 };

  /* ---- drawing helpers (props() works in the scaled picture: pt() maps figure space to it) ---- */
  function ptf(c) { var sc = c.scale, gy = c.gy; return function (q) { return V(CX + (q.x - CX) * sc, gy + (q.y - gy) * sc); }; }
  function snowSvg(K, c, s, opt) {
    opt = opt || {}; var pt = ptf(c), out = '', off = (((s || 0) % 26) + 26) % 26, xb;
    var x0 = opt.x0 == null ? -900 : opt.x0, x1 = opt.x1 == null ? 900 : opt.x1;
    out += S.line(pt(W(K, x0, 0)), pt(W(K, x1, 0)), INK, 2.5, ' stroke-linecap="butt"');
    if (!opt.noTicks) for (xb = x0 - off; xb < x1; xb += 26) out += S.line(pt(W(K, xb, -5)), pt(W(K, xb - 6, -12)), '#B9BCC4', 1.5);
    return out;
  }
  function skiSvg(B, a, eq, col, pt, fs, o) {
    o = o || {}; fs = fs == null ? 1 : fs;
    var u = V(cs(a), sn(a)), n = V(sn(a), -cs(a)), L = eq.L * fs, fb = eq.fb * fs, tail = V(B.x - u.x * fb, B.y - u.y * fb), tip = V(B.x + u.x * (L - fb), B.y + u.y * (L - fb));
    function q(d, h) { return pt(V(B.x + u.x * d + n.x * h, B.y + u.y * d + n.y * h)); }
    var tc = o.noCurl ? 0 : 1, pts = o.twin ? [q(-fb, 4.2 * tc), q(-fb + 7, 1.2 * tc), q(-fb + 15, 0.2), q(L - fb - 15, 0.2), q(L - fb - 7, 1.2 * tc), q(L - fb, 4.2 * tc)] : [q(-fb, 1.6 * tc), q(-fb + 8, 0.2), q(L - fb - 16 * fs, 0.2), q(L - fb - 7 * fs, 1.3 * tc), q(L - fb, 4.6 * tc)];
    var s = S.poly(pts, col, o.wd || 3.4);
    var hl = o.heel == null ? -9 : o.heel, tl = o.toe == null ? 7 : o.toe;
    if (!o.noBind) s += S.line(q(hl, eq.st * 0.5 + 0.4), q(tl, eq.st * 0.5 + 0.4), INK, Math.max(2, eq.st * 0.9));
    return s;
  }
  function bootSvg(J, sd, eq, sc, far, col) {
    var A = J['a' + sd], T = J['t' + sd], Kn = J['k' + sd], f = unit(A, T), sh = unit(A, Kn), fw = V(-sh.y, sh.x), up = V(f.y, -f.x), hs = eq.Hs * sc;
    function loc(a, b) { return V(A.x + f.x * a * sc + up.x * b * sc, A.y + f.y * a * sc + up.y * b * sc); }
    var top = V(A.x + sh.x * hs, A.y + sh.y * hs), wd = (eq.bw || 6) * sc;
    var pts = [loc(-10, -3.8), loc(15, -3.8), loc(15, 2.6), loc(6, 5.2), V(top.x + fw.x * wd, top.y + fw.y * wd), V(top.x - fw.x * wd, top.y - fw.y * wd), loc(-10, 4.6), loc(-10, -3.8)];
    return S.poly(pts, far ? '#6E7484' : INK, 1.5, col || (far ? '#C9CDD6' : '#E6E8EC'));
  }
  function poleSvg(H, tip, sc, far) {
    var u = unit(tip, H), top = V(H.x + u.x * 7 * sc, H.y + u.y * 7 * sc), col = far ? '#9AA0AC' : '#4B5160', out = '';
    out += S.line(top, tip, col, 2.2) + S.line(top, H, far ? '#6E7484' : INK, 4.6);
    var bs = V(tip.x + u.x * 5 * sc, tip.y + u.y * 5 * sc), pv = V(-u.y, u.x);
    out += S.line(V(bs.x + pv.x * 4 * sc, bs.y + pv.y * 4 * sc), V(bs.x - pv.x * 4 * sc, bs.y - pv.y * 4 * sc), col, 1.8);
    return out;
  }
  /* skis + boots + poles for both sides, far side first. returns the svg for the back layer */
  function gearSvg(J, c, eq, o) {
    o = o || {}; var p = c.pose, pt = ptf(c), sc = c.scale, out = '';
    var skF = o.skF === false ? '' : skiSvg(p.bkF, p.saF, eq, o.colF || GR, pt, p.kfF, o.skiOpt), skN = o.skN === false ? '' : skiSvg(p.bkN, p.saN, eq, o.colN || C.red, pt, p.kfN, o.skiOpt);
    if (p.poF > 0.5 && o.poles !== false) out += poleSvg(J.hF, pt(p.tpF), sc, true);
    out += skF + bootSvg(J, 'F', eq, sc, true);
    out += skN + bootSvg(J, 'N', eq, sc, false);
    if (p.poN > 0.5 && o.poles !== false) out += poleSvg(J.hN, pt(p.tpN), sc, false);
    return out;
  }
  function dial(x, y, label) { return S.text(x, y, label, { size: 10.5, fill: C.red, anchor: 'middle', weight: 700 }); }
  /* a little overhead map of an S-shaped track with a dot, used by the turn lessons. p.prg 0..1 = how far along the track */
  function turnMap(p, labels) {
    var ox = 330, oy = 10, s = '', i, P = [], N = 40, k;
    function at(t) { return V(ox + 20 + 30 * Math.sin(t * 2 * Math.PI) * (1 - 0.15 * t), oy + 8 + 66 * t); }
    for (i = 0; i <= N; i++) P.push(at(i / N));
    s += S.rect(ox - 4, oy - 4, 88, 96, 'rgba(255,255,255,0.88)', '#B9BCC4', 1);
    s += S.poly(P, '#DDE0E6', 5);
    var a = Math.max(0, Math.min(1, p.prg || 0)), seg = [], j0 = Math.max(0, Math.floor((a - 0.06) * N)), j1 = Math.min(N, Math.ceil((a + 0.001) * N));
    for (i = j0; i <= j1; i++) seg.push(P[i]);
    if (seg.length > 1) s += S.poly(seg, C.red, 5);
    s += S.circle(at(a), 4.4, INK, '#fff', 1.2);
    s += S.text(ox + 40, oy + 100 - 6, labels, { size: 8, anchor: 'middle', weight: 600 });
    return s;
  }
  /* frames: N frames of d ms, f(i, phase) -> pose; caps = { frame: caption }; adv = ground travel (px) per cycle */
  function frames(K, eq, N, d, f, caps, adv) {
    var out = [], i;
    for (i = 0; i < N; i++) {
      var o = f(i, i / N), fr = { d: d, p: pose(K, m(o, { s: (adv || 0) * i / N }), eq), e: 'lin' };
      if (caps && caps[i]) fr.c = caps[i];
      out.push(fr);
    }
    return out;
  }
  function hold(fr, ms, c) { var last = fr[fr.length - 1].p; fr.push({ d: ms, p: last, c: c, e: 'lin' }); fr.push({ d: 20, p: last, e: 'lin' }); return fr; }
  /* ---------- end of the shared kit ---------- */
  /* ================= SKIING: equipment, alpine lessons ================= */
  /* equipment at real size (0.0095 m per unit). L ski length, fb tail to ball of foot, st height of binding + sole, LP pole length below the hand,
   * Hs boot height above the ankle, bw boot half-width */
  var ALP = { L: 200, fb: 94, st: 5, LP: 111, Hs: 30, bw: 5.6 };      // GS-size ski ~190 cm (FIS GS minimum 188/193 cm); pole ~118 units = assumption
  var XCC = { L: 200, fb: 96, st: 2.5, LP: 142, Hs: 13, bw: 4.4 };    // classic ski ~190 cm (min = height - 10 cm); pole 83% of height = FIS classic maximum
  var XCS = { L: 190, fb: 92, st: 2.5, LP: 156, Hs: 13, bw: 4.4 };    // skating ski ~180 cm; pole about 90% of height (FIS free maximum is 100%)
  var JMP = { L: 250, fb: 112, st: 3.5, LP: 0, Hs: 26, bw: 5 };       // jumping ski about 238 cm (FIS maximum 145% of body length)
  var BRD = { L: 163, fb: 81.5, st: 3.5, LP: 0, Hs: 20, bw: 5 };      // board about 155 cm (assumption of a common size)

  function sk(x, o) { return m({ x: x }, o || {}); }
  /* hips straight above the near ball of the foot: dx forward, hv vertical height (world) */
  function hipAbove(K, x, dx, hv) { var B = W(K, x, 0); return V(B.x + dx, B.y - hv); }

  /* ---- 1. alpine stance ---- */
  function stanceSpec(f, o) {         // f 0 = standing tall .. 1 = athletic position
    var hv = mix(97, 82, f), t = mix(3, 27, f), dx = mix(-6, -5, f);
    return m({ hv: hv, dx: dx, t: t, h: -t * 0.85, hn: [mix(14, 30, f), mix(-2, -15, f)], hf: [mix(16, 33, f), mix(-1, -13, f)], pa: mix(-48, -56, f) }, o || {});
  }
  function alpineStance() {
    var K = K0(10, 205), eq = ALP;
    function build(st, o) {
      o = o || {};
      return { hipW: hipAbove(K, 0, st.dx, st.hv), t: st.t, h: st.h, fN: sk(0), fF: sk(3), hN: { sh: st.hn }, hF: { sh: st.hf },
        pN: { pa: st.pa }, pF: { pa: st.pa - 3 }, wN: -4, wF: -4, hsN: 'grip', hsF: 'grip', ex: o.ex };
    }
    var F = [], i, adv = 60;
    function key(d, f, c, o) { var fr = { d: d, p: pose(K, m(build(stanceSpec(f, o)), { s: F.length * 12 }), eq), e: 'io' }; if (c) fr.c = c; F.push(fr); }
    key(900, 0, cap('先站直，雙板平行、與臀到肩同寬；雙手放鬆', 'Start tall, skis parallel and about hip-to-shoulder width apart, hands relaxed'));
    key(800, 0.45, cap('踝關節彎曲，小腿前面壓向靴舌（脛骨壓力），膝蓋朝雪板頭的方向', 'Flex the ankles so the shins press on the front of the boots and the knees point towards the tips'));
    key(800, 1, cap('膝蓋與髖也微彎成「運動姿勢」，髖部在腳的正上方', 'Bend knees and hips as well into the athletic position, hips right over the feet'));
    key(900, 1, cap('上半身穩定安靜，雙手在身體前方，抬頭看前方', 'Quiet upper body, hands in front of you, head up looking ahead'));
    key(900, 1, cap('保持這個姿勢滑行：重心在腳中間、不要坐在腳跟上', 'Glide in this position with your weight over the middle of the foot, not sitting back on the heels'));
    key(700, 0, null);
    F.forEach(function (fr, k) { fr.p.s = k * 14; });
    return { K: K, eq: eq, frames: F, advance: 14 * F.length - 0, hud: function (p) { return skiPair(p); } };
  }
  /* a tiny overhead picture: two parallel skis, hip-to-shoulder apart */
  function skiPair(p) {
    var ox = 350, oy = 6, s = '';
    s += S.rect(ox - 8, oy, 76, 78, 'rgba(255,255,255,0.88)', '#B9BCC4', 1);
    s += S.line(V(ox + 12, oy + 8), V(ox + 12, oy + 60), C.red, 4) + S.line(V(ox + 44, oy + 8), V(ox + 44, oy + 60), C.red, 4);
    s += S.line(V(ox + 12, oy + 66), V(ox + 44, oy + 66), INK, 1.2) + S.line(V(ox + 12, oy + 62), V(ox + 12, oy + 70), INK, 1.2) + S.line(V(ox + 44, oy + 62), V(ox + 44, oy + 70), INK, 1.2);
    s += S.text(ox + 30, oy + 78 - 0, pick('平行', 'PARALLEL'), { size: 8, anchor: 'middle', weight: 600 });
    return s;
  }

  /* ---- 2. alpine turn: two carved turns; flex in the turn, rise in the change of turn, pole touch, overhead map of the track ---- */
  function alpineTurn() {
    var K = K0(12, 205), eq = ALP, N = 40, V0 = 240;
    function f(i, k) {
      var fl = 0.5 + 0.5 * Math.cos(4 * Math.PI * k), hv = mix(95, 76, fl), t = mix(8, 30, fl), dx = mix(3, -6, fl);
      var plN = bump(k, 0.22, 0.25, 0.30, 0.34), plF = bump(k, 0.72, 0.75, 0.80, 0.84);
      return { hipW: hipAbove(K, 0, dx, hv), t: t, h: -t * 0.85, fN: sk(0), fF: sk(3), hN: { sh: [30, -14] }, hF: { sh: [32, -12] }, wN: -4, wF: -4,
        pN: { pa: -52, pl: plN, ts: 25 + V0 * 0.25, hx: 42 }, pF: { pa: -55, pl: plF, ts: 25 + V0 * 0.75, hx: 42 },
        ex: { prg: k, ld: fl, ou: k < 0.25 || k >= 0.75 ? 1 : 0 } };
    }
    var caps = {
      0: cap('彎道中段：髖、膝、踝疊在外側板上方，全程維持外側板的壓力', 'Mid-turn: ankle, knee and hip stacked over the outside ski, pressure held all the way round'),
      6: cap('彎道尾端：逐漸放鬆壓力、身體往上伸高', 'End of the turn: let the pressure ease and rise taller'),
      10: cap('換邊：撐桿輕點雪面，髖部往前移，雪板放平換到另一邊', 'Change of turn: touch the pole, move the hips forward and let the skis roll over to the other side'),
      14: cap('進入下一個彎：踝關節向前彎，壓力轉移到新的外側板', 'Into the next turn: flex the ankles forward and move the pressure onto the new outside ski'),
      20: cap('第二個彎中段：同樣的姿勢，這次外側是另一隻腳', 'Mid second turn: same position, the other foot is now the outside ski'),
      26: cap('第二個彎尾端：再次放鬆壓力、伸高', 'End of the second turn: ease and rise again'),
      30: cap('換邊：另一支雪杖輕點雪面', 'Change of turn: touch the other pole')
    };
    return { K: K, eq: eq, frames: frames(K, eq, N, 130, f, caps, V0), advance: V0, hud: function (p) { return turnMap(p, pick('彎道路線（俯視）', 'TRACK FROM ABOVE')); } };
  }
  /* ================= SKIING: cross-country ================= */
  function fr1(u) { return u - Math.floor(u); }
  function lerpK(u, pts) {   // pts [[u, v], ...] sorted, smoothstep between
    for (var i = 0; i < pts.length - 1; i++) if (u <= pts[i + 1][0]) { var k = (u - pts[i][0]) / (pts[i + 1][0] - pts[i][0]); return mix(pts[i][1], pts[i + 1][1], ss(k)); }
    return pts[pts.length - 1][1];
  }
  /* classic diagonal stride, one ski over one cycle u (0..1): glide 0-0.5, kick 0.5-0.65 (ski stays in the snow), swing 0.65-1 */
  function classicSki(u) {
    var x = lerpK(u, [[0, 40], [0.2, 2], [0.5, -4], [0.65, -42], [1, 40]]);
    if (u > 0.5 && u < 0.65) x = mix(-4, -42, (u - 0.5) / 0.15);
    var z = u < 0.65 ? 0 : bump(u, 0.65, 0.78, 0.88, 1.0) * 7, fr = u < 0.5 ? 0 : u < 0.65 ? mix(0, 52, ss((u - 0.5) / 0.15)) : lerpK(u, [[0.65, 52], [0.85, 4], [1, 0]]);
    var p = u < 0.65 ? 0 : -7 * bump(u, 0.65, 0.78, 0.9, 1.0);
    return { x: x, z: z, p: p, fr: fr };
  }
  /* one pole arm of the diagonal stride (c = phase when it is planted); returns the hand and the pole */
  function xcArm(ph, c, ADV) {
    var uu = fr1(ph - c), d = 0.37, pl = uu < d ? 1 : 0, k = (uu - d) / (1 - d);
    var plantC = ph >= c ? c : c - 1;                 // the cycle in which it was planted
    var hxP = mix(62, -12, uu / d);
    var hxF = mix(-12, 62, ss(k)), hh = mix(100, 128, ss(k)), pa = mix(-45, -21.5, ss(k)) - 20 * Math.sin(Math.PI * Math.max(0, k));
    return { spec: pl ? { sh: [40, -8] } : { w: V(205 + hxF, G - hh) }, pole: { pa: pa, pl: pl, ts: ADV * plantC + 10, hx: hxP } };
  }
  function classicStride() {
    var K = K0(0, 205), eq = XCC, N = 32, ADV = 330;
    function f(i, ph) {
      var sN = classicSki(ph), sF = classicSki(fr1(ph + 0.5));
      var kk = Math.cos(4 * Math.PI * (ph - 0.65)), hv = 80 + 3 * kk, t = 19 + 9 * kk;
      var aN = xcArm(ph, 0.45, ADV), aF = xcArm(fr1(ph + 0.5), 0.45, ADV);
      aF = xcArm(ph, 0.95, ADV);
      return { hipW: V(205, G - hv), t: t, h: -t * 0.6, fN: sN, fF: sF, hN: aN.spec, hF: aF.spec, pN: aN.pole, pF: aF.pole, wN: 0, wF: 0 };
    }
    var caps = {
      0: cap('準備姿勢：一隻板滑行、體重在腳掌中間，另一隻腳準備蹬', 'Ready: gliding on one ski with weight over the middle of the foot, the other foot about to push'),
      3: cap('同側的雪杖點在滑行腳的前面，另一隻腳向後蹬（雪板「抓」住雪面）', 'The pole on the pushing side is planted level with the glide foot while the other foot kicks (the ski grips the snow)'),
      6: cap('蹬腿伸直：肩、髖、蹬地腳的腳尖連成一條直線', 'Leg fully extended: shoulder, hip and the toe of the pushing foot in one straight line'),
      9: cap('蹬完的腳離開雪面、往前擺過滑行腳；手推雪杖到髖旁', 'The pushed foot leaves the snow and swings forward past the glide ski; the hand pushes the pole back past the hip'),
      14: cap('雪杖離雪，手臂放鬆向前擺；落下的腳變成新的滑行腳', 'The pole leaves the snow and the arm swings forward relaxed; the landing foot becomes the new glide foot'),
      20: cap('換邊：另一隻腳蹬、另一側的雪杖點雪（手臂與腿對角交替）', 'Other side: the other foot kicks and the other pole plants (arm and leg alternate diagonally)'),
      28: cap('回到起點：一次完整的對角步 = 左右各一次', 'Back to the start: one full diagonal stride is one push on each side')
    };
    return { K: K, eq: eq, frames: frames(K, eq, N, 95, f, caps, ADV), advance: ADV };
  }
  /* ---- one-skate (V2): two skates per cycle, a double pole with every push; the V of the skis is seen from above in the corner map ---- */
  function skateSki(u) {
    var x = lerpK(u, [[0, 14], [0.5, -2]]);
    if (u >= 0.5 && u < 0.62) x = mix(-2, -28, ss((u - 0.5) / 0.12));
    else if (u >= 0.62) x = lerpK(u, [[0.62, -28], [1, 14]]);
    var z = u < 0.62 ? 0 : bump(u, 0.62, 0.76, 0.88, 1.0) * 8, fr = u < 0.5 ? 0 : u < 0.62 ? 8 * (u - 0.5) / 0.12 : lerpK(u, [[0.62, 8], [0.75, 0]]);
    return { x: x, z: z, p: u < 0.62 ? 0 : -5 * bump(u, 0.62, 0.74, 0.88, 1.0), fr: fr };
  }
  function skateArm(ph, ADV, dy) {        // both hands together; two plants per cycle
    var P = 2 * ph, c = 0.92, d = 0.55, n = Math.floor(P - c), plantP = c + n, uu = fr1(P - c), pl = uu < d ? 1 : 0, k = (uu - d) / (1 - d);
    var hxP = mix(62, -22, uu / d), hxF = mix(-22, 62, ss(k)), hh = mix(92, 146, ss(k)) + dy, pa = mix(-52, -24, ss(k)) - 20 * Math.sin(Math.PI * Math.max(0, k));
    return { spec: pl ? { sh: [40, -8] } : { w: V(205 + hxF, G - hh) }, pole: { pa: pa, pl: pl, ts: ADV / 2 * plantP + 6, hx: hxP } };
  }
  function skateStride() {
    var K = K0(0, 205), eq = XCS, N = 32, ADV = 500;
    function f(i, ph) {
      var sN = skateSki(ph), sF = skateSki(fr1(ph + 0.5));
      var cr = 0.5 + 0.5 * Math.cos(4 * Math.PI * (ph - 0.05));          // 1 = hips high, hands up (before the poles go in), 0 = crunch
      var hv = mix(76, 85, cr), t = mix(40, 14, cr);
      var aN = skateArm(ph, ADV, 0), aF = skateArm(ph, ADV, 3);
      return { hipW: V(205, G - hv), t: t, h: -t * 0.55, fN: sN, fF: sF, hN: aN.spec, hF: aF.spec, pN: aN.pole, pF: aF.pole, wN: 0, wF: 0 };
    }
    var caps = {
      0: cap('滑行：重心在滑行板的腳掌上，雙手高舉在身前', 'Glide: weight on the ball of the glide foot, both hands up in front'),
      4: cap('兩支雪杖同時點雪，兩腿靠近（先「兩點」）', 'Both poles go in at once while the legs are close together ("two points")'),
      7: cap('上身下壓（淺淺的收腹）與雙杖推撐同時進行；另一隻腳向外蹬', 'The upper body crunches down with the double-pole thrust while the other foot pushes out'),
      11: cap('蹬出去的板離地、收回來；重心完全移到新的滑行板上', 'The pushing ski comes off the snow and recovers; the weight moves fully onto the new glide ski'),
      14: cap('雪杖離雪，雙手甩回前方，髖部抬高', 'The poles leave the snow and the hands swing forward while the hips rise'),
      18: cap('另一側：換另一隻腳蹬，仍然是每蹬一次、雙杖推一次', 'The other side: the other foot pushes — one double pole for every push'),
      26: cap('回到起點：一個週期 = 兩次蹬腿、兩次雙杖', 'Back to the start: one cycle is two pushes and two double poles')
    };
    return { K: K, eq: eq, frames: frames(K, eq, N, 110, f, caps, ADV), advance: ADV, hud: function (p) { return vHud(p); } };
  }
  function vHud(p) {
    var ox = 340, oy = 8, s = S.rect(ox - 4, oy - 2, 80, 86, 'rgba(255,255,255,0.88)', '#B9BCC4', 1);
    s += S.line(V(ox + 34, oy + 78), V(ox + 34, oy + 6), '#DDE0E6', 1.2);
    s += S.line(V(ox + 34, oy + 64), V(ox + 12, oy + 10), C.red, 4) + S.line(V(ox + 34, oy + 64), V(ox + 56, oy + 10), GR, 4);
    s += S.text(ox + 36, oy + 78, pick('V 字（俯視，示意）', 'THE V (SKETCH)'), { size: 7.5, anchor: 'middle', weight: 600 });
    return s;
  }

  /* ---- ski jump: in-run, take-off, flight, landing. The camera follows the jumper; slopes are a sketch (not to scale). ---- */
  var JA = 33, SLP = Math.tan(JA * D2R);      // in-run angle = assumption (the official gradients could not be read in the rules PDF)
  var HILL = (function () {                // the surface under the jumper, tabulated: x from -900 to 1100 step 5, y = 0 at the take-off lip
    var xs = [], ys, i, n = 401, lipI = 180;
    function slopeAt(x) {
      if (x < -90) return SLP;
      if (x < 0) return mix(SLP, 0.2, ss((x + 90) / 90));
      return mix(0.22, 0.7, ss(x / 260)) * (1 - ss((x - 560) / 330));
    }
    for (i = 0; i < n; i++) xs.push(-900 + 5 * i);
    ys = new Array(n); ys[lipI] = 0;
    for (i = lipI + 1; i < n; i++) ys[i] = ys[i - 1] + 5 * slopeAt(xs[i] - 2.5);
    for (i = lipI - 1; i >= 0; i--) ys[i] = ys[i + 1] - 5 * slopeAt(xs[i] + 2.5);
    return { at: function (xx) { var f = (xx + 900) / 5, a = Math.max(0, Math.min(n - 2, Math.floor(f))), k = Math.max(0, Math.min(1, f - a)); return mix(ys[a], ys[a + 1], k); } };
  })();
  var XL = 470;                            // landing x (a sketch: the real hill is far longer than this picture)
  function gapAt(x) { return x <= 8 || x >= XL ? 0 : 46 * Math.pow(Math.sin(Math.PI * Math.pow((x - 8) / (XL - 8), 0.9)), 1.2); }
  function jumpPath(x) {                   // where the jumper's skis are and how steep the path is there
    return { x: x, y: HILL.at(x) - gapAt(x), al: Math.atan2((HILL.at(x + 3) - gapAt(x + 3)) - (HILL.at(x - 3) - gapAt(x - 3)), 6) / D2R, gap: gapAt(x) };
  }
  function skiFrame(B, a, u, n) { var uu = V(cs(a), sn(a)), nn = V(sn(a), -cs(a)); return V(B.x + uu.x * u + nn.x * n, B.y + uu.y * u + nn.y * n); }
  function jumpClip() {
    var K = K0(0, 205), eq = JMP, fr = [];
    function seg(x0, x1, n) { var o = [], i; for (i = 0; i < n; i++) o.push(mix(x0, x1, i / n)); return o; }
    var xs = seg(-330, -60, 10).concat(seg(-60, 40, 7), seg(40, 470, 18), seg(470, 700, 10));
    var cp = { 0: ['助滑：低蹲，上身與雪坡平行、膝蓋往前、雙臂向後伸', 'In-run: low crouch, upper body parallel to the slope, knees forward, arms back'],
      10: ['起跳：身體快速向上、向前伸展，時機要準', 'Take-off: the body extends quickly up and forward, and the timing is everything'],
      19: ['飛行：身體與雪板大致平行、向前傾，雙腿伸直，雙板板頭張開成 V 形', 'Flight: body roughly parallel to the skis, leaning forward with the legs stretched and the ski tips spread in a V'],
      30: ['飛行後段：準備落地，慢慢把身體抬起來', 'Late flight: get ready to land and lift the body up'],
      36: ['落地：屈膝式，一腳在前、一腳在後，膝蓋彎曲吸收衝擊，手臂往前往上', 'Landing: telemark — one foot ahead of the other, knees bent to absorb the impact, arms forward and up'],
      41: ['滑出：雙板平行，站穩', 'Out-run: skis parallel, stay balanced'] };
    xs.forEach(function (x, i) {
      var P = jumpPath(x), tk = ss((x + 75) / 95), fl = ss((x - 20) / 60), ld = ss((x - (XL - 40)) / 70), ou = ss((x - 560) / 140);
      var ar = 20 * ss((x - 10) / 120) * (1 - 0.65 * ss((x - 200) / 260)) * (1 - ss((x - (XL - 60)) / 60)), a = P.al - ar;   // nose-up angle of the skis against the path: assumption
      function seq(inr, take, fly, land, out) { var v = mix(inr, take, tk); v = mix(v, fly, fl); v = mix(v, land, ld); return out === undefined ? v : mix(v, out, ou); }
      var hipU = seq(-22, 4, 74, -2, 0), hipN = seq(55, 82, 23, 68, 82);
      var tw = seq(90 + a, 90 + a - 38, 90 + a - 10, 22, 6), B = V(190, 150), hip = skiFrame(B, a, hipU, hipN);
      var back = V(hip.x - 2 * cs(tw - 90), hip.y - 2 * sn(tw - 90)), shp = V(hip.x + 58 * sn(tw), hip.y - 58 * cs(tw));
      var hy = mix(-18, 12, ou), handN = V(mix(back.x, shp.x + 36, ld), mix(back.y, shp.y - hy, ld)), handF = V(mix(back.x, shp.x + 30, ld), mix(back.y + 2, shp.y - hy - 6, ld));
      var spec = { hipW: hip, t: tw, h: seq(-14, -20, -26, -10, 0), fN: { Bw: skiFrame(B, a, 14 * ld, 0), a: a, fr: 0 }, fF: { Bw: skiFrame(B, a, -14 * ld, 0), a: a, fr: 26 * ld * (1 - ou) },
        kbN: 1, kbF: 1, hN: { w: handN }, hF: { w: handF }, pN: null, pF: null, wN: 0, wF: 0, hsN: 'open', hsF: 'open',
        ex: { cmx: 190 - P.x, cmy: 150 - P.y, gp: P.gap } };
      var f = { d: 105, p: pose(K, spec, eq), e: 'lin' };
      if (cp[i]) f.c = cap(cp[i][0], cp[i][1]);
      fr.push(f);
    });
    fr[fr.length - 1].d = 10;
    function world(J, c) {
      var p = c.pose, pt = ptf(c), s = '', x, pts = [], q;
      for (x = -900; x <= 1100; x += 25) pts.push(pt(V(x + p.cmx, HILL.at(x) + p.cmy)));
      s += S.poly(pts, INK, 2.5);
      for (x = -900; x <= 1100; x += 25) { q = pt(V(x + p.cmx, HILL.at(x) + p.cmy)); s += S.line(q, V(q.x - 5, q.y + 9), '#B9BCC4', 1.5); }
      return s;
    }
    return { K: K, eq: eq, frames: fr, scale: 0.85, world: world, hud: function (p) { return vJumpHud(p); }, base: { cmx: 0, cmy: 0, gp: 0 }, gear: { poles: false } };
  }
  function vJumpHud(p) {
    var ox = 334, oy = 8, s = S.rect(ox - 4, oy - 2, 86, 66, 'rgba(255,255,255,0.88)', '#B9BCC4', 1);
    s += S.text(ox + 39, oy + 12, pick('側視圖不到的 V 形', 'V-STYLE, FROM ABOVE'), { size: 7.5, anchor: 'middle', weight: 600 });
    s += S.line(V(ox + 39, oy + 56), V(ox + 20, oy + 20), C.red, 4) + S.line(V(ox + 39, oy + 56), V(ox + 58, oy + 20), GR, 4);
    return s;
  }
  /* ================= SKIING: snowboard ================= */
  /* ---- 6. snowboard stance: the rider stands sideways to the direction of travel, chest to the camera (drawn like the sideways rider on the skateboarding page) ---- */
  function sbRider(K, o) {
    var eq = BRD, fx = o.fx == null ? 24 : o.fx, bx = o.bx == null ? -20 : o.bx, hv = o.hv, hipW = V(K.ox + (o.hx || 0) * cs(K.th) + hv * sn(K.th), 0);
    var h = hipAbove(K, 0, o.hx || 0, hv);
    var p = pose(K, { hipW: h, t: o.t || 0, h: o.h || 0, fN: { x: fx, fs: 1 }, fF: { x: bx, fs: 1 }, kbN: 1, kbF: 1, hN: { sh: o.hn }, hF: { sh: o.hf }, wN: 0, wF: 0, hsN: 'open', hsF: 'open', s: o.s || 0,
      ex: { hw: 9, sw: 16, lT: 0.8, ld: o.ld || 0 } }, eq);
    p.bkF = p.bkN = V(K.ox + 2, 0);
    return p;
  }
  function boardStance() {
    var K = K0(6, 205), eq = BRD, F = [];
    function key(d, o, c) { var p = sbRider(K, o); p.bkN = W(K, 0, 0); p.bkF = p.bkN; p.kfN = 1; p.kfF = 1; F.push({ d: d, p: p, e: 'io', c: c }); }
    key(900, { hv: 87, t: 2, hn: [18, 8], hf: [-18, 8] }, cap('站在雪板上，身體側對前進方向、雙腳與肩同寬左右；舒服的那隻腳在前', 'Stand on the board sideways to the direction of travel, feet about shoulder width apart, your comfortable foot in front'));
    key(800, { hv: 78, t: 4, hn: [24, -4], hf: [-24, -4] }, cap('膝蓋輕輕彎曲', 'Bend the knees gently'));
    key(800, { hv: 74, t: 6, hn: [30, -12], hf: [-30, -12] }, cap('雙手稍微張開、放鬆，不要垂在身側', 'Hold the arms slightly out and relaxed, not hanging stiffly'));
    key(900, { hv: 74, t: 6, h: -4, hn: [30, -12], hf: [-30, -12] }, cap('頭轉向前肩的方向，看著前進的方向', 'Look forward over your front shoulder, where you are going'));
    key(800, { hv: 87, t: 2, hn: [18, 8], hf: [-18, 8] }, null);
    F.forEach(function (fr, k) { fr.p.s = k * 12; });
    return { K: K, eq: eq, frames: F, advance: 12 * F.length, gear: { skiOpt: { twin: true }, colN: C.red, colF: C.red, poles: false }, hud: function (p) { return stanceHud(p); } };
  }
  /* overhead plan of the board with the two feet, binding angles measured from "square to the board" (Burton's duck stance example: +8 / -8; shown as an example) */
  function stanceHud() {
    var ox = 330, oy = 6, s = S.rect(ox - 4, oy - 2, 96, 96, 'rgba(255,255,255,0.88)', '#B9BCC4', 1), cxp = ox + 44, cyp = oy + 48;
    s += S.line(V(cxp - 8, oy + 8), V(cxp - 8, oy + 86), C.red, 9);
    function boot(dx, dy, ang) { var a = ang * D2R, ux = Math.cos(a), uy = Math.sin(a); return S.line(V(cxp - 8 + dx - 13 * ux, dy - 13 * uy + cyp), V(cxp - 8 + dx + 13 * ux, dy + 13 * uy + cyp), INK, 5); }
    s += boot(0, -20, 8) + boot(0, 20, -8);
    s += S.line(V(cxp + 18, oy + 80), V(cxp + 18, oy + 14), GR, 1.5) + S.text(cxp + 18, oy + 92, pick('前進方向 ↑', 'DIRECTION OF TRAVEL ↑'), { size: 7, anchor: 'middle', weight: 600 });
    return s;
  }
  /* ---- 7. snowboard turn: seen head-on. The board is the short bar under the feet; the rider is in profile, chest to the right ---- */
  var BRDE = { L: 26, fb: 13, st: 3.5, LP: 0, Hs: 20, bw: 5 };
  function boardTurn() {
    var K = K0(0, 205), eq = BRDE, N = 40;
    function f(i, k) {
      // k 0..1: flat -> heelside -> flat -> toeside -> flat
      var h = bump(k, 0.08, 0.20, 0.38, 0.5), tz = bump(k, 0.58, 0.70, 0.88, 1.0), side = tz - h, ab = Math.abs(side);
      var beta = side * 24;                       // tilt of the board, + = toe edge (+x) down; the angle is drawn bigger than a gentle turn to make it readable
      var zlift = 13 * sn(Math.abs(beta)) + 0.2;
      var hv = mix(84, 66, ab), t = side * 15, hx = side * 9;
      var spec = { hipW: V(205 + hx, G - hv - zlift), t: t, h: -t * 0.5, fN: { x: 4, z: zlift, p: beta }, fF: { x: 2, z: zlift, p: beta }, kbN: 1, kbF: 1,
        hN: { sh: [mix(14, 22, ab), 4] }, hF: { sh: [mix(-4, 6, ab), 6] }, pN: null, pF: null, wN: 0, wF: 0, hsN: 'open', hsF: 'open',
        ex: { prg: k, ld: side } };
      return spec;
    }
    var caps = { 0: cap('從側面看（面向前進方向）：板子平放，雙膝微彎', 'Seen head-on: the board flat, knees slightly bent'),
      4: cap('後刃轉彎：膝蓋再彎一點，重心移到腳跟，腰輕輕轉、看向後刃那一側；板子的後刃咬住雪面', 'Heelside turn: bend the knees more, move the weight to your heels, twist gently at the waist and look towards the heelside edge as the board turns on that edge'),
      12: cap('後刃彎道中段：重心留在後刃上', 'Mid heelside turn: the weight stays on the heel edge'),
      18: cap('換邊：板子回到平放，身體站高一點', 'Change of edge: the board comes flat again and you stand a little taller'),
      24: cap('前刃轉彎：膝蓋彎曲、重心移到腳尖，看向前刃那一側；前刃咬住雪面', 'Toeside turn: bend the knees, move the weight to your toes and look towards the toeside edge as it bites'),
      32: cap('前刃彎道中段：重心留在前刃上', 'Mid toeside turn: the weight stays on the toe edge'),
      38: cap('回到平放，準備下一個彎', 'Back to flat, ready for the next turn') };
    var F = frames(K, eq, N, 130, f, caps, 0);
    return { K: K, eq: eq, frames: F, scale: 1.0, gear: { skiOpt: { noCurl: true, noBind: true, wd: 4.4 }, colN: C.red, colF: C.red, poles: false }, hud: function (p) { return turnMap(p, pick('路線（俯視）', 'TRACK FROM ABOVE')); } };
  }
  function makeClip(s) {
    var spec = SPECS[s.id](); var K = spec.K, eq = spec.eq;
    var base = m(BASE0, { x: 200, y: 120, ck: 0, prg: 0, ld: 0, ou: 0 }, spec.base || {});
    return { scale: spec.scale || 0.92, cx: CX, base: base, ground: false, advance: spec.advance || 0, labelAt: [100, 22], still: 0.2, frames: spec.frames,
      props: function (J, c) {
        var back = (spec.world ? spec.world(J, c) : snowSvg(K, c, c.pose.s, spec.snow)) + gearSvg(J, c, eq, spec.gear) + (spec.back ? spec.back(J, c) : ''), hud = spec.hud ? spec.hud(c.pose, c) : '';
        return { back: back, front: spec.front ? spec.front(J, c) : '', hud: hud };
      } };
  }
  function stubList(ids) { return ids.map(function (id, i) { var t = { zh: 'TODO ' + id, en: 'TODO ' + id }; return { id: id, n: i + 1, zh: 'TODO ' + id, py: id, en: 'TODO ' + id, type: t, muscles: t, equip: t, dose: t, tags: { zh: ['a', 'b'], en: ['a', 'b'] }, note: t, how: t, mistakes: t, practice: t, use: t, bars: [['a', 'A', 50], ['b', 'B', 50], ['c', 'C', 50], ['d', 'D', 50]] }; }); }
  var SPECS = { stance: alpineStance, turn: alpineTurn, classic: classicStride, skate: skateStride, jump: jumpClip, sbstance: boardStance, sbturn: boardTurn };
  var LIST = stubList(['stance', 'turn', 'classic', 'skate', 'jump', 'sbstance', 'sbturn']);
  w.SKIING = { LIST: LIST, makeClip: makeClip };
})(window);
