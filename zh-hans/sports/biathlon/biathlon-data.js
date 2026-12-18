/* Biathlon (Olympic) — 5 lessons: skiing with the rifle on the back, arriving on the range (stop, poles down, rifle off, bolt open, magazine in), the
 * prone position, the standing position, firing and leaving (breathing, trigger, five shots, rifle back on, away).
 * Side view of the owner's mannequin. Skis (about 171 cm, minimum body height minus 10 cm), poles (about 150 cm) and boots are drawn by the props
 * painter at 0.0095 m per unit; the rifle is drawn about 1 m long as a SKETCH (ASSUMPTION: IBU gives only the weight, 3.5 kg minimum, not the length);
 * the targets (five, black plate turns white on a hit) are a HUD sketch and not to scale (the real distance is 50 m); the mat is 200 x 150 cm. The
 * shooting positions put hand and foot on absolute targets (shootPose); the figure's feet and the ski stay on the snow in every frame.
 * Shared snow kit as on the skiing page (slope frame, footAt, pose).
 *
 * Sources opened (own wording, no text copied):
 *  - IBU, "Event and Competition Rules" Version 2026 and "Annexes" 2026 (biathlonworld.com, IBU rules page): art. 7.1.2 rifle carried on the back,
 *    both arms in the harness, barrel up; 8.2.2 magazines (5 rounds), relay spare rounds (3, loaded by hand one at a time); 8.3.1 prone (rifle may
 *    touch only hand, shoulder, cheek; supporting wrist clear of the snow); 8.3.2 and 8.3.2.1 standing (no support, rifle touches hand, shoulder,
 *    cheek and chest near the shoulder; skis stay on); 8.4.1 sling and arm cuff; 8.5.2 bolt opened and magazine removed only on the mat;
 *    5.6 mm calibre, minimum 3.5 kg; range 50 m, five targets, penalty loop about 150 m (individual: one minute per miss), mat 200 x 150 cm; racing
 *    ski at least body height minus 10 cm, poles at most body height with the tip on the ski in front of the binding and of fixed length (Annex A).
 *  - IBU website, "Rules overview" and "Competition formats": hit zone 4.5 cm prone and 11.5 cm standing; Sprint prone + standing, Pursuit and Mass
 *    Start prone, prone, standing, standing; Individual prone, standing, prone, standing.
 *  - US Biathlon Association, Coaches Education document (PDF): prone body 30-40 degrees to the line to the target, feet flat with toes outboard,
 *    left elbow under the rifle with the sling at about 100 degrees, only the lowest one or two ribs touch the ground; standing feet shoulder width
 *    on the line, knees not locked, hips slightly forward, left elbow on hip or rib with a nearly vertical forearm, right arm lifted nearly parallel
 *    to the ground; breathing and firing sequence; range procedure order.
 * ASSUMPTIONS (no source opened): the rifle length and the exact grip positions on the rifle, the place where the poles are laid, the shapes of
 * the ski-on-mat positions, wrist angles neutral (wN = wF = 0), hand shapes (grip on the rifle and poles, open for the supporting hand), foot angles
 * (flat on the ski, toes out about 10 degrees only as a sketch in the prone position), the side view of a standing athlete (real athletes stand
 * side-on to the target).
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
  function fr1(u) { return u - Math.floor(u); }
  function lerpK(u, pts) {   // pts [[u, v], ...] sorted, smoothstep between
    for (var i = 0; i < pts.length - 1; i++) if (u <= pts[i + 1][0]) { var k = (u - pts[i][0]) / (pts[i + 1][0] - pts[i][0]); return mix(pts[i][1], pts[i + 1][1], ss(k)); }
    return pts[pts.length - 1][1];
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
    var hxP = mix(62, 18, uu / d), hxF = mix(18, 62, ss(k)), hh = mix(92, 146, ss(k)) + dy, pa = mix(-52, -24, ss(k)) - 20 * Math.sin(Math.PI * Math.max(0, k));
    return { spec: pl ? { sh: [40, -8] } : { sh: [mix(30, 42, ss(k)), mix(-16, 10, ss(k))] }, pole: { pa: pa, pl: pl, ts: ADV / 2 * plantP + 6, hx: hxP } };
  }
  /* ================= BIATHLON ================= */
  /* skate ski about 175 cm (IBU: at least body height minus 10 cm), poles at most body height (IBU Annex A 3.1.4: tip on the ski in front of the binding); the rifle is drawn about 1 m long (a sketch: the IBU annex gives weight, not length) */
  var BI = { L: 180, fb: 90, st: 2.5, LP: 158, Hs: 13, bw: 4.4 }, RIF = 104;
  function hipAbove(K, x, dx, hv) { var B = W(K, x, 0); return V(B.x + dx, B.y - hv); }

  /* a pose with a rifle: rb 0 = on the back, barrel pointing up (IBU 7.1.2); rb 1 = in the hands, hands at gh (grip hand) and fh (fore-end hand) */
  function bpose(K, o, eq) {
    var p = pose(K, o, eq), t = o.t || 0, d = V(sn(t), -cs(t)), nb = V(-cs(t), -sn(t)), hip = V(p.x, p.y);
    var Ab = V(hip.x + nb.x * 11 - d.x * 14, hip.y + nb.y * 11 - d.y * 14), Mb = V(Ab.x + d.x * RIF, Ab.y + d.y * RIF), A = Ab, M = Mb, rb = o.rb == null ? 0 : o.rb;
    if (o.rif) {
      var dr = o.rif.A ? o.rif.dir : unit(o.rif.gh, o.rif.fh), Ah = o.rif.A || V(o.rif.gh.x - dr.x * 20, o.rif.gh.y - dr.y * 20), Mh = V(Ah.x + dr.x * RIF, Ah.y + dr.y * RIF);
      A = V(mix(Ab.x, Ah.x, rb), mix(Ab.y, Ah.y, rb)); M = V(mix(Mb.x, Mh.x, rb), mix(Mb.y, Mh.y, rb));
    }
    p.rax = A.x; p.ray = A.y; p.rmx = M.x; p.rmy = M.y; return p;
  }
  function rifleSvg(c, front) {
    var p = c.pose, pt = ptf(c), A = pt(V(p.rax, p.ray)), M = pt(V(p.rmx, p.rmy)), d = unit(A, M), n = V(-d.y, d.x), sc = c.scale;
    var S1 = V(A.x + d.x * 40 * sc, A.y + d.y * 40 * sc), out = '';
    out += S.line(A, S1, '#7A5230', 5.2 * sc) + S.line(S1, M, '#3A3F4B', 2.4 * sc);
    out += S.line(V(M.x + n.x * 3 * sc, M.y + n.y * 3 * sc), V(M.x - n.x * 0.4 * sc, M.y - n.y * 0.4 * sc), '#3A3F4B', 1.6 * sc);
    out += S.line(V(A.x + d.x * 36 * sc - n.x * 2 * sc, A.y + d.y * 36 * sc - n.y * 2 * sc), V(A.x + d.x * 40 * sc - n.x * 9 * sc, A.y + d.y * 40 * sc - n.y * 9 * sc), '#3A3F4B', 3.4 * sc);
    return out;
  }
  function targetsHud(p) {
    var ox = 300, oy = 8, s = S.rect(ox - 6, oy - 2, 124, 40, 'rgba(255,255,255,0.88)', '#B9BCC4', 1), i;
    for (i = 0; i < 5; i++) s += S.circle(V(ox + 8 + i * 25, oy + 15), 8.5, i < Math.round(p.hit) ? '#fff' : INK, INK, 1.2);
    s += S.text(ox + 56, oy + 34, pick('靶（50 公尺外，示意）', 'TARGETS (50 m AWAY, SKETCH)'), { size: 7, anchor: 'middle', weight: 600 });
    return s;
  }
  function ringSvg(J, c, hi) {
    var q = hi === 1 ? J.eF : hi === 2 ? J.sh : hi === 3 ? J.hF : hi === 4 ? J.hip : hi === 5 ? J.hN : hi === 6 ? J.aN : null;
    return q ? S.circle(q, 11 * c.scale, 'none', C.red, 2.4) : '';
  }
  var BASEB = { rax: 0, ray: 0, rmx: 0, rmy: 0, hit: 0, hi: 0, mat: 0, lay: 0 };

  /* ---- 1. skiing with the rifle: one-skate, rifle on the back ---- */
  function carryClip() {
    var K = K0(0, 205), eq = BI, N = 32, ADV = 500;
    function f(i, ph) {
      var sN = skateSki(ph), sF = skateSki(fr1(ph + 0.5)), cr = 0.5 + 0.5 * Math.cos(4 * Math.PI * (ph - 0.05)), hv = mix(76, 85, cr), t = mix(36, 14, cr);
      var aN = skateArm(ph, ADV, 0), aF = skateArm(ph, ADV, 3);
      return { hipW: V(205, G - hv), t: t, h: -t * 0.55, fN: sN, fF: sF, hN: aN.spec, hF: aF.spec, pN: aN.pole, pF: aF.pole, wN: 0, wF: 0, rb: 0 };
    }
    var caps = { 0: cap('滑冰式單滑一次：步法和越野一樣，只是背上多了一支步槍', 'One-skate skiing is the same as in cross-country; the difference is a rifle on your back'),
      4: cap('步槍背在背上，兩隻手臂都穿過背帶，槍口朝上（IBU 規則 7.1.2）', 'The rifle rides on the back with both arms through the harness and the barrel pointing up (IBU rule 7.1.2)'),
      8: cap('上身下壓時槍會跟著傾斜，所以收腹的幅度要小，不要在腰部折起來', 'The rifle tilts with your back when you crunch, so keep the crunch shallow and do not jackknife at the waist'),
      14: cap('雪杖離雪、雙手甩回前方，槍留在背上不亂晃', 'The poles leave the snow and the hands swing forward while the rifle stays quietly on your back'),
      22: cap('另一側：另一隻腳蹬、雙杖推一次', 'The other side: the other foot pushes and the poles go in once') };
    var fr = frames(K, eq, N, 110, function (i, ph) { return f(i, ph); }, caps, ADV);
    fr.forEach(function (x, i) { var o = f(i, i / N); x.p = bpose(K, m(o, { s: ADV * i / N }), eq); });
    return { K: K, eq: eq, frames: fr, advance: ADV, hud: function (p) { return vHud(p); } };
  }

  /* ---- 2. arriving on the range ---- */
  function arriveClip() {
    var K = K0(0, 205), eq = BI, F = [];
    var down = { pa: 88 }, hL = { w: V(304, G - 7) }, hL2 = { w: V(298, G - 7) };
    function key(d, o, c) {
      var spec = { hipW: V(205 + (o.hx || 0), G - (o.hv || 84)), t: o.t == null ? 6 : o.t, h: o.h || 0, fN: { x: o.fx || 0, fs: 1 }, fF: { x: (o.fx || 0) - 3, fs: 1 }, hN: o.hN || { sh: [24, -16] }, hF: o.hF || { sh: [18, -18] },
        pN: o.pN === undefined ? { pa: -20 } : o.pN, pF: o.pF === undefined ? { pa: -22 } : o.pF, wN: 0, wF: 0, rb: o.rb || 0, rif: o.rif, ex: { lay: o.lay || 0, mat: 1 } };
      var fr = { d: d, p: bpose(K, spec, eq), e: 'io' }; if (c) fr.c = c; F.push(fr);
    }
    key(900, { t: 14, hv: 78, pN: { pa: -30 }, pF: { pa: -30 } }, cap('滑進射擊墊：對準自己的靶位，放慢速度', 'Glide into the shooting mat towards your own lane and slow down'));
    key(900, { }, cap('在墊上停好；只有停下來之後才可以開槍機、拿下步槍（IBU 規則 8.5.2）', 'Stop on the mat; the bolt may only be opened and the rifle taken off once you have stopped (IBU rule 8.5.2)'));
    key(900, { hv: 52, t: 80, hx: 20, hN: hL, hF: hL2, pN: down, pF: down }, cap('把雪杖放在地上（趴射放在右側身旁、立射放在兩腳之間）', 'Put the poles on the ground (along the right side for prone, between the feet for standing)'));
    key(800, { lay: 1, pN: null, pF: null, hN: { w: V(168, G - 110) }, hF: { w: V(172, G - 104) } }, cap('雙手伸向背後握住步槍', 'Reach back with both hands to the rifle'));
    key(900, { lay: 1, pN: null, pF: null, rb: 1, rif: { gh: V(214, G - 104), fh: V(246, G - 108) }, hN: { w: V(246, G - 108) }, hF: { w: V(214, G - 104) } }, cap('把槍從背上取下來，拿到身體前面', 'Swing the rifle off your back and hold it in front of you'));
    key(900, { lay: 1, pN: null, pF: null, rb: 1, t: 10, rif: { gh: V(220, G - 100), fh: V(256, G - 104) }, hN: { w: V(256, G - 104) }, hF: { w: V(220, G - 100) } }, cap('打開槍機、裝上彈匣（一個彈匣 5 發）', 'Open the bolt and insert the magazine (5 rounds per magazine)'));
    return { K: K, eq: eq, frames: F, advance: 0, base: BASEB, hud: function (p) { return ''; }, mat: true };
  }
  /* ---- the shooting positions (target to the right, like the archery page: the real athlete stands side-on and turns the head; drawn in profile) ---- */
  function shootPose(K, o, eq) {
    var t = o.t, hip = V(o.hx, G - o.hy), shp = V(hip.x + 58 * sn(t), hip.y - 58 * cs(t)), ra = o.ra == null ? 2 : o.ra, dr = V(cs(ra), -sn(ra));
    var gh = V(shp.x + o.gh[0], shp.y + o.gh[1]), fh = o.fh ? V(shp.x + o.fh[0], shp.y + o.fh[1]) : V(gh.x + dr.x * o.fl, gh.y + dr.y * o.fl), A = o.ar ? V(shp.x + o.ar[0], shp.y + o.ar[1]) : null;
    var spec = { hipW: hip, t: t, h: o.h || 0, fN: m({ x: 0, fs: o.fs == null ? 0.1 : o.fs }, o.fN), fF: m({ x: 0, fs: o.fs == null ? 0.1 : o.fs }, o.fF), hN: { w: gh }, hF: { w: fh }, pN: null, pF: null, wN: o.wN || 0, wF: o.wF || 0,
      hsN: 'grip', hsF: 'open', rb: o.rb == null ? 1 : o.rb, rif: { gh: gh, fh: fh, A: A, dir: dr }, ex: { hit: o.hit || 0, hi: o.hi || 0, mat: 1, lay: o.lay || 0 } };
    return bpose(K, spec, eq);
  }
  function standPose(K, eq, o) {
    o = o || {};
    return shootPose(K, m({ hx: 192, hy: 92, t: -4, h: 14, ar: [-3, 3], gh: [15, 9], fh: [34, 20], ra: 2, fN: { x: 4 }, fF: { x: -24 } }, o), eq);
  }
  function pronePose(K, eq, o) {
    o = o || {};
    return shootPose(K, m({ hx: 200, hy: 10, t: 84, h: -16, ar: [0, 3], gh: [19, 1], fh: [40, 2], ra: 2, fs: 0.65, fN: { x: -81 }, fF: { x: -84 } }, o), eq);
  }
  function standClip() {
    var K = K0(0, 205), eq = BI, F = [];
    function key(d, p, c) { var fr = { d: d, p: p, e: 'io' }; if (c) fr.c = c; F.push(fr); }
    key(800, standPose(K, eq, { hx: 192, t: 8, ar: null, gh: [24, 24], fh: null, fl: 22, ra: -20, hi: 0 }), cap('站到墊上：雙腳在通往靶的線上、大約與肩同寬，重心在腳掌與腳跟之間', 'Stand on the mat with the feet on the line to the target about shoulder width apart, weight evenly between ball and heel'));
    key(900, standPose(K, eq, { hi: 4 }), cap('膝蓋站直但不鎖死，髖部稍微往前推；身體放鬆', 'Knees straight but not locked, hips pushed slightly forward, the whole position relaxed'));
    key(900, standPose(K, eq, { hi: 1 }), cap('左手肘靠在髖骨或肋骨上，前臂接近垂直，槍架在左手與大拇指上', 'The left elbow rests on the hip or ribs with the forearm nearly upright, the rifle sitting on the left hand and thumb'));
    key(900, standPose(K, eq, { hi: 2 }), cap('槍托高高抵在右肩窩，右手臂抬起、接近與地面平行；頭往前低、臉貼槍托', 'The butt sits high in the right shoulder pocket, the right arm lifted nearly parallel to the ground, the head dropped forward with the cheek on the stock'));
    key(1000, standPose(K, eq, { hi: 0, hit: 0 }), cap('規則：站姿不可以有支撐，槍只可以碰到手、肩、臉頰和靠近肩的胸口（IBU 規則 8.3.2）；站在墊上不可以脫雪板', 'Rule: no support in the standing position — the rifle touches only the hands, shoulder, cheek and the chest next to the shoulder (IBU rule 8.3.2), and the skis stay on'));
    return { K: K, eq: eq, frames: F, advance: 0, base: BASEB, mat: true, scale: 0.8, hud: function (p) { return targetsHud(p); }, front: function (J, c) { return ringSvg(J, c, Math.round(c.pose.hi)); }, gear: { poles: false, skiOpt: {} } };
  }
  function proneClip() {
    var K = K0(0, 205), eq = BI, F = [];
    function key(d, p, c) { var fr = { d: d, p: p, e: 'io' }; if (c) fr.c = c; F.push(fr); }
    var stand = standPose(K, eq, { hx: 192, t: 10, ar: null, gh: [24, 24], fh: null, fl: 22, ra: -20 });
    key(800, stand, cap('先站在墊上，槍拿在身前', 'Start standing on the mat with the rifle in front of you'));
    key(800, shootPose(K, { hx: 178, hy: 56, t: 58, h: -6, gh: [26, -26], fl: 30, ra: -10, fs: 0.3, fN: { x: -30 }, fF: { x: -26 } }, eq), cap('彎下膝蓋，身體向前下降', 'Bend the knees and lower the body forward'));
    key(900, shootPose(K, { hx: 190, hy: 30, t: 76, h: -12, gh: [22, -12], fl: 28, ra: 0, fs: 0.5, fN: { x: -72 }, fF: { x: -76 } }, eq), cap('用手撐住身體，雙腿往後伸', 'Support yourself on the hands and stretch the legs back'));
    key(900, pronePose(K, eq, { hi: 0 }), cap('趴下：身體中心線和通往靶的線約成 30–40 度（側面看不出來），雙腳平放、腳尖朝外分開', 'Lie down: the body centre line about 30 to 40 degrees to the line to the target (not visible from the side), feet flat and spread with the toes pointing out'));
    key(900, pronePose(K, eq, { hi: 1 }), cap('左手肘撐在槍的正下方當支點，用背帶讓肘角約 100 度', 'The left elbow sits under the rifle as the pivot, the sling giving an elbow angle of about 100 degrees'));
    key(900, pronePose(K, eq, { hi: 2 }), cap('槍托穩穩靠在右肩，臉貼槍托；只有最下面一兩根肋骨輕碰地面', 'The butt sits snug in the right shoulder with the cheek on the stock; only the bottom one or two ribs touch the ground lightly'));
    key(1000, pronePose(K, eq, { hi: 3 }), cap('規則：槍只可以碰到手、肩和臉頰；撐著槍的手腕靠雪面那一側要明顯抬離雪面（IBU 規則 8.3.1）', 'Rule: the rifle may touch only the hands, shoulder and cheek, and the lower side of the supporting wrist must be clearly raised off the snow (IBU rule 8.3.1)'));
    return { K: K, eq: eq, frames: F, advance: 0, base: BASEB, mat: true, scale: 0.8, hud: function (p) { return targetsHud(p) + proneHud(p); }, front: function (J, c) { return ringSvg(J, c, Math.round(c.pose.hi)); }, gear: { poles: false } };
  }
  function proneHud() {
    var ox = 12, oy = 56, s = S.rect(ox - 4, oy - 2, 96, 78, 'rgba(255,255,255,0.88)', '#B9BCC4', 1), cx = ox + 44, cy = oy + 50;
    s += S.line(V(ox + 4, cy + 8), V(ox + 86, cy + 8), '#B9BCC4', 1.5) + S.text(ox + 48, oy + 11, pick('俯視：約 30–40°', 'FROM ABOVE'), { size: 7.5, anchor: 'middle', weight: 600 });
    var a = 35 * D2R, ux = Math.cos(a), uy = Math.sin(a);
    s += S.line(V(cx - 34 * ux, cy + 8 + 34 * uy), V(cx + 34 * ux, cy + 8 - 34 * uy), INK, 6);
    s += S.text(ox + 84, cy + 4, pick('靶', 'T'), { size: 8, anchor: 'end', weight: 700 });
    return s;
  }

  /* ---- 5. fire and leave ---- */
  function fireClip() {
    var K = K0(0, 205), eq = BI, F = [], hit = 0;
    function key(d, p, c, e) { var fr = { d: d, p: p, e: e || 'io' }; if (c) fr.c = c; F.push(fr); }
    key(1100, pronePose(K, eq, { hit: 0 }), cap('瞄準：吐氣，扣到板機的第一段，粗略瞄準後再吐一半氣並屏住', 'Aim: breathe out, take up the first stage of the trigger, find a rough aim, breathe out half of the rest and hold'));
    for (var k = 1; k <= 5; k++) {
      key(110, pronePose(K, eq, { hit: k - 1, ra: 6, hi: 0 }), k === 1 ? cap('在屏氣的一兩秒內扣下扳機，擊中時黑色靶片會翻成白色', 'Fire within a second or two of holding your breath; a hit turns the black plate white') : null, 'lin');
      key(k < 5 ? 420 : 700, pronePose(K, eq, { hit: k }), k === 5 ? cap('五發打完：每個靶只打一次，先確認五個靶都處理完', 'Five shots fired, one at each target') : null);
    }
    key(800, shootPose(K, { hx: 190, hy: 30, t: 76, h: -12, gh: [22, -12], fl: 28, ra: 0, fs: 0.5, fN: { x: -72 }, fF: { x: -76 }, hit: 5 }, eq), cap('最後一槍後，馬上離開射擊姿勢（不要在槍上停留）', 'Leave the position at once after the last shot'));
    key(900, standPose(K, eq, { hx: 192, t: 10, ar: null, gh: [24, 24], fh: null, fl: 22, ra: -20, hit: 5 }), cap('站起來，關好槍機的蓋子', 'Stand up and close the covers'));
    var back = standPose(K, eq, { rb: 0, hx: 192, t: 6, ar: null, gh: [24, 24], fh: null, fl: 22, ra: -20, hit: 5 });
    key(900, back, cap('把步槍背回背上，槍口朝上', 'Put the rifle back on your back with the barrel up'));
    var pick = bpose(K, { hipW: V(205 + 20, G - 52), t: 80, hN: { w: V(304, G - 8) }, hF: { w: V(298, G - 8) }, fN: { x: 0, fs: 0.1 }, fF: { x: -3, fs: 0.1 }, pN: { pa: 88 }, pF: { pa: 88 }, rb: 0, ex: { hit: 5, mat: 1, lay: 1 } }, eq);
    key(900, pick, cap('撿起雪杖', 'Pick up the poles'));
    var go = bpose(K, { hipW: V(205, G - 82), t: 18, hN: { sh: [26, -12] }, hF: { sh: [22, -14] }, fN: skateSki(0.3), fF: skateSki(0.8), pN: { pa: -25 }, pF: { pa: -25 }, rb: 0, ex: { hit: 5, mat: 1, s: 120 } }, eq);
    key(900, go, cap('用腿用力蹬出去，離開射擊墊', 'Ski away hard with the legs'));
    F.forEach(function (fr) { fr.p.s = fr.p.s || 0; });
    return { K: K, eq: eq, frames: F, advance: 0, base: BASEB, mat: true, scale: 0.8, hud: function (p) { return targetsHud(p); }, gear: { poles: true } };
  }
  function matSvg(c) {
    var pt = ptf(c), p = c.pose, s = S.rect(pt(V(120, G - 1)).x, pt(V(120, G - 1)).y, 190 * c.scale, 2.4 * c.scale, '#D7D3C4', '#B9B5A5', 0.8);
    return s;
  }
  function rifleBack(c) { var p = c.pose; return Math.abs(p.rmy - p.ray) > 60 && p.rmy < p.ray; }
  function makeClip(s) {
    var spec = SPECS[s.id](); var K = spec.K, eq = spec.eq;
    var base = m(BASE0, { x: 200, y: 120, hit: 0, hi: 0, rax: 0, ray: 0, rmx: 0, rmy: 0, mat: 0, lay: 0 }, spec.base || {});
    return { scale: spec.scale || 0.95, cx: CX, base: base, ground: false, advance: spec.advance || 0, labelAt: [100, 22], still: 0.2, frames: spec.frames, ankleClamp: spec.ankleClamp,
      props: function (J, c) {
        var p = c.pose, back = snowSvg(K, c, p.s, spec.snow) + (spec.mat ? matSvg(c) : '') + gearSvg(J, c, eq, spec.gear), pt = ptf(c);
        if (p.lay > 0.5 && eq.LP) { var gx = 290; back += S.line(pt(V(gx, G - 2.5)), pt(V(gx + eq.LP, G - 2.5)), '#4B5160', 2.2) + S.line(pt(V(gx - 8, G - 2.5)), pt(V(gx, G - 2.5)), INK, 4.6); back += S.line(pt(V(gx + 4, G - 1.2)), pt(V(gx + eq.LP + 4, G - 1.2)), '#9AA0AC', 2.2); }
        var rb = rifleSvg(c);
        var hud = spec.hud ? spec.hud(p, c) : '';
        var onBack = p.rb !== undefined ? false : false; return { back: back + (rifleBack(c) ? rb : ''), front: (rifleBack(c) ? '' : rb) + (spec.front ? spec.front(J, c) : ''), hud: hud };
      } };
  }
  /* one lesson entry: ti = [zh, en] pairs (type, muscles, equip, dose, note, how, mistakes, practice, use), tags = [[zh1, en1], [zh2, en2]], bars = [[zh, en, value] x4] */
  function E(id, n, zh, en, ty, mu, eq, dose, tags, note, how, mis, pra, use, bars) {
    function o(a) { return { zh: a[0], en: a[1] }; }
    return { id: id, n: n, zh: zh, py: en, en: en, type: o(ty), muscles: o(mu), equip: o(eq), dose: o(dose), tags: { zh: [tags[0][0], tags[1][0]], en: [tags[0][1], tags[1][1]] }, note: o(note),
      how: o(how), mistakes: o(mis), practice: o(pra), use: o(use), bars: bars };
  }
  var LIST = [
    E('carry', 1, '背槍滑雪', 'Skiing with the Rifle', ['技術', 'Technique'], ['腿、臀、核心、背、手臂', 'Legs, glutes, core, back, arms'], ['越野雪板、雪杖、步槍（背在背上）', 'Cross-country skis, poles, rifle on the back'], ['先不帶槍把步法練順，再帶槍練習，槍要乖乖留在背上', 'Learn the step without a rifle first, then add it, keeping the rifle still on your back'],
      [['槍背在背上', 'Rifle on the back'], ['淺淺收腹', 'Shallow crunch']], ['槍口朝上 · 兩臂穿過背帶 · 收腹要淺', 'BARREL UP · ARMS IN THE HARNESS · SHALLOW CRUNCH'],
      ['冬季兩項選手用滑冰式滑雪，步法和越野滑雪的單滑一次一樣（見滑雪頁）。不同的是背上有一支步槍：依 IBU 規則第 7.1.2 條，滑雪時步槍要背在背上，兩隻手臂都穿過背帶，槍口朝上。槍會跟著背部一起傾斜，所以收腹的幅度要小，不要在腰部折成兩段，才不會讓槍晃動、也不會頂到頭。腿的蹬力、雙杖的節奏與沒有槍時相同；槍留在背上不亂晃，才不會影響之後的射擊。畫面中的步槍約畫成 1 公尺長，只是示意（IBU 規則只規定了槍的重量，不是長度）。', 'Biathletes ski in the skating technique, and the step is the same one-skate as on the skiing page. The difference is the rifle on the back: IBU Event and Competition Rules (2026) art. 7.1.2 says it is carried on the back with both arms through the harness and the barrel pointing up. The rifle tilts with the back, so keep the crunch shallow and do not jackknife at the waist, otherwise the rifle swings and can hit the head. The leg push and the double-pole rhythm are the same as without a rifle, and a rifle that stays still on your back will not upset your shooting afterwards. The rifle in the picture is drawn about 1 m long as a sketch (the IBU rules fix the weight, not the length).'],
      ['把槍從一邊肩膀甩來甩去；腰部折得太深；背帶太鬆讓槍往下滑；雪杖點得太晚。', 'Letting the rifle swing from one shoulder; folding too deep at the waist; a loose harness that lets the rifle slide down; planting the poles too late.'],
      ['先在平坦雪道上不帶槍，練到順再背上教練給的練習用具（不是真槍），確認它不會晃動。', 'On a flat trail without a rifle first; then add a practice dummy from the coach (not a real rifle) and check it stays still.'],
      ['比賽中選手要背著槍滑完大部分路程；穩定的背槍滑行能讓心跳和呼吸盡快回穩，進射擊場時才好瞄準。', 'Racers ski most of the course with the rifle on the back; a steady carry helps the heart rate and breathing settle sooner so the shooting is easier on the range.'],
      [['效率', 'Efficiency', 80], ['協調', 'Coordination', 80], ['穩定', 'Stability', 85], ['力量', 'Power', 75]]),

    E('arrive', 2, '進射擊場', 'Arriving on the Range', ['程序', 'Procedure'], ['腿、背、手臂', 'Legs, back, arms'], ['雪板、雪杖、步槍', 'Skis, poles, rifle'], ['先慢慢走完整個程序，再加快', 'Walk through the whole procedure slowly first, then speed up'],
      [['先停下來', 'Stop first'], ['雪杖放地上', 'Poles on the ground']], ['停在墊上 · 雪杖放地 · 取槍 · 裝彈匣', 'STOP ON MAT · POLES DOWN · RIFLE OFF · MAGAZINE IN'],
      ['選手滑進射擊墊，對準自己的靶位，放慢速度後停在墊上。依 IBU 規則第 8.5.2 條，只有停在射擊墊上才可以打開槍機、取下彈匣。接著把雪杖放在地上（趴射時放在右側身旁，立射時放在兩腳之間，這是畫面示意，不是官方規定），雙手伸到背後握住步槍，把槍取下來拿到身體前面，打開槍機、裝上彈匣（一個彈匣最多 5 發，第 8.2.2 條）。射擊墊長 200 公分、寬 150 公分。', 'The athlete glides into the shooting mat towards their own lane, slows down and stops on the mat. IBU rule 8.5.2: the bolt may only be opened and the magazine removed when stopped on the mat. Next the poles go on the ground (along the right side for prone, between the feet for standing — a sketch in the picture, not an official rule), both hands reach back for the rifle, which comes off the back and is held in front of the body, then the bolt is opened and the magazine put in (a magazine holds at most 5 rounds, art. 8.2.2). The mat is 200 cm long and 150 cm wide.'],
      ['還在滑行時就開槍機；雪杖隨手亂丟；取槍時槍口朝向別人；匆忙中卡住彈匣。', 'Opening the bolt while still moving; throwing the poles away; swinging the muzzle towards other people while taking the rifle off; jamming the magazine in a rush.'],
      ['不帶槍先練「停、放杖、手往後」的順序；有教練與合格的射擊場時，再加上練習用步槍。', 'Rehearse stop, poles down, hands back without a rifle; with a coach and an approved range, add a practice rifle.'],
      ['進場程序要穩：槍口永遠朝安全方向，每一步按順序做，也是比賽中最容易節省時間的地方。', 'A steady arrival keeps the muzzle in a safe direction at all times and is also where a racer can save time in the race.'],
      [['順序', 'Order', 90], ['安全', 'Safety', 95], ['速度', 'Speed', 70], ['穩定', 'Stability', 80]]),

    E('prone', 3, '趴射姿勢', 'The Prone Position', ['技術', 'Technique'], ['背、肩、手臂、核心', 'Back, shoulders, arms, core'], ['步槍、槍背帶、射擊墊', 'Rifle, sling, shooting mat'], ['在合格射擊場由教練帶領，先練姿勢再練射擊', 'Only on an approved range with a coach; positions before shooting'],
      [['左手肘在槍下', 'Left elbow under the rifle'], ['身體偏 30–40 度', 'Body 30-40° off the line']], ['身體偏 30–40° · 左肘在槍下 · 臉貼槍托', 'BODY 30-40° OFF · ELBOW UNDER RIFLE · CHEEK ON STOCK'],
      ['趴射時選手趴在墊上。依美國冬季兩項協會的教練教材：身體的中心線和通往靶的線約成 30 到 40 度；雙腳平放、腳尖朝外分開；左手肘撐在槍的正下方當支點，用槍背帶讓肘的角度約 100 度；槍托穩穩靠在右肩，臉貼著槍托；只有最下面的一兩根肋骨輕碰地面。依 IBU 規則第 8.3.1 條，槍只可以接觸手、肩和臉頰，撐槍那隻手腕靠雪面那一側要明顯抬離雪面。從側面看不到身體的 30 到 40 度，所以右上角的小圖是從上方畫的。', 'In the prone position the athlete lies on the mat. Following the US Biathlon Association coaching material: the body centre line is about 30 to 40 degrees to the line to the target; the feet lie flat with the toes out to the sides; the left elbow sits directly under the rifle as the pivot, and with the sling the elbow angle is about 100 degrees; the butt sits snug in the right shoulder with the cheek on the stock; only the lowest one or two ribs touch the ground. IBU rule 8.3.1: the rifle may touch only the hands, shoulder and cheek, and the side of the supporting wrist towards the snow must be clearly off it. The 30-40 degrees cannot be seen from the side, so the small picture at the top right is drawn from above.'],
      ['左手肘不在槍下面；整個胸口壓在地上；腳尖朝內；槍背帶太鬆；頭離槍托太遠。', 'The left elbow not under the rifle; the whole chest flat on the ground; toes pointing inwards; a slack sling; the head too far from the stock.'],
      ['先不帶槍：趴下、找到左手肘的位置、感覺只有下面一兩根肋骨碰地；再請教練檢查身體角度。', 'First without a rifle: lie down, find the left elbow position and feel only the lowest rib or two touching; then ask the coach to check the body angle.'],
      ['穩定的趴射姿勢是一切準確度的基礎；靶的命中區只有 4.5 公分，姿勢不穩就打不中。', 'A stable prone position is the base of all accuracy; the hit zone is only 4.5 cm, so an unstable position misses.'],
      [['穩定', 'Stability', 90], ['放鬆', 'Relaxation', 85], ['精準', 'Accuracy', 88], ['安全', 'Safety', 95]]),

    E('stand', 4, '立射姿勢', 'The Standing Position', ['技術', 'Technique'], ['腿、核心、肩、手臂', 'Legs, core, shoulders, arms'], ['步槍、槍背帶、手臂護套', 'Rifle, sling, arm cuff'], ['在合格射擊場由教練帶領，先練姿勢再練射擊', 'Only on an approved range with a coach; positions before shooting'],
      [['雙腳在線上', 'Feet on the line'], ['左肘靠身體', 'Left elbow on the body']], ['雙腳與肩同寬 · 膝不鎖死 · 左肘靠髖', 'FEET SHOULDER WIDTH · KNEES SOFT · LEFT ELBOW ON HIP'],
      ['立射時選手站在墊上。依美國冬季兩項協會教材：雙腳在通往靶的線上、與肩同寬；膝蓋站直但不鎖死；髖部稍微往前推；左手肘靠在髖骨或肋骨上，前臂接近垂直，槍架在左手上；槍托高高抵在右肩窩，右手臂抬起、接近與地面平行，頭往前低、臉貼槍托。依 IBU 規則第 8.3.2 條，立射不可以有支撐，槍只可以接觸手、肩、臉頰與靠近肩的胸口；站在墊上不可以脫雪板（第 8.3.2.1 條）。立射的命中區是 11.5 公分。真實選手會側身面對靶，這裡為了看得清楚畫成側面。', 'In the standing position the athlete stands on the mat. Following the US Biathlon Association material: the feet are on the line to the target, shoulder width apart; the knees are straight but not locked; the hips are pushed slightly forward; the left elbow rests on the hip or ribs with the forearm nearly upright and the rifle resting on the left hand; the butt sits high in the right shoulder pocket, the right arm is lifted nearly parallel to the ground and the head is lowered forward with the cheek on the stock. IBU rule 8.3.2: no support is allowed, the rifle may touch only the hands, shoulder, cheek and the chest near the shoulder; the skis stay on while standing on the mat (art. 8.3.2.1). The standing hit zone is 11.5 cm. A real athlete stands side-on to the target; here the side view is drawn so it can be seen clearly.'],
      ['膝蓋鎖死；左手肘懸在空中沒有靠住身體；右手臂放得太低；身體前後晃動。', 'Locked knees; the left elbow floating instead of resting on the body; the right arm too low; swaying back and forth.'],
      ['不帶槍先站出姿勢，感覺重量平均分在兩腳；再請教練檢查左肘與右臂的位置。', 'Stand into the position without a rifle and feel the weight spread over both feet; then have the coach check the left elbow and the right arm.'],
      ['立射沒有任何支撐，穩定靠腿、髖與手肘的位置；站穩才打得準。', 'Standing has no support, so the stability comes from the legs, hips and elbow position; a steady stance shoots accurately.'],
      [['平衡', 'Balance', 90], ['穩定', 'Stability', 88], ['放鬆', 'Relaxation', 82], ['精準', 'Accuracy', 85]]),

    E('fire', 5, '開槍與離開', 'Firing and Leaving', ['程序', 'Procedure'], ['背、肩、手臂、腿', 'Back, shoulders, arms, legs'], ['步槍、射擊墊、雪杖、雪板', 'Rifle, mat, poles, skis'], ['先練呼吸與扣板機的順序，再練速度', 'Practise the breathing and trigger sequence first, speed later'],
      [['屏氣後扣板機', 'Hold the breath, then fire'], ['打完立刻離開', 'Leave straight away']], ['吐氣 · 屏氣 · 扣板機 · 五發 · 離開', 'BREATHE OUT · HOLD · FIRE · FIVE SHOTS · GO'],
      ['趴好以後：吐氣，扣到板機的第一段，粗略瞄準後再吐一半氣並屏住（美國冬季兩項協會教材）；在屏氣的一兩秒內扣下扳機。打中時，黑色的靶片會翻成白色。每個靶打一次，五發打完後馬上離開射擊姿勢，站起來、關好槍機的蓋子，把步槍背回背上、槍口朝上，撿起雪杖，用腿用力蹬出射擊墊。沒打中的處罰：衝刺、追逐、集體出發與接力每個漏靶滑一圈約 150 公尺的罰圈；個人賽每個漏靶加 1 分鐘（IBU 規則）。5 發子彈是一個彈匣的量；接力賽有 3 發備用彈，要一發一發用手裝。靶的距離為 50 公尺，畫面只是示意。', 'Once in position: breathe out, take up the first stage of the trigger, find a rough aim, then breathe out half again and hold it (US Biathlon Association material); fire within a second or two of holding the breath. A hit turns the black plate white. Each target is shot once; after the five shots leave the position at once, stand up, close the covers, put the rifle back on the back with the barrel up, pick up the poles and ski away hard. The price of a miss: in the Sprint, Pursuit, Mass Start and Relay a penalty loop of about 150 m for each missed target; in the Individual one minute added for each miss (IBU rules). Five rounds is one magazine; in relays there are 3 spare rounds loaded by hand one at a time. The targets are 50 m away; the picture only sketches that.'],
      ['急著扣板機、沒有先吐氣；打完後還趴在槍上；槍背回去時槍口朝別人；忘了撿雪杖。', 'Pulling the trigger in a hurry without breathing out first; staying on the rifle after the last shot; putting the rifle on the back with the muzzle towards someone; forgetting to pick up the poles.'],
      ['先在家不帶槍（或用教練給的練習用具）練呼吸節奏與離開的順序；到射擊場由教練陪同練習。', 'Practise the breathing rhythm and the leaving order at home without a rifle (or with the coach\'s practice dummy); on the range practise with the coach.'],
      ['每次進射擊場，漏靶的時間成本很高，所以呼吸、扣板機與離開的順序要練到不用想。', 'Every miss on the range is costly in time, so the breathing, trigger and leaving sequence should be practised until it is automatic.'],
      [['精準', 'Accuracy', 90], ['冷靜', 'Calm', 85], ['順序', 'Order', 88], ['速度', 'Speed', 75]])
  ];
  function vHud(p) { return ""; }
  var SPECS = { carry: carryClip, arrive: arriveClip, prone: proneClip, stand: standClip, fire: fireClip };
  w.BIATHLON = { LIST: LIST, makeClip: makeClip };
})(window);
