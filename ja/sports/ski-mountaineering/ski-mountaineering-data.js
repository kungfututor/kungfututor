/* Ski mountaineering (skimo, Olympic from Milano Cortina 2026) — 4 lessons: skinning uphill, the kick turn, the foot part (skis on the backpack), the
 * transition (skins off, bindings to descent mode).
 * Side view of the owner's mannequin on a slope line. Skis (about 165 cm, ISMF minimum 160 / 150 cm), poles (about 105 cm = ASSUMPTION, climbing length)
 * and tall light boots are drawn by the props painter at 0.0095 m per unit; the skin is the thin brown strip under the ski; the boots sit on the
 * bindings in every frame; pole tips stay where they were planted in the snow. In the kick turn the slope falls towards the camera (not visible) and
 * the half turn of each ski is shown with the ski length factor kfN / kfF going through zero to negative (ski seen end-on); `face` turns the body.
 * Shared snow kit as on the skiing page (slope frame, footAt, pose, poles planted at a snow co-ordinate).
 *
 * Sources opened (own wording, no text copied):
 *  - ISMF Rules & Guidelines, Version 2026-2027 (copy hosted by the Deutscher Alpenverein, listed on ismf-ski.com "sport rules"): art. 24.1.1 sprint
 *    race description (ascent about 30-50 m in two skins-on parts with one on-foot part of 10-25% of the climb; foot part skis on the backpack, at
 *    least three parallel tracks; third part on skis; descent with gates, jumps and bumps; flat finish with skating; kick turns among the technical
 *    features); art. 26.4.1 flags (green skins + ascent mode, yellow on foot skis on the backpack, red no skins + descent mode + boots locked); 26.4.3
 *    gates; 26.4.4 skis on the backpack with two fastening straps; 26.4.5-7 transition area (stay in place, poles on the ground next to the athlete
 *    before handling the skis and not picked up until finished, skins stowed inside the race suit or backpack, no ski on the snow attached to the
 *    boot across the line, no body part on the snow outside); equipment: ski length >= 160 cm men / 150 cm women, ski + binding >= 780 g men /
 *    730 g women, free heel for the ascent and locked for the descent, ski brakes, skins >= 40% of the snow-contact length, poles <= 25 mm diameter
 *    with non-metallic baskets, certified helmet, avalanche beacon.
 *  - ISMF "Olympic Winter Games" page (ismf-ski.com): Olympic debut at Milano Cortina 2026 with three medal events (men's sprint, women's sprint,
 *    mixed relay) in Bormio; five medal events listed for Alpes 2030.
 *  - Evo, "Alpine Touring Tips & Backcountry Basics: How to Skin" (evo.com guide; read in part): slide the ski, do not lift it; heel risers on
 *    steeper sections; upright posture; the kick-turn order (set up, slide the uphill ski forward, lift the tip towards the knee, swing it round,
 *    shift the weight, bring the other ski round). The skin-removal part of that page was NOT read.
 * ASSUMPTIONS (no source opened): the pole / arm timing while skinning, the way the poles are held on the foot part, the direction of peeling the
 * skins and all hand positions in the transition, the pole length, the walking technique on the foot part, the heel riser angle; wrists neutral,
 * hands grip on the poles, foot flat on the ski (heel up 10 degrees while skinning).
 */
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
  function footAt(K, sk, eq, sg) {
    var a = sk.Bw ? sk.a : K.th + (sk.p || 0), fsv = sk.fs == null ? 1 : sk.fs, n = V(sn(a), -cs(a)), B = sk.Bw || W(K, sk.x, sk.z || 0), st = eq.st + 3.2, fr = sk.fr || 0;
    sg = sg || 1; var dsg = Math.abs(fsv) < 0.03 ? (fsv < 0 ? -0.03 : 0.03) : fsv;
    var dir = V(dsg * sg * cs(a + fr), sn(a + fr)), toe = V(B.x + n.x * st + 2 * cs(a) * dsg * sg, B.y + n.y * st + 2 * sn(a));
    return { B: B, a: a, ank: V(toe.x - 10 * dir.x, toe.y - 10 * dir.y), ft: Math.atan2(dir.x, dir.y) / D2R };
  }

  /* ---- a whole pose. o: hip [x, height] (slope coords) or hipW (world point); t torso lean; h head; fN / fF ski specs (above);
   *      hN / hF where the hands go: {sh:[dx,dy]} from the shoulder, {r:[dx,dy]} from the hip, {s:[x,h]} slope coords, {w:point};
   *      pN / pF the poles {pa: free angle, pl: planted 0..1, ts: snow coordinate of the planted tip, pg: pole angle when planted}; null = no pole.
   *      Everything is written into figure space (ground line at y = 214). ---- */
  function pose(K, o, eq) {
    var hip = o.hipW || W(K, o.hip[0], o.hip[1]), tw = o.t || 0, shp = V(hip.x + 58 * sn(tw), hip.y - 58 * cs(tw));
    var sg = (o.face != null && o.face < 0) ? -1 : 1, fN = footAt(K, o.fN, eq, sg), fF = footAt(K, o.fF, eq, sg);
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
    if (o.face != null && o.face !== 1) {            // turned round (kick turn): the engine mirrors the body about the hip; mirror the gear the same way
      p.face = o.face;
      ['bkN', 'bkF', 'tpN', 'tpF'].forEach(function (kk) { p[kk] = V(hip.x + (p[kk].x - hip.x) * o.face, p[kk].y); });
    }
    if (o.ex) for (var k in o.ex) p[k] = o.ex[k];
    return p;
  }
  var BASE0 = { face: 1, hw: 0, sw: 0, lT: 1, bkN: V(0, 0), bkF: V(0, 0), tpN: V(0, 0), tpF: V(0, 0), saN: 0, saF: 0, kfN: 1, kfF: 1, poN: 0, poF: 0, hsN: 'grip', hsF: 'grip', wN: 0, wF: 0, kbN: 1, kbF: 1 };

  /* ---- drawing helpers (props() works in the scaled picture: pt() maps figure space to it) ---- */
  function ptf(c) { var sc = c.scale, gy = c.gy; return function (q) { return V(CX + (q.x - CX) * sc, gy + (q.y - gy) * sc); }; }
  function snowSvg(K, c, s, opt) {
    opt = opt || {}; var pt = ptf(c), out = '', off = (((s || 0) % 26) + 26) % 26, xb, xa;
    var x0 = opt.x0 == null ? -900 : opt.x0, x1 = opt.x1 == null ? 900 : opt.x1;
    function ok(x) { return pt(W(K, x, 0)).y <= 224; }          // keep the snow line above the caption strip
    for (xa = x0; xa < x1 && !ok(xa); xa += 10) { }
    for (; x1 > xa && !ok(x1); x1 -= 10) { }
    x0 = xa;
    out += S.line(pt(W(K, x0, 0)), pt(W(K, x1, 0)), INK, 2.5, ' stroke-linecap="butt"');
    if (!opt.noTicks) for (xb = x0 - off; xb < x1; xb += 26) if (ok(xb) && pt(W(K, xb - 6, -12)).y <= 232) out += S.line(pt(W(K, xb, -5)), pt(W(K, xb - 6, -12)), '#B9BCC4', 1.5);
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
  /* ================= SKI MOUNTAINEERING ================= */
  /* equipment at real size: ski about 165 cm (ISMF minimum 160 cm men / 150 cm women), pole about 105 cm (assumption: climbing length), tall light boot */
  var SKM = { L: 174, fb: 80, st: 4, LP: 108, Hs: 28, bw: 5.2 };
  function fr1(u) { return u - Math.floor(u); }
  function lerpK(u, pts) { for (var i = 0; i < pts.length - 1; i++) if (u <= pts[i + 1][0]) { var k = (u - pts[i][0]) / (pts[i + 1][0] - pts[i][0]); return mix(pts[i][1], pts[i + 1][1], ss(k)); } return pts[pts.length - 1][1]; }
  function hipAbove(K, x, dx, hv) { var B = W(K, x, 0); return V(B.x + dx, B.y - hv); }
  /* a thin dark strip under the ski = the skin; frac of it is still stuck on (from the tail), the rest is peeled */
  function skinSvg(B, a, eq, pt, fs, keep, col) {
    var u = V(cs(a), sn(a)), n = V(sn(a), -cs(a)), fb = eq.fb * fs, L = eq.L * fs, d0 = -fb + 6 * fs, d1 = L - fb - 12 * fs;
    var dm = mix(d0, d1, keep);
    function q(d, h) { return pt(V(B.x + u.x * d + n.x * h, B.y + u.y * d + n.y * h)); }
    return keep > 0.001 ? S.line(q(d0, -2.2), q(dm, -2.2), col || '#6B5E4A', 3) : '';
  }

  /* ---- 1. skinning: the climbing glide-step, skins on, heel free ---- */
  function skinStep(u) {
    var x = u < 0.5 ? mix(25, -25, u / 0.5) : lerpK(u, [[0.5, -25], [1, 25]]);
    return { x: x, z: u < 0.5 ? 0 : bump(u, 0.5, 0.65, 0.85, 1.0) * 1.2, fr: u < 0.5 ? 10 : 6, p: 0 };
  }
  function skinArm(ph, c, ADV) {
    var uu = fr1(ph - c), d = 0.6, pl = uu < d ? 1 : 0, k = (uu - d) / (1 - d), plantC = ph >= c ? c : c - 1;
    var hxP = mix(55, 8, uu / d), hxF = mix(8, 55, ss(k)), hh = mix(97, 106, ss(k)), pa = mix(-26, -19, ss(k)) - 14 * Math.sin(Math.PI * Math.max(0, k));
    return { pl: pl, hx: hxP, free: { r: [hxF, 0], h: hh }, pa: pa, ts: ADV * plantC + 22 };
  }
  function skinClip() {
    var th = -16, K = K0(th, 205), eq = SKM, N = 32, ADV = 100;
    function f(i, ph) {
      var sN = skinStep(ph), sF = skinStep(fr1(ph + 0.5));
      var bob = 1.5 * Math.cos(4 * Math.PI * ph), hv = 80 + bob;
      var aN = skinArm(ph, 0.0, ADV), aF = skinArm(ph, 0.5, ADV);
      function hnd(a, dy) { var hp = hipAbove(K, 0, 0, hv); return a.pl ? { sh: [40, -8] } : { w: V(hp.x + a.free.r[0], G - a.free.h + dy) }; }
      return { hipW: hipAbove(K, 0, 0, hv), t: 5, h: -2, fN: sN, fF: sF, hN: hnd(aN, 0), hF: hnd(aF, 3), pN: { pa: aN.pa, pl: aN.pl, ts: aN.ts, hx: aN.hx }, pF: { pa: aF.pa, pl: aF.pl, ts: aF.ts, hx: aF.hx }, wN: 0, wF: 0 };
    }
    var caps = {
      0: cap('上坡：貼著皮的雪板貼著雪面往前「滑」，不要抬起來；腳跟是自由的', 'Uphill with skins on: slide the ski forward along the snow instead of lifting it; the heel is free'),
      4: cap('體重放在往前滑的板子上，皮「咬」住雪面，另一隻板準備往前滑', 'Weight goes on the forward ski, the skin grips the snow, and the other ski is ready to slide forward'),
      8: cap('身體保持直立、重心在腳掌中間；手臂與腿對角交替（動作順序為示意）', 'Stay upright with the weight over the middle of the foot; arms and legs alternate diagonally (the pole timing is a sketch)'),
      12: cap('前進的那隻腳放鬆、板子貼雪滑出一步', 'The moving foot relaxes and the ski slides one step along the snow'),
      16: cap('另一側：同樣的動作，雪杖輕輕推撐', 'Other side: the same move with a gentle push on the pole'),
      24: cap('步幅小、節奏穩，比用力蹬更省力', 'Short steps and a steady rhythm save more energy than a big push') };
    return { K: K, eq: eq, frames: frames(K, eq, N, 62, f, caps, ADV), advance: ADV, skins: true };
  }

  /* ---- 2. kick turn: seen from the side along the slope; the slope falls towards the camera and cannot be drawn ---- */
  function kickClip() {
    var K = K0(0, 205), eq = SKM, F = [];
    function key(d, o, c, e) {
      var hv = o.hv || 84, spec = { hipW: V(205, G - hv), t: o.t == null ? 4 : o.t, h: o.h || 0, fN: m({ x: 0 }, o.N), fF: m({ x: -2 }, o.F), hN: o.hN || { sh: [26, -14] }, hF: o.hF || { sh: [20, -16] }, pN: o.pN || null, pF: o.pF || null, face: o.face == null ? 1 : o.face, wN: 0, wF: 0, ex: { sk: 1 } };
      var fr = { d: d, p: pose(K, spec, eq), e: 'io' }; if (c) fr.c = c; F.push(fr);
    }
    var pl = { pa: -20, pl: 1, ts: 42, hx: 24 }, plF = { pa: -22, pl: 1, ts: 36, hx: 18 }, plz = { pa: -22, pl: 0 };
    key(900, { pN: pl, pF: plF }, cap('先把腳步站穩：兩支雪杖撐在身旁，雪板橫著坡面', 'Plan ahead and set up: poles planted beside you, skis across the slope'));
    key(800, { N: { x: 26 }, pN: pl, pF: plF }, cap('體重放在下坡那隻板上，上坡那隻板往前滑，直到靴子和新方向對齊', 'Keep your weight on the downhill ski and slide the uphill ski forward'));
    key(800, { N: { x: 22, z: 46, p: -35 }, t: 2, hv: 80, pN: plz, pF: plz }, cap('把上坡那隻板的板頭抬起來，靠近膝蓋', 'Lift the tip of the uphill ski up towards your knee'));
    key(800, { N: { x: 26, z: 24, p: -38, fs: -0.1 }, t: 2, hv: 80, pN: plz, pF: plz }, cap('把板子翻過去，轉向新的方向（從上方看是轉了半圈）', 'Swing the ski round into the new direction (from above it turns half a circle)'));
    key(800, { N: { x: 14, z: 0, p: 0, fs: -1 }, hv: 80, pN: plz, pF: plz }, cap('把板子平放在雪面上，板頭朝著新的方向', 'Set the ski down flat, pointing the new way'));
    key(900, { N: { x: 2, z: 0, p: 0, fs: -1 }, F: { x: 10, fs: 1 }, face: -1, hv: 80, pN: plz, pF: plz }, cap('把體重移到新的那隻板上，身體跟著轉過去', 'Shift your weight onto the new ski and turn your body to follow'));
    key(800, { N: { x: 2, fs: -1 }, F: { x: 6, z: 46, p: -35, fs: 1 }, face: -1, hv: 80, pN: plz, pF: plz }, cap('另一隻板：板頭抬高、靠近膝蓋', 'The other ski: tip lifted up towards the knee'));
    key(800, { N: { x: 2, fs: -1 }, F: { x: 8, z: 24, p: -38, fs: -0.1 }, face: -1, hv: 80, pN: plz, pF: plz }, cap('翻過去，和第一隻板平行', 'Swing it round to lie parallel to the first ski'));
    key(900, { N: { x: 0, fs: -1 }, F: { x: -2, fs: -1 }, face: -1, pN: pl, pF: plF }, cap('兩隻板都朝著新方向，雪杖重新撐好，繼續往上走', 'Both skis now point the new way, poles planted again; carry on uphill'));
    F.forEach(function (fr, k) { fr.p.s = 0; });
    return { K: K, eq: eq, frames: F, advance: 0, skins: true, ankleClamp: false, base: { sk: 1 } };
  }

  /* ---- 3. the foot part: skis on the backpack, walking up the steep snow ---- */
  function footStep(u) {
    var x = u < 0.5 ? mix(14, -14, u / 0.5) : mix(-14, 14, ss((u - 0.5) / 0.5));
    return { x: x, z: u < 0.5 ? 0 : 9 * Math.sin(Math.PI * (u - 0.5) / 0.5), p: 0, fr: u < 0.5 ? 0 : 20 * Math.sin(Math.PI * (u - 0.5) / 0.5) };
  }
  function bootPack() {
    var K = K0(-26, 205), eq = m(SKM, { st: 3 }), N = 24, ADV = 56;
    function f(i, ph) {
      var sN = footStep(ph), sF = footStep(fr1(ph + 0.5)), hv = 82 + 1.5 * Math.cos(4 * Math.PI * ph);
      var swN = Math.sin(2 * Math.PI * ph);
      return { hipW: hipAbove(K, 0, 0, hv), t: 20, h: -14, fN: sN, fF: sF, hN: { w: V(205 + 14 + 8 * swN, G - 84 - 8 * Math.abs(swN)) }, hF: { w: V(205 + 14 - 8 * swN, G - 86) }, pN: { pa: -70 }, pF: { pa: -70 }, wN: 0, wF: 0 };
    }
    var caps = { 0: cap('腳的部分：把雪板綁在背包上，改用走的往上爬', 'The foot part: skis strapped on the backpack, you climb on foot'),
      6: cap('身體向坡面微傾，一步一步踩穩', 'Lean slightly into the slope and place each step firmly'),
      12: cap('另一隻腳往前踩出下一步；兩手帶著雪杖自然擺動（雪杖拿法為示意）', 'The other foot takes the next step; the arms swing with the poles carried (a sketch of how the poles are held)'),
      18: cap('腳掌平踩雪面，步幅小而穩', 'Plant the whole sole flat on the snow, with short steady steps') };
    return { K: K, eq: eq, frames: frames(K, eq, N, 85, f, caps, ADV), advance: ADV, pack: true, gear: { skN: false, skF: false } };
  }
  function packSvg(J, c) {
    var pt = ptf(c), d = unit(J.hip, J.sh), bn = V(-d.y, d.x), s = '', i;
    var b = J.hip;
    function P(t, off) { return V(b.x + d.x * t + bn.x * off, b.y + d.y * t + bn.y * off); }
    for (i = 0; i < 2; i++) {
      var off = 8 + i * 3.4, a = V(b.x + d.x * (-14) + bn.x * off, b.y + d.y * (-14) + bn.y * off), z = V(a.x + d.x * 174 * c.scale, a.y + d.y * 174 * c.scale);
      s += S.line(a, z, i ? GR : C.red, 3.2);
    }
    s += S.line(P(8, 4), P(8, 12), INK, 1.6) + S.line(P(40, 4), P(40, 12), INK, 1.6);
    return s;
  }

  /* ---- 4. the transition: skins off, bindings to descent mode (ISMF art. 26.4.1, 26.4.5-7) ---- */
  function transClip() {
    var K = K0(0, 205), eq = SKM, F = [];
    
    function key(d, o, c) {
      var tw = o.t == null ? 4 : o.t, hv = o.hv || 84;
      var spec = { hipW: V(205 + (o.hx || 0), G - hv), t: tw, h: o.h || 0, fN: { x: 0 }, fF: { x: -2 }, hN: o.hN || { sh: [24, -16] }, hF: o.hF || { sh: [18, -18] },
        pN: o.pN === undefined ? { pa: -20 } : o.pN, pF: o.pF === undefined ? { pa: -22 } : o.pF, wN: 0, wF: 0, ex: { prN: o.prN || 0, prF: o.prF || 0, lay: o.lay || 0, flag: o.flag || 0, stw: o.stw || 0, hlk: o.hlk || 0 } };
      var fr = { d: d, p: pose(K, spec, eq), e: 'io' }; if (c) fr.c = c; F.push(fr);
    }
    var down = { pa: 88 };
    var hL = { w: V(304, G - 7) };
    key(900, { }, cap('進入換裝區：停在原地，雪板上還貼著皮（綠旗 = 上坡模式）', 'Enter the transition area and stop in place, skins still on the skis (green flag = ascent mode)'));
    key(900, { hv: 52, t: 80, hx: 20, hN: hL, hF: { w: V(298, G - 7) }, pN: down, pF: down }, cap('先把兩支雪杖平放在地上、自己身旁', 'First lay both poles on the ground next to you'));
    key(800, { hv: 60, t: 70, hx: -10, lay: 1, pN: null, pF: null, hN: { w: V(205 + 88, G - 34) }, hF: { w: V(205 + 82, G - 30) } }, cap('雪杖放好後，彎腰去拿雪板頭上的皮', 'With the poles down, bend over and take the skin at the ski tip'));
    key(900, { hv: 60, t: 72, hx: -10, lay: 1, prN: 0.5, pN: null, pF: null, hN: { w: V(205 + 20, G - 52) }, hF: { w: V(205 + 82, G - 30) } }, cap('把皮從板頭往板尾撕下來', 'Peel the skin off from the tip towards the tail'));
    key(800, { hv: 70, t: 40, hx: -6, lay: 1, prN: 1, prF: 1, pN: null, pF: null, hN: { w: V(205 + 22, G - 96) }, hF: { w: V(205 + 24, G - 90) } }, cap('兩隻板的皮都撕下來', 'Both skins are off the skis'));
    key(900, { hv: 82, t: 10, lay: 1, prN: 1, prF: 1, stw: 1, pN: null, pF: null, hN: { w: V(205 + 8, G - 112) }, hF: { w: V(205 + 8, G - 104) } }, cap('皮要收進比賽服或背包裡，不可以掉在雪上', 'Stow the skins inside the race suit or the backpack; they must not be left on the snow'));
    key(900, { hv: 58, t: 72, hx: -30, lay: 1, prN: 1, prF: 1, stw: 1, hlk: 1, pN: null, pF: null, hN: { w: V(205 + 4, G - 24) }, hF: { w: V(205 + 52, G - 34) } }, cap('把固定器調成下坡模式、鎖好靴子（紅旗 = 沒有皮、下坡模式、靴子鎖定）', 'Set the bindings to descent mode and lock the boots (red flag = no skins, descent mode, boots locked)'));
    key(800, { hv: 52, t: 80, hx: 20, lay: 1, flag: 1, prN: 1, prF: 1, stw: 1, hlk: 1, pN: null, pF: null, hN: { w: V(304, G - 8) }, hF: { w: V(298, G - 8) } }, cap('準備好後，才可以把雪杖撿起來', 'Only when everything is done do you pick the poles up'));
    key(900, { flag: 1, prN: 1, prF: 1, stw: 1, hlk: 1, pN: { pa: -25 }, pF: { pa: -25 }, hN: { sh: [26, -12] }, hF: { sh: [22, -14] } }, cap('拿著雪杖離開換裝區，開始下坡', 'Leave the transition area with the poles in your hands and start the descent'));
    return { K: K, eq: eq, frames: F, advance: 0, trans: true, base: { prN: 0, prF: 0, lay: 0, flag: 0, stw: 0, hlk: 0 } };
  }
  function flagSvg(c, green, label) {
    var x = 54, y = 70, s = S.line(V(x, y), V(x, y + 44), INK, 2) + S.poly([V(x, y), V(x + 30, y + 8), V(x, y + 18)], INK, 1, green ? '#2E9E55' : '#D32F2F');
    return s + S.text(x + 4, y + 58, label, { size: 8, anchor: 'middle', weight: 600 });
  }
  function transBack(J, c) {
    var p = c.pose, pt = ptf(c), s = '', i, eq = SKM;
    // the skins under the skis
    s += skinSvg(p.bkF, p.saF, eq, pt, 1, 1 - p.prF, '#8A7D68') + skinSvg(p.bkN, p.saN, eq, pt, 1, 1 - p.prN, '#6B5E4A');
    // peeled strip while it comes off
    if (p.prN > 0.01 && p.prN < 0.99) {
      var B = p.bkN, tipx = B.x + (eq.L - eq.fb - 12), peelx = tipx - (tipx - (B.x - eq.fb + 6)) * p.prN;
      s += S.poly([pt(V(peelx, G - 1.4)), pt(V((peelx + J.hN.x) / 2 - 4, G - 24)), V(J.hN.x, J.hN.y)], '#2E323C', 3);
    }
    if (p.prN >= 0.99 && p.stw < 0.5) s += S.rect(J.hN.x - 4, J.hN.y - 3, 10, 14, '#2E323C', INK, 1);
    // laid-down poles
    if (p.lay > 0.5) {
      var gx = 304;
      s += S.circle(pt(V(gx + eq.LP + 2, G - 3)), 3.2 * c.scale, '#4B5160', 'none', 1.4) + S.line(pt(V(gx, G - 2.5)), pt(V(gx + eq.LP, G - 2.5)), '#4B5160', 2.2) + S.line(pt(V(gx - 8, G - 2.5)), pt(V(gx, G - 2.5)), INK, 4.6);
      s += S.line(pt(V(gx + 4, G - 1.2)), pt(V(gx + eq.LP + 4, G - 1.2)), '#9AA0AC', 2.2) + S.line(pt(V(gx - 4, G - 1.2)), pt(V(gx + 4, G - 1.2)), '#6E7484', 4.6);
    }
    return s;
  }
  function transHud(p) {
    return p.flag > 0.5 ? flagSvg(null, false, pick('下坡模式', 'DESCENT')) : flagSvg(null, true, pick('上坡模式', 'ASCENT'));
  }
  function skinsBack(J, c) {
    var p = c.pose, pt = ptf(c);
    return skinSvg(p.bkF, p.saF, SKM, pt, p.kfF, 1, '#8A7D68') + skinSvg(p.bkN, p.saN, SKM, pt, p.kfN, 1, '#6B5E4A');
  }
  function makeClip(s) {
    var spec = SPECS[s.id](); var K = spec.K, eq = spec.eq;
    var base = m(BASE0, { x: 200, y: 120, prN: 0, prF: 0, lay: 0, flag: 0, stw: 0, hlk: 0 }, spec.base || {});
    return { scale: spec.scale || 0.95, cx: CX, base: base, ground: false, advance: spec.advance || 0, labelAt: [100, 22], still: 0.2, frames: spec.frames, ankleClamp: spec.ankleClamp,
      props: function (J, c) {
        var back = snowSvg(K, c, c.pose.s, spec.snow) + (spec.trans ? '' : '') + gearSvg(J, c, eq, spec.gear);
        if (spec.trans) back += skinSvg(c.pose.bkF, c.pose.saF, SKM, ptf(c), 1, 1 - c.pose.prF, '#8A7D68') + skinSvg(c.pose.bkN, c.pose.saN, SKM, ptf(c), 1, 1 - c.pose.prN, '#6B5E4A') + transBack(J, c); else if (spec.skins) back += skinsBack(J, c);
        if (spec.pack) back += packSvg(J, c);
        var hud = spec.trans ? transHud(c.pose) : '';
        return { back: back, front: '', hud: hud };
      } };
  }
  /* one lesson entry: ti = [zh, en] pairs (type, muscles, equip, dose, note, how, mistakes, practice, use), tags = [[zh1, en1], [zh2, en2]], bars = [[zh, en, value] x4] */
  function E(id, n, zh, en, ty, mu, eq, dose, tags, note, how, mis, pra, use, bars) {
    function o(a) { return { zh: a[0], en: a[1] }; }
    return { id: id, n: n, zh: zh, py: en, en: en, type: o(ty), muscles: o(mu), equip: o(eq), dose: o(dose), tags: { zh: [tags[0][0], tags[1][0]], en: [tags[0][1], tags[1][1]] }, note: o(note),
      how: o(how), mistakes: o(mis), practice: o(pra), use: o(use), bars: bars };
  }
  var LIST = [
    E('skin', 1, '貼皮上坡', 'Skinning Uphill', ['基礎', 'Basics'], ['腿、臀、核心、手臂', 'Legs, glutes, core, arms'], ['滑雪登山板（貼皮）、可鎖腳跟的固定器、雪杖', 'Touring skis with skins, free-heel bindings, poles'], ['在緩坡上連續走 5 分鐘，維持小步幅', '5 min on an easy slope with short steps'],
      [['雪板貼雪滑', 'Slide, do not lift'], ['小步幅', 'Short steps']], ['貼雪滑 · 腳跟自由 · 身體直立', 'SLIDE · FREE HEEL · UPRIGHT · SHORT STEPS'],
      ['上坡時雪板底下貼著皮。固定器的腳跟是自由的（ISMF 規則：固定器上坡時腳跟可以抬起），所以你可以像走路一樣往前走，但要讓雪板貼著雪面「滑」出去，而不是每一步都抬起來（Evo 的教學）。體重放在往前滑的那隻板上，皮就會咬住雪面，另一隻板再放鬆往前滑一步。身體保持直立、重心放在腳掌中間，步幅小而節奏穩；坡度比較陡時，可以把固定器的腳跟墊（heel riser）立起來，減輕小腿的負擔（Evo）。雪杖左右交替輕推；雪杖與腿的配合順序在這裡是示意，不是官方規定。', 'On the climb the skis carry skins on their bases. The binding heel is free (ISMF rules: bindings let the heel lift for the ascent), so you walk forward, but you slide each ski along the snow instead of lifting it at every step (Evo guide). Put your weight on the forward ski so the skin grips the snow, then let the other ski slide forward one step. Stay upright with the weight over the middle of the foot, using short steady steps; on steeper slopes the heel riser can be flipped up to ease the calves (Evo). The poles push gently and alternately; the order in which poles and legs work together is a sketch here, not an official rule.'],
      ['每一步都把雪板抬起來；步幅太大；身體往前趴；重心放在腳趾；在陡坡上硬撐、不用腳跟墊。', 'Lifting the ski at every step; taking steps that are too long; hunching forward; putting the weight on the toes; muscling up a steep slope without using the heel riser.'],
      ['先在平地走「滑步」，再到很緩的上坡：只專心一件事，雪板有沒有貼著雪面滑出去。', 'Practise the sliding step on the flat first, then on a very gentle climb, thinking about one thing only: does the ski slide along the snow?'],
      ['比賽的短距離賽有兩段貼皮上坡；流暢的滑步比用力蹬更省力。', 'A sprint race has two parts on skis with skins; a smooth sliding step saves more energy than a hard push.'],
      [['效率', 'Efficiency', 85], ['節奏', 'Rhythm', 85], ['耐力', 'Endurance', 80], ['平衡', 'Balance', 80]]),

    E('kick', 2, '翻轉轉彎', 'The Kick Turn', ['技術', 'Technique'], ['腿、臀、核心', 'Legs, glutes, core'], ['滑雪登山板（貼皮）、雪杖', 'Touring skis with skins, poles'], ['在緩坡上左右各練幾次，先慢慢做', 'A few turns each way on an easy slope, slowly at first'],
      [['先站穩', 'Set up first'], ['一次一隻板', 'One ski at a time']], ['站穩 · 抬板頭 · 翻過去 · 換重心', 'SET UP · LIFT THE TIP · SWING ROUND · SHIFT'],
      ['翻轉轉彎（kick turn）用來在陡坡上改變方向，不用把整個人轉過去。依 Evo 的教學：先計畫好，站穩在一個平台上，兩支雪杖撐好；體重放在下坡那隻板上，把上坡那隻板往前滑，直到靴子和新的方向對齊；把這隻板的板頭抬起來靠近膝蓋，翻過去、平放在雪面上，朝著新方向；把體重移到這隻板上，身體跟著轉過去；再用同樣的方式把另一隻板抬起、翻過去，和第一隻板平行。這一課的畫面是從側面看（坡面是朝著鏡頭傾斜的，看不出來），所以板子翻轉的半圈只能用變短的雪板來示意；轉身時雪杖先離開雪面再重新撐好。ISMF 規則說短距離賽的上坡路線可能包含 kick turn 等技術特徵。', 'The kick turn changes direction on a steep slope without turning the whole body round. Following the Evo guide: plan ahead and set up on a flat platform with both poles planted; keep your weight on the downhill ski and slide the uphill ski forward until the boots line up with the new direction; lift the tip of that ski up towards your knee, swing it round and set it down flat pointing the new way; shift your weight onto it and let your body follow; then lift the other ski the same way and swing it round to lie parallel to the first. The picture is seen from the side (the slope tilts towards the camera and cannot be seen), so the half turn of each ski is only sketched with a shortened ski, and the poles are lifted for the turn and planted again afterwards. The ISMF rules say the sprint ascent may include kick turns among its technical features.'],
      ['沒有先站穩就抬腳；體重放在要翻的那隻板上；翻板子時沒有把板頭抬高，板尾勾到雪；急著轉身。', 'Lifting a foot before you are set up; keeping your weight on the ski you are swinging; swinging without lifting the tip so the tail catches the snow; rushing the body turn.'],
      ['在平坦的地方，先不貼皮練習翻板子，再到緩坡上加上雪杖，一次只做一個方向。', 'Practise swinging the ski on the flat first, then on an easy slope add the poles, one direction at a time.'],
      ['在陡坡或繞過障礙時，翻轉轉彎比在原地硬轉省力、也比較安全。', 'On a steep slope or around an obstacle, a kick turn takes less effort and is safer than forcing a turn on the spot.'],
      [['平衡', 'Balance', 88], ['協調', 'Coordination', 85], ['控制', 'Control', 80], ['效率', 'Efficiency', 75]]),

    E('foot', 3, '背雪板步行', 'The Foot Part: Skis on the Backpack', ['技術', 'Technique'], ['腿、臀、核心', 'Legs, glutes, core'], ['雪靴、背包、雪板、雪杖', 'Boots, backpack, skis, poles'], ['在雪坡上走短短一段，專心踩穩', 'A short walk up a snowy slope, thinking about each step'],
      [['雪板綁背包', 'Skis strapped on'], ['一步一步踩穩', 'Firm steps']], ['雪板上背包 · 前傾 · 平踩 · 短步', 'SKIS ON PACK · LEAN IN · FLAT FOOT · SHORT STEPS'],
      ['短距離賽的上坡由三段組成：兩段貼皮滑行，中間夾著一段步行（約佔總爬升的 10% 到 25%）。步行段要把雪板綁在背包上（用兩條固定帶；帶子脫落要停下來重新綁好），至少有三條平行的路線，可以互相換線（ISMF 規則第 24.1.1 與 26.4.4 條）。這一課畫的是步行本身：身體向坡面微傾，一步一步踩穩，兩隻手帶著雪杖自然擺動。步行的技巧在這裡沒有官方依據：雪杖怎麼拿、腳怎麼踩都是示意。', 'The sprint ascent has three parts: two on skis with skins and, between them, a part on foot (about 10% to 25% of the total climb). On the foot part the skis are strapped to the backpack with two fastening straps (if they come loose the athlete stops and reattaches them) and there are at least three parallel tracks to change between (ISMF rules, art. 24.1.1 and 26.4.4). This lesson draws the walking itself: lean slightly into the slope, place each step firmly and let the arms swing with the poles carried. The walking technique has no official source here: how the poles are held and how the feet are placed are sketches.'],
      ['雪板沒有綁牢；步幅太大；身體離坡面太遠；只用腳尖踩。', 'Skis not secured; steps that are too long; standing too far from the slope; stepping on the toes only.'],
      ['在安全的雪坡上，先把雪板綁在背包上走一小段，檢查固定帶不會鬆。', 'On a safe snowy slope, strap the skis on and walk a short stretch, checking the straps stay tight.'],
      ['這一段是比賽中的短暫步行，把雪板穩穩地背好才能把力氣用在爬升上。', 'This is the short walking stretch in the race; carrying the skis securely lets you save your effort for the climb.'],
      [['耐力', 'Endurance', 80], ['穩定', 'Stability', 82], ['力量', 'Power', 78], ['效率', 'Efficiency', 75]]),

    E('trans', 4, '換裝：脫皮、轉下坡', 'The Transition', ['技術', 'Technique'], ['背、手臂、核心', 'Back, arms, core'], ['雪板、皮、固定器、雪杖', 'Skis, skins, bindings, poles'], ['換裝練習從慢動作開始，檢查每一步', 'Practise the transition slowly, checking each step'],
      [['雪杖先放地上', 'Poles on the ground'], ['皮要收好', 'Stow the skins']], ['原地 · 雪杖放地 · 撕皮 · 收皮 · 鎖定', 'IN PLACE · POLES DOWN · SKINS OFF · STOW · LOCK'],
      ['在換裝區要把貼皮上坡的狀態換成下坡的狀態。依 ISMF 規則第 26.4 條：旗子的意義是綠旗 = 貼皮、固定器在上坡模式；紅旗 = 沒有皮、固定器在下坡模式、靴子鎖定。選手要留在原地；處理雪板之前，先把雪杖放在身旁的地面上，做完才可以撿起來離開。皮只能在換裝時拿出來，要收進比賽服或背包裡（可以露出一點，但要塞好）；雪板接在靴子上的時候不可以越過換裝區的線，身體也不可以碰到區外的雪。這一課的畫面把撕皮的方向（從板頭往板尾）、手的位置都畫成示意；官方規則只規定了上面這些事。', 'In the transition area the climbing set-up becomes the descent set-up. ISMF rules, art. 26.4: a green flag means skis with skins and bindings in ascent mode; a red flag means skis without skins, bindings in descent mode and boots locked. The athlete stays in place; before handling the skis the poles go on the ground next to the athlete and are only picked up once the athlete has finished and is ready to leave. Skins may only come out during the transition and must be stowed inside the race suit or the backpack (they may show a little if tucked in); a ski on the snow attached to a boot may not cross the area line and no part of the body may touch the snow outside it. The direction of peeling (tip to tail) and the hand positions are sketches; the official rules only fix the points above.'],
      ['雪杖還拿在手上就開始處理雪板；皮掉在雪地上、沒有收好；忘了把固定器改成下坡模式或沒鎖好靴子；沒做完就拿起雪杖。', 'Handling the skis with the poles still in your hands; leaving a skin on the snow instead of stowing it; forgetting to switch the binding to descent mode or lock the boots; picking up the poles before you are finished.'],
      ['在家或平地上慢慢練：每一步都對照上面的順序，熟了再加快。', 'Practise at home or on the flat slowly, checking each step against the order above, and speed up only when it is smooth.'],
      ['換裝是比賽中的關鍵：做錯順序或違規會被罰時間，而且整個過程都要在原地完成。', 'The transition is a key moment in the race: a wrong order or a rule break is penalised, and everything has to be done in place.'],
      [['順序', 'Order', 90], ['專注', 'Focus', 85], ['速度', 'Speed', 75], ['穩定', 'Stability', 80]])
  ];
  var SPECS = { skin: skinClip, kick: kickClip, foot: bootPack, trans: transClip };
  w.SKIMO = { LIST: LIST, makeClip: makeClip };
})(window);
