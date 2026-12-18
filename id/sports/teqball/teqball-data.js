/* Teqball (泰克球) — 5 lessons: the ready position, the serve (kicked), receiving with the chest and thigh, the instep
 * return over the table and the header return.
 * Side view of a right-footed player facing +x; the TEQ table is on the right. The near leg is the right (kicking) leg.
 * Units: 0.0095 m per figure unit, as in football. The table (FITEQ rulebook 2025, TEQ One): 3 m long (316 units), the
 * playing surface curves down from its highest point, 0.76 m (80) at the net, to 0.565 m (59.5) at both ends, the net
 * 14 cm (14.7) above the surface. The curve between those points is drawn as a parabola (our simplification). Serve
 * lesson only: the service line 2 m (210 units) behind the table.
 * Poses are absolute (hip x / y, torso lean t, head tilt h, arm angles su/sl/fu/fl, ankle targets fN / fF with foot angle
 * ftN / ftF), like parkour, so a standing foot stays exactly where it was put. A kicking leg can be written by angles
 * (thigh, shin) with legA(); it is turned into an ankle target. Between two key poses every move is cut into sixths and
 * each in-between pose is nudged until the feet reach their targets and no joint goes through the floor or the table.
 * Foot angle ft: 90 = flat, toes forward (+x); lower = toes pointing down.
 *
 * The ball (size 5, radius 11.6 units). Pose keys, as in football: `bv` = shown, `bx`/`bh` = position and height of its
 * centre when free, `bft` = on the instep of the near foot, `bn` = resting on the open near palm (serve only, before the
 * toss — the only moment a hand may hold the ball), plus three teqball touches: `btg` = on top of the near thigh,
 * `bcs` = against the chest, `bhd` = on the forehead. `bf`, `b2`, `bat` are kept at 0 for the shared tools. Every key has a
 * default in the clip base, so no key tweens from a later frame.
 * A free ball flies on a parabola in clip time (constant speed along x, a constant-gravity arc), worked out here for every
 * in-between frame, so it bounces on the table surface and never passes through it.
 * Our own wording of widely taught technique; the rules in the guide follow the FITEQ Official Rules and Regulations of
 * Teqball (2025 edition) and FITEQ's 2026 changes as we understand them.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  var sin = function (a) { return Math.sin(a * D2R); }, cos = function (a) { return Math.cos(a * D2R); };

  // floor line y 214; an ankle of a flat foot standing on the floor sits at GA
  var FLOOR = 214, GA = 211, R = 11.6;
  var LEN = 316, HALF = 157, TOP = 80, END = 59.5, NET = 14.7;
  // where the near end of the table is, per lesson (the serve lesson needs room for the 2 m to the service line)
  var TX = { ready: 196, serve: 294, receive: 196, instep: 196, header: 196 };
  var SVC = 210;                                            // service line: 2 m from the table
  var SCALE = { ready: 0.62, serve: 0.5, receive: 0.62, instep: 0.62, header: 0.62 };
  var CX = { ready: 210, serve: 200, receive: 210, instep: 210, header: 210 };

  /* the playing surface: height above the floor at x (or -1 off the table) */
  function surfH(id, x) {
    var x0 = TX[id], nx = x0 + HALF, d = (x - nx) / HALF;
    if (x < x0 || x > x0 + LEN) return -1;
    return END + (TOP - END) * (1 - d * d);
  }
  function netX(id) { return TX[id] + HALF; }
  /* the height of the ball's centre when it rests on the curved surface at x (touching it, not cutting into it) */
  function bounceH(id, x) {
    var h = 0; for (var dx = -R; dx <= R; dx += 0.5) { var s = surfH(id, x + dx); if (s >= 0) h = Math.max(h, s + Math.sqrt(Math.max(0, R * R - dx * dx))); }
    return h + 0.2;
  }

  /* feet: by the toe point and foot angle (ankle 10 back along the foot) or by the ankle */
  function toe(x, y, ft) { return { ank: { x: x - 10 * sin(ft), y: y - 10 * cos(ft) }, ft: ft }; }
  function ank(x, y, ft) { return { ank: { x: x, y: y }, ft: ft }; }
  function legA(th, sh, ft) { return { rel: { x: 44 * sin(th) + 44 * sin(sh), y: 44 * cos(th) + 44 * cos(sh) }, ft: ft }; }   // by angles, from the hip
  /* one pose: hip (x, y), torso lean t, head tilt h, arms (angles), feet */
  function Q(x, y, t, h, arms, fN, fF) {
    var p = { x: x, y: y, t: t, h: h, su: arms.su, sl: arms.sl, fu: arms.fu, fl: arms.fl, luN: arms.luN || 1, laN: arms.laN || 1, luF: arms.luF || 1, laF: arms.laF || 1, kbN: 1, kbF: 1 };
    [['N', fN], ['F', fF]].forEach(function (q) {
      var f = q[1]; p['f' + q[0]] = f.ank || { x: x + f.rel.x, y: y + f.rel.y }; p['ft' + q[0]] = f.ft;
    });
    return p;
  }
  // arms: relaxed and bent in front of the hips; spread for balance (seen from the side they hang back); balance for a right-foot kick
  var READYA = { su: 12, sl: 50, fu: -4, fl: 40 };
  var WIDE = { su: -42, sl: -22, fu: -30, fl: -8 };
  var KICKA = { su: -38, sl: -14, fu: 100, fl: 120, luF: 0.55, laF: 0.55 };  // (the far arm goes up and out to the side: drawn shorter)
  var SIDEA = { su: -20, sl: 6, fu: 20, fl: 40 };
  var FOLLOWA = { su: -30, sl: -6, fu: 60, fl: 84, luF: 0.6, laF: 0.6 };

  /* the ready stance, hips at H, feet placed from F (default H): knees bent, chest forward, on the balls of the feet. A foot
   * that later goes flat keeps its toe where it was (toeFlat), so changing between the two never slides a foot. */
  function ready(H, o) {
    o = o || {};
    var F = o.f === undefined ? H : o.f;
    return Q(H, o.y || 131, o.t === undefined ? 22 : o.t, o.h === undefined ? -16 : o.h, o.a || READYA,
      toe(F + 20, GA, o.ft || 68), toe(F + 2, GA, o.ft || 68));
  }
  function nearFlat(F) { return toe(F + 20, GA, 90); }
  function farFlat(F) { return toe(F + 2, GA, 90); }

  /* ---------- 1. the ready position ---------- */
  function readyClip() {
    var H = 104, up = Q(H, 125, 4, 4, { su: 6, sl: 12, fu: -6, fl: 2 }, nearFlat(H), farFlat(H));
    var set = ready(H + 4, { f: H, t: 14, h: -18 });
    return [{ d: 600, p: up, ball: null, c: cap('站在球桌端線後方約一公尺，先自然站好', 'Stand about a metre behind the end of the table') },
      { d: 520, p: ready(H), ball: null, c: cap('雙腳與肩同寬、屈膝、上身稍微前傾，重心在前腳掌', 'Feet shoulder-width apart, knees bent, chest a little forward, weight on the balls of the feet') },
      { d: 480, p: ready(H), ball: { x: 540, h: 100 }, fly: 30, c: cap('雙手放鬆在身體兩側，眼睛盯著對手和球', 'Arms relaxed at your sides, eyes on the opponent and the ball') },
      { d: 300, p: ready(H, { ft: 58, y: 132 }), ball: { x: 262 }, fly: 26, c: cap('球過網落在你這一側時，腳跟微微離地，準備移動', 'As the ball crosses the net and bounces on your side, let the heels go light, ready to move') },
      { d: 300, p: ready(H + 4, { f: H, t: 16, h: -16 }), ball: undefined, c: cap('身體跟著球的路線調整，需要時用小步移動', 'Shift with the line of the ball, taking small steps when you need to') },
      { d: 260, p: set, ball: { x: 190, h: 112 }, c: cap('站穩、保持低重心：可以用大腿、胸口、腳或頭接第一下', 'Set and low: ready to take the first touch with the thigh, chest, foot or head') },
      { d: 500, p: set, ball: null }];
  }

  /* ---------- 2. the serve (kicked, first serve), from behind the service line ---------- */
  function serveClip() {
    var L = TX.serve - SVC;                                       // the service line (x 84)
    var stand = toe(L - 12, GA, 90);                              // the standing (far, left) foot, toes 12 units (11 cm) behind the line
    var back = toe(L - 42, GA, 90);
    var HOLDA = { su: 60, sl: 62, fu: -10, fl: 8, luF: 0.55, laF: 0.55 };
    var hold = Q(L - 34, 127, 8, 8, HOLDA, back, stand);
    return [{ d: 700, p: hold, ball: { at: 'hn' }, c: cap('站在發球線後方，球靜止放在攤平的手掌上', 'Stand behind the service line with the ball resting still on an open palm') },
      { d: 260, p: Q(L - 28, 127, 6, 4, { su: 44, sl: 40, fu: 90, fl: 110, luF: 0.55, laF: 0.55 }, ank(L - 54, 196, 40), stand), ball: { at: 'hn' }, fly: 9, c: cap('從手上把球拋起或放下 — 之後手臂絕對不能再碰球', 'Toss or drop the ball from the hand — from then on the arms must never touch it') },
      { d: 260, p: Q(L - 22, 128, 2, 6, KICKA, legA(-14, -74, 22), stand), ball: undefined, c: cap('踢球腳往後擺，支撐腳踩穩在發球線後', 'Swing the kicking leg back, the standing foot set behind the line') },
      { d: 200, p: Q(L - 18, 128, -6, 14, KICKA, legA(60, 34, 70), stand), ball: { at: 'ft' }, fly: 86, c: cap('球在空中時，用腳背（鞋帶部位）踢球，腳踝鎖緊；支撐腳不離地', 'Kick the ball out of the air with the instep (laces), ankle locked; the standing foot stays on the ground') },
      { d: 640, p: Q(L - 14, 127, -12, 4, FOLLOWA, legA(96, 84, 112), stand), ball: undefined, c: cap('向前上方順勢送出，球要越過球網', 'Follow through forwards and up so the ball clears the net') },
      { d: 420, p: Q(L - 12, 130, 8, -6, SIDEA, toe(L + 6, GA, 90), stand), ball: { x: 540 }, fly: 30, c: cap('球必須先落在對方的檯面上', 'The ball must bounce first on the opponent\'s half') },
      { d: 320, p: Q(L - 26, 128, 6, -4, SIDEA, ank(L - 24, 190, 60), stand), ball: { x: 660, h: 40 }, c: cap('發球失誤還有第二次機會，但第二發不能用腳', 'If a serve fails you get a second attempt — but the second serve may not use the feet') },
      { d: 500, p: Q(L - 34, 127, 8, 6, m(READYA, { luF: 0.55, laF: 0.55 }), back, stand), ball: null }];
  }

  /* ---------- 3. receiving with the chest and the thigh (then the return is the third touch) ---------- */
  function receiveClip() {
    var H = 106, plant = farFlat(H);
    return [{ d: 480, p: ready(H), ball: { x: 540, h: 104 }, fly: 30, c: cap('準備姿勢，看著對手回過來的球', 'Ready position, watching the ball come back from the opponent') },
      { d: 300, p: ready(H + 2, { f: H, t: 10 }), ball: { x: 262 }, fly: 34, c: cap('讓球在你這一側的檯面上彈一次（規則要求）', 'Let the ball bounce once on your half of the table (the rules require it)') },
      { d: 260, p: Q(H, 132, -10, 8, WIDE, toe(H + 20, GA, 76), plant), ball: undefined, c: cap('雙臂打開，從髖部稍微後仰，挺胸迎球', 'Arms out wide, lean back a little from the hips and offer the chest') },
      { d: 220, p: Q(H - 2, 134, -14, 22, WIDE, toe(H + 20, GA, 76), plant), ball: { at: 'cs' }, fly: 5, c: cap('第 1 觸：胸口接球，接觸時身體往後收，卸掉球速', 'Touch 1: the chest. Give with the body as the ball lands to take the pace off') },
      { d: 260, p: Q(H - 8, 128, -4, 26, WIDE, legA(84, 6, 96), plant), ball: { at: 'tg' }, fly: 24, c: cap('第 2 觸：球落到抬平的大腿上，輕輕往上托', 'Touch 2: the ball drops onto the raised thigh, which lifts it gently') },
      { d: 260, p: Q(H - 4, 127, 4, 14, { su: -38, sl: -14, fu: -30, fl: -8 }, legA(-12, -76, 20), plant), ball: undefined, c: cap('換別的身體部位：踢球腳往後準備', 'Change body part: draw the kicking leg back') },
      { d: 200, p: Q(H - 12, 126, -8, 16, KICKA, legA(80, 50, 80), plant), ball: { at: 'ft' }, fly: 80, c: cap('第 3 觸：腳背把球挑回去 — 每邊最多三觸，同一部位不能連續觸球', 'Touch 3: the instep sends it back — three touches at most, never the same body part twice in a row') },
      { d: 500, p: Q(H - 10, 127, -12, 4, FOLLOWA, legA(100, 90, 112), plant), ball: undefined, c: cap('球越過網，落在對方檯面', 'The ball clears the net and lands on the opponent\'s half') },
      { d: 380, p: Q(H, 130, 8, -8, SIDEA, nearFlat(H), plant), ball: { x: 440 }, fly: 30 },
      { d: 300, p: ready(H), ball: { x: 600, h: 44 } },
      { d: 400, p: ready(H), ball: null }];
  }

  /* ---------- 4. the instep return (a volley straight after the bounce) ---------- */
  function instepClip() {
    var H = 100, plant = farFlat(H);
    return [{ d: 480, p: ready(H), ball: { x: 540, h: 108 }, fly: 30, c: cap('準備姿勢，判斷來球的落點', 'Ready position: read where the ball will land') },
      { d: 260, p: Q(H - 2, 130, 6, -10, SIDEA, toe(H + 20, GA, 70), plant), ball: { x: 262 }, fly: 32, c: cap('球在你這一側彈一次；支撐腳（左腳）踩穩在球後方', 'The ball bounces once on your half; plant the standing (left) foot behind its line') },
      { d: 260, p: Q(H - 4, 128, 4, 12, KICKA, legA(-12, -76, 20), plant), ball: undefined, c: cap('踢球腳往後擺，另一手打開保持平衡', 'Swing the kicking leg back, the other arm out for balance') },
      { d: 200, p: Q(H - 12, 126, -8, 16, KICKA, legA(80, 50, 80), plant), ball: { at: 'ft' }, fly: 80, c: cap('在球落下到膝蓋高度時，用腳背輕輕挑球，腳踝鎖緊', 'As the ball drops to about knee height, lift it with the instep, ankle locked') },
      { d: 500, p: Q(H - 10, 127, -12, 4, FOLLOWA, legA(100, 90, 112), plant), ball: undefined, c: cap('往前上方送，讓球高高越過網 — 不要用力抽', 'Follow through up and forwards so the ball arcs over the net — a lift, not a blast') },
      { d: 380, p: Q(H, 130, 8, -8, SIDEA, nearFlat(H), plant), ball: { x: 440 }, fly: 30, c: cap('球落在對方檯面；踢球腳落地，回到準備姿勢', 'The ball lands on the opponent\'s half; put the foot down and get ready again') },
      { d: 300, p: ready(H), ball: { x: 600, h: 44 } },
      { d: 400, p: ready(H), ball: null }];
  }

  /* ---------- 5. the header return ---------- */
  function headerClip() {
    var H = 112, plant = farFlat(H), front = nearFlat(H);
    var UP = { su: 80, sl: 110, fu: 70, fl: 104, luN: 0.55, laN: 0.55, luF: 0.55, laF: 0.55 };   // arms up and out to the sides
    return [{ d: 460, p: ready(H), ball: { x: 540, h: 122 }, fly: 56, c: cap('準備姿勢，看到對手打出高球', 'Ready position; the opponent sends a high ball') },
      { d: 340, p: Q(H, 130, 6, -10, READYA, front, plant), ball: { x: 300 }, fly: 46, c: cap('球在你這一側彈一次後高高彈起；雙腳站穩', 'It bounces once on your half and rises high; set your feet') },
      { d: 300, p: Q(H - 4, 130, -16, 4, UP, front, plant), ball: undefined, c: cap('從髖部往後仰，雙臂抬起保持平衡（手不能碰球），眼睛盯球', 'Lean back from the hips with the arms up for balance (never touching the ball), eyes on it') },
      { d: 420, p: Q(H + 4, 130, 10, 6, { su: 10, sl: 70, fu: 0, fl: 60 }, front, plant), ball: { at: 'hd' }, fly: 22, c: cap('上身向前擺，用前額髮際處把球頂向下越過網：眼睛睜開、下巴收緊', 'Swing the upper body forwards and head the ball down over the net with the forehead: eyes open, chin tucked') },
      { d: 420, p: Q(H + 6, 131, 14, -6, SIDEA, front, plant), ball: { x: 420 }, fly: 30, c: cap('球落在對方檯面；下一次回球要換別的部位', 'It lands on the opponent\'s half; your next return must use a different body part') },
      { d: 300, p: ready(H), ball: { x: 580, h: 50 } },
      { d: 400, p: ready(H), ball: null }];
  }

  /* hands (the owner's order: wrist and hand shape must be detailed). Serve: the ball rests on a flat, open palm (caption; the
   * palm is level, so the hand bends back about 28 degrees from the forearm: assumption). Arms held out wide for balance
   * (receive, header, the free arm of a kick) have open hands (caption: arms out wide / up for balance). Everything else is
   * relaxed. The feet and ankles of the kicks were already set pose by pose in this file (instep pointed, ankle locked). */
  function hands(id, K) {
    K.forEach(function (f, i) {
      var p = f.p; p.wN = 0; p.wF = 0; p.hsN = 'relaxed'; p.hsF = 'relaxed';
      if (p.su === -42 || p.su === 80) { p.hsN = 'open'; p.hsF = 'open'; }
      if (p.fu === 100) p.hsF = 'open';
      if (id === 'serve' && i <= 1) { p.hsN = 'open'; p.wN = 28; }
    });
    return K;
  }
  var CLIPS = { ready: readyClip, serve: serveClip, receive: receiveClip, instep: instepClip, header: headerClip };

  /* ---------- the ball against the body: where each touch holds it (world units) ---------- */
  function unit(a, b) { var dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1; return { x: dx / L, y: dy / L }; }
  function contact(J, at, sc) {
    var v, n, q, r = R * sc;
    if (at === 'ft') { v = unit(J.aN, J.tN); n = { x: v.y, y: -v.x }; q = S.mid(J.aN, J.tN, 0.5); return { x: q.x + n.x * (r + 2 * sc), y: q.y + n.y * (r + 2 * sc) }; }
    if (at === 'tg') { v = unit(J.hipN, J.kN); n = { x: v.y, y: -v.x }; q = S.mid(J.hipN, J.kN, 0.7); return { x: q.x + n.x * (r + 4 * sc), y: q.y + n.y * (r + 4 * sc) }; }
    if (at === 'cs') { v = unit(J.hip, J.sh); n = { x: -v.y, y: v.x }; q = S.mid(J.hip, J.sh, 0.64); return { x: q.x + n.x * (r + 5 * sc), y: q.y + n.y * (r + 5 * sc) }; }
    if (at === 'hd') { v = unit(J.sh, J.head); n = { x: -v.y, y: v.x }; var d = { x: n.x + v.x * 0.25, y: n.y + v.y * 0.25 }, L = Math.hypot(d.x, d.y); return { x: J.head.x + d.x / L * (11 * sc + r + sc), y: J.head.y + d.y / L * (11 * sc + r + sc) }; }
    if (at === 'hn') { v = unit(J.eN, J.hN); return { x: J.hN.x + v.x * 2 * sc, y: J.hN.y - r - 2 * sc }; }
    return null;
  }
  var AT = { ft: 'bft', tg: 'btg', cs: 'bcs', hd: 'bhd', hn: 'bn' };
  /* the ball for a pose: world position { x, h } and shown, from the pose keys (J solved at scale 1) */
  function ballOf(p, J) {
    var wsum = 0, x = 0, y = 0;
    Object.keys(AT).forEach(function (a) {
      var wt = Math.max(0, Math.min(1, p[AT[a]] || 0)); if (wt <= 0) return;
      var c = contact(J, a, 1); x += c.x * wt; y += c.y * wt; wsum += wt;
    });
    var fx = p.bx || 0, fy = FLOOR - (p.bh || 0), k = Math.max(0, 1 - wsum);
    return { x: fx * k + x, y: fy * k + y, h: FLOOR - (fy * k + y), v: (p.bv || 0) > 0.5 };
  }

  /* ---------- in-between poses: nudged until feet reach targets and nothing goes through the floor or the table ---------- */
  function inTable(id, q, pad) {                          // how deep a point is in the table (top slab or below it, near end)
    var hS = surfH(id, q.x); if (hS < 0) return 0;
    var top = FLOOR - hS - pad;
    return q.y > top ? q.y - top : 0;
  }
  function bad(id, p) {
    var J = w.KTFigure.solve(p, { groundY: FLOOR, scale: 1, cx: 0 }), v = 0, n;
    ['N', 'F'].forEach(function (s) { if (p['f' + s]) v += Math.max(0, Math.hypot(J['a' + s].x - p['f' + s].x, J['a' + s].y - p['f' + s].y) - 0.3) * 4; });
    for (n in J) {
      var q = J[n]; if (!q || typeof q.x !== 'number') continue;
      v += Math.max(0, q.y - (FLOOR - (n === 'head' ? 11 : 3) + 0.5)) + inTable(id, q, n === 'head' ? 12 : 5) * 2;
    }
    return v;
  }
  var STEPS = (function () {
    var o = [], dx, dy, dt;
    for (dx = -12; dx <= 12; dx++) for (dy = -12; dy <= 10; dy++) for (dt = -6; dt <= 6; dt += 3) o.push([dx, dy, dt, dx * dx + dy * dy + dt * dt * 0.8]);
    return o.sort(function (a, b) { return a[3] - b[3]; });
  })();
  function fit(id, p) {
    if (bad(id, p) < 0.05) return p;
    var best = p, bv = 1e9;
    for (var i = 0; i < STEPS.length; i++) {
      var q = m(p, { x: p.x + STEPS[i][0], y: p.y + STEPS[i][1], t: p.t + STEPS[i][2] }), v = bad(id, q);
      if (v < 0.05) return q;
      if (v < bv) { bv = v; best = q; }
    }
    return best;
  }
  var EASE = { io: function (k) { return 0.5 - 0.5 * Math.cos(Math.PI * k); }, lin: function (k) { return k; }, out: function (k) { return 1 - (1 - k) * (1 - k); }, 'in': function (k) { return k * k; } };
  function mix(a, b, k) {
    var o = {}, q;
    for (q in a) {
      if (typeof a[q] === 'number' && typeof b[q] === 'number') o[q] = a[q] + (b[q] - a[q]) * k;
      else if (a[q] && typeof a[q].x === 'number' && b[q] && typeof b[q].x === 'number') o[q] = { x: a[q].x + (b[q].x - a[q].x) * k, y: a[q].y + (b[q].y - a[q].y) * k };
      else o[q] = k < 0.5 ? a[q] : b[q];
    }
    for (q in b) if (o[q] === undefined) o[q] = b[q];
    // a foot that leaves or lands on the floor travels on a low arc, so it is lifted off the floor, never dragged along it
    ['fN', 'fF'].forEach(function (f) {
      var A = a[f], B = b[f]; if (!A || !B || !o[f]) return;
      var dx = Math.abs(B.x - A.x), floorEnd = A.y > GA - 4 || B.y > GA - 4;
      if (floorEnd && dx > 6) o[f] = { x: o[f].x, y: o[f].y - Math.min(16, 0.35 * dx) * 4 * k * (1 - k) };
    });
    return o;
  }

  /* the ball through the clip: key positions (a touch = where the body holds it), flights as parabolas in clip time */
  var BKEYS = ['bv', 'bx', 'bh', 'bft', 'btg', 'bcs', 'bhd', 'bn', 'bf', 'b2', 'bat'];
  function ballPlan(id, K) {
    var n = K.length, T = [], t = 0, i, j;
    K.forEach(function (f) { T.push(t); t += f.d; });
    var pos = K.map(function (f) {
      var b = f.ball;
      if (b && b.at) { var c = contact(w.KTFigure.solve(f.p, { groundY: FLOOR, scale: 1, cx: 0 }), b.at, 1); return { x: c.x, h: FLOOR - c.y }; }
      if (b && typeof b.x === 'number') return { x: b.x, h: typeof b.h === 'number' ? b.h : bounceH(id, b.x) };   // (no height: a bounce on the table)
      return null;
    });
    var flights = [];
    for (i = 0; i < n; i++) if (typeof K[i].fly === 'number') {
      for (j = i + 1; j < n && !pos[j]; j++);
      flights.push({ t0: T[i], t1: T[j], a: pos[i], b: pos[j], A: K[i].fly, i: i, j: j });
    }
    function inFlight(tt) { for (var q = 0; q < flights.length; q++) { var F = flights[q]; if (tt >= F.t0 - 1e-6 && tt <= F.t1 + 1e-6) return F; } return null; }
    function vis(i) { return K[i].ball !== null; }
    // the ball keys at clip time tt, inside key segment i (k = linear time 0..1)
    return function (tt, i, k) {
      var o = { bv: 0, bx: 0, bh: 0, bft: 0, btg: 0, bcs: 0, bhd: 0, bn: 0, bf: 0, b2: 0, bat: 0 }, F = inFlight(tt);
      var nb = (i + 1) % n;
      if (!vis(i) && !(k >= 1 - 1e-6 && vis(nb))) return o;
      o.bv = 1;
      if (F && !(F.i === i && k === 0 && K[i].ball && K[i].ball.at)) {
        var kk = (tt - F.t0) / (F.t1 - F.t0);
        o.bx = F.a.x + (F.b.x - F.a.x) * kk; o.bh = F.a.h + (F.b.h - F.a.h) * kk + 4 * F.A * kk * (1 - kk);
        if (kk >= 1 - 1e-6 && K[F.j].ball && K[F.j].ball.at) { o[AT[K[F.j].ball.at]] = 1; }
        return o;
      }
      // not flying: blend between the two keys' holds / positions
      var A = K[i].ball, B = K[nb].ball, pa = pos[i] || pos[nb], pb = pos[nb] || pa;
      if (!B) { B = A; pb = pa; }
      o.bx = pa.x + (pb.x - pa.x) * k; o.bh = pa.h + (pb.h - pa.h) * k;
      if (A && A.at) o[AT[A.at]] += 1 - k;
      if (B && B.at) o[AT[B.at]] += k;
      return o;
    };
  }

  function refine(id, K) {
    K = K.map(function (f) { return m(f, { p: fit(id, f.p) }); });
    var plan = ballPlan(id, K), out = [], N = 6, t = 0;
    K.forEach(function (f, i) {
      var b = K[(i + 1) % K.length].p, ease = EASE[f.e || 'io'], same = JSON.stringify(f.p) === JSON.stringify(b);
      if (f.d <= 20) { out.push({ d: f.d, c: f.c, p: m(f.p, plan(t, i, 0)) }); t += f.d; return; }
      for (var k = 0; k < N; k++) {
        var pose = same ? f.p : (k ? fit(id, mix(f.p, b, ease(k / N))) : f.p);
        out.push({ d: f.d / N, e: 'lin', c: k ? undefined : f.c, p: m(pose, plan(t + f.d * k / N, i, k / N)) });
      }
      t += f.d;
    });
    // a hidden ball keeps the last place it was seen (so it does not slide while fading out), and while still hidden moves to
    // where it will next appear (so it does not slide while fading in)
    var L = out.length;
    out.forEach(function (f, i) {
      if (f.p.bv) return;
      var pr = out[(i - 1 + L) % L].p, src = null, q;
      if (pr.bv) src = pr;
      else for (q = 1; q < L && !src; q++) if (out[(i + q) % L].p.bv) src = out[(i + q) % L].p;
      if (!src) return;
      var wb = ['bft', 'btg', 'bcs', 'bhd', 'bn'].reduce(function (a, k2) { return a + (src[k2] || 0); }, 0);
      if (wb > 0) { var bo = ballOf(src, w.KTFigure.solve(src, { groundY: FLOOR, scale: 1, cx: 0 })); f.p.bx = bo.x; f.p.bh = bo.h; }
      else { f.p.bx = src.bx; f.p.bh = src.bh; }
    });
    return out;
  }
  var CACHE = {};

  /* ---------- drawing ---------- */
  function tableSvg(id, sx, sy, sc) {
    var x0 = TX[id], nx = netX(id), out = '', pts = [], under = [], i, x;
    for (i = 0; i <= 40; i++) { x = x0 + LEN * i / 40; pts.push({ x: sx(x), y: sy(surfH(id, x)) }); }
    for (i = 40; i >= 0; i--) { x = x0 + LEN * i / 40; under.push({ x: sx(x), y: sy(surfH(id, x) - 7) }); }
    // the base: one arch from below the net to the floor (seen from the side)
    out += S.poly([{ x: sx(nx - 60), y: sy(0) }, { x: sx(nx - 24), y: sy(TOP - 16) }, { x: sx(nx + 24), y: sy(TOP - 16) }, { x: sx(nx + 60), y: sy(0) }], '#5D6475', 3.2 * sc + 1);
    out += S.poly(pts.concat(under), '#14365F', 1, '#1F4E8C');                                                  // the curved top
    out += S.poly(pts, '#FFFFFF', 1.4);
    out += S.rect(sx(nx) - 1.3, sy(TOP + NET), 2.6, NET * sc, 'rgba(170,205,235,.55)', '#7C93AD', 1);           // the plexi net, end-on
    out += S.line({ x: sx(nx), y: sy(TOP + NET) }, { x: sx(nx), y: sy(TOP + NET) - 0.5 }, '#FFFFFF', 2.6);
    return out;
  }
  function ballSvg(c, r) {
    var out = S.circle(c, r, '#FFFFFF', '#191D28', 1.3);
    out += S.circle(c, r * 0.36, '#191D28');
    [0, 72, 144, 216, 288].forEach(function (a) {
      var u = { x: Math.sin((a + 36) * D2R), y: -Math.cos((a + 36) * D2R) };
      out += S.line({ x: c.x + u.x * r * 0.36, y: c.y + u.y * r * 0.36 }, { x: c.x + u.x * r * 0.92, y: c.y + u.y * r * 0.92 }, '#191D28', 0.9);
    });
    return out;
  }

  function makeClip(s, view, level, lang) {
    var id = s.id, F0 = CACHE[id] || (CACHE[id] = refine(id, hands(id, CLIPS[id]()))), sc = SCALE[id], cx = CX[id];
    return {
      scale: sc, cx: cx, ticks: false, advance: 0, labelAt: [110, 34], still: 0.3, frames: F0,
      base: { x: 150, y: 128, t: 0, h: 0, su: 4, sl: 6, fu: -4, fl: -2, ftN: 90, ftF: 90, kbN: 1, kbF: 1, luN: 1, laN: 1, luF: 1, laF: 1, face: 1, lift: 0,
        bv: 0, bx: 0, bh: 0, bn: 0, bf: 0, b2: 0, bft: 0, btg: 0, bcs: 0, bhd: 0, bat: 0 },
      props: function (J, c) {
        var sx = function (x) { return cx + (x - cx) * c.scale; }, sy = function (h) { return c.gy - h * c.scale; }, back = '', fr = '', p = c.pose;
        back += tableSvg(id, sx, sy, c.scale);
        if (id === 'serve') {                                                                                    // the service line, 2 m back
          var lx = sx(TX.serve - SVC);
          back += S.line({ x: lx - 6, y: c.gy + 1 }, { x: lx + 6, y: c.gy + 1 }, '#FFFFFF', 3, ' stroke-linecap="butt"');
          back += S.line({ x: lx, y: c.gy - 3 }, { x: lx, y: c.gy + 6 }, C.red, 2);
          back += S.text(lx, c.gy + 18, w.KT && w.KT.pick ? w.KT.pick('發球線', 'SERVICE LINE') : 'SERVICE LINE', { size: 9, fill: C.red, anchor: 'middle', family: "'JetBrains Mono','Noto Sans TC',monospace" });
        }
        if ((p.bv || 0) > 0.5) {
          // the touches come from the drawn body (screen units), the free ball from bx / bh
          var wsum = 0, bx = 0, by = 0;
          Object.keys(AT).forEach(function (a) {
            var wt = Math.max(0, Math.min(1, p[AT[a]] || 0)); if (wt <= 0) return;
            var q = contact(J, a, c.scale); bx += q.x * wt; by += q.y * wt; wsum += wt;
          });
          var k = Math.max(0, 1 - wsum);
          fr += ballSvg({ x: sx(p.bx) * k + bx, y: sy(p.bh) * k + by }, R * c.scale);
        }
        return { back: back, front: fr, hud: '' };
      }
    };
  }

  /* ---------- the five lessons ---------- */
  var LIST = [
    { id: 'ready', n: 1, zh: '準備姿勢', py: 'Ready Position', en: 'The Ready Position',
      type: cap('基本站姿', 'Stance · basics'), muscles: cap('大腿、小腿、專注', 'Thighs, calves, focus'),
      equip: cap('泰克球桌（或一張矮桌）、5 號足球', 'A teq table (or any low table) and a size 5 football'), dose: cap('3 組 × 30 秒定格', '3 holds × 30 seconds'),
      tags: cap(['每一球之前都回到這裡', '不碰球桌'], ['Come back here before every ball', 'Never touch the table']),
      note: cap('離桌一步 · 屈膝 · 前腳掌 · 眼睛看球', 'A STEP BACK · KNEES BENT · ON YOUR TOES · EYES ON THE BALL'),
      how: cap('站在球桌端線後方約一公尺，給自己留出伸腿和抬腿的空間。雙腳與肩同寬，膝蓋彎曲，上身稍微前傾，重心放在前腳掌。雙手放鬆在身體兩側，只用來保持平衡。眼睛先看對手觸球的部位，再追著球：球過網、在你這一側彈一次時，腳跟微微離地，用小步把身體對準來球的路線，然後站穩接第一下。',
        'Stand about a metre behind the end of the table, leaving room to lift a leg or swing a foot. Feet shoulder-width apart, knees bent, chest a little forward and your weight on the balls of the feet. Keep the arms relaxed at your sides — they are only for balance. Watch the part of the body your opponent plays the ball with, then track the ball: as it crosses the net and bounces once on your side, let the heels go light, take small steps to line your body up with it, and settle before your first touch.'),
      mistakes: cap('貼著球桌站，一動就碰到桌子（碰桌就失分）；站得太直、腳跟踩實；雙手抬到身前，容易手球；只看球不看對手。', 'Standing right against the table so you brush it when you move (touching the table loses the point); standing upright on the heels; holding the hands up in front where the ball can hit them; watching only the ball and never the opponent.'),
      practice: cap('擺好準備姿勢定格 30 秒，檢查膝蓋、前傾和雙手位置；3 組。再請同伴從對面拋球到你這一側，你只練「判斷落點、小步移動、站穩」，不觸球。', 'Hold the ready position for 30 seconds, checking knees, lean and where the hands are — 3 holds. Then have a partner toss balls onto your half and practise only reading the bounce, taking small steps and settling, without touching the ball.'),
      use: cap('泰克球的球每次都要先在你這一側彈一次，站位和移動做好了，後面三次觸球才從容。', 'The ball always bounces once on your side first; good position and footwork give you time for the three touches that follow.'),
      bars: [['平衡', 'Balance', 90], ['判斷', 'Reading the ball', 90], ['腳步', 'Footwork', 85], ['專注', 'Focus', 85]] },

    { id: 'serve', n: 2, zh: '發球（腳踢）', py: 'The Serve', en: 'The Serve (Kicked)',
      type: cap('發球', 'Serving'), muscles: cap('支撐腿、髖屈肌、腳踝控制', 'Standing leg, hip flexors, ankle control'),
      equip: cap('泰克球桌、5 號足球、離桌 2 公尺的發球線', 'A teq table, a size 5 football and a service line 2 m back'), dose: cap('3 組 × 10 次發球', '3 sets × 10 serves'),
      tags: cap(['先落在對方檯面', '共有兩次機會'], ['Bounce first on the far half', 'Two attempts']),
      note: cap('發球線後 · 手上拋球 · 空中觸球 · 支撐腳著地 · 過網', 'BEHIND THE LINE · TOSS FROM THE HAND · STRIKE IT IN THE AIR · ONE FOOT DOWN · OVER THE NET'),
      how: cap('站在離球桌 2 公尺的發球線後方，球放在手上。把球從手上拋起或放下，等球在空中時用一次觸球把球發出 — 這裡示範用右腳腳背：支撐腳踩穩，踢球腳往後擺，腳尖朝下、腳踝鎖緊，在球落到比膝蓋稍低時往前上方送。球要越過球網，先落在對方的檯面上。觸球時至少要有一個身體部位接觸地面，著地的部位都必須在發球線後、在球桌兩側的延長線之間。',
        'Stand behind the service line, 2 m from the table, with the ball in your hand. Toss or drop it from the hand and serve it out of the air with a single touch — shown here with the instep of the right foot: plant the standing foot, swing the kicking leg back, point the toes and lock the ankle, and send the ball forwards and up as it drops to just below knee height. It must clear the net and bounce first on the opponent\'s half. At the moment of contact at least one body part must be on the ground, and everything touching the ground must be behind the service line and between the lines of the table\'s sides.'),
      mistakes: cap('踩到發球線；觸球時雙腳離地；用手或手臂把球推出去（拋球後手不能再碰球）；用力過猛，球飛出球桌；球碰網（發球碰網就算失誤）。', 'Stepping on the service line; both feet off the ground at contact; pushing the ball with a hand or arm (after the toss the arms may not touch it); kicking too hard so the ball flies off the table; clipping the net (a serve that touches the net is a fault).'),
      practice: cap('先不用球桌：對著牆上一個目標，從手上放球、用腳背輕踢 10 次。再到球桌前，先近一點練「過網、落在對方檯面」，準確後才退到發球線。第二發不能用腳，所以也要練用大腿或頭發球。', 'Start without a table: drop the ball from your hand and lift it gently with the instep at a mark on a wall, 10 times. Then at the table, first from closer in, aiming simply to clear the net and land on the far half; move back to the service line once you are accurate. The second serve may not use the feet, so also practise serving with the thigh or the head.'),
      use: cap('穩定的發球讓你每一分都從主動開始；兩次發球都失誤（雙誤）會直接失分。', 'A reliable serve starts every point on your terms; two failed serves in a row (a double fault) give the point away.'),
      bars: [['控制', 'Control', 92], ['準確度', 'Accuracy', 90], ['平衡', 'Balance', 85], ['力量', 'Power', 50]] },

    { id: 'receive', n: 3, zh: '胸口與大腿接球', py: 'Chest and Thigh Control', en: 'Receiving with the Chest and Thigh',
      type: cap('接球 · 三次觸球', 'Receiving · three touches'), muscles: cap('核心、支撐腿、髖部', 'Core, standing leg, hips'),
      equip: cap('泰克球桌、5 號足球', 'A teq table and a size 5 football'), dose: cap('3 組 × 10 次', '3 sets × 10 receptions'),
      tags: cap(['胸 → 大腿 → 腳', '同一部位不能連續觸球'], ['Chest → thigh → foot', 'Never the same body part twice in a row']),
      note: cap('彈一次 · 挺胸卸力 · 大腿托起 · 第三下回球', 'ONE BOUNCE · CHEST CUSHIONS · THIGH LIFTS · THIRD TOUCH RETURNS'),
      how: cap('讓球先在你這一側的檯面上彈一次。雙臂打開，從髖部稍微後仰，挺胸對準來球；球碰到胸口的一刻身體往後收，把球速卸掉，讓球往下落。接著抬起一條大腿到接近水平，讓球落在大腿上，輕輕往上托起。這已經用了兩次觸球、兩個不同部位；第三下用腳背把球挑過網，落在對方檯面上。',
        'Let the ball bounce once on your half first. Open the arms wide, lean back a little from the hips and offer the chest to the ball; as it lands, give with the body to take the pace off so it drops. Then raise one thigh to about level and let the ball land on it, lifting it gently. That is two touches with two different body parts; use the third — the instep — to lift the ball over the net onto the opponent\'s half.'),
      mistakes: cap('胸口迎球太硬，球彈開太遠；雙手伸到身前擋球（手球）；大腿抬太高或太用力，球飛走；用同一個部位連續觸球兩次；觸球超過三次。', 'Meeting the ball stiffly with the chest so it bounces away; reaching the arms out in front (a handball); lifting the thigh too high or too hard so the ball flies off; touching it twice in a row with the same body part; using more than three touches.'),
      practice: cap('先離開球桌：同伴下手拋球到你胸口，練胸口卸球後讓球落到大腿再落地，10 次。再加上第三下腳背輕挑給同伴。最後到球桌上，球先彈一次再做整套。', 'Away from the table first: a partner tosses underarm to your chest; cushion it, let it drop to the thigh and then to the ground, 10 times. Add a third touch, a gentle instep lift back to your partner. Finally do the whole sequence at the table, after one bounce.'),
      use: cap('最多三次觸球，換部位控制好球，才有時間把回球做得準。', 'With up to three touches, controlling the ball with changing body parts buys time to make an accurate return.'),
      bars: [['觸球', 'Touch', 92], ['協調', 'Coordination', 90], ['平衡', 'Balance', 85], ['專注', 'Focus', 85]] },

    { id: 'instep', n: 4, zh: '腳背回球', py: 'Instep Return', en: 'The Instep Return over the Table',
      type: cap('回球', 'Returning'), muscles: cap('髖屈肌、大腿前側、腳踝控制', 'Hip flexors, quadriceps, ankle control'),
      equip: cap('泰克球桌、5 號足球', 'A teq table and a size 5 football'), dose: cap('3 組 × 10 次（左右腳都練）', '3 sets × 10 (both feet)'),
      tags: cap(['挑球，不是抽射', '腳踝鎖緊'], ['A lift, not a shot', 'Ankle locked']),
      note: cap('彈一次 · 支撐腳踩穩 · 腳背挑球 · 越網落檯', 'ONE BOUNCE · PLANT · LIFT WITH THE LACES · OVER AND DOWN'),
      how: cap('判斷落點，讓球在你這一側彈一次。支撐腳（右腳踢球時是左腳）踩穩在球的後方，踢球腳往後擺，另一手打開保持平衡。球落到膝蓋左右的高度時，腳尖往下、腳踝鎖緊，用腳背（鞋帶部位）把球往前上方挑，讓球高高越過網，落在對方的檯面上。上身稍微後仰、保持平衡，不要碰到球桌。',
        'Read the bounce and let the ball bounce once on your side. Plant the standing foot (the left, for a right-foot return) behind the line of the ball, swing the kicking leg back and put the other arm out for balance. As the ball drops to about knee height, point the toes, lock the ankle and lift the ball forwards and up with the instep (laces) so it arcs over the net and lands on the opponent\'s half. Lean back a little to stay balanced, and keep clear of the table.'),
      mistakes: cap('用力抽射，球飛出球桌；腳踝放鬆，方向亂跑；太靠近球桌，抬腳時碰到桌子；球太低，從網的下方或碰網；每次都用同一隻腳回球（連續兩次用同一部位回球會失分）。', 'Blasting the ball so it flies off the table; a loose ankle that sends it anywhere; standing too close so the leg clips the table; hitting it too low into or under the net line; returning with the same foot every time (returning twice in a row with the same body part loses the point).'),
      practice: cap('先自己拋球、讓球落地彈一次，再用腳背挑到牆上的目標，左右腳各 10 次。到球桌上請同伴輕拋，練讓球彈一次後一腳挑回；熟練後兩隻腳輪流回球。', 'Toss the ball yourself, let it bounce once on the floor and lift it with the instep at a mark on a wall, 10 with each foot. At the table, have a partner toss gently and return the ball first-time after one bounce; once that is reliable, alternate feet on every return.'),
      use: cap('腳背回球是最穩、最常用的回球方式，也是學更多變化前的基礎。', 'The instep return is the steadiest, most used way to return the ball, and the base for everything more advanced.'),
      bars: [['控制', 'Control', 90], ['準確度', 'Accuracy', 88], ['平衡', 'Balance', 88], ['時機', 'Timing', 85]] },

    { id: 'header', n: 5, zh: '頭球回球', py: 'Header Return', en: 'The Header Return',
      type: cap('頭球', 'Heading'), muscles: cap('頸部、核心、背部', 'Neck, core, back'),
      equip: cap('泰克球桌、5 號足球（泰克球用的球氣壓較低、較軟）', 'A teq table and a size 5 football (teqball uses a lower pressure, softer ball)'), dose: cap('每次練習最多 10 次頭球', 'No more than 10 headers in a session'),
      tags: cap(['只限成人練習', '用前額往下頂'], ['Adults only', 'Forehead, aiming down']),
      note: cap('彈一次 · 後仰 · 前額擊球 · 往下越網', 'ONE BOUNCE · LEAN BACK · FOREHEAD · DOWN OVER THE NET'),
      how: cap('讓高球在你這一側彈一次後彈起。前後腳站穩，從髖部往後仰，雙臂抬起保持平衡，但手和手臂絕對不能碰球。球到額頭前方時，上身向前擺，用前額髮際處把球往下頂，越過網落在對方檯面上：眼睛睜開、下巴收緊、嘴巴閉上，頸部固定，用身體帶動。',
        'Let the high ball bounce once on your side and rise. Set the feet front and back, lean back from the hips and lift the arms for balance — but the hands and arms must never touch the ball. As it arrives in front of the forehead, swing the upper body forwards and head the ball down over the net onto the opponent\'s half with the forehead at the hairline: eyes open, chin tucked, mouth shut and neck firm, with the body doing the work.'),
      mistakes: cap('閉眼；用頭頂碰球；只動脖子不動身體；把球頂得太高，飛出球桌；雙手揮到球的路線上（手球）；連續兩次都用頭回球。', 'Closing the eyes; letting the ball land on the top of the head; nodding with the neck instead of using the body; heading it up so it sails off the table; arms swinging into the ball\'s path (a handball); returning with the head twice in a row.'),
      practice: cap('成人先用較軟的球：自己拋球、雙腳站定頂到牆上的目標，10 次即可。再到球桌，同伴下手輕拋讓球彈一次，你頂回對方檯面。練習量要少，多練技術不多練次數。', 'Adults should start with a soft ball: toss it up yourself and, with both feet planted, head it at a mark on a wall — 10 at most. Then at the table a partner tosses gently underarm, the ball bounces once and you head it onto the far half. Keep the numbers low — practise the technique, not the count.'),
      use: cap('頭球讓你處理高球，也能換部位回球，避免連續兩次用同一部位。', 'Heading deals with high balls and gives you another body part to return with, so you never repeat the same one.'),
      bars: [['時機', 'Timing', 90], ['核心', 'Core', 82], ['頸部穩定', 'Neck control', 80], ['勇氣', 'Courage', 80]] }
  ];

  w.TEQBALL = { LIST: LIST, makeClip: makeClip, TX: TX, FLOOR: FLOOR, R: R, SCALE: SCALE, CX: CX, surfH: surfH, netX: netX, ballOf: ballOf, contact: contact };
})(window);
