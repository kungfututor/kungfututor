/* Cycling (Olympic) — 7 lessons: road position, the pedal stroke, climbing out of the saddle, cornering, track sprint start,
 * mountain-bike descent position, BMX gate start.
 * Olympic cycling has five disciplines: road, track, mountain bike (cross-country), BMX racing and BMX freestyle. BMX freestyle
 * (tricks) is NOT taught here: nothing about it was opened and sourced, so it is only named in the rules text.
 *
 * SOURCES OPENED (every rule number / technique point below comes from one of these; technique wording is our own):
 *  UCI  "Clarification Guide of the UCI Technical Regulation", 01.01.2023 version (copy: pyoraily.fi) — Art. 1.3.007 (the bicycle:
 *       two wheels, cranks 180 degrees apart), 1.3.008 (sitting position: only the feet on the pedals, the hands on the bars, the seat on
 *       the saddle), 1.3.009 (road bikes: brakes on both wheels, no fixed gear), 1.3.015 (bottom bracket 24-30 cm above ground),
 *       1.3.016 (bottom bracket 54-65 cm behind the front axle line, 35-50 cm in front of the rear axle line), 1.3.018 (wheels 55-70 cm
 *       across with the tyre). The drawn bikes follow these numbers.
 *  UCI  Cycling Regulations Part VI BMX Racing, version 01.01.2022 — 6.1.043 (start gate with voice box), 6.1.044 (front wheel against the
 *       gate, on the ground, still), 6.1.081 (full-face helmet with a visor of at least 10 cm, strap fastened).
 *  UCI  article "What is BMX racing?" (uci.org) — up to eight riders, 8 m start ramp for elite, 20-inch wheels, one gear, rear brake.
 *  UCI  article "Seven steps in the pursuit of speed" (uci.org/track, 2019) — track bikes have a fixed gear and no brakes.
 *  Cyclingnews "Track cycling at the Paris Olympics: a complete guide" — 250 m velodrome, banking about 42 degrees, sprint format.
 *  BikeRadar "Cycling at the Paris 2024 Olympics" — the five Olympic cycling disciplines; mountain bike = cross-country.
 *  Canyon "Perfect road bike riding position" — hips-to-shoulders straight line with a slight forward lean, soft elbows, relaxed shoulders,
 *       neutral neck, knee bend about 25-35 degrees at the bottom of the stroke, drops for racing / aero.   BikeRadar "Road bike position".
 *  Cycling UK "Pedalling dynamics" — force at right angles to the crank turns it; pulling the rising pedal up is largely debunked.
 *  Garmin "The perfect pedal stroke" — clock-face phases: down 1-5, bottom 5-7, up 7-11, top 11-1; unload the rising leg.
 *  Human Kinetics "Proper climbing form for cyclists" — standing: arms nearly straight, weight on the bars (not hard pulling), pelvis forward,
 *       body weight falls onto each pedal; the bike rocks side to side; stand when more power is needed.
 *  Cycling Weekly "Bike handling: improve your cornering" — brake before the bend, stop pedalling, inside pedal up, press the outside pedal,
 *       look at your line, steer by leaning body and bike.
 *  BikeRadar "MTB attack position" — cranks level, ball of foot over the axle, heels down, knees slightly bent, hips back, elbows bent and
 *       raised, chin up, one finger on each brake lever.
 *  Zabala, Sanchez-Munoz, Mateo (2009) J Sports Sci Med 8:393-400 — BMX gate start (front wheel pressed on the gate, crank angle set for
 *       power, legs semi-bent, arms push the trunk forward so the front wheel does not lift too high).   LuxBMX "How to get a killer gate":
 *       loose hands while waiting, first three crank strokes matter, smooth hand-over to the second pedal.
 *  Track Cycling Academy "4 tips for standing starts" — steady shoulders / hips / core, firm grip with straight wrists.   TU Delft thesis
 *       "Optimal starting technique in track cycling" — the first pedal stroke's power is linked to the first-metres time.   Li et al. 2026,
 *       Frontiers in Physiology — riders choose their own starting crank position.
 * ASSUMPTIONS (marked in the report): the foot's slight toes-down / toes-up swing on the pedal (+-8 degrees), the starting crank angles
 *  for the track and BMX starts, wrist angles on the bars, the side-view shape of the gate and the flat start platform.
 * Scale: 0.0095 m per figure unit. Bike sizes: wheel 70.8 units = 67 cm, bottom bracket 28.5 units = 27 cm, front / rear centre 61 / 42 units.
 */
(function (w) {
  'use strict';
  var KF = w.KTFigure, S = KF.S, C = S.col, D2R = Math.PI / 180, G = 214, CX = 210, BX = 200;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function V(x, y) { return { x: x, y: y }; }
  function ss(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function pick(zh, en) { return (w.KT && w.KT.pick) ? w.KT.pick(zh, en) : en; }

  /* ---------- the bikes: geometry in bike space (x forward, y down, origin = bottom bracket) ---------- */
  function dirUp(a) { return V(-Math.cos(a * D2R), -Math.sin(a * D2R)); }
  function mkBike(o) {
    var B = { o: o, type: o.type, R: o.R, bb: o.bb, crank: o.crank }, ay = o.bb - o.R;
    B.ra = V(-o.rear, ay); B.fa = V(o.front, ay);
    var us = dirUp(o.seat), uh = dirUp(o.head), nh = V(Math.sin(o.head * D2R), -Math.cos(o.head * D2R));
    B.st = V(us.x * o.seatLen, us.y * o.seatLen);
    B.post = V(us.x * (o.seatLen + o.post), us.y * (o.seatLen + o.post));
    var a0 = V(B.fa.x - nh.x * o.rake, B.fa.y - nh.y * o.rake);
    B.crown = V(a0.x + uh.x * o.fork, a0.y + uh.y * o.fork);
    B.ht = V(B.crown.x + uh.x * o.htL, B.crown.y + uh.y * o.htL);
    B.tp = V(B.ht.x + uh.x * o.spacer, B.ht.y + uh.y * o.spacer);
    var sa = (o.stemUp || 0) * D2R;
    B.clamp = V(B.tp.x + Math.cos(sa) * o.stem, B.tp.y - Math.sin(sa) * o.stem);
    B.hipSeat = V(B.post.x - 2, B.post.y - 4 - 6.5);
    if (o.bar === 'drop') {
      B.hood = V(B.clamp.x + 11, B.clamp.y - 0.5); B.drops = V(B.clamp.x + 15.5, B.clamp.y + 11); B.tops = V(B.clamp.x + 2, B.clamp.y - 1.5);
    } else B.grip = V(B.clamp.x + (o.gdx || 0), B.clamp.y + (o.gdy || -1.5));
    return B;
  }
  var ROAD = mkBike({ type: 'road', R: 35.4, bb: 28.5, rear: 42, front: 61, seat: 73, head: 73, seatLen: 56, post: 6, fork: 39, htL: 14, rake: 4.7, spacer: 3, stem: 10, stemUp: 6, bar: 'drop', crank: 17.5, col: C.red });
  var TRACK = mkBike({ type: 'track', R: 35.4, bb: 28, rear: 40, front: 56.5, seat: 74.5, head: 74, seatLen: 56, post: 6, fork: 37, htL: 11, rake: 4.3, spacer: 1, stem: 10, stemUp: -4, bar: 'drop', crank: 17.5, col: '#2F7BD8' });
  var MTB = mkBike({ type: 'mtb', R: 38.5, bb: 35, rear: 44, front: 74, seat: 75, head: 67, seatLen: 50, post: 3, fork: 46, htL: 13, rake: 4.4, spacer: 2, stem: 5, stemUp: 0, bar: 'flat', gdx: 0, gdy: -3, crank: 17.5, col: '#059669' });
  var BMX = mkBike({ type: 'bmx', R: 26.3, bb: 29, rear: 37, front: 62, seat: 71, head: 74, seatLen: 40, post: 4, fork: 30, htL: 12, rake: 3.2, spacer: 2, stem: 5, stemUp: 0, bar: 'bmx', gdx: -3.5, gdy: -19, crank: 18, col: C.red });

  /* a bike placed on the ground: BB over x = bx, wheels on a ground line tilted by th degrees (+ = nose down) */
  function K0(B, th, bx) { var s = Math.sin(th * D2R), c = Math.cos(th * D2R); return { ox: (bx == null ? BX : bx) + B.bb * s, oy: G - B.bb * c, th: th }; }
  function W(K, q) { var s = Math.sin(K.th * D2R), c = Math.cos(K.th * D2R); return V(K.ox + q.x * c - q.y * s, K.oy + q.x * s + q.y * c); }
  function Kp(p) { return { ox: p.bx, oy: p.by, th: p.bth }; }

  /* where a hand goes: a named grip, or [x, y] in bike space */
  function grip(B, g) {
    if (g === 'hoods') return B.hood; if (g === 'drops') return B.drops; if (g === 'tops') return B.tops; if (g === 'grip') return B.grip;
    return V(g[0], g[1]);
  }
  /* the shin angle for an ankle target (two bones of 44 units, knee forward) — used to keep the ankle inside what a human ankle can do */
  function shinAng(hip, a) {
    var dx = a.x - hip.x, dy = a.y - hip.y, d = Math.max(0.1, Math.min(87.98, Math.sqrt(dx * dx + dy * dy)));
    var ua = Math.atan2(dx, dy) / D2R + Math.acos(d / 88) / D2R, kx = hip.x + 44 * Math.sin(ua * D2R), ky = hip.y + 44 * Math.cos(ua * D2R);
    return Math.atan2(a.x - kx, a.y - ky) / D2R;
  }
  /* A rider pose on a bike. o: hip [x,y] (bike space), t (torso lean from the bike's up), h (head), hN/hF (grip names or [x,y]), ph (crank
   * angle of the near foot, 0 = top, 90 = front, 180 = bottom), fN/fF (foot angle on the pedal, bike space, 90 = flat; it is limited so the
   * ankle stays between 12 degrees toes-down and 30 degrees toes-up from the shin), wN/wF, hsN/hsF, s, bmp (the bike and ground heave under
   * a calm rider by bmp units: hands and feet follow the bike, the hips stay). */
  function pose(B, K, o) {
    var th = K.th, hip = W(K, V(o.hip[0], o.hip[1])), ph = (o.ph || 0) * D2R, R = B.crank;
    var Kb = o.bmp ? { ox: K.ox, oy: K.oy + o.bmp, th: th } : K;
    var pn = V(R * Math.sin(ph), -R * Math.cos(ph)), pf = V(-pn.x, -pn.y);
    function ank(P, f) { return W(Kb, V(P.x + 2 - 10 * Math.sin(f * D2R), P.y - 3.5 - 10 * Math.cos(f * D2R))); }
    function foot(P, f0) {
      var f = f0, a, sh, rel;
      for (var it = 0; it < 4; it++) {
        a = ank(P, f); sh = shinAng(hip, a); rel = (f - th) - (sh + 90); rel -= 360 * Math.round(rel / 360);
        if (rel > 30) f = th + sh + 90 + 30; else if (rel < -12) f = th + sh + 90 - 12; else break;
      }
      return { a: ank(P, f), f: f };
    }
    var fN0 = o.fN == null ? 90 - 8 * Math.sin(ph) : o.fN, fF0 = o.fF == null ? 90 + 8 * Math.sin(ph) : o.fF;
    var an = foot(pn, fN0), af = foot(pf, fF0);
    var p = {
      x: hip.x, y: hip.y, t: o.t + th, h: o.h == null ? 0 : o.h, hN: W(Kb, grip(B, o.hN)), hF: W(Kb, grip(B, o.hF == null ? o.hN : o.hF)),
      fN: an.a, fF: af.a, ftN: an.f - th, ftF: af.f - th, kbN: 1, kbF: 1,
      wN: o.wN == null ? 0 : o.wN, wF: o.wF == null ? 0 : o.wF, hsN: o.hsN || 'grip', hsF: o.hsF || 'grip',
      ck: Math.cos(ph), sk: Math.sin(ph), bx: Kb.ox, by: Kb.oy, bth: th, s: o.s || 0, gt: o.gt || 0, vc: o.vc || 0, prg: o.prg || 0, br: o.br || 0
    };
    return p;
  }

  /* ---------- drawing the bike ---------- */
  function bikeSvg(B, p, c, opt) {
    opt = opt || {};
    var th = p.bth, cs = Math.cos(th * D2R), sn = Math.sin(th * D2R), sc = c.scale, gy = c.gy, ink = '#2B2F3A', fcol = B.o.col, gr = '#8F95A3';
    function pt(q) { var wx = p.bx + q.x * cs - q.y * sn, wy = p.by + q.x * sn + q.y * cs; return V(CX + (wx - CX) * sc, gy + (wy - gy) * sc); }
    var back = '', R = B.R, rho = c.s / R, ph = Math.atan2(p.sk, p.ck), cr = B.crank;
    var pn = V(cr * Math.sin(ph), -cr * Math.cos(ph)), pf = V(-pn.x, -pn.y);
    // the ground (bike space: a line bb units below the bottom bracket) with ticks that slide back as the bike rolls
    if (!opt.noGround) {
      back += S.line(pt(V(-520, B.bb)), pt(V(520, B.bb)), ink, 2.5, ' stroke-linecap="butt"');
      var off = (((c.s || 0) % 26) + 26) % 26;
      for (var xb = -520 - off; xb < 520; xb += 26) if (!opt.noTicks) back += S.line(pt(V(xb, B.bb + 5)), pt(V(xb - 6, B.bb + 12)), '#B9BCC4', 1.5);
    }
    function wheel(ax, disc) {
      var o = pt(ax), r = R * sc, s = '';
      if (disc) s += S.circle(o, r - 2, '#E6E8EC', 'none', 0);
      else for (var i = 0; i < 12; i++) { var a = rho + i * Math.PI / 6; s += S.line(o, V(o.x + (r - 3) * Math.cos(a), o.y + (r - 3) * Math.sin(a)), '#B9BCC4', 0.6); }
      s += S.circle(o, r - 1.6, 'none', ink, 3.2) + S.circle(o, r - 4.2, 'none', '#B9BCC4', 0.9) + S.circle(o, 2.2, ink);
      if (disc) s += S.line(o, V(o.x + (r - 3) * Math.cos(rho), o.y + (r - 3) * Math.sin(rho)), '#B9BCC4', 0.8);
      return s;
    }
    function plate(P, f) {            // a pedal under the foot, level with the foot angle f (bike space)
      var u = V(Math.sin(f * D2R), Math.cos(f * D2R));
      return S.line(pt(V(P.x - 5.5 * u.x, P.y + 0.6 - 5.5 * u.y)), pt(V(P.x + 5.5 * u.x, P.y + 0.6 + 5.5 * u.y)), ink, 2.6);
    }
    var fN = p.ftN + th, fF = p.ftF + th;
    // far side first: far crank + far pedal
    back += S.line(pt(V(0, 0)), pt(pf), gr, 3) + plate(pf, fF).replace(ink, gr);
    back += wheel(B.ra, B.o.disc) + wheel(B.fa, false);
    // chain
    var ringR = B.type === 'bmx' ? 9 : 10.5;
    back += S.line(pt(V(0, -ringR)), pt(V(B.ra.x, B.ra.y - 3.4)), '#6E7484', 1) + S.line(pt(V(0, ringR)), pt(V(B.ra.x, B.ra.y + 3.4)), '#6E7484', 1);
    back += S.circle(pt(V(B.ra.x, B.ra.y)), 3.4 * sc, '#B9BCC4', ink, 1);
    // frame
    var fr = [[V(0, 0), B.st], [B.st, B.ht], [V(0, 0), B.crown], [B.crown, B.ht], [V(0, 0), B.ra], [B.st, B.ra]];
    fr.forEach(function (l) { back += S.line(pt(l[0]), pt(l[1]), fcol, 3.4); });
    back += S.line(pt(B.st), pt(B.post), '#6E7484', 2.4);                                  // seat post
    var sp = B.post, sad = [V(sp.x - 13, sp.y - 4.2), V(sp.x - 4, sp.y - 5.4), V(sp.x + 9, sp.y - 5.6), V(sp.x + 11, sp.y - 3.6), V(sp.x + 7, sp.y - 2), V(sp.x - 12, sp.y - 1.2), V(sp.x - 13, sp.y - 4.2)];
    back += S.poly(sad.map(pt), ink, 1.2, ink);
    // fork, stem, bars
    var fk = B.type === 'mtb' ? 5 : 3.2;
    back += S.line(pt(B.crown), pt(B.fa), B.type === 'mtb' ? '#4B5160' : ink, fk) + S.line(pt(B.ht), pt(B.tp), ink, 3.4) + S.line(pt(B.tp), pt(B.clamp), ink, 3.6);
    var cl = B.clamp;
    if (B.o.bar === 'drop') {
      var bp = [V(0, 0), V(9, 0), V(15, 0.5), V(18.5, 4), V(18.5, 9), V(15, 13.5), V(7, 14.5)].map(function (q) { return pt(V(cl.x + q.x, cl.y + q.y)); });
      back += S.poly(bp, ink, 2.8);
      back += S.line(pt(V(cl.x + 9, cl.y - 0.8)), pt(V(cl.x + 17.5, cl.y + 2.2)), '#4B5160', 5);   // brake hood
    } else if (B.o.bar === 'flat') {
      back += S.circle(pt(B.grip), 2.4 * sc, ink) + S.line(pt(V(B.grip.x + 2, B.grip.y + 1)), pt(V(B.grip.x + 13, B.grip.y + 5)), '#4B5160', 2.2);   // grip + brake lever
    } else {
      back += S.line(pt(cl), pt(B.grip), ink, 3) + S.circle(pt(B.grip), 2.4 * sc, ink);
    }
    // near crank + chainring + near pedal on top
    back += S.circle(pt(V(0, 0)), ringR * sc, 'none', '#6E7484', 1.4);
    back += S.line(pt(V(0, 0)), pt(pn), ink, 3.4) + S.circle(pt(V(0, 0)), 2.4, ink);
    back += plate(pn, fN);
    return back;
  }

  /* ---------- clip assembly ---------- */
  function lerpSt(a, b, k) {
    var o = {}, key;
    for (key in a) { var va = a[key], vb = b[key] == null ? va : b[key];
      if (typeof va === 'number') o[key] = mix(va, vb, k);
      else if (va && va.length === 2 && vb && vb.length === 2) o[key] = [mix(va[0], vb[0], k), mix(va[1], vb[1], k)];
      else o[key] = k < 0.5 ? va : vb; }
    return o;
  }
  /* N frames of d ms; f(i) = stance for frame i; crank angle ph is set by f. caps = { frame index: caption } */
  function frames(B, K, N, d, f, caps, adv, s0) {
    var out = [];
    for (var i = 0; i < N; i++) {
      var st = f(i), p = pose(B, K, m(st, { s: (s0 || 0) + (adv || 0) * i / N })), fr = { d: d, p: p, e: 'lin' };
      if (caps && caps[i]) fr.c = caps[i];
      out.push(fr);
    }
    return out;
  }
  function dial(cx, cy, r, ph, extra) {                   // the pedal clock (top-left)
    var s = '', i;
    s += S.circle({ x: cx, y: cy }, r, 'rgba(255,255,255,0.85)', C.ink, 1.4);
    var a0 = 30 * D2R, a1 = 150 * D2R, pts = [{ x: cx, y: cy }];             // 1 to 5 o'clock: the downstroke
    for (i = 0; i <= 12; i++) { var a = a0 + (a1 - a0) * i / 12; pts.push({ x: cx + r * Math.sin(a), y: cy - r * Math.cos(a) }); }
    s += S.poly(pts.concat([{ x: cx, y: cy }]), 'none', 0, 'rgba(217,45,32,0.22)');
    [[0, '12'], [90, '3'], [180, '6'], [270, '9']].forEach(function (q) {
      var a = q[0] * D2R; s += S.text(cx + (r - 8) * Math.sin(a), cy - (r - 8) * Math.cos(a) + 3.5, q[1], { size: 9, anchor: 'middle', weight: 600 });
    });
    var an = ph * D2R, af = an + Math.PI;
    s += S.line({ x: cx, y: cy }, { x: cx + r * 0.8 * Math.sin(af), y: cy - r * 0.8 * Math.cos(af) }, '#8F95A3', 1.5) + S.circle({ x: cx + r * 0.8 * Math.sin(af), y: cy - r * 0.8 * Math.cos(af) }, 3, '#8F95A3');
    s += S.line({ x: cx, y: cy }, { x: cx + r * 0.8 * Math.sin(an), y: cy - r * 0.8 * Math.cos(an) }, C.red, 2) + S.circle({ x: cx + r * 0.8 * Math.sin(an), y: cy - r * 0.8 * Math.cos(an) }, 3.6, C.red);
    return s + (extra || '');
  }

  /* ---------- helmets (every rider wears one; BMX racing needs a full-face helmet with a visor of 10 cm or more, UCI 6.1.081) ---------- */
  function helmetSvg(J, c, kind) {
    var hd = J.head, sh = J.sh, hr = KF.DIM.head * c.scale, dx = hd.x - sh.x, dy = hd.y - sh.y, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var u = V(dx / L, dy / L), f = V(-u.y, u.x), pts = [], a, a1 = kind === 'full' ? 140 : 78, col = kind === 'full' ? '#2F7BD8' : (kind === 'mtb' ? '#059669' : '#D92D20');
    function at(deg, r) { var q = deg * D2R; return V(hd.x + r * (u.x * Math.cos(q) + f.x * Math.sin(q)), hd.y + r * (u.y * Math.cos(q) + f.y * Math.sin(q))); }
    for (a = -105; a <= a1; a += 15) pts.push(at(a, hr + 1.8));
    var out = S.poly(pts.concat([pts[0]]), '#191D28', 1.3, col);
    if (kind !== 'road') {
      var v0 = at(42, hr + 1.8), vl = (kind === 'full' ? 10.5 : 6) * c.scale;
      out += S.line(v0, V(v0.x + f.x * vl + u.x * 0.8, v0.y + f.y * vl + u.y * 0.8), '#191D28', 2);
    }
    return out;
  }

  /* ---------- lesson clips ---------- */
  var HOODS = { hN: 'hoods', hF: 'hoods', hsN: 'grip', hsF: 'grip' };
  function seated(B, o) { return m({ hip: [B.hipSeat.x, B.hipSeat.y], t: 52, h: -26 }, HOODS, o || {}); }
  function endHold(fr, hold, c) { var last = fr[fr.length - 1].p; fr.push({ d: hold, p: last, c: c, e: 'lin' }); fr.push({ d: 20, p: last, e: 'lin' }); return fr; }

  function positionClip() {
    var B = ROAD, K = K0(B, 0), HS = B.hipSeat;
    var hoods = seated(B, { wN: -8, wF: -8 });
    var drops = m({ hip: [HS.x + 2, HS.y + 0.5], t: 71, h: -46, hN: 'drops', hF: 'drops', wN: -12, wF: -12 });
    var f = function (i) {
      var k = i < 12 ? 0 : i < 18 ? ss((i - 12) / 6) : i < 28 ? 1 : 1 - ss((i - 28) / 8);
      return m(lerpSt(hoods, drops, k), { ph: 20 * i, hsN: 'grip', hsF: 'grip' });
    };
    var caps = {
      0: cap('雙手放在剎車把上（把位）；腳踩在踏板上、屁股坐在座墊上', 'Hands on the hoods (the brake-lever bodies), feet on the pedals, seat on the saddle'),
      6: cap('背部拉長、臀到肩接近一條直線，手肘微彎不鎖死，肩膀放鬆，抬頭看前方', 'Back long, hips to shoulders a near-straight line, elbows soft, shoulders relaxed, head up looking ahead'),
      12: cap('要更低、更快或下坡時，手移到下把位（彎把的下半部）', 'To be lower and faster, or on a descent, move the hands into the drops (the lower curves of the bar)'),
      20: cap('下把位：身體更低、背仍然平直，手仍要碰得到剎車', 'In the drops: lower, back still flat, the brakes still in reach'),
      28: cap('回到把位休息；騎的時候要不時換手的位置', 'Back to the hoods to rest — swap hand positions now and then')
    };
    return { B: B, K: K, frames: frames(B, K, 36, 120, f, caps, 130, 0), advance: 130, helmet: 'road' };
  }

  function pedalClip() {
    var B = ROAD, K = K0(B, 0), base = seated(B, { wN: -8, wF: -8 });
    var caps = {
      0: cap('12 點（最高點）：腳從上方開始往前、往下推', '12 o\'clock (the top): the foot starts to push forward and down'),
      3: cap('1 到 5 點：下踩最有力，力量要垂直壓在曲柄上', '1 to 5 o\'clock: the downstroke is the power part — push at right angles to the crank'),
      9: cap('5 到 7 點（最低點）：腳順著圓圈帶過去', '5 to 7 o\'clock (the bottom): carry the foot on round the circle'),
      12: cap('7 到 11 點：上升的腳放輕，另一隻腳就不必推著它走', '7 to 11 o\'clock: keep the rising foot light so the other leg is not pushing it up'),
      16: cap('11 到 1 點：過頂時開始往前送，接上下一次下踩', '11 to 1 o\'clock: over the top, start pushing forward into the next downstroke')
    };
    var fs = frames(B, K, 18, 170, function (i) { return m(base, { ph: 20 * i }); }, caps, 130, 0);
    return { B: B, K: K, frames: fs, advance: 130, helmet: 'road', hud: function (p) { return dial(362, 62, 34, Math.atan2(p.sk, p.ck) / D2R); } };
  }

  function climbClip() {
    var B = ROAD, K = K0(B, -6);
    var sit = seated(B, { wN: -8, wF: -8 });
    var stand = m({ hip: [2, -72], t: 44, h: -30, hN: 'hoods', hF: 'hoods', wN: -4, wF: -4 });
    var f = function (i) {
      var k = i < 8 ? 0 : i < 14 ? ss((i - 8) / 6) : i < 28 ? 1 : 1 - ss((i - 28) / 8);
      return m(lerpSt(sit, stand, k), { ph: 20 * i, hsN: 'grip', hsF: 'grip' });
    };
    var caps = {
      0: cap('坐著上坡：手放輕、肩膀放鬆，保持穩定的踩踏', 'Seated climb: light hands, relaxed shoulders, steady pedalling'),
      8: cap('需要更多力量時才站起來：身體向前、骨盆推向前', 'Stand when you need more power: move forward and push the pelvis forward'),
      14: cap('站著踩：手臂接近伸直，體重靠在把手上（不要用力拉），體重壓在往下的踏板上', 'Standing: arms nearly straight, weight resting on the bars (do not yank), body weight dropping onto the pedal that is going down'),
      22: cap('車身會左右輕輕搖擺（從側面看不到）；保持節奏，眼睛看前面的路', 'The bike rocks gently side to side (you cannot see it from here); keep a rhythm and look up the road'),
      28: cap('坐回座墊，繼續穩定踩踏', 'Sit back down and settle into a steady rhythm')
    };
    return { B: B, K: K, frames: frames(B, K, 36, 130, f, caps, 104, 0), advance: 104, helmet: 'road' };
  }

  /* the little overhead map of a left-hand bend: where to brake, where to lean, where to pedal again */
  function bendMap(p) {
    var L1 = 36, A = Math.PI / 2 * 28, L2 = 30, T = L1 + A + L2, ox = 318, oy = 14, s = '', i;
    function at(d) {
      if (d <= L1) return V(ox + d, oy + 58);
      if (d <= L1 + A) { var a = (d - L1) / 28; return V(ox + L1 + 28 * Math.sin(a), oy + 30 + 28 * Math.cos(a)); }
      return V(ox + L1 + 28, oy + 30 - (d - L1 - A));
    }
    function seg(d0, d1, col) { var pts = [], k; for (k = 0; k <= 10; k++) pts.push(at(d0 + (d1 - d0) * k / 10)); return S.poly(pts, col, 4.5); }
    s += S.rect(ox - 6, oy - 8, 100, 84, 'rgba(255,255,255,0.88)', '#B9BCC4', 1);
    s += seg(0, T, '#DDE0E6') + seg(L1 - 26, L1 - 4, C.red) + seg(L1, L1 + A, '#E9A23B') + seg(L1 + A, T, C.jade);
    var d = Math.max(0, Math.min(1, p.prg)) * T, q = at(d);
    s += S.circle(q, 4.2, '#191D28', '#fff', 1.2);
    s += S.text(ox + 44, oy + 74, pick('煞車 · 傾斜 · 出彎', 'BRAKE · LEAN · EXIT'), { size: 8, anchor: 'middle', weight: 600 });
    return s;
  }

  function cornerClip() {
    var B = ROAD, K = K0(B, 0), HS = B.hipSeat, fr = [], sAcc = 0, i;
    var ride = seated(B, { wN: -8, wF: -8 }), brake = m(ride, { t: 56, h: -30, hsN: 'point', hsF: 'point' });
    var lean = m(ride, { hip: [HS.x, HS.y - 2.5], t: 60, h: -34 });
    function add(st, ph, ds, d, c, prg, brk) { sAcc += ds; var q = { d: d, e: 'lin', p: pose(B, K, m(st, { ph: ph, s: sAcc, prg: prg, br: brk || 0 })) }; if (c) q.c = c; fr.push(q); }
    for (i = 0; i < 9; i++) add(ride, 20 * i, 7, 130, i === 0 ? cap('彎道前：在直線上、車身直立，保持視線在前方', 'Before the bend: straight and upright, eyes up the road') : null, 0.02 + i * 0.012);
    for (i = 0; i < 6; i++) add(lerpSt(ride, brake, ss(i / 2)), 180, 6 - i * 0.9, 170, i === 0 ? cap('進彎前先煞車：車身直立時輕柔、平順地減速，不要猛抓前煞', 'Brake before the bend, while upright and straight — smooth and light, no grabbing the front brake') : null, 0.14 + i * 0.03, 1);
    for (i = 0; i < 8; i++) add(lerpSt(brake, lean, ss(i / 3)), 180, 2, 200, i === 0 ? cap('停止踩踏：內側（遠側）踏板在上，外側（近側）腳踩在下', 'Stop pedalling: inside pedal (far side) up, outside foot (near side) down') : i === 3 ? cap('外側踏板往下壓；眼睛看出彎的路線，用身體和車身的傾斜來轉彎', 'Press down on the outside pedal; look along the line you want and steer by leaning body and bike (the map shows it)') : null, 0.32 + i * 0.05);
    for (i = 0; i < 8; i++) add(lerpSt(lean, ride, ss(i / 4)), 180 + 20 * i, 3 + i, 150, i === 0 ? cap('出彎：車身回正，再開始踩踏', 'Exit: the bike comes upright, then pedal again') : null, 0.72 + i * 0.04);
    return { B: B, K: K, frames: endHold(fr, 800, cap('順暢的彎道：先煞車、不踩踏、外側腳壓、看出口', 'A smooth bend: brake first, coast, press the outside foot, look through the exit')), advance: 0, helmet: 'road', hud: bendMap };
  }

  function sprintClip() {
    var B = TRACK, K = K0(B, 0), HS = B.hipSeat, fr = [], sAcc = 0, i;
    var set = { hip: [HS.x + 4, HS.y], t: 68, h: -46, hN: 'drops', hF: 'drops', wN: 0, wF: 0, hsN: 'grip', hsF: 'grip' };
    var go = { hip: [0, -74], t: 74, h: -46, hN: 'drops', hF: 'drops', wN: 0, wF: 0, hsN: 'grip', hsF: 'grip' };
    function add(st, ph, ds, d, c, gt, vc) { sAcc += ds; var q = { d: d, e: 'lin', p: pose(B, K, m(st, { ph: ph, s: sAcc, gt: gt || 0, vc: vc || 0 })) }; if (c) q.c = c; fr.push(q); }
    add(set, 60, 0, 900, cap('準備：雙手握在下把位，握緊、手腕保持平直；肩、髖、核心穩定', 'Set: hands in the drops, firm grip, straight wrists; shoulders, hips and core steady'), 0, 0);
    add(set, 60, 0, 800, cap('訊號前先吸一口氣，專心聽電子起跑訊號；前腳在大約 2 點的位置', 'Take a breath and listen for the electronic start signal; front foot at about 2 o\'clock'), 0, 0);
    add(set, 60, 0, 500, null, 0, 1);
    for (i = 0; i < 20; i++) add(lerpSt(set, go, ss(i / 6)), 60 + 20 * i, 1.5 + 0.8 * i, 100, i === 0 ? cap('訊號一響，前腳用力踩第一下；起跑架放開', 'Signal! Drive hard through the front pedal; the gate lets go') : i === 6 ? cap('臀部往上、往前帶動；上半身保持穩定，讓力量進到踏板', 'Hips rise and drive forward; keep the upper body steady so the power goes into the pedals') : i === 13 ? cap('接著第二、第三下用力踩，一路加速', 'Straight on to the second and third strokes, accelerating all the way') : null, i < 1 ? 0.5 : 1, i < 3 ? 1 : 0);
    return { B: B, K: K, frames: endHold(fr, 700, cap('好的起跑：每次都一樣的準備、一下有力的第一腳', 'A good start: the same set-up every time and a strong first stroke')), advance: 0, helmet: 'road', gate: true };
  }

  function mtbClip() {
    var B = MTB, K = K0(B, 12), N = 24, bump;
    var st = { hip: [-30, -72], t: 57, h: -30, hN: 'grip', hF: 'grip', hsN: 'point', hsF: 'point', wN: 0, wF: 0, ph: 90, fN: 95, fF: 95 };
    var caps = {
      0: cap('預備姿勢：曲柄水平，雙腳站在踏板上', 'Ready: cranks level, standing on the pedals'),
      4: cap('腳跟壓低、腳掌中段踩在踏板軸上，膝蓋微彎', 'Heels dropped, the ball of each foot over the pedal axle, knees slightly bent'),
      8: cap('臀部往後（坐到後輪上方），身體重心在腳上', 'Hips back over the rear wheel, weight over the feet'),
      12: cap('手肘彎曲並抬起，手臂就能吸收顛簸、控制方向', 'Elbows bent and raised so the arms can soak up bumps and steer'),
      16: cap('下巴抬起，看前方的路線，不要看前輪；每邊食指放在煞車把上', 'Chin up, look down the trail not at the front wheel; one finger on each brake lever'),
      20: cap('手放輕，讓車在你下方動，身體保持穩定', 'Light hands: let the bike move beneath you while your body stays calm')
    };
    var fs = frames(B, K, N, 150, function (i) { return m(st, { bmp: 3 * Math.sin(2 * Math.PI * i / 12) }); }, caps, 104, 0);
    return { B: B, K: K, frames: fs, advance: 104, helmet: 'mtb' };
  }

  function bmxClip() {
    var B = BMX, K = K0(B, 0), fr = [], sAcc = 0, i;
    var wait = { hip: [-16, -74], t: 50, h: -30, hN: 'grip', hF: 'grip', hsN: 'relaxed', hsF: 'relaxed', wN: 0, wF: 0, ph: 50 };
    var set = { hip: [-14, -76], t: 56, h: -30, hN: 'grip', hF: 'grip', hsN: 'grip', hsF: 'grip', wN: 0, wF: 0, ph: 50 };
    var go = { hip: [-6, -72], t: 60, h: -32, hN: 'grip', hF: 'grip', hsN: 'grip', hsF: 'grip', wN: 0, wF: 0 };
    function add(st, ph, ds, d, c, gt, vc) { sAcc += ds; var q = { d: d, e: 'lin', p: pose(B, K, m(st, { ph: ph, s: sAcc, gt: gt || 0, vc: vc || 0 })) }; if (c) q.c = c; fr.push(q); }
    add(wait, 50, 0, 900, cap('排進起跑閘：前輪貼著起跑閘、著地、不動；手輕輕握著把手', 'On the gate: front wheel against the gate, on the ground and still; hands loose on the bars'), 0, 1);
    add(set, 50, 0, 800, cap('站起來、雙腿微彎，前輪繼續頂著閘幫助平衡；曲柄停在能立刻出力的角度', 'Stand up with the legs semi-bent, still pressing the wheel on the gate for balance; cranks set at an angle you can push from at once'), 0, 2);
    add(set, 50, 0, 700, cap('聽「Watch the gate」之後，閘會在不可預測的時間落下，一落下就反應', 'After "Watch the gate" the gate falls at an unpredictable moment — react the instant it goes'), 0, 3);
    add(set, 50, 0, 110, null, 0.5, 4);
    for (i = 0; i < 21; i++) add(lerpSt(set, go, ss(i / 5)), 50 + 20 * i, 1.2 + 0.9 * i, 95, i === 0 ? cap('閘落下：用盡全力踩第一腳，手臂把身體往前推', 'The gate drops: pedal as hard as you can, the arms pushing the body forward') : i === 6 ? cap('手臂向前推身體，前輪才不會抬太高；前 3 腳最重要', 'Arms push the body forward so the front wheel does not lift too high; the first three strokes matter most') : i === 12 ? cap('力量要平順地從前腳交給第二腳，再繼續踩', 'Hand the power smoothly from the front pedal to the second pedal, then keep going') : null, 1, 0);
    return { B: B, K: K, frames: endHold(fr, 700, cap('好的起閘：前輪貼閘、站穩、一聽到閘落就全力出發', 'A good gate start: wheel on the gate, balanced, full power the moment it falls')), advance: 0, helmet: 'full', bmx: true };
  }

  function gateSvg(B, p, c) {                 // a BMX start gate board / a track starting gate, in bike space (slides back as the bike rolls)
    var th = p.bth, cs = Math.cos(th * D2R), sn = Math.sin(th * D2R), sc = c.scale, gy = c.gy;
    function pt(q) { var wx = p.bx + q.x * cs - q.y * sn, wy = p.by + q.x * sn + q.y * cs; return V(CX + (wx - CX) * sc, gy + (wy - gy) * sc); }
    var g = Math.max(0, Math.min(1, p.gt)), out = '', a = g * Math.PI / 2;
    if (B.type === 'bmx') {
      var x = B.fa.x + B.R + 1.6 - p.s, H = 30;
      out += S.line(pt(V(x, B.bb)), pt(V(x + H * Math.sin(a), B.bb - H * Math.cos(a))), '#8A6A3A', 5);
      out += S.line(pt(V(x - 3, B.bb)), pt(V(x + 8, B.bb)), '#5D6475', 3);
    } else {                                  // track: a post holding the rear hub
      var x2 = B.ra.x - 6.5 - p.s, H2 = B.bb - B.ra.y;
      out += S.line(pt(V(x2, B.bb)), pt(V(x2 - H2 * Math.sin(a), B.bb - H2 * Math.cos(a))), '#8A6A3A', 4.5);
      if (g < 0.5) out += S.line(pt(V(x2, B.ra.y)), pt(V(x2 + 4, B.ra.y)), '#5D6475', 3);
    }
    return out;
  }
  function voice(p) {
    var v = Math.round(p.vc || 0), t = v === 1 ? pick('各位選手，隨機起跑', 'OK riders, random start') : v === 2 ? pick('選手準備', 'Riders ready') : v === 3 ? pick('注意起跑閘', 'Watch the gate') : '';
    return t ? S.text(340, 30, t, { size: 11, fill: C.red, anchor: 'middle' }) : '';
  }

  function makeClip(s) {
    var spec = s.id === 'position' ? positionClip() : s.id === 'pedal' ? pedalClip() : s.id === 'climb' ? climbClip() : s.id === 'corner' ? cornerClip() :
      s.id === 'sprint' ? sprintClip() : s.id === 'mtb' ? mtbClip() : bmxClip();
    var B = spec.B;
    return {
      scale: 1.2, cx: CX, base: { x: BX, y: 100, ck: 0, sk: 1, bx: BX, by: G - B.bb, bth: 0, s: 0, gt: 0, vc: 0, prg: 0, br: 0, hsN: 'grip', hsF: 'grip' },
      ground: false, advance: spec.advance || 0, labelAt: [100, 22], still: 0.2, frames: spec.frames,
      props: function (J, c) {
        var back = bikeSvg(B, c.pose, c), hud = '', fr = helmetSvg(J, c, spec.helmet);
        if (spec.gate) back += gateSvg(B, c.pose, c);
        if (spec.bmx) { back += gateSvg(B, c.pose, c); hud += voice(c.pose); }
        if (s.id === 'sprint' && Math.round(c.pose.vc) === 1) hud += S.text(340, 30, pick('訊號！', 'SIGNAL!'), { size: 13, fill: C.red, anchor: 'middle' });
        if (s.id === 'corner' && c.pose.br > 0.5) hud += S.text(100, 44, pick('煞車', 'BRAKE'), { size: 12, fill: C.red, anchor: 'middle' });
        if (spec.hud) hud += spec.hud(c.pose);
        return { back: back, front: fr, hud: hud };
      }
    };
  }
  var LIST = [
    { id: 'position', n: 1, zh: '公路車騎姿', py: 'Road Riding Position', en: 'Road Riding Position',
      type: { zh: '基礎', en: 'Basics' }, muscles: { zh: '核心、背、臀、腿', en: 'Core, back, hips, legs' },
      equip: { zh: '公路車、安全帽', en: 'Road bike, helmet' }, dose: { zh: '每次騎 20–30 分鐘，留意姿勢', en: '20–30 min rides, checking your posture' },
      tags: { zh: ['背長、肘軟', '手位輪流換'], en: ['Long back, soft elbows', 'Swap hand positions'] },
      note: { zh: '手在把位 · 背拉長 · 手肘微彎 · 抬頭', en: 'HOODS · LONG BACK · SOFT ELBOWS · HEAD UP' },
      how: { zh: '坐在座墊上，腳踩踏板，雙手放在「把位」（剎車把外面包著橡膠的部分）。讓背部拉長，從臀部到肩膀接近一條直線，身體只向前傾一點點。手肘微彎、不要鎖死，肩膀放鬆、遠離耳朵，頸部放鬆，眼睛看前方。想要更低、更快，或下坡時，把手滑到「下把位」（彎把的下半部），背部仍然保持平直。騎的時候要不時換手的位置，讓雙手休息。車的尺寸要合身：你不應該覺得被拉得太開，或擠成一團。踩到最低點時，膝蓋仍然略微彎曲（約 25 到 35 度）。',
        en: 'Sit on the saddle with your feet on the pedals and your hands on the hoods — the rubber-covered bodies of the brake levers. Let your back lengthen so your hips and shoulders make a near-straight line, leaning forward only a little. Keep the elbows softly bent, never locked, the shoulders relaxed and away from the ears, the neck easy, and look ahead. When you want to be lower and faster, or on a descent, slide the hands down into the drops, the lower curves of the bar, keeping the back flat. Swap hand positions now and then to rest your hands. The bike must fit you: you should not feel overstretched or bunched up. At the bottom of the pedal stroke the knee is still slightly bent (about 25 to 35 degrees).' },
      mistakes: { zh: '手肘伸直鎖死；聳肩；腰部拱起或下塌；一直盯著前輪，脖子很吃力；整趟都用同一個手位；一直要伸長手去夠把手（表示車不合身，例如豎管太長）。', en: 'Locked, straight elbows; shrugged shoulders; a rounded or sagging lower back; staring at the front wheel so the neck strains; the same hand position all ride; always reaching for the bars (a sign the bike does not fit, for example a stem that is too long).' },
      practice: { zh: '在平坦安靜的路上，每個手位各騎 5 分鐘，逐項檢查：手肘軟、肩膀鬆、頭抬起。請朋友從側面拍影片看看。', en: 'On a flat, quiet road ride 5 minutes in each hand position and check: soft elbows, loose shoulders, head up. Ask a friend to film you from the side.' },
      use: { zh: '放鬆又能重複的姿勢讓你騎好幾個小時、隨時能轉向和煞車，也是本頁其他技巧的基礎。', en: 'A relaxed, repeatable position lets you ride for hours with steering and brakes always in reach, and it is the base for every other skill on this page.' },
      bars: [['穩定', 'Stability', 90], ['舒適', 'Comfort', 85], ['風阻', 'Aero', 70], ['控制', 'Control', 88]] },

    { id: 'pedal', n: 2, zh: '踩踏圓圈', py: 'The Pedal Stroke', en: 'The Pedal Stroke',
      type: { zh: '基礎', en: 'Basics' }, muscles: { zh: '股四頭肌、臀大肌、小腿', en: 'Quads, glutes, calves' },
      equip: { zh: '公路車', en: 'Road bike' }, dose: { zh: '5 分鐘輕鬆踩，專心感覺圓圈', en: '5 easy minutes thinking about the circle' },
      tags: { zh: ['想像時鐘', '放輕上升腳'], en: ['Think of a clock', 'Light rising foot'] },
      note: { zh: '1–5 點下踩 · 7–11 點放輕', en: 'DOWN 1–5 · LIGHT 7–11' },
      how: { zh: '把踩踏想成一個時鐘，12 點在最高處。最有力的是下踩，大約從 1 點到 5 點：力量要垂直壓在曲柄上，往前、往下推。在最低點附近（5 到 7 點）只要順著把腳帶過去。上升時（7 到 11 點）不要硬把踏板往上拉——研究顯示用力往上拉大多是迷思——只要讓那隻腳放輕，另一隻腳就不必推著它的重量走。過頂時（11 到 1 點）開始再往前推。兩支曲柄永遠相差 180 度，所以一隻腳往下時另一隻腳往上。沒有人能踩出完美的圓，所以目標是「順」，不是「完美」。',
        en: 'Think of the pedal stroke as a clock face with 12 at the top. The strong part is the downstroke, roughly 1 to 5 o\'clock: push forward and down at right angles to the crank. Around the bottom (5 to 7) just carry the foot on round. On the way up (7 to 11) do not try to yank the pedal up — research says pulling up is largely a myth — simply keep that foot light so the other leg is not pushing against its weight. Over the top (11 to 1) start pushing forward again. The two cranks are always 180 degrees apart, so one leg goes down while the other comes up. Nobody pedals perfect circles, so aim for smooth rather than perfect.' },
      mistakes: { zh: '太晚才用力（約 4 到 5 點），那裡的力量大多沿著曲柄浪費掉；把上升的踏板用力往上拉；過頂時腳「掉」下去而不是往前推。', en: 'Pushing hardest late in the downstroke (around 4 to 5 o\'clock), where much of the force is wasted along the crank; yanking the rising pedal up; letting the foot drop over the top instead of pushing forward.' },
      practice: { zh: '輕鬆騎 5 分鐘，心裡默念「過頂往前、前面往下、上來要輕」。也可以偶爾改變踩踏頻率，讓身體學到不同的協調。', en: 'Ride easy for 5 minutes saying to yourself "forward over the top, down in front, light on the way up". Vary your cadence now and then so the body learns different patterns.' },
      use: { zh: '順暢的踩踏浪費較少力氣，同樣的疲勞可以騎得更遠、更快。', en: 'A smooth stroke wastes less effort, so the same tiredness takes you further and faster.' },
      bars: [['效率', 'Efficiency', 88], ['流暢', 'Smoothness', 86], ['力量', 'Power', 80], ['節奏', 'Rhythm', 85]] },

    { id: 'climb', n: 3, zh: '離座上坡', py: 'Climbing Out of the Saddle', en: 'Climbing Out of the Saddle',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '腿、臀、核心、手臂', en: 'Legs, glutes, core, arms' },
      equip: { zh: '公路車', en: 'Road bike' }, dose: { zh: '每次站 10–30 秒，休息後再來', en: '10–30 s standing efforts with rests' },
      tags: { zh: ['需要時才站', '手臂接近伸直'], en: ['Stand only when needed', 'Arms nearly straight'] },
      note: { zh: '骨盆向前 · 手臂近伸直 · 體重壓踏板', en: 'PELVIS FORWARD · ARMS NEARLY STRAIGHT · WEIGHT ON PEDAL' },
      how: { zh: '穩定的速度坐著騎就好，站起來比較耗力；需要更多力量，或節奏改變時才站起來。站起來時身體向前，把骨盆推向前、放在踏板上方，讓體重落在踏板上。手臂接近伸直，讓體重靠在把手上，不要用力拉；手肘和肩膀放鬆，背部挺直、胸口打開才好呼吸。讓體重隨著每一次下踩落到踏板上；一開始節奏可能顛簸，練習後會變順。車身會在你下方左右輕輕搖擺（從側面看不到）。坡度變緩就坐回座墊。',
        en: 'A steady pace is fine seated; standing costs more effort, so stand when you need more power or the pace changes. To stand, move your body forward, push the pelvis forward over the pedals and let your weight come onto them. Keep the arms nearly straight with your weight resting on the bars rather than pulling hard, the elbows and shoulders relaxed, the back straight and the chest open so you can breathe. Let your body weight fall onto each pedal as it goes down; the rhythm may feel choppy at first but smooths out with practice. The bike rocks gently from side to side beneath you (you cannot see it from the side). Sit back down when the road eases.' },
      mistakes: { zh: '用力拉把手；手肘、肩膀緊繃；整段坡都站著騎；駝背、胸口縮起來。', en: 'Pulling hard on the bars; tense elbows and shoulders; standing for the whole climb; a hunched back with a closed chest.' },
      practice: { zh: '在緩坡上輪流做：坐著踩 10 下、站著踩 10 下，重複幾次；專心感覺體重落在每一個踏板上，手臂維持接近伸直。', en: 'On a gentle hill alternate 10 seated strokes with 10 standing strokes, a few times, feeling your weight drop onto each pedal and keeping the arms nearly straight.' },
      use: { zh: '站起來可以在短而陡的地方或節奏改變時加上力量，然後坐回去恢復體力。', en: 'Standing lets you add power on a short steep bit or a change of pace, then you sit back down and recover.' },
      bars: [['爆發力', 'Power', 85], ['平衡', 'Balance', 80], ['節奏', 'Rhythm', 80], ['控制', 'Control', 82]] },

    { id: 'corner', n: 4, zh: '過彎', py: 'Cornering', en: 'Cornering',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '核心、腿（外側腳）、手臂', en: 'Core, legs (outside foot), arms' },
      equip: { zh: '公路車、安全帽', en: 'Road bike, helmet' }, dose: { zh: '在空地練 10 次彎，慢慢加速', en: '10 bends in an empty space, building speed slowly' },
      tags: { zh: ['進彎前煞車', '外側腳往下壓'], en: ['Brake before the bend', 'Outside foot down'] },
      note: { zh: '先煞車 · 不踩踏 · 內側腳高 · 看出口', en: 'BRAKE FIRST · COAST · INSIDE PEDAL UP · LOOK THROUGH' },
      how: { zh: '進彎前先減速，趁車身還直立、在直線上時輕柔、平順地煞車，不要猛抓前煞或鎖死後輪。進彎時停止踩踏，內側踏板保持在上面，免得踏板碰到地面，外側踏板往下壓（左彎時外側是右腳，也就是你在這裡看到的近側腳）。眼睛看你想走的路線，不要看前輪或障礙物——車子會跟著你的視線走。主要靠身體和車身的傾斜來轉彎，不是猛轉把手；速度越快傾斜越多，但不能多到輪胎抓不住地。走一條寬而順的線，出彎時再開始踩踏。右上角的小地圖顯示每一步發生在哪裡。',
        en: 'Slow down before the bend, while the bike is still upright and going straight: brake smoothly and lightly, without grabbing the front brake or locking the rear wheel. In the bend stop pedalling and keep the inside pedal up so it cannot hit the ground, pressing down on the outside pedal (in a left-hand bend that is the right foot — the near foot you see here). Look along the line you want to ride, not at the front wheel or a hazard: the bike tends to follow your eyes. Steer mainly by leaning your body and the bike rather than turning the bars; lean more at higher speed, but never so far that the tyres lose grip. Use a wide, smooth line and start pedalling again as you come out. The little map shows where each step happens.' },
      mistakes: { zh: '在彎道中間才猛煞車；內側踏板放低而刮到地面；盯著路邊或障礙物；急轉把手而不是傾斜；上半身僵硬。', en: 'Braking hard in the middle of the bend; letting the inside pedal drop and scrape; staring at the kerb or a hazard; turning the bars sharply instead of leaning; a stiff upper body.' },
      practice: { zh: '在空曠的停車場，用走路般的速度騎寬而緩的彎：先煞車、不踩踏、外側腳壓、眼睛看出口。分好幾次慢慢加快。', en: 'In an empty car park ride wide, gentle curves at walking pace: brake first, coast, press the outside foot, eyes on the exit. Build up speed slowly over several sessions.' },
      use: { zh: '好的過彎讓你在隊伍裡更安全，也能帶著速度通過每一個彎。', en: 'Good cornering keeps you safe in a group and lets you carry speed through every bend.' },
      bars: [['控制', 'Control', 90], ['視線', 'Vision', 88], ['平衡', 'Balance', 85], ['安全', 'Safety', 92]] },

    { id: 'sprint', n: 5, zh: '場地起跑', py: 'Track Sprint Start', en: 'Track Sprint Start',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '臀、腿、核心、手臂', en: 'Glutes, legs, core, arms' },
      equip: { zh: '場地車（固定齒輪、沒有煞車）、安全帽', en: 'Track bike (fixed gear, no brakes), helmet' }, dose: { zh: '6–8 次起跑，每次充分休息', en: '6–8 starts with full rest between' },
      tags: { zh: ['握緊、手腕平直', '第一腳最重要'], en: ['Firm grip, straight wrists', 'First stroke counts'] },
      note: { zh: '下把位 · 穩定 · 聽訊號 · 第一腳用力', en: 'DROPS · STEADY · LISTEN · HARD FIRST STROKE' },
      how: { zh: '場地車只有一個固定齒輪、沒有煞車，必須靠放慢踩踏來減速。起跑時雙手握在下把位，握緊、手腕保持平直；肩膀、髖部和核心保持穩定，力量才不會浪費。每位選手可以選自己的起始曲柄位置，這裡把前腳放在大約 2 點（這是示範的假設）。訊號之前吸一口氣，專心聽電子起跑訊號。訊號一響，前腳用力踩下第一腳——研究顯示第一腳的力量與起跑最初幾公尺的速度關係很大（只研究了兩位車手，僅供參考）——臀部往上往前，上半身保持穩定，接著踩第二、第三腳，一路加速。',
        en: 'A track bike has one fixed gear and no brakes, so a rider slows down by easing the pedals. For the start, put your hands in the drops with a firm grip and straight wrists, and keep the shoulders, hips and core steady so no power is lost. Each rider chooses their own starting crank position; here the front foot starts at about 2 o\'clock (our assumption for the demonstration). Take a breath before the signal and listen for the electronic start signal. When it goes, drive hard through the front pedal — a study found the power of the first stroke is strongly linked to speed over the first few metres (only two riders, so a guide, not a rule) — let the hips rise and drive forward, keep the upper body steady, and carry straight on into the second and third strokes.' },
      mistakes: { zh: '手在下把位太高、手腕彎曲或放鬆（會削弱起跑）；上半身晃動讓力量流失；對訊號反應太慢或搶跑；憋氣。', en: 'Hands too high in the drops with bent or floppy wrists (this weakens the start); a wobbling upper body that wastes power; reacting late to the signal or going early; holding your breath.' },
      practice: { zh: '在安全的平地或賽車館、由教練陪同，做 6 到 8 次起跑，每次充分休息，每次準備都一樣；也可以播放倒數錄音練習反應。', en: 'On safe flat ground or a velodrome with a coach, do 6 to 8 starts with full rest, repeating the same set-up each time; play a recording of the countdown to train your reaction.' },
      use: { zh: '任何從靜止開始的項目，都要靠快速、每次都一樣的起跑。', en: 'Every standing-start event rewards a quick start that is the same every time.' },
      bars: [['爆發力', 'Power', 92], ['反應', 'Reaction', 88], ['穩定', 'Steadiness', 86], ['一致性', 'Consistency', 85]] },

    { id: 'mtb', n: 6, zh: '越野下坡姿勢', py: 'MTB Descent Position', en: 'MTB Descent Position',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '腿、核心、手臂、背', en: 'Legs, core, arms, back' },
      equip: { zh: '越野車（山地車）、安全帽、手套', en: 'Mountain bike, helmet, gloves' }, dose: { zh: '在緩坡練 10 次，再慢慢找崎嶇的路', en: '10 runs on a gentle slope, then rougher ground slowly' },
      tags: { zh: ['臀部往後', '手肘彎起'], en: ['Hips back', 'Elbows bent and raised'] },
      note: { zh: '曲柄水平 · 臀部後 · 手肘彎 · 一指煞車', en: 'CRANKS LEVEL · HIPS BACK · ELBOWS BENT' },
      how: { zh: '在陡峭或崎嶇的下坡，進入「攻擊姿勢」：曲柄水平，每隻腳的腳掌中段在踏板軸上方或稍前一點，腳跟壓低，膝蓋微彎。臀部往後，坐到後輪上方；手肘彎曲並抬起，讓手臂能吸收顛簸、控制方向；下巴抬起，看前方的路，不要看前輪。每邊用一根手指放在煞車把上，需要時能立刻減速；手放輕，讓車子在你下方移動，而你的身體保持穩定。奧運的越野項目是越野賽（cross-country）。',
        en: 'On a steep or rough descent, get into the attack position: cranks level, the ball of each foot over or just ahead of the pedal axle, heels dropped, knees slightly bent. Move the hips back over the rear wheel, keep the elbows bent and raised so the arms can soak up bumps and steer, and keep your chin up looking down the trail, not at the front wheel. Rest one finger on each brake lever so you can slow quickly, and keep the hands light so the bike can move beneath you while your body stays calm. The Olympic mountain-bike event is cross-country.' },
      mistakes: { zh: '臀部留在前面（靠近把手）；手臂和腿僵直，讓車子把你彈起來；盯著前輪；手上沒有一根手指預備在煞車上。', en: 'Hips left forward over the bars; stiff straight arms and legs so the bike bucks you about; staring at the front wheel; no finger ready on the brake.' },
      practice: { zh: '先在平緩的草地斜坡，慢慢滾下去，體會彎曲和伸直手臂與腿時車子在你下方移動；再慢慢嘗試有些起伏的路段。', en: 'On a gentle grassy slope roll down slowly in the position, bending and straightening arms and legs to feel the bike move beneath you; then try a slightly bumpy section at walking pace.' },
      use: { zh: '這個姿勢讓你保持平衡，隨時能煞車和轉向，手腳也有空間活動。', en: 'The position keeps you balanced, ready to brake and steer, with room for your arms and legs to work.' },
      bars: [['平衡', 'Balance', 90], ['控制', 'Control', 88], ['吸震', 'Absorbing bumps', 85], ['視線', 'Vision', 80]] },

    { id: 'bmx', n: 7, zh: 'BMX 起閘', py: 'BMX Gate Start', en: 'BMX Gate Start',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '腿、臀、手臂、核心', en: 'Legs, glutes, arms, core' },
      equip: { zh: 'BMX 競速車（20 吋輪、單一齒輪）、全罩安全帽', en: 'BMX race bike (20-inch wheels, one gear), full-face helmet' }, dose: { zh: '在專用場地、教練陪同，每次 6–8 次起閘', en: '6–8 gate starts per session, on a proper track with a coach' },
      tags: { zh: ['前輪貼著閘', '手臂推身體向前'], en: ['Wheel on the gate', 'Arms push the body forward'] },
      note: { zh: '前輪貼閘 · 站穩 · 聽「看閘」 · 全力出發', en: 'WHEEL ON GATE · BALANCE · WATCH THE GATE · GO' },
      how: { zh: 'BMX 競速每組最多 8 位選手排在起跑閘後面，前輪必須貼著起跑閘、著地、不動（UCI 規則第 6.1.044 條）。等待時雙手輕握：握得太緊會浪費力氣、讓反應變慢。站起來、雙腿微彎，前輪繼續頂著閘幫助平衡，把曲柄停在能立刻出力的角度。起跑聲音依序喊「各位選手，隨機起跑」、「選手準備」、「注意起跑閘」，閘會在無法預測的時間落下，一落下就反應。然後盡全力踩：手臂把身體往前推，前輪才不會抬太高；前 3 腳最重要，力量要平順地從前腳交給第二腳。比賽時必須戴全罩安全帽（帽簷至少 10 公分），帽帶扣好。',
        en: 'In BMX racing up to eight riders line up behind a starting gate, with the front wheel against the gate, on the ground and still (UCI rule 6.1.044). Wait with loose hands: gripping hard wastes energy and slows your reaction. Stand up with the legs semi-bent, keep pressing the front wheel on the gate for balance, and set the cranks at an angle you can push from at once. The start call goes "OK riders, random start", "Riders ready", "Watch the gate", and the gate falls at a moment you cannot predict, so react the instant it goes. Then pedal as hard as you can: the arms push the body forward so the front wheel does not lift too high, the first three crank strokes matter most, and the power is handed smoothly from the front pedal to the second one. A full-face helmet with a visor of at least 10 cm is compulsory, strap fastened.' },
      mistakes: { zh: '閘落下之前就撞向閘；手握得太緊；用力把把手往上拉，讓前輪抬起來而停住；肌肉緊繃，反應變慢。', en: 'Leaning into or hitting the gate before it falls; gripping the bars tightly; yanking the bars up so the front wheel lifts and the start stalls; tense muscles that slow your reaction.' },
      practice: { zh: '在專用 BMX 場地、教練陪同，穿戴全罩安全帽：先練站姿和前 3 腳，再加入起跑聲音的錄音。', en: 'On a proper BMX track with a coach and a full-face helmet: practise the set position and the first three strokes, then add a recording of the start call.' },
      use: { zh: '每一場比賽都從起跑閘開始，所以起閘是每位 BMX 選手都要練的基本功。', en: 'Every heat begins at the gate, so the gate start is a basic skill every BMX racer practises.' },
      bars: [['爆發力', 'Power', 92], ['反應', 'Reaction', 90], ['平衡', 'Balance', 84], ['協調', 'Coordination', 82]] }
  ];

  w.CYCLING = { LIST: LIST, makeClip: makeClip, _lib: { ROAD: ROAD, TRACK: TRACK, MTB: MTB, BMX: BMX, pose: pose, K0: K0 } };
})(window);
