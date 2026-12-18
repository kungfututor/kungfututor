/* Triathlon (Olympic) — 6 lessons: swim sighting, Transition 1 (run with the bike, mount line, mount), the bike leg in a draft-legal group,
 * Transition 2 (dismount line, push the bike to the rack), running off the bike, and the mixed-relay exchange.
 * Olympic triathlon: individual race 1.5 km swim / 40 km bike / 10 km run; the mixed team relay is four athletes (two women, two men), each doing a
 * short swim, bike and run. (Team GB "Explained: Olympic triathlon"; triathlon.org Mixed Relay page.)
 *
 * SOURCES OPENED (every rule number / technique point below comes from one of these; technique wording is our own):
 *  World Triathlon  "Competition Rules", 16 April 2024 edition (PDF from cms.triathlon.org, 208 pages; newer editions exist — check the latest) —
 *       7.1 Transition: (a) helmet, (i) no cycling inside the transition area, (j) mount after the mount line with one complete foot on the ground,
 *       (k) cycling out instead of mounting = disqualified, (l) dismount before the dismount line with one complete foot on the ground, (m) no attempt
 *       to dismount = disqualified, (n) the bike is pushed only by the hands in the transition area, (o) a lost shoe in mounting / dismounting is not
 *       penalised, (s) helmet securely fastened from taking the bike off the rack until the bike is racked and let go after the bike leg, (e) do not discard
 *       the swim cap between swim exit and transition;  5.2 f) Elite, U23, Junior and Youth draft-legal races: only traditional plugged drop handlebars,
 *       no clip-ons, no bottles on the bars;  5.5 drafting: team relay and Elite are draft-legal; in draft-legal races it is forbidden to draft off an athlete
 *       of the other gender or in a different lap;  5.8 riding positions: the only points of support are the feet on the pedals, the hands on the handlebars and
 *       the seat on the saddle;  16.2 mixed relay time is continuous;  16.10 relay exchange: inside the 15 m exchange zone, the incoming athlete's hand
 *       contacts the body of the outgoing athlete; an unintentional exchange outside the zone is a 10 s penalty, an intentional one disqualification, an incomplete
 *       one disqualification; the next athletes wait in a pre-exchange area until the Technical Official tells them to enter the zone.
 *  Team GB "Explained: Olympic triathlon" and triathlon.org "Mixed Relay" page — the formats and distances (mixed relay about 300 m swim, about 7 km bike, about 2 km
 *       run, "representative" distances that vary by venue).
 *  Supertri "How to sight in open water" — lift the whole head or only the eyes, time it with the pull, how often depends on the conditions.
 *  thetriathlete.co.uk "crocodile eyes" sighting — press the forehead forward so only the eyes clear the water, mouth below the surface, long neck, every 4 to 8 strokes.
 *  Run-Motion triathlon transition (T1 / T2) article — jog out with the helmet on before touching the bike; rack the bike, helmet off last; heavy legs, run the first 500-1000 m
 *       slightly slower.   Trizone "flying mount" — jog holding the saddle, grip both bars, practise slowly (the flying mount is NOT drawn; the standing mount is).
 *  Active.com "5 tips for running off the bike" — short quick steps until the legs feel lighter, then a normal stride; brick sessions.
 *  Canyon "Perfect road bike riding position" and BikeRadar "Road bike position" — the road riding position and the drops (also used on the Cycling page).
 * NOT claimed: how a bike hangs on a rack (not drawn), the exact gap in a pack (no number given), the flying mount, a "correct" cadence number, the wetsuit rules.
 * ASSUMPTIONS (marked in the report): the foot's slight toes-down / toes-up swing on the pedal, wrist angles on the bars, the shape of the hands in the jog, the stride length and
 *  cadence of the jog and the run (chosen to look natural, not measured), the orange buoy and the yellow swim cap (illustration), the mount sequence being drawn beside the saddle.
 * Scale: 0.0095 m per figure unit; wheel 70.8 units = 67 cm.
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
      ck: Math.cos(ph), sk: Math.sin(ph), bx: Kb.ox, by: Kb.oy, bth: th, s: o.s || 0, gt: o.gt || 0, vc: o.vc || 0, prg: 0, br: 0, hm: o.hm == null ? 1 : o.hm, pdN: an.f, pdF: af.f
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
    var fN = p.pdN != null ? p.pdN : p.ftN + th, fF = p.pdF != null ? p.pdF : p.ftF + th;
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

  /* ---------- helmet / swim cap ---------- */
  function helmetSvg(J, c, kind, tilt) {
    var hd = J.head, hr = KF.DIM.head * c.scale, u, f, pts = [], a, a1 = 78, col = '#D92D20';
    if (kind === 'cap') {                       // a swim cap on a face-down head: f = where the face points (screen), u = the crown
      var fa = tilt * D2R; f = V(Math.cos(fa), Math.sin(fa)); u = V(f.y, -f.x); col = '#F5B335'; a1 = 100;
    } else {
      var sh = J.sh, dx = hd.x - sh.x, dy = hd.y - sh.y, L = Math.sqrt(dx * dx + dy * dy) || 1;
      u = V(dx / L, dy / L); f = V(-u.y, u.x);
    }
    function at(deg, r) { var q = deg * D2R; return V(hd.x + r * (u.x * Math.cos(q) + f.x * Math.sin(q)), hd.y + r * (u.y * Math.cos(q) + f.y * Math.sin(q))); }
    for (a = -105; a <= a1; a += 15) pts.push(at(a, hr + 1.8));
    return S.poly(pts.concat([pts[0]]), '#191D28', 1.3, col);
  }
  /* a second athlete drawn in grey behind the main one */
  function other(p, c) {
    var J = KF.solve(p, { groundY: c.gy, scale: c.scale, cx: CX });
    return { svg: KF.mannequin(J, p, c.scale, KF.PAL.far, KF.PAL.farDark, true), J: J };
  }
  function endHold(fr, hold, c) { var last = fr[fr.length - 1].p; fr.push({ d: hold, p: last, c: c, e: 'lin' }); fr.push({ d: 1, p: last, e: 'lin' }); return fr; }

  /* ---------- the water (a pale tint under a surface line, drawn over the swimmer) ---------- */
  var YS = 148, TINT = '#6FB1E8', LINE = '#2F7BD8';
  function waterSvg(c, s) {
    var sc = c.scale, gy = c.gy, y = gy + (YS - gy) * sc, pts = [], i, back = '', bottom = gy + 44 * sc;
    function sx(x) { return CX + (x - CX) * sc; }
    for (i = 0; i <= 42; i++) { var xx = -10 + 440 * i / 42; pts.push({ x: xx, y: y + 1.1 * Math.sin(xx * 0.06 + s * 0.09) }); }
    var poly = pts.concat([{ x: 430, y: bottom }, { x: -10, y: bottom }]);
    for (i = 0; i < 9; i++) {
      var px = ((i * 53 + 17 - s * sc) % 470 + 470) % 470 - 25, py = y + 14 + (i % 4) * 11 + (i % 3) * 3;
      back += S.line({ x: px, y: py }, { x: px + 16 + (i % 3) * 6, y: py }, '#BCD9F2', 1.4);
    }
    return { back: back, front: S.poly(poly, 'none', 0, TINT, ' fill-opacity="0.30"') + S.poly(pts, LINE, 1.8) };
  }

  /* ---------- running / jogging gait (hips and ankles in world coordinates) ---------- */
  var TY = G - 3;                                  // a foot flat on the ground: its ankle / toe line is 3 units above the floor
  function footAt(u, a, lift) {                    // u = phase of that foot (0 = touchdown); returns the toe offset from the hip, its lift, the foot angle
    u -= Math.floor(u);
    var q, e;
    if (u < 0.5) { q = u / 0.5; return { dx: a - 2 * a * q, up: 0, f: q < 0.6 ? 86 + 4 * q / 0.6 : 90 - 40 * Math.pow((q - 0.6) / 0.4, 1.5) }; }
    q = (u - 0.5) / 0.5; e = q * q * (3 - 2 * q);
    return { dx: -a + 2 * a * e, up: lift * Math.pow(Math.sin(Math.PI * q), 0.9), f: 50 + 36 * e };
  }
  function fkArm(sh, su, sl) { var e = { x: sh.x + 30 * Math.sin(su * D2R), y: sh.y + 30 * Math.cos(su * D2R) }; return { x: e.x + 28 * Math.sin(sl * D2R), y: e.y + 28 * Math.cos(sl * D2R) }; }
  /* o: u (phase of the near foot), hx, H (hip height), a (half step), lift, t (lean), h (head), sw (arm swing, degrees), el (elbow bend), sp (feet apart when standing), hN / hF (hand targets, else the arms swing) */
  function runPose(o) {
    var u = o.u || 0, a = o.a == null ? 26 : o.a, lift = o.lift == null ? 9 : o.lift, t = o.t == null ? 10 : o.t, sp = o.sp || 0;
    var hy = G - o.H + 1.5 * Math.cos(4 * Math.PI * (u - 0.25)) * Math.min(1, a / 10);
    var sh = V(o.hx + 58 * Math.sin(t * D2R), hy - 58 * Math.cos(t * D2R));
    var fn = footAt(u, a, lift), ff = footAt(u + 0.5, a, lift), sw = o.sw == null ? 38 : o.sw, el = o.el == null ? 72 : o.el;
    function ankle(fo, dx) { var tx = o.hx + fo.dx + dx, ty = TY - fo.up; return { x: tx - 10 * Math.sin(fo.f * D2R), y: ty - 10 * Math.cos(fo.f * D2R) }; }
    var suN = 8 - sw * Math.cos(2 * Math.PI * u), suF = 8 + sw * Math.cos(2 * Math.PI * u);
    var hN = o.hN ? V(o.hN[0], o.hN[1]) : fkArm(sh, suN, suN + el), hF = o.hF ? V(o.hF[0], o.hF[1]) : fkArm(sh, suF, suF + el);
    return {
      x: o.hx, y: hy, t: t, h: o.h == null ? -4 : o.h, su: 0, sl: 0, fu: 0, fl: 0, tu: 0, tl: 0, bu: 0, bl: 0, kbN: 1, kbF: 1,
      hN: hN, hF: hF, fN: ankle(fn, sp), fF: ankle(ff, -sp), ftN: fn.f, ftF: ff.f,
      hsN: o.hsN || 'relaxed', hsF: o.hsF || 'relaxed', wN: o.wN || 0, wF: o.wF || 0, s: o.s || 0
    };
  }
  /* the bike keys for a rider who is NOT riding (the bike stands or is pushed); pedals level */
  function bikeKeys(B, K, ph, s, hm) {
    var r = (ph == null ? 90 : ph) * D2R;
    return { bx: K.ox, by: K.oy, bth: K.th, ck: Math.cos(r), sk: Math.sin(r), pdN: 90, pdF: 90, gt: 0, vc: 0, prg: 0, br: 0, hm: hm == null ? 1 : hm, s: s || 0 };
  }
  function lineSvg(c, sx, label) {               // a white line across the lane (mount / dismount line), sx = screen x in figure units
    var x = CX + (sx - CX) * c.scale, y = c.gy;
    return S.rect(x - 2.5, y - 1, 5, 6, '#FFFFFF', '#191D28', 1.2) + S.rect(x - 28, y + 7, 56, 12, '#FFFFFF', 'none', 0) + S.text(x, y + 16, label, { size: 8, anchor: 'middle', weight: 600 });
  }

  /* =====================  1. SWIM SIGHTING  ===================== */
  var T_FS = [[0.00, 100, 88], [0.07, 92, 90], [0.17, 60, 62], [0.30, 35, 55], [0.42, -30, -10], [0.52, -80, -60],
    [0.57, -112, -92], [0.68, -170, -120], [0.80, -215, -160], [0.92, -245, -215], [1.00, -260, -272]];
  function tab(T, ph) {
    ph = ph - Math.floor(ph);
    for (var i = 1; i < T.length; i++) if (ph <= T[i][0]) { var a = T[i - 1], b = T[i], k = (ph - a[0]) / (b[0] - a[0]); return { su: a[1] + (b[1] - a[1]) * k, sl: a[2] + (b[2] - a[2]) * k }; }
    return { su: T[T.length - 1][1], sl: T[T.length - 1][2] };
  }
  function tabU(T, x, drift) { var n = Math.floor(x + 1e-9), r = tab(T, x - n); return { su: r.su + drift * n, sl: r.sl + drift * n }; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function flutter(th) { var u = Math.sin(th), flex = cl(9 + 8 * Math.sin(th + 0.9), 2, 24), tu = -(88 + 9 * u); return { tu: tu, tl: tu - flex }; }
  var SW_N = 24;
  function swimPose(k, sight) {
    var ph = k / SW_N, A = tabU(T_FS, ph, -360), B = tabU(T_FS, ph + 0.5, -360), th = 2 * Math.PI * 3 * ph, a = flutter(th), b = flutter(th + Math.PI);
    var recN = (ph % 1) >= 0.55, recF = ((ph + 0.5) % 1) >= 0.55;
    function wr(sl, on) { return on ? -cl(sl * 0.5, -25, 25) : 0; }
    return {
      x: 212, y: 152, t: 88, h: 10 - 44 * sight, su: A.su, sl: A.sl, fu: B.su, fl: B.sl, tu: a.tu, tl: a.tl, bu: b.tu, bl: b.tl, ftN: a.tl + 40, ftF: b.tl + 40,
      hsN: recN ? 'relaxed' : 'blade', hsF: recF ? 'relaxed' : 'blade', wN: wr(A.sl, recN), wF: wr(B.sl, recF), s: k * 100 / SW_N, sg: sight
    };
  }
  function sightClip() {
    var F = [], i, caps = {
      0: cap('游自由式，臉朝下；目標（浮標）在前方遠處', 'Swimming front crawl, face down; the buoy is the target far ahead'),
      6: cap('要看方向時，在划水的同時把眼睛抬起來（可以抬整個頭，或只抬眼睛）', 'To check your line, lift your eyes as you stroke — you can lift the whole head or just the eyes'),
      9: cap('只露出眼睛最省力：額頭往前頂、嘴巴留在水面下、頸部保持長', 'Eyes-only is the least tiring: press the forehead forward, keep the mouth under the water, neck long'),
      13: cap('看完立刻把臉放回水裡，繼續划；抬頭時間要和划水配合', 'Face straight back into the water and keep stroking — time the look with the pull'),
      19: cap('看的次數依水況而定（浪、水流、能見度）；例如每 4 到 8 次划水看一次', 'How often depends on the conditions (waves, current, visibility) — for example once every 4 to 8 strokes')
    };
    for (i = 0; i < SW_N; i++) {
      var sg = i >= 5 && i <= 12 ? Math.sin(Math.PI * (i - 5) / 7) : 0;
      F.push({ d: 85, e: 'lin', p: swimPose(i, sg), c: caps[i] });
    }
    var last = swimPose(SW_N, 0); last.s = 100; F.push({ d: 1, e: 'lin', p: last });
    return { frames: F, advance: 100 };
  }

  /* =====================  2. T1 (run with the bike, mount line, mount)  ===================== */
  function mountSet() {
    var B = ROAD, K = K0(B, 0, 200), bx = K.ox;
    var SD = W(K, V(B.post.x + 3, B.post.y - 6)), TP = W(K, B.tops), HD = W(K, B.hood);
    function standing(hx, hy, t, nx, fx, o) {      // both feet flat on the ground, toes at nx / fx
      var p = runPose(m({ u: 0.25, hx: hx, H: G - hy, a: 0, lift: 0, t: t, sw: 0 }, o || {}));
      p.fN = V(nx - 10, TY); p.fF = V(fx - 10, TY); p.ftN = 90; p.ftF = 90; p.y = hy; return p;
    }
    var hy0 = 135, hx0 = bx - 42;
    var stand1 = standing(hx0, hy0, 14, hx0 + 12, hx0 - 6, { hN: [SD.x, SD.y], hF: [hx0 + 8, hy0 + 2], hsN: 'grip' });
    var stand2 = standing(bx + 5, 138, 22, bx + 22, bx + 4, { hN: [TP.x, TP.y], hF: [HD.x, HD.y], hsN: 'grip', hsF: 'grip' });
    var lift = standing(bx + 3, 136, 24, bx + 20, bx + 4, { hN: [TP.x, TP.y], hF: [HD.x, HD.y], hsN: 'grip', hsF: 'grip' });
    lift.fN = V(bx - 34, 118); lift.ftN = 55;
    var over1 = standing(bx - 8, 128, 36, bx + 20, bx + 4, { hN: [TP.x, TP.y], hF: [HD.x, HD.y], hsN: 'grip', hsF: 'grip' });
    over1.fN = V(bx - 46, 113); over1.ftN = 40;
    var over2 = standing(bx - 16, 120, 46, bx + 20, bx + 4, { hN: [HD.x, HD.y], hF: [HD.x, HD.y], hsN: 'grip', hsF: 'grip' });
    over2.fN = V(bx - 30, 150); over2.ftN = 60; over2.fF = V(bx + 8, 200); over2.ftF = 85;
    return { B: B, K: K, SD: SD, stand1: stand1, stand2: stand2, lift: lift, over1: over1, over2: over2, hx0: hx0 };
  }
  function t1Clip() {
    var M = mountSet(), B = M.B, K = M.K, fr = [], sAcc = 0, i, hx = M.hx0, SD = M.SD;
    function add(p, d, s, c) { var q = { d: d, e: 'lin', p: m(p, bikeKeys(B, K, 90, s)) }; if (c) q.c = c; fr.push(q); }
    for (i = 0; i < 8; i++) {
      add(runPose({ u: i / 8, hx: hx, H: 79, a: 26, lift: 9, t: 12, hN: [SD.x, SD.y], hsN: 'grip' }), 105, sAcc,
        i === 0 ? cap('跑向上車線，用手推著車（只准用手推）；安全帽從取車那一刻起就要扣好', 'Run to the mount line, pushing the bike by hand only; the helmet is fastened from the moment you take the bike off the rack') : null);
      sAcc += 13;
    }
    for (i = 0; i < 3; i++) { add(runPose({ u: 0.0 + i * 0.12, hx: hx, H: 81 + i, a: 20 - i * 6, lift: 6 - i * 2, t: 10, sw: 20, hN: [SD.x, SD.y], hsN: 'grip' }), 150, sAcc, null); sAcc += 8 - i * 2; }
    var sStop = sAcc;
    add(M.stand1, 700, sStop, cap('過了上車線再停：至少要有一隻腳完整地踩在線後的地面上', 'Stop after the mount line: one complete foot must be on the ground past the line'));
    add(M.stand2, 650, sStop, cap('走到車前，雙手握住把手', 'Step up beside the bike and take hold of the bars'));
    add(M.lift, 500, sStop, cap('一腳抬起，往後準備跨過座墊', 'Lift one leg, swinging it back over the saddle'));
    add(M.over1, 450, sStop, null);
    add(M.over2, 450, sStop, cap('腿過了座墊，臀部坐下，雙腳找到踏板', 'The leg clears the saddle; sit down and find the pedals'));
    var seat = function (ph, s) { return pose(B, K, { hip: [B.hipSeat.x, B.hipSeat.y], t: 52, h: -26, hN: 'hoods', hF: 'hoods', ph: ph, s: s, wN: -8, wF: -8 }); };
    fr.push({ d: 500, e: 'lin', p: seat(60, sStop), c: cap('坐在座墊上、腳踩踏板、手握把手，才開始騎（不可以在轉換區裡騎）', 'Seated, feet on the pedals, hands on the bars — only then ride off (no riding inside the transition area)') });
    for (i = 1; i <= 8; i++) { sAcc += 4 + i * 2; fr.push({ d: 110, e: 'lin', p: seat(60 + 40 * i, sAcc) }); }
    fr.push({ d: 1, e: 'lin', p: seat(60 + 40 * 8, sAcc) });
    return { frames: fr, advance: 0, B: B, K: K, line: { sStop: sStop, x0: M.hx0 - 38, zh: '上車線', en: 'MOUNT LINE' } };
  }

  /* =====================  3. THE BIKE LEG (draft-legal group)  ===================== */
  function bikeClip() {
    var B = ROAD, K = K0(B, 0, 105), K2 = K0(B, 0, 105 + 198), fr = [], i, N = 18;
    var base = { hip: [B.hipSeat.x, B.hipSeat.y], t: 52, h: -26, hN: 'hoods', hF: 'hoods', wN: -8, wF: -8 };
    var drops = { hip: [B.hipSeat.x + 2, B.hipSeat.y + 0.5], t: 71, h: -46, hN: 'drops', hF: 'drops', wN: -12, wF: -12 };
    var caps = {
      0: cap('世界鐵人三項規則：菁英、U23、青年組（不得吸風）的比賽只准用傳統彎把，兩端要塞住，不可加裝休息把或水壺', 'World Triathlon rules for Elite, U23, Junior and Youth draft-legal races: traditional drop bars only, plugged — no clip-ons or bottle holders on the bars'),
      4: cap('只有三個支撐點：腳在踏板上、手在把手上、屁股在座墊上', 'The only points of support: feet on the pedals, hands on the handlebars, seat on the saddle'),
      8: cap('安全帽一直扣好，直到把車掛回架子、放手之後才能解開', 'The helmet stays fastened until the bike is back on the rack and you have let go'),
      12: cap('可吸風的比賽（團體接力、菁英組等）可以跟在別人後面騎，但不可吸異性選手或不同圈選手的風', 'In draft-legal races (team relay, Elite and so on) you may ride behind another athlete — but never draft off an athlete of the other gender or in a different lap'),
      15: cap('手可以換到下把位，讓身體更低、更快（仍然是手在把手上）', 'Hands can drop to the drops for a lower, faster position — still hands on the bars')
    };
    for (i = 0; i < N; i++) {
      var k = i < 12 ? 0 : i < 15 ? ss((i - 12) / 3) : i < 17 ? 1 : 1 - ss((i - 17) / 1);
      var st = m(lerpSt(m(base), m(drops), k), { ph: 20 * i, s: 130 * i / N });
      var p = pose(B, K, st), p2 = pose(B, K2, m(base, { ph: 20 * i + 90, s: 130 * i / N, hip: [B.hipSeat.x, B.hipSeat.y], t: 62, h: -38, hN: 'drops', hF: 'drops', wN: -12, wF: -12 }));
      fr.push({ d: 130, e: 'lin', p: p, c: caps[i], _p2: p2 });
    }
    // the second rider's keys ride along as numbers (prefix r_) so the tween carries them
    fr.forEach(function (f) { var p2 = f._p2; delete f._p2; for (var key in p2) { var v = p2[key]; if (typeof v === 'number') f.p['r_' + key] = v; else if (v && typeof v === 'object') { f.p['r_' + key + '_x'] = v.x; f.p['r_' + key + '_y'] = v.y; } } });
    return { frames: fr, advance: 130, B: B, K: K, K2: K2, pack: true };
  }
  function unpackRider(p) {
    var q = {}, key, v;
    for (key in p) if (key.indexOf('r_') === 0) q[key.slice(2)] = p[key];
    var o = {};
    ['hN', 'hF', 'fN', 'fF'].forEach(function (nm) { o[nm] = V(q[nm + '_x'], q[nm + '_y']); delete q[nm + '_x']; delete q[nm + '_y']; });
    for (key in q) o[key] = q[key];
    o.hsN = 'grip'; o.hsF = 'grip';
    return o;
  }

  /* =====================  4. T2 (dismount line, push the bike, rack)  ===================== */
  function t2Clip() {
    var M = mountSet(), B = M.B, K = M.K, fr = [], sAcc = 0, i, hx = M.hx0, SD = M.SD;
    var seat = function (ph, s) { return pose(B, K, { hip: [B.hipSeat.x, B.hipSeat.y], t: 52, h: -26, hN: 'hoods', hF: 'hoods', ph: ph, s: s, wN: -8, wF: -8 }); };
    fr.push({ d: 130, e: 'lin', p: seat(60, sAcc), c: cap('騎進轉換區：快到下車線時放慢，準備下車', 'Riding into the transition area: slow down as the dismount line nears') });
    for (i = 1; i <= 7; i++) { sAcc += 16 - i * 2; fr.push({ d: 120 + i * 12, e: 'lin', p: seat(60 + 40 * i, sAcc) }); }
    var sStop = sAcc, add = function (p, d, s, c) { var q = { d: d, e: 'lin', p: m(p, bikeKeys(B, K, 90, s)) }; if (c) q.c = c; fr.push(q); };
    fr.push({ d: 600, e: 'lin', p: seat(60 + 40 * 7, sStop), c: cap('要在下車線之前下車：一隻腳完整踩到地面，才算數（不可騎過線）', 'Dismount before the dismount line, with one complete foot on the ground before it — no riding across the line') });
    add(M.over2, 450, sStop, cap('一腳從座墊後面跨過去，雙腳落地', 'Swing a leg back over the saddle and step down'));
    add(M.over1, 400, sStop, null);
    add(M.lift, 450, sStop, null);
    add(M.stand2, 600, sStop, cap('兩腳都落地，手還握著把手', 'Both feet on the ground, hands still on the bars'));
    add(M.stand1, 600, sStop, cap('下車線之後，車只准用手推（不能騎）', 'After the dismount line the bike is pushed by hand only — no riding'));
    for (i = 0; i < 12; i++) {
      add(runPose({ u: i / 8, hx: hx, H: 79, a: 26, lift: 9, t: 12, hN: [SD.x, SD.y], hsN: 'grip' }), 105, sAcc,
        i === 0 ? cap('推車跑向自己的架位；安全帽還是扣著', 'Run the bike to your own rack space — the helmet is still fastened') : i === 7 ? cap('把車掛回架上放手之後，才可以摸安全帽扣環；放車時，把手和座墊要在號碼牌 0.5 公尺內（T2 可用任何方向）', 'Only after the bike is racked and you have let go may you touch the helmet clip. At T2 the bike may go in any direction, with both sides of the bars / brake levers / saddle within 0.5 m of your rack number') : null);
      sAcc += 13;
    }
    fr[fr.length - 1].d = 1;
    return { frames: fr, advance: 0, B: B, K: K, line: { sStop: sStop, x0: M.hx0 + 42, zh: '下車線', en: 'DISMOUNT LINE' }, rack: true };
  }

  /* =====================  5. RUNNING OFF THE BIKE  ===================== */
  function runClip() {
    var F = [], i, N = 8, caps = {
      0: cap('剛下車腿會覺得沉重', 'Straight off the bike the legs feel heavy'),
      2: cap('先用短而快的步伐，等腿不那麼沉重再慢慢放大步幅', 'Start with short, quick steps; lengthen to a normal stride once the legs feel less heavy'),
      4: cap('起跑的前 500 到 1000 公尺，配速略慢於目標，讓身體適應', 'For the first 500 to 1000 m run slightly slower than your target pace while the body adjusts'),
      6: cap('練習：把騎車和跑步接在一起練（「磚塊訓練」）', 'Practise it: train bike and run back to back (a "brick" session)')
    };
    for (i = 0; i < N; i++) F.push({ d: 90, e: 'lin', p: m(runPose({ u: i / N, hx: 205, H: 80, a: 19.5, lift: 7, t: 8, sw: 34, s: 9.75 * i }), { hm: 0 }), c: caps[i] });
    var last = m(runPose({ u: 0, hx: 205, H: 80, a: 19.5, lift: 7, t: 8, sw: 34, s: 78 }), { hm: 0 }); F.push({ d: 1, e: 'lin', p: last });
    return { frames: F, advance: 78, run: true };
  }

  /* =====================  6. MIXED RELAY EXCHANGE  ===================== */
  function exMap(p) {                          // overhead sketch: pre-exchange area | exchange zone (not to scale)
    var ox = 286, oy = 12, s = '', zx0 = ox + 32, zx1 = ox + 96;
    s += S.rect(ox - 4, oy - 6, 132, 66, 'rgba(255,255,255,0.9)', '#B9BCC4', 1);
    s += S.rect(ox, oy + 16, 32, 20, '#EDEFF3', '#B9BCC4', 1) + S.rect(zx0, oy + 16, zx1 - zx0, 20, '#FFE6B8', '#E9A23B', 1.2) + S.rect(zx1, oy + 16, 28, 20, '#EDEFF3', '#B9BCC4', 1);
    s += S.text(ox + 16, oy + 12, pick('等候', 'WAIT'), { size: 7, anchor: 'middle', weight: 600 }) + S.text((zx0 + zx1) / 2, oy + 12, pick('交接區 15 公尺', 'ZONE 15 m'), { size: 7, anchor: 'middle', weight: 600 });
    s += S.circle({ x: ox + 6 + p.ma * 112, y: oy + 22 }, 3.6, '#6E7484', '#fff', 1) + S.circle({ x: ox + 6 + p.mb * 112, y: oy + 31 }, 3.6, C.red, '#fff', 1);
    s += S.text(ox + 62, oy + 52, pick('示意圖，非實際比例', 'sketch, not to scale'), { size: 7, anchor: 'middle' });
    return s;
  }
  function relayClip() {
    var fr = [], i, Bx = -14, ub = 0, sAcc = 0;
    function mk(bx, ub, ax, ua, ar, mb, ma, o) {
      var A = runPose({ u: ua, hx: ax, H: 86 - 7 * ar, a: 26 * ar, lift: 9 * ar, t: 4 + 8 * ar, sw: 38 * ar, el: 10 + 62 * ar, sp: 5 * (1 - ar) });
      var tA = 4 + 8 * ar, shA = V(ax + 58 * Math.sin(tA * D2R), A.y - 58 * Math.cos(tA * D2R));
      var pB = runPose(m({ u: ub, hx: bx, H: 79, a: 26, lift: 9, t: 12, sw: 38 }, o || {}));
      if (o && o.touch) { pB.hN = V(ax - 6, shA.y + 12); pB.hsN = 'open'; }
      return m(pB, { hm: 0, ax: ax, au: ua, ar: ar, mb: mb, ma: ma });
    }
    function addF(p, d, c, s) { fr.push({ d: d, e: 'lin', p: m(p, { s: s }), c: c }); }
    for (i = 0; i < 8; i++) {                                         // B runs in, A waits beside the zone
      addF(mk(Bx, ub, 178, 0.25, 0, i * 0.027, 0.12, null), 105, i === 0 ? cap('接力：後一棒選手在「等候區」等，要等技術官員說可以才進入交接區', 'Relay: the next athlete waits in the pre-exchange area until a Technical Official says to enter the exchange zone') : null, sAcc);
      Bx += 13; ub += 0.125; sAcc += 13;
    }
    for (i = 0; i < 6; i++) {                                         // A steps into the zone, B arrives and touches
      addF(mk(Bx, ub, 178 + i * 5.4, 0.25 + i * 0.03, Math.min(1, i * 0.1), 0.22 + i * 0.03, 0.12 + i * 0.035, { touch: i >= 4 }), 120,
        i === 0 ? cap('進入交接區後，來棒選手要用手碰到接棒選手的身體，而且必須在交接區內完成', 'Inside the zone the incoming athlete must touch the next athlete\'s body with a hand — and it must happen inside the zone') :
        i === 4 ? cap('手碰到身體就算完成交接，接棒選手開跑；無意中在區外交接是罰 10 秒', 'The hand touch is the hand-over and the next athlete runs; an accidental exchange outside the zone costs a 10 s penalty') : null, sAcc);
      Bx += 13; ub += 0.125; sAcc += 13;
    }
    for (i = 0; i < 6; i++) {                                         // A runs off, B slows and stops
      var q = i / 6;
      addF(mk(Bx, ub, 205 + i * 9, 0.45 + i * 0.125, Math.min(1, 0.4 + i * 0.12), 0.33 + i * 0.012, 0.3 + i * 0.1, { a: 26 * (1 - q) + 2, sw: 38 * (1 - q), lift: 9 * (1 - q) }), 120,
        i === 3 ? cap('時間不會停：接力賽的時間是連續計算的，四位選手一起算', 'The clock never stops: relay time runs continuously for the whole team of four') : null, sAcc);
      var stepB = 13 * (1 - q) * (1 - q); Bx += stepB; ub += 0.125 * (1 - q); sAcc += 13;
    }
    fr[fr.length - 1].d = 1;
    return { frames: fr, advance: 0, relay: true };
  }

  /* ---------- clip assembly ---------- */
  function makeClip(s) {
    var spec = s.id === 'sight' ? sightClip() : s.id === 't1' ? t1Clip() : s.id === 'bike' ? bikeClip() : s.id === 't2' ? t2Clip() : s.id === 'run' ? runClip() : relayClip();
    var swim = s.id === 'sight', B = ROAD;
    return {
      scale: s.id === 'bike' ? 1.0 : s.id === 'relay' ? 1.0 : 1.15, cx: CX, base: { x: 200, y: 100, ck: 0, sk: 1, bx: BX, by: G - B.bb, bth: 0, s: 0, hm: 1, sg: 0, pdN: 90, pdF: 90 },
      ground: !swim, advance: spec.advance || 0, labelAt: s.id === 't1' || s.id === 't2' ? [62, 22] : [100, 22], still: 0.2, frames: spec.frames,
      props: function (J, c) {
        var back = '', front = '', hud = '', p = c.pose;
        if (swim) {
          var wt = waterSvg(c, c.s);
          back += wt.back;
          var bx = CX + (385 - CX) * c.scale, by = c.gy + (YS - c.gy) * c.scale;
          back += S.line({ x: bx, y: by }, { x: bx, y: by - 16 * c.scale }, '#8F95A3', 1.6) + S.circle({ x: bx, y: by - 20 * c.scale }, 6 * c.scale, '#F97316', '#7C2D12', 1.4);
          front += helmetSvg(J, c, 'cap', 80 - 50 * Math.min(1, p.sg)) + wt.front;
          return { back: back, front: front, hud: hud };
        }
        if (spec.B) {
          back += bikeSvg(spec.B, p, c, {});
          if (spec.pack) {
            var q = unpackRider(p);
            var r2 = { x: q.x, y: q.y, t: q.t, h: q.h, su: 0, sl: 0, fu: 0, fl: 0, tu: 0, tl: 0, bu: 0, bl: 0, kbN: 1, kbF: 1, hN: q.hN, hF: q.hF, fN: q.fN, fF: q.fF, ftN: q.ftN, ftF: q.ftF, hsN: 'grip', hsF: 'grip', wN: 0, wF: 0, s: 0 };
            var pk = { bx: q.bx, by: q.by, bth: 0, ck: q.ck, sk: q.sk, ftN: q.ftN, ftF: q.ftF, pdN: q.pdN, pdF: q.pdF, s: q.s };
            var o2 = other(r2, c); back += bikeSvg(spec.B, pk, c, { noGround: true }) + o2.svg + helmetSvg(o2.J, c, 'road');
          }
        }
        if (spec.B && p.hm > 0.5) front += helmetSvg(J, c, 'road');
        if (spec.line) back += lineSvg(c, spec.line.x0 + spec.line.sStop - p.s, pick(spec.line.zh, spec.line.en));
        if (spec.rack) {
          var rx = 486 - (p.s - spec.line.sStop);
          if (rx < 416) {
            var X = CX + (rx - CX) * c.scale, Y = c.gy, hh = 62 * c.scale;
            back += S.line({ x: X, y: Y }, { x: X, y: Y - hh }, '#5D6475', 3) + S.line({ x: X + 6 * c.scale, y: Y - hh }, { x: X - 40 * c.scale, y: Y - hh }, '#5D6475', 3) + S.rect(X - 8 * c.scale, Y - hh - 18 * c.scale, 16 * c.scale, 14 * c.scale, '#FFFFFF', '#191D28', 1.2) + S.text(X, Y - hh - 7 * c.scale, '12', { size: 9, anchor: 'middle', weight: 700 });
          }
        }
        if (spec.relay) {
          var A = runPose({ u: p.au, hx: p.ax, H: 86 - 7 * p.ar, a: 26 * p.ar, lift: 9 * p.ar, t: 4 + 8 * p.ar, sw: 38 * p.ar, el: 10 + 62 * p.ar, sp: 5 * (1 - p.ar) });
          back += other(A, c).svg;
          var zx = CX + (190 - CX) * c.scale;
          back += S.line({ x: zx, y: c.gy + 2 }, { x: zx, y: c.gy - 16 * c.scale }, '#E9A23B', 2.5) + S.text(zx + 4, c.gy + 18 * c.scale, pick('交接區起點', 'ZONE START'), { size: 8, weight: 600 });
          hud += exMap(p);
        }
        return { back: back, front: front, hud: hud };
      }
    };
  }

  var LIST = [
    { id: 'sight', n: 1, zh: '游泳：看方向', py: 'Swim Sighting', en: 'Swim Sighting',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '頸、肩、核心', en: 'Neck, shoulders, core' },
      equip: { zh: '泳鏡、泳帽（開放水域加浮標）', en: 'Goggles, swim cap (a buoy in open water)' }, dose: { zh: '每次 6–8 次看方向，配合划水', en: '6–8 sightings per swim, in rhythm with the stroke' },
      tags: { zh: ['只抬眼睛', '配合划水'], en: ['Eyes only', 'Time it with the pull'] },
      note: { zh: '抬眼睛 · 嘴留在水下 · 配合划水', en: 'EYES UP · MOUTH UNDER · TIME WITH THE PULL' },
      how: { zh: '開放水域沒有池底的線，所以要不時抬起眼睛看目標（浮標、建築物等）。可以抬整個頭，也可以只抬眼睛。最省力的是只抬眼睛：額頭往前頂，只讓眼睛露出水面，嘴巴留在水面下，頸部保持長。把看的動作和划水配合：趁一隻手臂往下划水時抬頭，看完立刻把臉放回水裡，繼續划。要多久看一次，要看水況（浪、水流、能見度）：例如每 4 到 8 次划水看一次。圖中的橘色浮標只是示意。',
        en: 'Open water has no line on the bottom, so you lift your eyes now and then to find a target such as a buoy or a building. You can lift the whole head or only the eyes. Eyes-only is the least tiring: press the forehead forward so just the eyes clear the water, keep the mouth below the surface and the neck long. Time the look with the stroke: lift as one arm pulls, then put the face straight back into the water and keep stroking. How often you look depends on the conditions (waves, current, visibility) — for example once every 4 to 8 strokes. The orange buoy in the picture is only an illustration.' },
      mistakes: { zh: '把頭整個抬高、嘴巴也露出水面（下半身會下沉、很吃力）；停止划水才抬頭；看得太頻繁或太少；用手肘或腿過度用力撐高。', en: 'Lifting the whole head with the mouth out of the water (the legs sink and it tires you); stopping the stroke to look; looking far too often or too rarely.' },
      practice: { zh: '在泳池裡，選池邊一個顯眼的點當目標，每 6 次划水練習一次「只抬眼睛」，看完立即把臉放回水裡；再試在不同距離練習。', en: 'In the pool pick an obvious point on the wall as your target and practise one eyes-only look every 6 strokes, face back in at once; then vary the distance.' },
      use: { zh: '鐵人三項的游泳通常在湖或海裡，沒有水道線；每次抬頭看對方向，就少游冤枉路。', en: 'Triathlon swims are usually in a lake or the sea with no lane lines; every good look saves swimming extra distance.' },
      bars: [['方向感', 'Direction', 88], ['流暢', 'Smoothness', 85], ['省力', 'Efficiency', 84], ['平衡', 'Balance', 80]] },

    { id: 't1', n: 2, zh: '第一轉換：推車與上車', py: 'T1 Mount', en: 'T1: Mount',
      type: { zh: '規則 + 技術', en: 'Rules + technique' }, muscles: { zh: '腿、核心、手臂', en: 'Legs, core, arms' },
      equip: { zh: '自行車、安全帽', en: 'Bike, helmet' }, dose: { zh: '慢慢練 5–6 次，不要趕', en: '5–6 slow practice runs, no rush' },
      tags: { zh: ['線後上車', '手推車'], en: ['Mount past the line', 'Push by hand'] },
      note: { zh: '先扣安全帽 · 手推 · 過線再停 · 坐好才騎', en: 'HELMET ON · PUSH BY HAND · STOP PAST THE LINE · SIT, THEN RIDE' },
      how: { zh: '游完泳後在轉換區，先把安全帽戴好並扣緊（從取車開始到整段自行車賽結束後把車掛回架上為止，安全帽都要扣好，也不可去碰扣環）。把車從架上取下，跑向上車線；在轉換區裡車只准用手推，不可以騎。上車線是轉換區的一部分，要在線後上車：至少一隻腳要完整踩在線後的地面上。上車線之前不能騎；若沒有在上車線上車就直接騎出去，會被取消資格。這裡畫的是站著上車：跑到線後停下，走到車旁雙手握住把手，一腳從座墊後面跨過去，坐下、雙腳找到踏板後才開始騎。游泳帽在游泳出口到轉換區之間不可丟掉。',
        en: 'In the transition area put your helmet on and fasten it before you touch the bike; it must stay fastened, and you may not touch the clip, from taking the bike off the rack until it is racked again after the bike leg. Run the bike to the mount line — inside the transition area it may only be pushed by hand, never ridden. The mount line is part of the transition area and you mount after it: one complete foot must touch the ground past the line. Riding out of transition instead of mounting at the line means disqualification. The picture shows a standing mount: run past the line and stop, step up beside the bike and take both bars, swing a leg back over the saddle, sit down, find the pedals and only then ride off. You must not discard your swim cap between the swim exit and transition.' },
      mistakes: { zh: '安全帽沒扣好就去碰車；在上車線前就跨上車；沒有停就騎走（等於騎出轉換區）；推車時阻擋其他選手。', en: 'Touching the bike before the helmet is fastened; getting on before the mount line; riding away without stopping at the line; blocking other athletes with the bike.' },
      practice: { zh: '在空地用一條粉筆線當上車線，先慢慢練：推車、過線、停、跨上車，每個動作都熟了再加速。流暢的飛躍式上車（鞋先固定在踏板上）很難，先不要嘗試，等熟了再說。', en: 'Chalk a line on empty ground as the mount line and practise slowly: push, cross the line, stop, swing the leg over, sit. Only speed up when each step is smooth. The flying mount (shoes already on the pedals) is much harder and is not taught here.' },
      use: { zh: '轉換區的時間也算在比賽成績裡，而且上車的規則違反會被處罰或取消資格。', en: 'Transition time counts in your race result, and breaking the mount rules brings penalties or disqualification.' },
      bars: [['規則', 'Rules', 90], ['平衡', 'Balance', 82], ['速度', 'Speed', 78], ['安全', 'Safety', 90]] },

    { id: 'bike', n: 3, zh: '自行車段：可吸風比賽的姿勢', py: 'The Bike Leg', en: 'The Bike Leg (Draft-legal)',
      type: { zh: '規則 + 技術', en: 'Rules + technique' }, muscles: { zh: '腿、核心、背', en: 'Legs, core, back' },
      equip: { zh: '公路車（彎把）、安全帽', en: 'Road bike (drop bars), helmet' }, dose: { zh: '每次騎 20–30 分鐘，專心姿勢', en: '20–30 min rides, thinking about position' },
      tags: { zh: ['只准彎把', '三個支撐點'], en: ['Drop bars only', 'Three points of support'] },
      note: { zh: '彎把 · 安全帽 · 三個支撐點 · 吸風規則', en: 'DROP BARS · HELMET · THREE POINTS · DRAFTING RULES' },
      how: { zh: '奧運等級的鐵人三項（菁英、U23、青年組）是可吸風的比賽，自行車只准使用傳統彎把，兩端要塞住，不可加裝休息把（clip-on），也不可在把手上裝水壺。騎乘姿勢只有三個支撐點：腳在踏板上、手在把手上、屁股在座墊上。安全帽從取車開始一直扣好，把車掛回架上、放手之後才能解開。可吸風的比賽可以跟在別人後面騎、省力，但是不可吸異性選手的風，也不可吸不同圈選手的風。手的位置可以在把位和下把位之間換：下把位身體更低、更快，背仍然保持平直（技術取自公路騎姿：背長、手肘微彎、抬頭）。圖中灰色的選手是另一位選手，只是示意；兩車之間的距離沒有查到規則數字，所以圖不代表規定的距離。',
        en: 'Olympic-level triathlon (Elite, U23, Junior and Youth) is draft-legal, and the bike may only have traditional drop handlebars, plugged at the ends, with no clip-ons and no bottle holders on the bars. The riding position has just three points of support: the feet on the pedals, the hands on the handlebars and the seat on the saddle. The helmet stays fastened from taking the bike off the rack until it is racked again and you have let go. In draft-legal racing you may ride behind another athlete and save effort, but you may not draft off an athlete of the other gender or off an athlete in a different lap. Move your hands between the hoods and the drops: the drops are lower and faster, with the back still flat (technique from the road position: long back, soft elbows, head up). The grey athlete is just another rider for illustration; no gap figure was found in the rules, so the picture does not show a rule distance.' },
      mistakes: { zh: '把手肘撐在休息把上（可吸風的比賽不准，這裡根本不能裝）；安全帽沒扣好；一直盯著前輪；手肘鎖死、肩膀緊繃。', en: 'Resting the elbows on clip-on bars (not allowed, and they cannot be fitted in draft-legal races); an unfastened helmet; staring at the front wheel; locked elbows and tense shoulders.' },
      practice: { zh: '先在平路練把位和下把位之間換位置，再找朋友練習跟騎：保持安全的距離，不要忽快忽慢。', en: 'On flat roads practise moving between hoods and drops, then ride behind a friend at a safe distance, keeping a steady pace.' },
      use: { zh: '好的姿勢省力，也不會違反規則；跟騎讓你把力氣留給跑步。', en: 'A good position saves energy and keeps you inside the rules; riding in a group saves legs for the run.' },
      bars: [['規則', 'Rules', 88], ['省力', 'Efficiency', 85], ['穩定', 'Stability', 84], ['風阻', 'Aero', 70]] },

    { id: 't2', n: 4, zh: '第二轉換：下車與掛車', py: 'T2 Dismount', en: 'T2: Dismount',
      type: { zh: '規則 + 技術', en: 'Rules + technique' }, muscles: { zh: '腿、核心', en: 'Legs, core' },
      equip: { zh: '自行車、安全帽', en: 'Bike, helmet' }, dose: { zh: '慢慢練 5–6 次', en: '5–6 slow practice runs' },
      tags: { zh: ['線前下車', '掛好才解扣'], en: ['Dismount before the line', 'Rack, then unclip'] },
      note: { zh: '線前下車 · 手推 · 掛好、放手才摸扣環', en: 'DISMOUNT BEFORE THE LINE · PUSH BY HAND · RACK AND LET GO FIRST' },
      how: { zh: '騎到轉換區前先放慢。要在下車線之前下車：至少一隻腳要完整踩到下車線前的地面上；沒有試著下車就騎進轉換區，會被取消資格。過了下車線之後，車只准用手推。推著車跑到自己的架位，把車掛上去。第二轉換可以用任何方向掛車，只要把手兩側、煞車把和座墊都在號碼牌 0.5 公尺內。安全帽要一直扣著，直到車掛好、放手之後才能碰扣環。下車時若鞋子或其他裝備掉了，裁判會幫忙收，不罰。（圖中沒有畫車怎麼掛在架上，因為沒有查到掛法的可靠資料。）',
        en: 'Slow down as you come into transition. Dismount before the dismount line, with one complete foot on the ground before the line; making no attempt to dismount and riding into transition means disqualification. After the dismount line the bike is pushed by hand only. Run the bike to your own rack space and rack it. In Transition 2 the bike may be racked in any direction as long as both sides of the handlebars, the brake levers and the saddle are within 0.5 m of your rack number. Keep the helmet fastened until the bike is racked and you have let go — only then touch the clip. If a shoe or other equipment falls off while dismounting, officials collect it with no penalty. (How the bike hangs on the rack is not drawn: no reliable source for it was opened.)' },
      mistakes: { zh: '騎過下車線才下車；推車時把車騎一小段；車還沒掛好就解安全帽；擋住其他選手的路。', en: 'Dismounting after the dismount line; riding the bike a little way inside transition; undoing the helmet before the bike is racked; blocking other athletes.' },
      practice: { zh: '用粉筆畫一條下車線，騎近、放慢、在線前下車、推車過線，再練把車掛好、放手後再解扣環。', en: 'Chalk a dismount line, ride up, slow, step off before the line, push the bike across it, then practise racking and letting go before you undo the clip.' },
      use: { zh: '好的第二轉換省時間，也不會被罰；下車後可以馬上跑。', en: 'A tidy T2 saves time without penalties and gets you running at once.' },
      bars: [['規則', 'Rules', 90], ['平衡', 'Balance', 80], ['速度', 'Speed', 76], ['安全', 'Safety', 88]] },

    { id: 'run', n: 5, zh: '下車後跑步', py: 'Running off the Bike', en: 'Running off the Bike',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '腿、臀、核心', en: 'Legs, glutes, core' },
      equip: { zh: '跑鞋', en: 'Running shoes' }, dose: { zh: '騎車後立刻跑 10–20 分鐘（磚塊訓練）', en: '10–20 min run straight after a ride (a brick session)' },
      tags: { zh: ['短而快的步伐', '先慢後穩'], en: ['Short quick steps', 'Settle in slowly'] },
      note: { zh: '步幅短 · 步頻快 · 前 500–1000 公尺略慢', en: 'SHORT STRIDE · QUICK STEPS · A LITTLE SLOWER AT FIRST' },
      how: { zh: '剛下車，腿會覺得沉重，這是正常的。一開始用短而快的步伐，等腿不那麼沉重，再慢慢放大成正常的步幅。起跑的前 500 到 1000 公尺，配速略慢於目標，讓身體適應，再逐步加快。在騎車的最後幾分鐘可以把踩踏的轉速提高，讓腿提前適應。平時可以做「磚塊訓練」：把騎車和跑步接在一起練。圖中的步長與步頻是為了看起來自然而設的示意，不是量測值。',
        en: 'Straight off the bike the legs feel heavy — that is normal. Start with short, quick steps and lengthen to your normal stride as the legs feel lighter. For the first 500 to 1000 m run slightly slower than your target pace while the body adjusts, then build. In the last minutes of the ride you can raise your pedalling cadence so the legs are ready. In training use "brick" sessions: a ride followed straight away by a run. The stride length and step rate in the picture are chosen to look natural; they are not measured values.' },
      mistakes: { zh: '一開始就用大步、全速衝出去；跑完才發現腿一直很沉；從來沒練過騎完馬上跑。', en: 'Going out with long strides at full speed; having a heavy-legged first kilometre you did not expect; never practising a run straight after a ride.' },
      practice: { zh: '每週做一次磚塊訓練：騎 30 到 40 分鐘後立刻換鞋跑 10 到 15 分鐘，專心在前 5 分鐘用短而快的步伐。', en: 'Once a week do a brick: ride 30 to 40 minutes, change shoes at once and run 10 to 15 minutes, using short quick steps for the first 5 minutes.' },
      use: { zh: '鐵人三項的最後一段是跑步，跑得穩的人，後半段才不會掉速度。', en: 'The run is the final leg of triathlon; settling in well keeps the second half from fading.' },
      bars: [['節奏', 'Rhythm', 86], ['效率', 'Efficiency', 82], ['耐力', 'Endurance', 80], ['放鬆', 'Relaxation', 78]] },

    { id: 'relay', n: 6, zh: '混合接力：交接', py: 'Mixed Relay Exchange', en: 'Mixed Relay Exchange',
      type: { zh: '規則', en: 'Rules' }, muscles: { zh: '全身', en: 'Whole body' },
      equip: { zh: '跑鞋', en: 'Running shoes' }, dose: { zh: '每次練 6–8 次交接', en: '6–8 hand-overs per session' },
      tags: { zh: ['手碰身體', '15 公尺交接區'], en: ['Hand on the body', '15 m zone'] },
      note: { zh: '等候區 · 15 公尺交接區 · 手碰身體 · 時間不停', en: 'WAIT · 15 m ZONE · HAND ON THE BODY · THE CLOCK KEEPS RUNNING' },
      how: { zh: '奧運鐵人三項的混合接力每隊四位選手（兩女兩男），每人各游一小段、騎一小段、跑一小段，然後交給下一位；整個接力的時間連續計算，不會在交接時停止。交接在 15 公尺長的交接區內進行。下一棒選手要在「等候區」等，技術官員叫他們進交接區才可進入。來棒選手要用手碰到接棒選手的身體，並且要在交接區內完成才算數。如果無意中在區外交接，罰 10 秒；故意在區外交接或沒有完成交接，整隊被取消資格。圖中的小地圖是示意，交接區沒有按比例畫。',
        en: 'In the Olympic mixed relay each team has four athletes (two women, two men), and each does a short swim, bike and run before handing over to the next one. The team\'s time is continuous: the clock does not stop at the hand-over. The exchange takes place inside a 15 m exchange zone. The next athletes wait in a pre-exchange area until the Technical Official tells them to enter the zone. The incoming athlete finishes the exchange by touching the outgoing athlete\'s body with a hand, and this must happen inside the zone. An accidental exchange outside the zone is a 10 s penalty; an intentional one outside the zone, or an exchange that is not completed, means disqualification. The little map is a sketch; the zone is not drawn to scale.' },
      mistakes: { zh: '還沒被叫就走進交接區；在交接區外碰到隊友；沒有用手碰到對方的身體就走開（規則要求用手碰身體）；碰完後還擋在隊友的路上。', en: 'Walking into the zone before you are told; touching your teammate outside the zone; walking off without a proper hand-to-body contact; staying in your teammate\'s way after the touch.' },
      practice: { zh: '在空地用粉筆畫一個交接區，兩人練習：一個人跑來，另一個站在區外等，然後在區內碰到對方的背，再起跑。', en: 'Chalk an exchange zone on empty ground with a partner: one runs in, the other waits outside the zone, then touches inside the zone and sets off.' },
      use: { zh: '一次完整的交接可以決定整場接力的勝負，而且規則簡單、容易練。', en: 'A clean hand-over can decide a whole relay, and the rules are simple enough to practise.' },
      bars: [['規則', 'Rules', 92], ['時機', 'Timing', 88], ['協調', 'Coordination', 84], ['速度', 'Speed', 80]] }
  ];

  w.TRIATHLON = { LIST: LIST, makeClip: makeClip, _lib: { ROAD: ROAD, pose: pose, K0: K0, runPose: runPose } };
})(window);
