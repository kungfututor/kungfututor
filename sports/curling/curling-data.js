/* Curling (Olympic winter sport) — 5 lessons: set-up in the hack, the drive, the slide, the release with rotation, sweeping.
 * One curler is drawn in side view (the engine draws one figure); the rest of the team, the opponent and the rings are not drawn.
 * Not taught here: strategy and shot calling, throwing a take-out, the free guard zone, mixed doubles, wheelchair curling (delivery aids),
 * sliding with a delivery stick, the out-turn hand position (only one in-turn is drawn; the text names the out-turn differences the checklist gives).
 *
 * SOURCES OPENED (every technique point and rule comes from one of these; the wording is our own):
 *  Curl BC "Delivery Check List", National Training and Development Centre (curlbc.ca, PDF, pages 28-45: set-up, drive, slide and release, each with
 *       lower body, upper body and rock and handle) — ball of the gripper foot squarely against the hack, laces at the target broom; slider heel level
 *       with the gripper toe, feet parallel, 2-3 inches apart; weight 50/50; knees over the feet, hips and shoulders square, shoulders level;
 *       throwing shoulder turned in for an in-turn; throwing arm straight with upper arm, forearm and wrist on one plane; broom anchored across the
 *       back (30-35 degrees to the target line) or parallel to the line and flat on the ice; rock centred between the middle and the centre-line
 *       edge of the hack and well ahead of the gripper kneecap; handle pre-set at 10 or 2 o'clock; slight break in the wrist; grip pressure 4 to 6 out
 *       of 10; drive: slider foot straight back and straight through on a line to the target broom, hips power the move back, weight goes back to the
 *       gripper foot then forward onto the slider foot, a later push-off for heavier shots, throwing arm straight and at least 45 degrees to the ice,
 *       rock always the furthest point forward, no active arm movement; slide: slider foot plants with the inside of the ankle in line with the mid-line
 *       of the rock, trailing leg fully extended and inside the outer border of the rock, gripper foot square to the ankle with the tops of the toes on
 *       the ice, head centred on the target line, arm extended early and softening at the elbow later; release: arm extended smoothly over at least
 *       6 feet, turn begins about halfway through the extension, handle turns from 10 or 2 o'clock to just before 12 o'clock, 4.5 to 5+ rotations.
 *  World Curling "The Rules of Curling" (July 2023, copy on handisport.be) — sheet 45.720 m long and at most 4.750 m wide; hog line 102 mm wide with
 *       its inside edge 6.401 m from the tee; house radius 1.829 m; hack at most 152 mm wide and at most 203 mm in front of the hack line; stone
 *       circumference at most 914 mm, height at least 114 mm, weight 17.24 to 19.96 kg including handle and bolt; R5(c) right-handed deliveries come
 *       from the hack left of the centre line; R5(d) the stone is delivered by its handle; R5(e) the stone must be clearly released from the hand before
 *       it reaches the hog line; R8(a) sweeping in any direction, brush head not raised in front of a moving stone, no debris left in front of a moving
 *       stone, sweeping finishes to either side of the stone.
 *  World Curling "Sweeping Technique Policy" (January 2026) — sweeping is acceptable to make a stone go further and hold it straighter; techniques
 *       or intent to slow a stone are not acceptable.   World Curling article "Last one sweeping" (January 2024) — press with the whole body while
 *       keeping the head from moving ahead of the stone; often one sweeper steers and the other adds speed.
 *  The World Curling Rules for 2026 (Rules2026.pdf) could not be opened (error 404), so the July 2023 copy was used.
 * ASSUMPTIONS: drawn stone 30 units across and 12 units high (0.0095 m per unit; inside the rule limits, which are limits and not one fixed size),
 *  the handle shape and colour; the broom held across the back drawn level (pole 84 units, pad 26 units; the checklist gives 30-35 degrees to the target line); in the sweeping lesson the broom is drawn through both hands at about 45 degrees; the hack drawn as a small block 16 units long
 *  and 4 units high; the slider and gripper soles (blue and black); the hog line drawn 10 units wide (rule: 102 mm); the hip height of each pose (the drawn joints are limited to human range, so the deep real crouch is drawn a little higher) and the exact knee and
 *  trunk angles of each pose and how far the free hand is from the broom; the wrist shown with no break (the checklist asks for a slight one);
 *  the shortened arm extension in the release (the page says at least 6 feet, the drawing can only show the arm length); the foot position of the
 *  sweepers; the sweeper drawn in front of a stone that is in the next lane.
 * HOW IT IS DRAWN. Shared skate and pose helpers are the same block as in the skating page code; the curling shoe is kind 'curl' (a dark gripper sole on
 *  the near foot, a light-blue slider sole on the far foot; both gripper in the sweeping lesson). Pose keys that are not in kt-figure.js:
 *  sx (stone centre x), ha (handle angle, 0 = 12 o'clock, negative = 10 o'clock), bx (broom head x in the sweeping lesson), gf (both feet gripper).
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
  ANKH = 6;                                        // a curling shoe: the sole is 6 units (about 5.7 cm) below the ankle
  var STH = 12;

  /* a pose for a curler (side view, facing +x). n = near foot = gripper (back), f = far foot = slider (front).
     sx = stone centre x: the throwing hand holds the handle on top of the stone (21 units up); the free hand holds the broom lying on the ice */
  function cu(o, sx, q) {
    var o2 = m({ hsN: 'grip', hsF: 'grip', wN: 0, wF: 0, hn: [sx, 21], hf: [o.hip[0] + 8, o.hip[1] + 8] }, o), p = fig(o2);   // free hand: at the side of the hip, holding the broom across the back
    p.sx = sx; p.ha = -60; p.gf = 0;
    if (q) for (var k in q) p[k] = q[k];
    return p;
  }
  var TOE = iceFoot(122, 62, 'curl');             // the gripper foot at the hack: toe down, ball of the foot against the hack
  var TRAIL = [98, 15, -35];                     // the trailing leg stretched out behind, the toes pointing back and the tops of the toes on the ice

  function setupClip() {
    var a = cu({ tag: 'cu1', hip: [104, 46], n: TOE, f: flat(128), t: 60, hd: -40 }, 170);
    var b = cu({ tag: 'cu2', hip: [105, 46], n: TOE, f: flat(128), t: 60, hd: -42 }, 171);
    return { dist: 0, hack: true, frames: hold([
      F(560, a, cap('起踏器：止滑腳（後腳）的腳掌頂住起踏器，前腳（滑行鞋）的腳跟和後腳的腳尖大約齊平，兩腳平行、相距 5 到 8 公分', 'In the hack: the ball of the gripper (back) foot against the hack, the heel of the slider (front) foot about level with the gripper toe, the feet parallel and 5 to 8 cm apart')),
      F(560, b, cap('重心 50／50，膝蓋在腳的上方，髖和肩垂直於目標線、肩膀和冰面平行；冰壺在止滑腳膝蓋的前面，握力 4 到 6 分（滿分 10）；冰刷固定在背後', 'Weight 50/50, knees over the feet, hips and shoulders square to the line and the shoulders level; the stone ahead of the gripper kneecap, grip pressure 4 to 6 out of 10; the broom anchored across the back'))], 60) };
  }

  function driveClip() {
    var a = cu({ tag: 'cd1', hip: [104, 46], n: TOE, f: flat(128), t: 60, hd: -40 }, 170);
    var b = cu({ tag: 'cd2', hip: [98, 46], n: TOE, f: flat(120), t: 62, hd: -40 }, 166);
    var c = cu({ tag: 'cd3', hip: [134, 44], n: iceFoot(118, 25, 'curl'), f: flat(150), t: 62, hd: -40 }, 210);
    var d = cu({ tag: 'cd4', hip: [166, 42], n: [84, 19, -35], f: flat(186), t: 56, hd: -42 }, 232);
    return { dist: 0, hack: true, frames: hold([
      F(480, a, cap('從準備姿勢開始', 'Start from the set position')),
      F(520, b, cap('滑行腳沿著通往目標掃把的直線直直地往後收，由髖帶動，重心移到滑行腳上；冰壺跟著手臂往後', 'The slider foot goes straight back on the line to the target broom, powered by the hips, the weight moving onto it; the stone goes back with the arm')),
      F(520, c, cap('重心回到止滑腳，再往前移到過了起踏器的滑行腳上，止滑腳從起踏器蹬出去；手臂伸直（和冰面至少 45 度），冰壺在最前面', 'The weight returns to the gripper foot, then goes forward onto the slider foot as it passes the hack while the gripper foot pushes off; the arm stays straight (at least 45 degrees to the ice) and the stone is furthest forward')),
      F(520, d, cap('止滑腳蹬直，滑行腳往前穿過去，肩膀和冰面平行，手臂不主動用力', 'The gripper leg stretches, the slider foot goes through, the shoulders stay level and the arm does no active pushing'))], 60) };
  }

  function slideClip() {
    var a = cu({ tag: 'cs1', hip: [176, 48], n: TRAIL, f: flat(192), t: 66, hd: -42 }, 246);
    var b = cu({ tag: 'cs2', hip: [177, 48], n: TRAIL, f: flat(193), t: 66, hd: -44 }, 246);
    var c = cu({ tag: 'cs3', hip: [178, 48], n: TRAIL, f: flat(194), t: 66, hd: -44 }, 246);
    return { dist: 280, frames: hold([
      F(540, a, cap('滑行腳「落」在目標線上，腳踝內側對準冰壺的中線；後腳完全伸直，腳和腳踝成直角、腳趾的上面貼著冰', 'The slider foot plants on the line with the inside of the ankle in line with the mid-line of the stone; the trailing leg is fully extended, the foot square to the ankle with the tops of the toes on the ice')),
      F(560, b, cap('滑行前半段手臂保持伸直，肩膀和冰面平行，頭在目標線的正中、看著目標', 'Early in the slide the arm stays extended, the shoulders stay level, the head is centred on the target line and looks at the target')),
      F(560, c, cap('滑行後半段手肘慢慢放鬆（對冰壺的速度更敏感）；把手的位置和握力不變', 'Later in the slide the elbow softens (more feel for the speed of the stone); the handle position and grip stay the same'))], 60) };
  }

  function releaseClip() {
    var a = cu({ tag: 'cr1', hip: [178, 48], n: TRAIL, f: flat(194), t: 66, hd: -44 }, 246, { ha: -60 });
    var b = cu({ tag: 'cr2', hip: [178, 48], n: TRAIL, f: flat(194), t: 66, hd: -46 }, 248, { ha: -40 });
    var c = cu({ tag: 'cr3', hip: [178, 48], n: TRAIL, f: flat(194), t: 66, hd: -46, hsN: 'open' }, 250, { ha: -10 });
    var d = cu({ tag: 'cr4', hip: [178, 48], n: TRAIL, f: flat(194), t: 66, hd: -46, hn: [254, 24], hsN: 'open' }, 276, { ha: -4 });
    return { dist: 60, hog: true, inset: true, frames: hold([
      F(520, a, cap('把手在預先轉好的 10 點位置（右手、內旋）', 'The handle is at its pre-set 10 o\'clock (right hand, in-turn)')),
      F(520, b, cap('手臂順順地往前伸出去（至少 6 英尺，不能戳）；伸到大約一半時開始轉動把手', 'The arm extends smoothly forwards (at least 6 feet, no jabbing); the turn begins about halfway through the extension')),
      F(480, c, cap('把手轉到 12 點前面一點點，在那裡離開手；冰壺從冰刷頭的中間往外側送出去', 'The handle reaches a point just before 12 o\'clock and leaves the hand; the stone is directed from the middle towards the outside of the broom head')),
      F(560, d, cap('冰壺轉著前進，要在前掛線之前清楚地離手；手臂和手留在放手時的位置，一直到送完', 'The stone travels turning, and must be clearly released before the hog line; the arm and hand keep their release position to the end of the follow-through'))], 60) };
  }

  function sweepClip() {
    function pose(tag, H, n, f) {
      return cu({ tag: tag, hip: [190, 80], n: n, f: f, t: 50, hd: -34, hn: [H - 62, 62], hf: [H - 80, 80] }, 262, { gf: 1, ha: 0 });
    }
    var a = pose('cw1', 312, flat(186), flat(204));
    var b = pose('cw2', 296, flat(190), flat(208));
    var c = pose('cw3', 312, flat(204), flat(186));
    var d = pose('cw4', 296, flat(208), flat(190));
    return { dist: 360, sweep: true, frames: hold([
      F(520, a, cap('刷冰：用整個身體的重量壓在冰刷上，頭不要跑到冰壺的前面', 'Sweeping: press down on the broom with the whole body and keep the head from moving ahead of the stone')),
      F(440, b, cap('刷頭貼著冰面，在冰壺前面來回刷；可以往任何方向刷', 'The brush head on the ice, scrubbing in front of the stone; any direction is allowed')),
      F(440, c, cap('不可以把刷頭舉起來擋在移動的冰壺前面，也不可以在冰壺前面留下碎屑', 'The brush head must not be raised in front of a moving stone and no debris may be left in front of it')),
      F(440, d, cap('通常一個人負責調整方向，另一個人加快速度；只能讓冰壺走得更遠、更直，不能用來讓它變慢', 'Often one sweeper steers and the other adds speed; sweep to make the stone go further and straighter, never to slow it'))], 60) };
  }

  /* ---------- stone, broom, hack, hog line and the top-view handle picture ---------- */
  function stoneSvg(p, sc, gy) {
    var cx = CX + (p.sx - CX) * sc, B = function (dx, dh) { return { x: cx + dx * sc, y: gy - dh * sc }; };
    var out = S.poly([B(-13, 0), B(13, 0), B(15, 3), B(15, 8), B(12, 12), B(-12, 12), B(-15, 8), B(-15, 3), B(-13, 0)], '#2F3440', 1.5, '#8D96A6');
    out += S.poly([B(-14.6, 0.6), B(14.6, 0.6), B(15, 3), B(15, 5), B(-15, 5), B(-15, 3), B(-14.6, 0.6)], '#2F3440', 0.8, '#B8BFCB');
    var L = 3 + 15 * Math.abs(Math.cos((p.ha || 0) * D2R));                               // the handle seen from the side: long when it points at the target, short end-on
    out += S.line(B(-L / 2 + 1.5, 12), B(-L / 2 + 1.5, 14.5), '#8A1A24', 2.4 * sc) + S.line(B(L / 2 - 1.5, 12), B(L / 2 - 1.5, 14.5), '#8A1A24', 2.4 * sc);
    out += S.line(B(-L / 2, 15.6), B(L / 2, 15.6), '#6E1019', 4.6 * sc + 1) + S.line(B(-L / 2, 15.6), B(L / 2, 15.6), '#D6242F', 4.6 * sc);
    return out;
  }
  function broomBack(hand, sc, gy) {                                       // the broom anchored across the back: the free hand holds the pole at the side of the hip (assumption: drawn level)
    var tail = { x: hand.x - 44 * sc, y: hand.y }, neck = { x: hand.x + 40 * sc, y: hand.y };
    var out = S.line(tail, neck, '#3A2A12', 3.6 * sc + 1) + S.line(tail, neck, '#B88A3E', 3.6 * sc);
    out += S.poly([{ x: neck.x - 2 * sc, y: neck.y + 1 * sc }, { x: neck.x + 26 * sc, y: neck.y + 1 * sc }, { x: neck.x + 27 * sc, y: neck.y + 7 * sc }, { x: neck.x - 2 * sc, y: neck.y + 7 * sc }], '#2A2E38', 1.2, '#3C4352');
    out += S.line({ x: neck.x - 1 * sc, y: neck.y + 6.4 * sc }, { x: neck.x + 26 * sc, y: neck.y + 6.4 * sc }, '#E0B23A', 1.8 * sc);
    return out;
  }
  function broomSweep(J, sc, gy) {                                         // the pole runs through both hands down to the head on the ice
    var a = J.hF, b = J.hN, d = { x: b.x - a.x, y: b.y - a.y }, l = Math.sqrt(d.x * d.x + d.y * d.y) || 1; d = { x: d.x / l, y: d.y / l };
    var k = (gy - 1.5 * sc - b.y) / (d.y || 1), head = { x: b.x + d.x * k, y: gy - 1.5 * sc };
    var top = { x: a.x - d.x * 9 * sc, y: a.y - d.y * 9 * sc };
    var out = S.line(top, head, '#3A2A12', 3.6 * sc + 1) + S.line(top, head, '#B88A3E', 3.6 * sc);
    var bd = { x: 1, y: 0 };
    out += S.poly([{ x: head.x - 14 * sc, y: gy - 6.4 * sc }, { x: head.x + 14 * sc, y: gy - 6.4 * sc }, { x: head.x + 15 * sc, y: gy - 0.4 * sc }, { x: head.x - 14 * sc, y: gy - 0.4 * sc }], '#2A2E38', 1.2, '#3C4352');
    out += S.line({ x: head.x - 14 * sc, y: gy - 0.8 * sc }, { x: head.x + 14 * sc, y: gy - 0.8 * sc }, '#E0B23A', 1.8 * sc);
    return { svg: out, head: head };
  }
  function hackSvg(sc, gy) {
    var B = function (x, h) { return { x: CX + (x - CX) * sc, y: gy - h * sc }; };
    return S.poly([B(98, 0), B(114, 0), B(114, 4.2), B(106, 5), B(98, 2.2), B(98, 0)], '#1B1E26', 1.2, '#3A3F4E');
  }
  function topView(p) {                                                    // a small picture from above: the stone, its handle and the direction of travel
    var cx = 334, cy = 78, ha = (p.ha || 0) * D2R, out = '';
    out += S.circle({ x: cx, y: cy }, 20, '#3A3F4E', '#C9CFDA', 1.6);
    out += S.line({ x: cx - 6 * Math.cos(ha), y: cy - 6 * Math.sin(ha) }, { x: cx + 15 * Math.cos(ha), y: cy + 15 * Math.sin(ha) }, '#D6242F', 4.4);
    out += S.line({ x: cx + 24, y: cy }, { x: cx + 52, y: cy }, C.red, 1.6) + S.poly([{ x: cx + 52, y: cy }, { x: cx + 46, y: cy - 4 }, { x: cx + 46, y: cy + 4 }], C.red, 0.5, C.red);
    out += S.text(cx, cy + 36, pick('從上面看', 'seen from above'), { size: 9.5, fill: C.ink, anchor: 'middle' });
    out += S.text(cx, cy + 49, pick('12 點 = 對準目標的方向', '12 o\'clock = pointing at the target'), { size: 9, fill: C.red, anchor: 'middle' });
    return out;
  }

  function makeClip(s) {
    var spec = ({ setup: setupClip, drive: driveClip, slide: slideClip, release: releaseClip, sweep: sweepClip })[s.id]();
    if (WARN.length) { if (w.console) w.console.warn('curling-data:', WARN.join('; ')); WARN.length = 0; }
    return {
      scale: 1.15, cx: CX, base: { x: 200, face: 1, bsN: 1, bsF: 1, fv: 0, sx: 300, ha: -60, gf: 0 }, ground: false, advance: 0, labelAt: [120, 26], still: 0.3, frames: spec.frames,
      props: function (J, c) {
        var p = c.pose, sc = c.scale, gy = c.gy, back = '', front = '', hud = '';
        if (spec.sweep) {
          var br = broomSweep(J, sc, gy);
          back = iceSvg(c, spec.dist) + stoneSvg(p, sc, gy) + skates(p, 'curl', c); front = br.svg;
          hud += S.text(12, 120, pick('冰壺在旁邊的賽道', 'the stone is in the'), { size: 10.5, fill: C.red, anchor: 'start' }) + S.text(12, 133, pick('（畫在人的後面）', 'next lane (drawn behind)'), { size: 10.5, fill: C.red, anchor: 'start' });
        } else {
          back = iceSvg(c, spec.dist);
          if (spec.hack) back += hackSvg(sc, gy);
          if (spec.hog) { var hx = 345 + 60 * (1 - (c.phase || 0)); back += S.rect(CX + (hx - CX) * sc, gy - 0.4 * sc, 10 * sc, 3 * sc, '#D6242F', 'none', 0) + S.text(Math.min(CX + (hx + 5 - CX) * sc, 384), gy + 22, pick('前掛線', 'hog line'), { size: 9.5, fill: C.red, anchor: 'middle' }); }
          back += broomBack(J.hF, sc, gy) + stoneSvg(p, sc, gy) + skates(p, 'curl', c);
          if (spec.inset) hud += topView(p);
        }
        return { back: back, front: front, hud: hud };
      }
    };
  }

  /* ---------- the five lessons ---------- */
  var LIST = [
    { id: 'setup', n: 1, zh: '起踏器上的準備姿勢', py: 'Set-up in the Hack', en: 'Set-up in the Hack',
      type: { zh: '基礎 · 投擲', en: 'Basics · Delivery' }, muscles: { zh: '大腿、臀部、核心、肩膀', en: 'Thighs, glutes, core, shoulders' },
      equip: { zh: '冰壺鞋（一隻滑行鞋、一隻止滑鞋）、冰壺、冰刷（掃把）', en: 'Curling shoes (one slider, one gripper), a stone, a broom' }, dose: { zh: '每次練習前擺 10 次，請教練檢查', en: '10 set-ups before each practice, checked by a coach' },
      tags: { zh: ['止滑腳腳掌頂住起踏器', '重心 50／50'], en: ['Gripper ball against the hack', 'Weight 50/50'] },
      note: { zh: '腳頂住起踏器 · 膝蓋在腳上 · 握力 4-6', en: 'FOOT ON THE HACK · KNEES OVER FEET · GRIP 4-6/10' },
      how: { zh: '起踏器是冰上的腳踏。止滑腳（後腳）的腳掌正對著起踏器，鞋帶指向目標的掃把；滑行腳（前腳）的腳跟和止滑腳的腳尖大約齊平，兩腳平行、相距約 2 到 3 英寸（5 到 8 公分），重心 50／50。膝蓋疊在腳的上方，髖和肩都和目標線垂直，肩膀和冰面平行。冰壺放在起踏器中間和中線邊緣之間，要遠遠在止滑腳膝蓋的前面，把手先轉到 10 點或 2 點的位置，再握上去；食指放在把手中間，手腕稍微有一點折（半高的位置），握力 4 到 6 分（滿分 10，輕的球輕一點、重的球緊一點）。冰刷放在背後固定（和目標線成 30 到 35 度），或平放在冰面上、和目標線平行；動畫畫的是平放在冰上、前手握著刷桿的那種。', en: 'The hack is the foothold on the ice. The ball of the gripper (back) foot sits squarely against the hack with the laces pointing at the target broom; the heel of the slider (front) foot is level with the gripper toe, the feet are parallel and 2 to 3 inches (5 to 8 cm) apart, and the weight is 50/50. The knees stack over the feet, the hips and shoulders are square to the target line and the shoulders are level with the ice. The stone sits between the middle of the hack and the centre-line edge, well ahead of the gripper kneecap, with the handle already turned to 10 or 2 o\'clock before the hand goes on; the index finger is centred on the handle with a slight break in the wrist (a semi-high position) and a grip pressure of 4 to 6 out of 10 (lighter for a draw, firmer for a heavy hit). The broom is anchored across the back (30 to 35 degrees to the target line) or lies flat on the ice parallel to the line; the drawing shows the flat-on-the-ice version with the free hand on the pole.' },
      mistakes: { zh: '握得太緊；把手沒有先轉好；冰壺放得太靠近身體；兩腳沒有平行；肩膀歪向一邊（我們的整理，來源只寫了正確做法）。', en: 'A tight grip; the handle not pre-set; the stone too close to the body; feet not parallel; one shoulder dropped (our reading: the checklist describes the right way, not the faults).' },
      practice: { zh: '在冰上不出發，只擺姿勢：檢查腳的位置、膝蓋、肩膀，再放鬆握力，重複 10 次。', en: 'On the ice, only set up without throwing: check the feet, the knees and the shoulders, relax the grip, and repeat 10 times.' },
      use: { zh: '每一次投擲都從同一個準備姿勢開始，所以姿勢越固定，後面的蹬出、滑行和放手就越穩定。', en: 'Every delivery starts from the same set-up, so the steadier it is, the steadier the drive, slide and release that follow.' },
      bars: [['平衡', 'Balance', 85], ['穩定', 'Stability', 88], ['姿勢', 'Posture', 90], ['放鬆', 'Relaxation', 80]] },

    { id: 'drive', n: 2, zh: '從起踏器蹬出', py: 'The Drive out of the Hack', en: 'The Drive out of the Hack',
      type: { zh: '投擲 · 蹬出', en: 'Delivery · Drive' }, muscles: { zh: '臀部、大腿、核心、小腿', en: 'Glutes, thighs, core, calves' },
      equip: { zh: '冰壺鞋、冰壺、冰刷', en: 'Curling shoes, a stone, a broom' }, dose: { zh: '每次 5 次，慢慢蹬、不求遠', en: 'Sets of 5, slow and short, no need for distance' },
      tags: { zh: ['滑行腳直直往後再穿過去', '手臂伸直不主動出力'], en: ['Slider foot straight back and through', 'Straight arm, no active push'] },
      note: { zh: '髖帶動 · 手臂伸直 · 冰壺在最前', en: 'HIPS DRIVE · ARM STRAIGHT · STONE FURTHEST FORWARD' },
      how: { zh: '蹬出有兩個動作：先往後、再往前。滑行腳沿著通往目標掃把的直線直直地往後收，由髖來帶動，重心跟著移到滑行腳上；髖稍微抬起，冰壺跟著手臂一起往後移。接著重心先回到止滑腳，再移到過了起踏器的滑行腳上，止滑腳從起踏器蹬出去；球越重，蹬的時間越晚，蹬出來的方向就越水平。整個過程中，肩膀和準備時一樣和目標線垂直、和冰面平行，投擲手臂保持伸直、和冰面至少成 45 度，冰壺永遠是最前面的點，手臂不主動用力，由腿來驅動；握力和把手的位置也和準備時一樣。', en: 'The drive has two movements, back then forward. The slider foot goes straight back along the line to the target broom, powered by the hips, with the weight following onto the slider foot; the hips rise a little and the stone goes back with the arm. Then the weight returns to the gripper foot and moves forward onto the slider foot as it passes the hack while the gripper foot pushes off the hack; the heavier the shot, the later the push-off and the more horizontal it is. Throughout, the shoulders stay square to the line and level with the ice as in the set-up, the throwing arm stays straight and at least 45 degrees to the ice, the stone is always the furthest point forward, the arm does no active pushing (the legs drive), and the grip and handle position stay as they were.' },
      mistakes: { zh: '用手臂去推冰壺；滑行腳歪著出去；肩膀跟著歪；蹬得太早、力量往上而不是往前（我們的整理，來源只寫了正確做法）。', en: 'Pushing the stone with the arm; the slider foot going out sideways; the shoulders turning with it; pushing off too early so the force goes up instead of forward (our reading: the checklist describes the right way, not the faults).' },
      practice: { zh: '不放開冰壺，只練往後、往前的蹬出，想著「腿在做功、手臂像一根桿子」。', en: 'Without letting go, rehearse the back-and-forward drive, thinking of the legs doing the work and the arm as a rod.' },
      use: { zh: '蹬出決定冰壺的速度（也就是「重量」）；一個好的蹬出讓後面的滑行簡單很多。', en: 'The drive sets the speed (the weight) of the stone, and a good drive makes the slide that follows much easier.' },
      bars: [['力量', 'Power', 82], ['平衡', 'Balance', 82], ['時機', 'Timing', 85], ['準確度', 'Accuracy', 80]] },

    { id: 'slide', n: 3, zh: '滑行', py: 'The Slide', en: 'The Slide',
      type: { zh: '投擲 · 滑行', en: 'Delivery · Slide' }, muscles: { zh: '核心、髖屈肌、大腿、肩膀', en: 'Core, hip flexors, thighs, shoulders' },
      equip: { zh: '冰壺鞋、冰壺、冰刷', en: 'Curling shoes, a stone, a broom' }, dose: { zh: '先練滑行不放手，每趟 5 次', en: 'Slide without releasing first, 5 slides a set' },
      tags: { zh: ['後腳伸直、腳趾背貼著冰', '頭在目標線正中'], en: ['Trailing leg straight, tops of toes on the ice', 'Head centred on the target line'] },
      note: { zh: '滑行腳對準中線 · 後腳伸直 · 肩膀水平', en: 'SLIDER ON MID-LINE · BACK LEG STRAIGHT' },
      how: { zh: '蹬出之後滑行腳「落」在目標線上：腳踝內側對準冰壺的中線，不偏過去（drift）也不落在後面（fade）。後腳（止滑腳）完全伸直，整條腿都在冰壺的左右範圍之內，腳和腳踝成直角，最好是腳趾的上面貼著冰，這樣最穩、摩擦也最少。肩膀和準備時一樣和目標線垂直、和冰面平行，頭放在目標線的正中（可以稍微歪頭，讓慣用眼對準冰壺的中線）。投擲手臂在滑行的前半段（大約從後線到 T 線）保持伸直，之後慢慢在手肘放鬆（大約從 T 線到圓圈頂端），這樣對冰壺的速度比較敏感。把手的位置和握力一直不變。', en: 'After the drive the slider foot plants on the target line, with the inside of the ankle in line with the mid-line of the stone, not drifting across it or fading short of it. The trailing (gripper) leg is fully extended and lies inside the outer borders of the stone, the foot square to the ankle and ideally with the tops of the toes on the ice, which is the most stable and has the least friction. The shoulders stay square to the line and level with the ice, and the head stays centred on the target line (it may tilt so the dominant eye lines up with the middle of the stone). The throwing arm stays extended in the first part of the slide (about the back line to the T-line) and then softens at the elbow (about the T-line to the top of the rings), which gives more feel for the speed of the stone. The handle position and the grip stay as they were.' },
      mistakes: { zh: '滑行腳落得歪；後腳跑到冰壺的外面；肩膀歪；眼睛看冰壺、不看目標；手臂太早放鬆（我們的整理，來源只寫了正確做法）。', en: 'A slider foot planted off the line; the trailing leg outside the width of the stone; a dropped shoulder; looking at the stone instead of the target; softening the arm too early (our reading: the checklist describes the right way, not the faults).' },
      practice: { zh: '先扶著冰刷慢慢滑，不放手，數三秒、保持姿勢；有教練從後面看你的腳和肩膀是否在一條線上。', en: 'Slide slowly with the stone in your hand, hold the position for a three-count, and ask a coach to look from behind to see whether the feet and shoulders line up.' },
      use: { zh: '滑行是冰壺投擲的核心：身體要和冰壺一起走在目標線上，放手時才不會把冰壺推偏。', en: 'The slide carries the body along the target line with the stone, so that the release does not push the stone off line.' },
      bars: [['平衡', 'Balance', 90], ['核心', 'Core', 85], ['柔軟度', 'Flexibility', 80], ['穩定', 'Stability', 88]] },

    { id: 'release', n: 4, zh: '放手與旋轉', py: 'Release and Rotation', en: 'Release and Rotation',
      type: { zh: '投擲 · 放手', en: 'Delivery · Release' }, muscles: { zh: '前臂、手腕、肩膀、核心', en: 'Forearm, wrist, shoulder, core' },
      equip: { zh: '冰壺鞋、冰壺、冰刷', en: 'Curling shoes, a stone, a broom' }, dose: { zh: '每次 5 次，數冰壺轉幾圈', en: 'Sets of 5, counting the turns of each stone' },
      tags: { zh: ['約一半時開始轉', '12 點前一點點放手'], en: ['Start the turn about halfway', 'Let go just before 12 o\'clock'] },
      note: { zh: '順順伸出 · 一半開始轉 · 12 點前放手', en: 'EXTEND · TURN HALFWAY · LET GO BEFORE 12' },
      how: { zh: '放手是把手臂順順地向前伸出去，距離至少 6 英尺（約 1.8 公尺，球越重越長），不能用戳的。手臂伸到大約一半時開始轉動把手，每次的節奏都一樣；把手從預先轉好的 10 點（內旋）或 2 點（外旋）轉到 12 點前面一點點，在那裡離開手，這樣冰壺的方向不會被改變太多。放手時把冰壺從冰刷頭的中間往外側送出去（「迷你送出」）。內旋時，手和手臂放手後會看到 1 到 2 個指關節（看不到手掌）；外旋則看到 1 到 2 個掌墊。冰壺要順順地轉 4.5 到 5 圈或更多才停。規則 R5(e)：冰壺要在碰到前掛線之前清楚地離開手。', en: 'The release is a smooth extension of the throwing arm over a distance of at least 6 feet (about 1.8 m, longer for heavier shots), with no jabbing. The turn starts about halfway through the extension, with the same tempo every time; the handle goes from its pre-set 10 o\'clock (in-turn) or 2 o\'clock (out-turn) to a point just before 12 o\'clock, where it leaves the hand, so the direction of the stone is not changed much. The stone is directed from the middle towards the outside of the broom head (the mini-set). On an in-turn one or two knuckles (and none of the palm) are visible after separation; on an out-turn one or two palm pads. The stone should turn 4.5 to 5 or more times before it stops. Rule R5(e): the stone must be clearly released from the hand before it reaches the hog line. The drawing shows only the last stretch of the arm extension, because the drawn arm is only so long.' },
      mistakes: { zh: '用手臂戳出去；轉得太快或太慢；放手時把把手轉過頭或轉不夠；放手太晚（我們的整理，來源只寫了正確做法）。', en: 'Jabbing the arm out; a rushed or a slow turn; turning the handle too far or not far enough; releasing too late (our reading: the checklist describes the right way, not the faults).' },
      practice: { zh: '在地板上用小盤子練「伸、轉、放」的節奏；在冰上先慢滑，只看冰壺轉幾圈。', en: 'Practise the extend, turn, let-go rhythm on a floor with a smooth plate; then on the ice slide slowly and only count the turns.' },
      use: { zh: '轉動讓冰壺沿著弧線前進，也讓它在別的冰壺旁邊「彎」進位置；沒有轉，就沒辦法控制冰壺的路線。', en: 'The rotation makes the stone curl along its path and into position, and without it the line of the stone cannot be controlled.' },
      bars: [['手感', 'Touch', 88], ['時機', 'Timing', 88], ['準確度', 'Accuracy', 85], ['放鬆', 'Relaxation', 82]] },

    { id: 'sweep', n: 5, zh: '刷冰', py: 'Sweeping', en: 'Sweeping',
      type: { zh: '團隊 · 刷冰', en: 'Team · Sweeping' }, muscles: { zh: '核心、肩膀、手臂、大腿', en: 'Core, shoulders, arms, thighs' },
      equip: { zh: '冰壺鞋（兩隻都是止滑鞋）、冰刷（掃把）', en: 'Curling shoes (both gripper), a broom' }, dose: { zh: '每次刷 30 秒，兩人一組', en: 'Sets of 30 seconds, in pairs' },
      tags: { zh: ['用全身的重量壓', '頭不要超過冰壺'], en: ['Press with the whole body', 'Keep the head behind the stone'] },
      note: { zh: '全身壓 · 頭不超過冰壺 · 不刷慢', en: 'PRESS WITH THE BODY · HEAD BEHIND THE STONE' },
      how: { zh: '刷冰是冰壺滑出去之後，兩位隊友在前面用冰刷刷冰面，讓冰壺走得更遠、更直，也可以稍微改變冰壺的彎度。刷冰的人用整個身體的重量壓在冰刷上，同時頭不要跑到冰壺的前面。通常是一個人負責調整方向，另一個人加快速度。規則 R8(a)：可以往任何方向刷，不需要蓋住整個冰壺的寬度；不能把刷頭舉起來擋在移動的冰壺前面，不能在移動的冰壺前面留下碎屑，刷完要停在冰壺的兩邊。世界冰壺聯盟 2026 年 1 月的刷冰政策：刷冰只可用來讓冰壺走得更遠、更直，不能用來讓冰壺變慢。動畫畫的是一位刷冰的人；冰壺在旁邊的賽道，所以畫在人的後面。', en: 'Sweeping is done by two teammates with brooms in front of the stone after it has left the thrower; it makes the stone travel further and straighter and can change how much it curls. The sweeper presses with the whole body on the broom while keeping the head from moving ahead of the stone. Often one sweeper steers and the other adds speed. Rule R8(a): sweeping can be in any direction and need not cover the whole width of the stone; the brush head must not be raised in front of a moving stone, no debris may be left in front of a moving stone, and sweeping must finish to either side of the stone. The World Curling Sweeping Technique Policy (January 2026): sweeping is acceptable to make a stone go further and hold it straighter, not to slow it down. The drawing shows one sweeper; the stone is in the next lane, so it is drawn behind the person.' },
      mistakes: { zh: '頭跑到冰壺前面；只用手臂刷、身體不壓；把刷頭舉起來擋在冰壺前面；刷完留下碎屑；為了讓冰壺變慢而刷（不被允許）（我們的整理，規則只寫了不可以做的事）。', en: 'The head ahead of the stone; scrubbing with the arms only and no body weight; lifting the brush head in front of the stone; leaving debris; sweeping to slow the stone, which is not allowed (our reading, the rules only say what is not allowed).' },
      practice: { zh: '先在冰上慢慢走，對著一個固定的冰壺練「壓、刷」，數 30 秒；再和同伴一起，一個人調整方向、一個人加速。', en: 'Walk slowly on the ice and practise press-and-brush for 30 seconds on a stationary stone; then in pairs, one steering and one adding speed.' },
      use: { zh: '刷冰讓冰壺走得更遠、更直，是冰壺團隊合作的重要部分。', en: 'Sweeping lets the stone go further and straighter and is the main part of the teamwork in curling.' },
      bars: [['耐力', 'Endurance', 88], ['力量', 'Strength', 80], ['平衡', 'Balance', 82], ['默契', 'Teamwork', 90]] }
  ];

  w.CURLING = { LIST: LIST, makeClip: makeClip };
})(window);
