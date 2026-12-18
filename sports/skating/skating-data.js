/* Ice skating (Olympic: figure skating, speed skating, short track) — 7 lessons: forward stroking, edges and curves (front view),
 * waltz jump, upright spin, speed-skating base position, the straight push, short-track cornering lean (front view).
 * Ice hockey and curling have their own pages. Ice dance, pairs, the other jumps and spins, long-track (400 m) racing details,
 * and the team events are NOT taught here: nothing about them was opened and sourced.
 *
 * SOURCES OPENED (every technique point and rule below comes from one of these; technique wording is our own):
 *  Learn to Skate USA "Basic Techniques" (PDF copy on broadmoorworldarena.com) — forward stroking: marching steps, toes slightly turned out,
 *       3-4 steps then a two-foot glide for three counts, knees and ankles slightly bent, toes pointed where you go, chest and head up,
 *       arms slightly in front and parallel to the ice, push harder with each stroke; blades have an outside and an inside edge, eight
 *       edges in all, any curve is skated on an edge; forward crossovers start from a left forward outside edge when skating counter-clockwise.
 *  Go Figure Skating (Abontu LLC), pages "figure skating waltz jump" and "figure skating scratch spin" — waltz: step from a backward glide
 *       onto a forward outside edge, knee bent, shoulders in line, take off from the toe pick, free leg swings forward and through knee first,
 *       arms lift, half turn, land on the opposite foot's back outside edge toe first with the knee bent, free leg stretched behind, arms open,
 *       head turned back; scratch spin: balance on the ball of the foot with the toe pick only brushing the ice, hips and shoulders level,
 *       free leg out then crossed in front, arms drawn in loosely (L shape), tighter = faster, exit to a back outside edge.
 *  Skate Canada defined terms, "Upright Spin" — a spin in an upright position, minimum three revolutions.
 *  Special Olympics "Sports Essentials Figure Skating Rules 2024" (based on ISU rules) — rink 60 m x 30 m (not less than 56 x 26 m), section 3.1;
 *       the waltz jump and a one-foot spin of at least 3 revolutions appear in Badge 12 of the levels list.
 *  Special Olympics "Short Track Speed Skating Coaching Guide 2021" — base position (ankles straight, skates shoulder width and parallel, knees
 *       over toes, legs bent near 90 degrees, "sit on an invisible chair"), gliding with the hips slightly higher than the knees, nose-knees-
 *       toes alignment, the straightaway push (weight over the glide leg, push leg out to the side and down, lift slightly and recover back
 *       and round, toes lifted), corners (left outside edge, right inside edge, left hip to the left of the skate not over it, shoulders square
 *       to the hips, crossover with the right skate low and clear of the left blade, push through with the left skate).
 *  ISU article "Balance and timing: speed skating technique for dummies" (isu-skating.com, 2026) — skaters push sideways to go forward;
 *       stay low with sharp knee and hip bends to push efficiently and cut air resistance; crossover in the bends.
 *  ISU Special Regulations & Technical Rules Short Track 2024 (copy on knsb.nl) — Rule 280 (oval 111.12 m in a rink of at least 60 x 30 m, straights
 *       at least 7 m wide), Rule 288 (helmet, cut-resistant gloves, shin and knee protection, neck protection, blades fixed at two points with
 *       rounded ends of at least 10 mm radius), Rule 295 (races run counter-clockwise, the inside is on the skater's left; off-track = a skate
 *       on the inside of the marker blocks), distances 500 / 1000 / 1500 m and relays.
 *  NBC Olympics "Short Track 101 glossary" — skaters may skim the ice inside the blocks with their fingertips for balance.
 * ASSUMPTIONS (marked in the report): the drawn blade sizes (figure 22, speed 34 units), the sole / holder heights (ankle 8 units above the ice),
 *  wrist angles and hand shapes (open / relaxed), the arm positions in the side views, the leg and knee angles of each pose (the lesson texts give
 *  only "bent", "about 90 degrees", "slightly bent"), the lean angles in the two front views, how high the waltz jump rises (about 0.4 m).
 * HOW IT IS DRAWN. 0.0095 m per unit. Poses are written as foot and hand positions in world units (x along the ice, h above the ice); the
 *  skates are drawn from the real foot angle, so a flat blade lies on the ice and a blade seen end-on is tilted with the body. Pose keys that
 *  are not in kt-figure.js: bsN / bsF = how much of the blade length is seen (a foot turned out looks shorter from the side), fv = front view
 *  (the boots and blades are drawn end-on). The ice scrolls with the lesson time, not with the poses.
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

  /* ---------- helpers for the skating poses ---------- */
  var ARMS_FWD = [48, 84, 42, 80];                 // arms a little in front, forearms level with the ice
  function kneeOf(hip, ankle, kb) {               // knee position (hip, ankle: {x, h}); the same solver the figure uses
    var r = ik({ x: hip.x, y: -hip.h }, { x: ankle.x, y: -ankle.h }, 44, 44, kb || 1), k = P({ x: hip.x, y: -hip.h }, 44, r[0]);
    return { x: k.x, h: -k.y };
  }
  /* front view: the support leg stands at ankle A and leans phi degrees (top towards +x); returns the hip centre */
  function hipFront(A, phi, len, hw, side) { var hx = A[0] + len * Math.sin(phi * D2R), hh = A[1] + len * Math.cos(phi * D2R); return [side === 'N' ? hx - hw : hx + hw, hh]; }

  /* ---------- 1. forward stroking (figure skating; the near foot glides, the far foot pushes) ---------- */
  function strokeClip() {
    var a = fig({ tag: 'st1', hip: [200, 'sit', 0.92, 'b'], n: flat(207), f: flat(193), t: 10, hd: -10, arm: ARMS_FWD, wN: -8, wF: -8, hsN: 'relaxed', hsF: 'relaxed' });
    var b = fig({ tag: 'st2', hip: [205, 'sit', 0.8, 'n'], n: flat(209), f: m(flat(181)), t: 14, hd: -14, arm: [46, 84, 40, 80], bsF: 0.55, wN: -8, wF: -8, hsN: 'relaxed', hsF: 'relaxed' });
    var c = fig({ tag: 'st3', hip: [208, 'sit', 0.78, 'n'], n: flat(209), f: iceFoot(158, 55, 'fig'), t: 14, hd: -14, arm: [40, 78, 36, 76], bsF: 0.5, wN: -8, wF: -8, hsN: 'relaxed', hsF: 'relaxed' });
    var d = fig({ tag: 'st4', hip: [208, 'sit', 0.78, 'n'], n: flat(209), f: [140, 27, 55], t: 14, hd: -14, arm: [34, 76, 30, 72], bsF: 0.6, wN: -8, wF: -8, hsN: 'relaxed', hsF: 'relaxed' });
    var e = fig({ tag: 'st5', hip: [205, 'sit', 0.82, 'n'], n: flat(209), f: [194, 13, 92], t: 12, hd: -12, arm: ARMS_FWD, bsF: 0.9, wN: -8, wF: -8, hsN: 'relaxed', hsF: 'relaxed' });
    return { dist: 300, frames: hold([
      F(600, a, cap('雙腳滑行：膝蓋和腳踝微彎，胸口和頭抬起，雙手在身前、和冰面平行', 'Two-foot glide: knees and ankles slightly bent, chest and head up, hands a little in front and level with the ice')),
      F(480, b, cap('一隻冰刀往側邊壓出去，腳尖稍微外開，滑行腳的膝蓋彎在腳尖上方', 'Press one skate out to the side with the toes turned out a little, the gliding knee bent over the toes')),
      F(520, c, cap('一直蹬到腳尖、腿伸直，重心留在滑行腳上', 'Push right through to the toe with the leg stretched, the weight staying over the gliding foot')),
      F(520, d, cap('蹬冰腿離開冰面一點點，單腳滑行，自由腿在後面伸直', 'Lift the pushing skate a little off the ice and hold the one-foot glide, free leg straight behind')),
      F(520, e, cap('自由腳貼近冰面往前收，腳尖微抬，回到滑行腳旁', 'Bring the free skate forward low to the ice, toes lifted, back beside the gliding skate')),
      F(560, a, cap('雙腳併攏再滑一下，然後換另一隻腳去蹬', 'Two feet together again and glide, then stroke with the other foot'))], 60) };
  }

  /* ---------- 2. edges and a curve (front view): the skater faces us, the circle's centre is on the right ---------- */
  function edgeClip() {
    var HW = 9, SW = 15;
    function base(phi, o) {
      var An = edgeFoot(222, phi), len = 86, hp = hipFront(An, phi, len, HW, 'N');
      var Af = phi < 1 ? flat(204) : [An[0] + 6, 26, 90 - phi * 0.6];
      var ar = o && o.arm ? o.arm : [78, 82, -72, -78];
      return fig(m({ tag: 'ed' + phi, hip: hp, n: phi < 1 ? flat(231) : An, f: Af, t: phi, hd: -phi, hw: HW, sw: SW, arm: ar, fv: 1, wN: 0, wF: 0, hsN: 'relaxed', hsF: 'relaxed', kf: -1 }, o || {}));
    }
    var a = base(0), b = base(14), c = base(26), d = base(26, { arm: [62, 70, -80, -84] }), e = base(0);
    return { dist: 0, curve: true, frames: hold([
      F(600, a, cap('先站直：兩隻冰刀都平放在冰上，用整條冰刀滑', 'Start tall: both blades flat on the ice, gliding on the whole blade')),
      F(600, b, cap('身體和冰刀一起往圓心傾斜，滑行腳站在冰刀的外側刃上', 'Lean the body and the blade together towards the centre of the circle, standing on the outside edge of the gliding blade')),
      F(600, c, cap('再傾斜一點，保持這條弧線；肩膀保持水平，頭抬起', 'Lean a little further and hold the curve; keep the shoulders level and the head up')),
      F(600, d, cap('自由腳留在後面不亂動，雙手張開幫忙平衡，穩穩滑完這一圈', 'Keep the free foot quietly behind and the arms open for balance, and hold the curve')),
      F(600, e, cap('慢慢站起來，冰刀回到平放，圓圈就結束了', 'Rise slowly, the blade comes back flat and the curve ends'))], 60) };
  }

  /* ---------- 3. waltz jump (the skater faces +x, travels right; lands facing backwards) ---------- */
  function waltzClip() {
    var ARMS_OPEN = [-30, -22, 52, 80];
    var w1 = fig({ tag: 'wz1', hip: [200, 'sit', 0.82, 'f'], f: flat(205), n: [158, 30, 52], t: 12, hd: -12, arm: [-32, -20, 52, 84], hsN: 'open', hsF: 'open', wN: 0, wF: 0 });
    var w2 = fig({ tag: 'wz2', hip: [204, 'sit', 0.7, 'f'], f: flat(207), n: [148, 22, 52], t: 10, hd: -10, arm: [-38, -26, 48, 80], hsN: 'open', hsF: 'open' });
    var w3 = fig({ tag: 'wz3', hip: [210, 'sit', 0.97, 'f'], f: iceFoot(216, 58, 'fig'), n: [238, 70, 70], t: 2, hd: 0, arm: [112, 140, 96, 126], hsN: 'open', hsF: 'open', wN: 10, wF: 10 });
    var w4 = fig({ tag: 'wz4', hip: [210, 122], f: [214, 46, 46], n: [230, 74, 78], t: 0, hd: 0, arm: [96, 118, 84, 108], face: 0.55, hsN: 'open', hsF: 'open' });
    var w5 = fig({ tag: 'wz5', hip: [210, 124], f: [212, 52, 46], n: [226, 78, 84], t: 0, hd: 0, arm: [92, 112, 80, 104], face: -0.55, hsN: 'open', hsF: 'open' });
    var w6 = fig({ tag: 'wz6', hip: [210, 'sit', 0.8, 'n'], n: iceFoot(216, 80, 'fig'), f: [160, 30, 55], t: 8, hd: -8, arm: [70, 96, -70, -84], face: -1, hsN: 'open', hsF: 'open' });
    var w7 = fig({ tag: 'wz7', hip: [210, 'sit', 0.84, 'n'], n: flat(213), f: [150, 36, 52], t: 8, hd: -4, arm: [76, 96, -76, -88], face: -1, hsN: 'open', hsF: 'open' });
    return { dist: 380, frames: hold([
      F(560, w1, cap('先向前滑，踏上左腳的外側刃，膝蓋彎曲，右腳（自由腿）留在後面', 'Glide forward and step onto the outside edge of the left foot with the knee bent, the right (free) leg behind')),
      F(420, w2, cap('起跳前再蹲低一點，肩膀對著前進方向，雙手張開', 'Sink a little lower before the take-off, shoulders in line with the way you travel, arms open')),
      F(260, w3, cap('起跳：左腿用力伸直、用冰刀前端離冰，右腿帶著膝蓋往前上方擺，雙手往前上抬', 'Take-off: the left leg stretches hard and leaves the ice from the toe pick, the right leg swings forward and up knee first, arms lift')),
      F(150, w4, null),
      F(150, w5, cap('空中轉半圈（180 度），眼睛看著跳的方向', 'Half a turn (180 degrees) in the air, eyes on the line of the jump')),
      F(520, w6, cap('用右腳的後外側刃落冰，前端先著冰，膝蓋彎曲吸收衝力，左腿在後面伸直、雙手打開', 'Land on the back outside edge of the right foot, toe pick first, knee bent to soak up the landing, the left leg stretched behind, arms open')),
      F(560, w7, cap('穩住落冰姿勢向後滑，頭往來的方向轉', 'Hold the landing position and glide backwards, head turned back the way you came'))], 60) };
  }

  /* ---------- 4. upright (scratch) spin ---------- */
  function spinClip() {
    var s1 = fig({ tag: 'sp1', hip: [200, 'sit', 0.8, 'f'], f: flat(205), n: [160, 28, 52], t: 12, hd: -12, arm: [30, 80, -40, -64], hsN: 'relaxed', hsF: 'relaxed' });
    var s2 = fig({ tag: 'sp2', hip: [204, 'sit', 0.95, 'f'], f: iceFoot(208, 84, 'fig'), n: [236, 56, 70], t: 4, hd: -4, arm: [70, 96, -50, -70], hsN: 'relaxed', hsF: 'relaxed' });
    var s3 = fig({ tag: 'sp3', hip: [206, 'sit', 0.99, 'f'], f: iceFoot(209, 84, 'fig'), n: [210, 34, 66], t: 2, hd: -2, arm: [22, 132, 14, 140], hsN: 'relaxed', hsF: 'relaxed', wN: -10, wF: -10 });
    var s3b = m(s3, { face: -1 });
    var s4 = fig({ tag: 'sp4', hip: [206, 'sit', 0.99, 'f'], f: iceFoot(209, 84, 'fig'), n: [208, 30, 64], t: 0, hd: 0, arm: [10, 150, 4, 156], hsN: 'relaxed', hsF: 'relaxed', wN: -10, wF: -10 });
    var s4b = m(s4, { face: -1 });
    var s5 = fig({ tag: 'sp5', hip: [206, 'sit', 0.82, 'n'], n: iceFoot(212, 80, 'fig'), f: [158, 34, 55], t: 8, hd: -8, arm: [70, 96, -70, -84], face: -1, hsN: 'open', hsF: 'open' });
    return { dist: 0, spinRef: true, frames: hold([
      F(560, s1, cap('進場：用一隻腳的前外側刃滑出圈，膝蓋彎，手臂先繞到身體前面準備', 'Entry: ride a curve on one forward outside edge with the knee bent, arms wound round ready to turn')),
      F(420, s2, cap('轉進旋轉：支撐腳站直，重心壓在腳掌前面、冰刀前端只輕輕碰冰；自由腿先伸出去', 'Turn into the spin: the skating leg straightens with the weight on the ball of the foot, the toe pick only brushing the ice; the free leg is held out')),
      F(420, s3, cap('轉穩了：自由腿收進來，交叉壓在支撐腿前面，雙手收在胸前', 'Once it is centred, bring the free leg in and cross it in front of the skating leg, arms drawn in to the chest')),
      F(260, s3b, null),
      F(420, s4, cap('收得越緊轉得越快：手臂和自由腿再貼近身體（本課要求至少轉三圈）', 'The tighter you pull in, the faster you turn: arms and free leg closer to the body (at least three turns)')),
      F(260, s4b, null),
      F(560, s5, cap('出場：手和自由腿打開來慢下來，自由腳放下，用後外側刃滑出去，姿勢和跳躍落冰一樣', 'Exit: open the arms and free leg to slow down, put the free foot down and glide out on a back outside edge, the same position as a jump landing'))], 60) };
  }

  /* ---------- 5. speed skating: the base position / crouch ---------- */
  function crouchClip() {
    var Nx = 214, Fx = 198, H = 1;
    function pos(tag, ext, hx, t, hd, o) {
      var An = flat(Nx), Af = flat(Fx), hip = [hx, 'sit', ext, 'b'];
      return fig(m({ tag: tag, hip: hip, n: An, f: Af, t: t, hd: hd, wN: 0, wF: 0, hsN: 'relaxed', hsF: 'relaxed' }, o || {}));
    }
    function knees(hx, ext) {                           // hands on the knees: the knee position from the solver
      var hh = Math.min(8 + Math.sqrt(Math.pow(88 * ext, 2) - Math.pow(hx - Nx, 2)), 8 + Math.sqrt(Math.pow(88 * ext, 2) - Math.pow(hx - Fx, 2)));
      return { n: kneeOf({ x: hx, h: hh }, { x: Nx, h: 8 }), f: kneeOf({ x: hx, h: hh }, { x: Fx, h: 8 }) };
    }
    var a = pos('cr1', 0.985, 205, 0, 0, { arm: [10, 24, -6, 14] });
    var b = pos('cr2', 0.84, 200, 24, -22, { arm: [30, 60, 24, 56] });
    var kc = knees(184, 0.66), c = pos('cr3', 0.66, 184, 48, -24, { hn: [kc.n.x + 6, kc.n.h + 4], hf: [kc.f.x + 4, kc.f.h + 6], hsN: 'fist', hsF: 'fist', wN: 0 });
    var kd = knees(182, 0.7), d = pos('cr4', 0.7, 182, 46, -30, { hn: [kd.n.x + 6, kd.n.h + 4], hf: [kd.f.x + 4, kd.f.h + 6] });
    return { dist: 360, frames: hold([
      F(560, a, cap('先站好：雙腳平行、冰刀和肩同寬，指向前方，抬頭看前面', 'Stand tall first: skates parallel and shoulder width apart, blades pointing straight ahead, head up')),
      F(520, b, cap('膝蓋彎下去，身體往前傾，重心壓在腳掌上', 'Bend the knees and lean the body forward with the weight on the balls of the feet')),
      F(620, c, cap('基本姿勢：腿彎到接近 90 度，膝蓋在腳尖上方，腳踝挺直不要往內倒，背放鬆（想像坐在一張看不見的椅子上）', 'Base position: legs bent to about 90 degrees, knees over the toes, ankles straight and not caving in, back relaxed (as if sitting on an invisible chair)')),
      F(620, d, cap('用這個姿勢往前滑：臀部降到只比膝蓋高一點，頭抬起看前方', 'Glide forward in this position: lower the hips until they are only a little higher than the knees, head up looking ahead'))], 60) };
  }

  /* ---------- 6. speed skating: the straight push (the near foot glides, the far foot pushes) ---------- */
  function strideClip() {
    var Nx = 214;
    function kn(hx, hh) { return kneeOf({ x: hx, h: hh }, { x: Nx, h: 8 }); }
    function pos(tag, hx, ext, f, o) {
      var hh = 8 + Math.sqrt(Math.max(1, Math.pow(88 * ext, 2) - Math.pow(hx - Nx, 2))), k = kn(hx, hh);
      return fig(m({ tag: tag, hip: [hx, hh], n: flat(Nx), f: f, t: 44, hd: -28, hn: [k.x + 2 + (hx - k.x) * 0.45, k.h + 3 + (hh - k.h) * 0.45], hf: [k.x + (hx - k.x) * 0.3, k.h + 7 + (hh - k.h) * 0.3], hsN: 'relaxed', hsF: 'relaxed', wN: 0, wF: 0 }, o || {}));
    }
    var a = pos('sd1', 196, 0.7, flat(200));
    var b = pos('sd2', 208, 0.7, flat(188), { bsF: 0.8 });
    var c = pos('sd3', 206, 0.7, flat(158), { bsF: 0.35 });
    var d = pos('sd4', 206, 0.72, [147, 9, 90], { bsF: 0.3 });
    var e = pos('sd5', 204, 0.7, [160, 16, 92], { bsF: 0.5 });
    var f = pos('sd6', 200, 0.7, [196, 12, 94], { bsF: 0.9 });
    return { dist: 380, frames: hold([
      F(520, a, cap('先在基本姿勢滑行，兩腳的冰刀指向同一個方向', 'Start gliding in the base position, both blades pointing the same way')),
      F(480, b, cap('把全部重量移到滑行腳上：鼻子、膝蓋、腳尖排成一直線', 'Move all your weight over the gliding foot: nose, knee and toes in one line')),
      F(420, c, cap('另一隻腳往旁邊蹬出去，向下壓進冰裡（從側面看，蹬出去的冰刀會變短）', 'The other foot pushes out to the side and down into the ice (from the side the pushing blade looks shorter)')),
      F(380, d, cap('蹬到腿完全伸直，蹬完的冰刀只輕輕離冰', 'Finish the push with the leg fully extended, the skate just leaving the ice')),
      F(480, e, cap('腳尖微抬，把冰刀往後再往前繞回來', 'Lift the toes and swing the skate back and round to the front')),
      F(480, f, cap('再收回滑行腳旁邊，回到基本姿勢，準備換邊蹬', 'Bring it back beside the gliding skate into the base position, ready to push with the other side'))], 60) };
  }

  /* ---------- 7. short track corner (seen from the front: the skater comes towards us, the inside of the bend is on the right) ---------- */
  function cornerClip() {
    var HW = 9, SW = 15, L = 74;
    function armTo(hp, t, side, tg) {                                   // keep a hand target inside the arm's reach (about 54 units from the shoulder)
      var shx = hp[0] + 58 * Math.sin(t * D2R) + (side === 'N' ? 1 : -1) * SW * Math.cos(t * D2R), shh = hp[1] + 58 * Math.cos(t * D2R);
      var dx = tg[0] - shx, dh = tg[1] - shh, d = Math.sqrt(dx * dx + dh * dh), k = d > 54 ? 54 / d : 1;
      return [shx + dx * k, shh + dh * k];
    }
    var a = fig({ tag: 'co1', hip: [210, 78], n: flat(219), f: flat(201), t: 0, hd: 0, hw: HW, sw: SW, lT: 0.8, fv: 1, arm: [40, 70, -40, -70], hsN: 'relaxed', hsF: 'relaxed', wN: 0, wF: 0 });
    function leanPose(tag, phi, len, t, o) {                            // left skate (N) on its outside edge, right skate (F) on the inside edge
      var An = edgeFoot(230, phi), hp = hipFront(An, phi, len, HW, 'N'), Af = edgeFoot(An[0] - 20, phi);
      var oo = m({ tag: tag, hip: hp, n: An, f: Af, t: t, hd: -t * 0.6, hw: HW, sw: SW, lT: 0.8, fv: 1, hsN: 'relaxed', hsF: 'relaxed' }, o || {});
      if (oo.hn) oo.hn = armTo(hp, t, 'N', oo.hn);
      if (oo.hf) oo.hf = armTo(hp, t, 'F', oo.hf);
      return fig(oo);
    }
    var b = leanPose('co2', 28, 62, 40, { hn: [262, 30], hf: [172, 100] });
    var c = leanPose('co3', 40, 44, 62, { hn: [290, 4], hf: [180, 100], hsN: 'open' });
    // the right skate is lifted and crosses over the left one
    var An3 = edgeFoot(230, 40), hp3 = hipFront(An3, 40, 44, HW, 'N');
    var d = fig({ tag: 'co4', hip: hp3, n: An3, f: [An3[0] + 8, 22, 90 - 36], t: 62, hd: -37, hw: HW, sw: SW, lT: 0.8, fv: 1, hn: armTo(hp3, 62, 'N', [290, 4]), hf: armTo(hp3, 62, 'F', [180, 100]), hsN: 'open', hsF: 'relaxed', kf: 1 });
    var Af4 = edgeFoot(244, 40), hp4 = hipFront(Af4, 36, 46, HW, 'F');
    var e = fig({ tag: 'co5', hip: [hp4[0], hp4[1]], f: Af4, n: [Af4[0] - 26, 18, 90 - 30], t: 58, hd: -35, hw: HW, sw: SW, lT: 0.8, fv: 1, hn: armTo(hp4, 58, 'N', [290, 4]), hf: armTo(hp4, 58, 'F', [190, 100]), hsN: 'open', hsF: 'relaxed', kn: -1 });
    return { dist: 0, corner: true, frames: hold([
      F(560, a, cap('進彎前先站成低的基本姿勢，雙腳和肩同寬', 'Before the bend, settle into a low base position with the feet shoulder width apart')),
      F(560, b, cap('身體往彎道內側傾：左腳站在冰刀外側刃上，左髖在左腳的左邊（不是在正上方），右腳在內側刃上', 'Lean to the inside of the bend: the left skate on its outside edge, the left hip to the left of that skate (not over it), the right skate on its inside edge')),
      F(520, c, cap('壓得更低，左手放低、靠近冰面（規則允許用指尖輕擦冰面幫忙平衡），肩膀和髖保持對正', 'Get lower, the left hand held low near the ice (skaters may skim the ice with their fingertips for balance), shoulders kept square to the hips')),
      F(520, d, cap('交叉步：右腳離冰一點點，貼著冰面越過左腳', 'Crossover: lift the right skate a few centimetres and carry it low across the left skate')),
      F(520, e, cap('右腳踩在左腳的左邊，全部重量壓在右腳上，左腳往右側蹬過去', 'Put the right skate down to the left of the left one, all the weight on it, and push the left skate out to the right'))], 60) };
  }

  function makeClip(s) {
    var spec0 = ({ stroke: strokeClip, edge: edgeClip, waltz: waltzClip, spin: spinClip, crouch: crouchClip, stride: strideClip, corner: cornerClip })[s.id];
    var spec = spec0(); if (WARN.length) { if (w.console) w.console.warn('skating-data:', WARN.join('; ')); WARN.length = 0; }
    var kind = (s.id === 'crouch' || s.id === 'stride' || s.id === 'corner') ? 'speed' : 'fig';
    var sc = { stroke: 0.9, edge: 0.85, waltz: 0.8, spin: 0.85, crouch: 0.9, stride: 0.9, corner: 0.85 }[s.id];
    return {
      scale: sc, cx: CX, base: { x: 200, face: 1, bsN: 1, bsF: 1, fv: 0 }, ground: false, advance: 0, labelAt: [120, 26], still: 0.3, frames: spec.frames,
      props: function (J, c) {
        var p = c.pose, back = iceSvg(c, spec.dist) + skates(p, kind, c), hud = '';
        if (spec.curve || spec.corner) hud += S.text(404, 62, pick('圓心 →', 'centre of the bend →'), { size: 11, fill: C.red, anchor: 'end' });
        return { back: back, front: '', hud: hud };
      }
    };
  }

  /* ---------- the seven lessons ---------- */
  var LIST = [
    { id: 'stroke', n: 1, zh: '前進滑行', py: 'Forward Stroking', en: 'Forward Stroking',
      type: { zh: '花式 · 基礎', en: 'Figure · Basics' }, muscles: { zh: '臀部、大腿、小腿、核心', en: 'Glutes, thighs, calves, core' },
      equip: { zh: '花式冰鞋、手套（初學者可戴安全帽）', en: 'Figure skates, gloves (a helmet for beginners)' }, dose: { zh: '沿著場邊來回 6 趟', en: '6 laps along the side of the rink' },
      tags: { zh: ['腳尖微開', '蹬出去再滑'], en: ['Toes turned out a little', 'Push, then glide'] },
      note: { zh: '膝蓋微彎 · 抬頭 · 蹬完再滑', en: 'KNEES BENT · HEAD UP · PUSH, THEN GLIDE' },
      how: { zh: '前進滑行就像在冰上「踏步走」：先用小步開始，腳尖稍微向外。走三、四步之後，雙腳併攏滑行，數三拍。膝蓋和腳踝保持微彎，腳尖指向前進的方向，胸口和頭抬起，雙手稍微放在身體前面、和冰面平行。之後每一步蹬得更用力：一隻冰刀往側邊壓出去，蹬到腿伸直，再把腳輕輕抬離冰面、收回另一隻腳旁邊。動畫是從側面看，所以蹬出去的冰刀看起來比較短。',
        en: 'Forward skating starts like marching on the ice: small steps at first, with the toes turned out a little. After three or four steps, bring the feet together and hold a two-foot glide for three counts. Keep the knees and ankles slightly bent, the toes pointing the way you are going, the chest and head up, and the hands a little in front of you and level with the ice. Then push harder with each stroke: press one skate out to the side, finish with the leg stretched, lift the foot just off the ice and bring it back beside the other. The animation is a side view, so the pushing blade looks short.' },
      mistakes: { zh: '膝蓋伸得直直的；低頭看冰刀；腳尖向內；手垂在身邊或亂揮；每一步都停不下來、不敢滑（我們的整理，來源只寫了正確做法）。', en: 'Straight, stiff knees; looking down at the blades; toes turned in; hands hanging or flapping; never settling into a glide (our reading: the sources describe the right way, not the faults).' },
      practice: { zh: '沿著場邊走三、四步，然後雙腳併攏滑三拍；一趟一趟重複，每一步比上一步蹬得稍微用力。', en: 'Along the side of the rink take three or four steps, then glide on two feet for three counts; repeat, pushing a little harder each time.' },
      use: { zh: '前進滑行是花式滑冰所有速度的來源，跳躍、旋轉和步法都從它開始。', en: 'Forward stroking is where all your speed in figure skating comes from, and every jump, spin and step sequence starts from it.' },
      bars: [['平衡', 'Balance', 88], ['推力', 'Push', 78], ['姿勢', 'Posture', 85], ['協調', 'Coordination', 80]] },

    { id: 'edge', n: 2, zh: '冰刀的刃與弧線', py: 'Edges and Curves', en: 'Edges and Curves',
      type: { zh: '花式 · 基礎', en: 'Figure · Basics' }, muscles: { zh: '核心、臀部、踝部', en: 'Core, hips, ankles' },
      equip: { zh: '花式冰鞋、手套', en: 'Figure skates, gloves' }, dose: { zh: '每個方向各滑 5 個圓', en: '5 circles in each direction' },
      tags: { zh: ['身體和冰刀一起傾斜', '正面看才看得到'], en: ['Body and blade lean together', 'Only visible from the front'] },
      note: { zh: '正面圖 · 往圓心傾斜 · 站在刃上', en: 'FRONT VIEW · LEAN IN · STAND ON THE EDGE' },
      how: { zh: '冰刀底下有兩條刃：外側刃和內側刃，向前、向後各有一組，左右腳合起來一共八種刃。只要你滑的是弧線，就是站在其中一條刃上。這一課改用正面看，因為傾斜從側面看不到：滑行腳的冰刀隨著身體往圓心的方向倾倒，只有靠圓心這一側的刃碰到冰。圖中的滑行腳是左腳，站在外側刃上，圓心在圖的右邊（也就是滑冰的人的左邊）。',
        en: 'A skate blade has two edges, an outside and an inside, and you can skate forward or backward on each; with two feet that makes eight edges in all. Whenever you skate a curve you are gliding on one of them. This lesson is drawn from the front, because a lean cannot be seen from the side: the gliding blade tips over with the body towards the centre of the circle, so only the edge on that side touches the ice. The gliding foot in the picture is the left one, on its outside edge, and the centre of the circle is on the right of the picture, which is the skater\'s left.' },
      mistakes: { zh: '只傾斜身體、冰刀還是平的（就不會有弧線）；低頭看冰；肩膀歪斜；自由腳亂晃（我們的整理）。', en: 'Leaning the body but keeping the blade flat (so no curve); looking down at the ice; tilted shoulders; a free foot that wanders (our reading).' },
      practice: { zh: '先扶著圍板站好，感覺重量在冰刀外側；然後順著場上的圓圈，用一隻腳滑一小段，再換邊。', en: 'First stand holding the boards and feel the weight on the outside of the blade; then glide a short way round a circle on one foot, and change sides.' },
      use: { zh: '所有進階動作——跳躍、旋轉、步法——都要靠穩定的刃，只要滑弧線就是在用刃。', en: 'Every advanced skill (jumps, spins, steps) rests on strong edges, and any time you skate a curve you are using one.' },
      bars: [['刃的控制', 'Edge control', 88], ['平衡', 'Balance', 85], ['核心', 'Core', 80], ['信心', 'Confidence', 78]] },

    { id: 'waltz', n: 3, zh: '華爾滋跳', py: 'Waltz Jump', en: 'Waltz Jump',
      type: { zh: '花式 · 跳躍', en: 'Figure · Jump' }, muscles: { zh: '臀部、大腿、小腿、核心', en: 'Glutes, thighs, calves, core' },
      equip: { zh: '花式冰鞋、手套、安全帽（初學者）', en: 'Figure skates, gloves, helmet (beginners)' }, dose: { zh: '5 組，每組 4 次，教練在場', en: '5 sets of 4, with a coach nearby' },
      tags: { zh: ['半圈跳', '前外刃起跳、後外刃落冰'], en: ['Half-turn jump', 'Forward outside take-off, back outside landing'] },
      note: { zh: '自由腿擺上去 · 空中半圈 · 向後落冰', en: 'SWING THE FREE LEG · HALF TURN · LAND BACKWARDS' },
      how: { zh: '華爾滋跳是最基本的跳躍，只轉半圈：從前方的外側刃起跳，在空中轉 180 度，用另一隻腳的後外側刃向後落冰。先向後滑，再踏上前外側刃、膝蓋彎曲、肩膀對著前進的方向。起跳時，跳起那隻腿伸直、從冰刀前端離冰，自由腿帶著膝蓋往前方擺過去，雙手往前上方抬。落冰時前端先著冰、膝蓋彎曲，自由腿在後面伸直，雙手張開，頭轉向來的方向，把姿勢穩住。動畫以逆時針滑的選手示範（左腳起跳），順時針的選手左右相反。',
        en: 'The waltz jump is the first jump, and it turns only half a revolution: you take off from a forward outside edge, turn 180 degrees in the air and land backwards on the back outside edge of the other foot. Step from a backward glide onto the forward outside edge with the knee bent and the shoulders in line with your path. At take-off the jumping leg stretches and leaves the ice from the toe pick, the free leg swings forward and through knee first, and the arms lift forward and up. Land toe pick first with the knee bent, the free leg stretched behind, the arms open and the head turned back the way you came, and hold that position. The animation shows a counter-clockwise skater (left foot take-off); a clockwise skater swaps left and right.' },
      mistakes: { zh: '跳之前膝蓋沒彎、直接彈起來；自由腿沒擺過去，只用手臂甩；空中身體往後倒；落冰時膝蓋伸直（容易跌倒）（我們的整理，來源只寫了正確做法）。', en: 'Taking off with straight knees; not swinging the free leg and only throwing the arms; leaning back in the air; landing with a straight knee, which makes a fall likely (our reading: the sources describe the right way, not the faults).' },
      practice: { zh: '先在地面上練習「前外刃踏出—自由腿擺過—落地姿勢」的動作順序，再到冰上先滑慢一點、只離冰一點點；請教練在旁邊看。', en: 'Practise the order step, swing and landing position on the floor first, then on the ice start slowly with just a little air; ask a coach to watch.' },
      use: { zh: '特殊奧運的花式滑冰級別把華爾滋跳列為最早的跳躍之一（第 12 級徽章），學會它再學更難的跳躍。', en: 'The Special Olympics figure skating levels list the waltz jump among the first jumps (Badge 12); learn it before the harder ones.' },
      bars: [['爆發力', 'Spring', 78], ['時機', 'Timing', 85], ['平衡', 'Balance', 85], ['落冰穩定', 'Landing', 82]] },

    { id: 'spin', n: 4, zh: '直立旋轉', py: 'Upright Spin', en: 'Upright Spin',
      type: { zh: '花式 · 旋轉', en: 'Figure · Spin' }, muscles: { zh: '核心、小腿、背', en: 'Core, calves, back' },
      equip: { zh: '花式冰鞋、手套', en: 'Figure skates, gloves' }, dose: { zh: '5 組，每組 3 次，每次轉 3 圈以上', en: '5 sets of 3, each at least 3 turns' },
      tags: { zh: ['腳掌前面轉', '收緊就加速'], en: ['Spin on the ball of the foot', 'Pull in to speed up'] },
      note: { zh: '在腳掌轉 · 手收胸前 · 至少三圈', en: 'BALL OF THE FOOT · ARMS IN · THREE TURNS' },
      how: { zh: '直立旋轉是站著轉的旋轉，加拿大滑冰協會（Skate Canada）規定至少要轉三圈。從一個彎曲膝蓋的前外側刃進場，再轉進旋轉：重量壓在腳掌上、冰刀前端的鋸齒只輕輕碰冰（鋸齒用力戳冰會變成原地樞轉），髖和肩保持水平。自由腿一開始伸到旁邊，轉穩了就收進來、交叉壓在支撐腿前面，雙手收近胸口，手臂放成鬆鬆的 L 形，不要緊緊纏在身上。手和腿收得越緊轉得越快，放開就慢下來。出場時打開手臂和自由腿，放下自由腳，用後外側刃滑出去。動畫的側面圖沒有畫出旋轉，所以中間插了一個轉過去的畫面。',
        en: 'An upright spin is a spin done standing up, and Skate Canada defines it as at least three revolutions. Enter on a forward outside edge with the knee bent, then turn into the spin: the weight is on the ball of the foot and the toe pick only brushes the ice (digging it in turns the spin into a pivot), the hips and shoulders level. The free leg is held out at first; once the spin is centred, bring it in and cross it in front of the skating leg, and draw the arms in towards the chest in a loose L shape, not wrapped tightly round the body. The tighter you pull in the faster you turn, and letting go slows you down. To exit, open the arms and free leg, put the free foot down and glide out on a back outside edge. The side view cannot show the turning, so a turned-round picture is slipped in between.' },
      mistakes: { zh: '冰刀前端的鋸齒戳進冰裡；肩膀歪斜；手臂緊緊纏在身上；轉不穩、一直跑位（我們的整理）。', en: 'Digging the toe pick in; tilted shoulders; arms wrapped tightly round the body; a spin that wanders (our reading).' },
      practice: { zh: '先在地板上穿襪子練習：重量在腳掌、轉兩圈、慢慢把手收進來；再到冰上，先轉半圈、一圈，慢慢加到三圈。', en: 'Practise first on a smooth floor in socks: weight on the ball of the foot, two turns, draw the arms in slowly; then on the ice go from half a turn to one, and build up to three.' },
      use: { zh: '直立旋轉是所有旋轉的基礎，也是比賽節目裡一定會出現的元素。', en: 'The upright spin is the base for every other spin and a regular element in competition programmes.' },
      bars: [['中心感', 'Centring', 85], ['平衡', 'Balance', 85], ['核心', 'Core', 80], ['轉速', 'Speed', 70]] },

    { id: 'crouch', n: 5, zh: '競速滑冰基本姿勢', py: 'Speed Skating Base Position', en: 'Speed Skating Base Position',
      type: { zh: '競速 · 基礎', en: 'Speed · Basics' }, muscles: { zh: '大腿、臀部、下背', en: 'Thighs, glutes, lower back' },
      equip: { zh: '競速冰刀、安全帽、護頸、防割手套、護膝、護脛', en: 'Speed skates, helmet, neck guard, cut-resistant gloves, knee and shin guards' }, dose: { zh: '3 組 × 30 秒低姿勢滑行', en: '3 × 30 s low glides' },
      tags: { zh: ['腿彎近 90 度', '膝蓋在腳尖上方'], en: ['Legs bent to about 90°', 'Knees over the toes'] },
      note: { zh: '膝蓋在腳尖上方 · 腿彎近 90 度 · 抬頭', en: 'KNEES OVER TOES · LEGS NEAR 90° · HEAD UP' },
      how: { zh: '競速滑冰的所有動作都從「基本姿勢」開始。腳踝挺直、不往內倒，雙腳平行、和肩同寬，冰刀指向正前方，膝蓋在腳尖上方，腿彎到接近 90 度，背放鬆、從髖部往前傾（教練說：想像坐在一張看不見的椅子上）。往前滑的時候，把臀部再降到只比膝蓋高一點，頭抬起看前方。ISU 說，保持低姿勢可以讓蹬冰更有效率，也能減少空氣阻力。這一課依特殊奧運的短道速滑教練手冊和 ISU 的介紹示範；長道速滑的細節這裡沒有查證。',
        en: 'Every speed skating move starts from the base position. The ankles are straight and not caving in, the feet parallel and shoulder width apart with the blades pointing straight ahead, the knees over the toes and the legs bent to about 90 degrees, the back relaxed and tipped forward from the hips (coaches say: sit on an invisible chair). When you glide, lower the hips until they are only a little higher than the knees and keep the head up, looking ahead. The ISU notes that staying low makes the push efficient and keeps air resistance down. This lesson follows the Special Olympics short track coaching guide and an ISU explainer; the long track details were not checked.' },
      mistakes: { zh: '腳踝往內倒；膝蓋沒有過腳尖（蹲得不夠低）；低頭看冰；背弓起來（我們的整理）。', en: 'Ankles caving in; knees not over the toes (not low enough); head down; a rounded back (our reading).' },
      practice: { zh: '在冰上扶著圍板先站成基本姿勢，鼻子、膝蓋、腳尖排成一線，再放開滑一小段；每次 30 秒。', en: 'Hold the boards and stand in the base position with nose, knee and toes in one line, then let go and glide a short way; 30 seconds each time.' },
      use: { zh: '低姿勢讓你蹬冰有力、滑行穩、風阻小，是競速滑冰所有速度的基礎。', en: 'A low position gives a strong push, a stable glide and little air resistance, and is the base of all speed in speed skating.' },
      bars: [['腿力', 'Leg strength', 90], ['姿勢', 'Posture', 88], ['平衡', 'Balance', 82], ['耐力', 'Endurance', 80]] },

    { id: 'stride', n: 6, zh: '直線蹬冰', py: 'The Straight Push', en: 'The Straight Push',
      type: { zh: '競速 · 步法', en: 'Speed · Stride' }, muscles: { zh: '大腿、臀部、小腿', en: 'Thighs, glutes, calves' },
      equip: { zh: '競速冰刀、安全帽、防割手套', en: 'Speed skates, helmet, cut-resistant gloves' }, dose: { zh: '4 趟，每趟 10 步，教練在旁邊', en: '4 runs of 10 strokes with a coach nearby' },
      tags: { zh: ['蹬向側邊', '腳離冰再繞回來'], en: ['Push out to the side', 'Lift and swing it back'] },
      note: { zh: '重量在滑行腳 · 往側邊蹬', en: 'WEIGHT OVER GLIDE FOOT · PUSH TO THE SIDE' },
      how: { zh: '直線蹬冰的重點：全部重量放在滑行腳上，鼻子、膝蓋、腳尖在一條線。另一隻腳往側邊（不是正後方）蹬出去，向下壓進冰裡，兩個冰刀仍指向同一個方向。蹬到完全伸直後，把冰刀稍微抬離冰面，往後再往前繞回來（這一段叫「回收」）；回收時腳尖微抬，把冰刀帶回滑行腳旁邊。ISU 也說，滑冰的人和跑步不同，是往旁邊蹬來得到向前的速度。注意：從側面看，往側邊蹬的冰刀會顯得很短。',
        en: 'The straight push: all your weight sits over the gliding foot with nose, knee and toes in a line. The other foot pushes out to the side (not straight back) and down into the ice, with both blades still pointing the same way. When the leg is fully extended, lift the skate just off the ice and swing it back and round to the front (this is called the recovery); lift the toes a little and bring the skate back beside the gliding one. The ISU also says skaters, unlike runners, push sideways to go forward. From the side the pushing blade looks short.' },
      mistakes: { zh: '蹬向正後方；蹬冰腳的冰刀翻起來；蹬完就把腳甩在空中；重量沒有移到滑行腳（我們的整理）。', en: 'Pushing straight back; the pushing blade turned over; leaving the foot hanging in the air after the push; the weight not moved over the gliding foot (our reading).' },
      practice: { zh: '在冰上扶牆做「單腳平衡、另一腳往側邊伸出去」的動作並定住，再慢慢滑出去連續蹬幾步。', en: 'Hold the boards and balance on one blade with the other leg extended to the side, then let go and take a few slow strokes.' },
      use: { zh: '這個蹬冰動作重複起來就是直線滑行，所有直道的速度都靠它。', en: 'Repeated, this push is how you skate every straight.' },
      bars: [['推力', 'Push', 85], ['重心轉移', 'Weight shift', 88], ['平衡', 'Balance', 85], ['節奏', 'Rhythm', 78]] },

    { id: 'corner', n: 7, zh: '短道過彎傾斜', py: 'Short Track Cornering Lean', en: 'Short Track Cornering Lean',
      type: { zh: '短道 · 過彎', en: 'Short track · Bends' }, muscles: { zh: '大腿、臀部、核心、踝部', en: 'Thighs, hips, core, ankles' },
      equip: { zh: '短道冰刀、安全帽、護頸、防割手套', en: 'Short track skates, helmet, neck guard, cut-resistant gloves' }, dose: { zh: '先用圓圈練習，每個方向各 5 圈，教練在旁邊', en: 'Start on a circle, 5 laps each way, with a coach nearby' },
      tags: { zh: ['左外刃、右內刃', '左髖在左腳左邊'], en: ['Left outside, right inside edge', 'Left hip left of the skate'] },
      note: { zh: '正面圖 · 往內側傾 · 左外刃', en: 'FRONT VIEW · LEAN INSIDE · LEFT OUTSIDE EDGE' },
      how: { zh: '短道速滑逆時針跑（內側在左邊）。過彎時整個身體往內側傾斜，所以這一課從正面看。左腳要站在左冰刀的外側刃上，這是過彎最關鍵的一步；右腳在內側刃上；左髖在左腳的左邊，不是正上方；肩膀和髖保持對正、不要扭。為了保持平衡，選手可以用指尖輕輕擦過標記塊裡面的冰面（NBC 奧運的短道速滑名詞表寫明允許）。接著做交叉步：右腳貼著冰面抬起來、越過左腳，踩在左腳的左邊，全部重量壓在右腳，左腳再往右邊蹬過去。刃的傾斜只有從正面才看得到，動畫是簡化示意，沒有畫出前傾。',
        en: 'Short track races run counter-clockwise (the inside of the track is on the skater\'s left). In a bend the whole body leans to the inside, so this lesson is drawn from the front. The left skate stands on the outside edge of its blade, which is the key to cornering; the right skate is on its inside edge; the left hip is to the left of the left skate, not over it; and the shoulders stay square to the hips, not twisted. For balance, skaters may skim the ice with their fingertips inside the track blocks (NBC Olympics\' short track glossary says this is allowed). Then comes the crossover: lift the right skate low to the ice, carry it over the left one, put it down to the left of the left skate with all the weight on it, and push the left skate out to the right. The tilt of the blades can only be seen from the front, and the picture is simplified: it does not show the forward bend.' },
      mistakes: { zh: '左髖在左腳正上方；肩膀扭；右腳抬太高；腳踝往旁邊彎、讓冰鞋的鞋身碰到冰（我們的整理，部分來自教練手冊的提醒）。', en: 'The hip right over the skate; twisted shoulders; the right skate lifted too high; the ankle collapsing so the boot touches the ice(our reading, partly from warnings in the coaching guide).' },
      practice: { zh: '用倒放的水桶幫忙：左手扶著桶子，左腳站在圈線上，右腳一進一出地蹬，感覺左外刃；熟了再練交叉步。', en: 'Use an upturned bucket: left hand on it, left skate on the circle line, pump the right skate in and out and feel the left outside edge; then practise the crossover.' },
      use: { zh: '短道的賽道很短、彎道很多，過彎穩不穩直接決定速度和安全。', en: 'A short track lap is mostly bends, so a steady cornering lean decides both your speed and your safety.' },
      bars: [['刃的控制', 'Edge control', 88], ['平衡', 'Balance', 88], ['腿力', 'Leg strength', 85], ['勇氣', 'Nerve', 75]] }
  ];

  w.SKATING = { LIST: LIST, makeClip: makeClip, _warn: WARN };
})(window);
