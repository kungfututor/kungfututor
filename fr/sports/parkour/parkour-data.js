/* Parkour (跑酷) — 6 foundation lessons: the precision jump, the drop landing, the parkour roll, the safety vault, the kong
 * (monkey) vault and the wall run to a climb-up.
 * Side view, the traceur faces +x. Obstacles are boxes (x0..x1, height h above the floor) and, in lesson 6, a wall whose
 * face is at x0. Poses are absolute (hip x / y, torso lean t, head tilt h, hand and foot targets), like gymnastics and
 * climbing, so a hand sits exactly on the top of a box and a foot exactly on the floor, a box top or the wall face. Between
 * two key poses every move is cut into sixths and each in-between pose is nudged until hands and feet reach their targets
 * and no joint goes through the floor, a box or the wall.
 * Foot angle ft: 90 = flat, toes forward (+x); lower = up on the toes; 150–180 = the sole against a wall, toes up.
 * Simplifications of the side view: the parkour roll goes diagonally over one shoulder to the opposite hip — drawn here it
 * looks like a forward roll with the head turned aside; the safety vault's legs pass beside the hand, drawn passing over it.
 *
 * 3D Lab hints: kit boxes at the lesson's BOXES (and WALL), floor otherwise.
 * Our own wording of widely taught parkour technique; the guide follows FIG (International Gymnastics Federation) parkour
 * as we understand it.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  var sin = function (a) { return Math.sin(a * D2R); }, cos = function (a) { return Math.cos(a * D2R); };

  // body (units ≈ cm): torso 58, thigh 44, shin 44, upper arm 30, forearm 28, foot 10. Floor line y 214; an ankle or a flat
  // foot standing on a surface sits 3 above it (GA on the floor); a hip or shoulder lying on the floor at LY.
  var FLOOR = 214, GA = 211, LY = 209;

  /* obstacles per lesson: boxes { x0, x1, h } (top at FLOOR - h) and the wall (face x0, top at FLOOR - h) */
  var BOXES = {
    precision: [{ x0: 300, x1: 372, h: 40 }],
    drop: [{ x0: 140, x1: 232, h: 80 }],
    roll: [],
    safety: [{ x0: 262, x1: 312, h: 90 }],
    kong: [{ x0: 262, x1: 342, h: 70 }],
    wallrun: []
  };
  var WALL = { x0: 322, x1: 440, h: 230 };                 // lesson 6 only
  var WT = FLOOR - WALL.h;                                 // the wall's top (y -16)
  function top(b) { return FLOOR - b.h; }

  /* a foot by its toe point and foot angle (the ankle is 10 back along the foot), or by its ankle */
  function toe(x, y, ft, kb) { return { ank: { x: x - 10 * sin(ft), y: y - 10 * cos(ft) }, ft: ft, kb: kb || 1 }; }
  function ank(x, y, ft, kb) { return { ank: { x: x, y: y }, ft: ft, kb: kb || 1 }; }
  /* one pose: hip (x, y), torso lean t (0 upright, + leans forward to +x), head tilt h, arms (angles su/sl/fu/fl, or hand
   * points hN / hF), feet */
  function Q(x, y, t, h, arms, fN, fF) {
    var p = { x: x, y: y, t: t, h: h };
    if (arms.hN || arms.hF) { if (arms.hN) p.hN = arms.hN; if (arms.hF) p.hF = arms.hF; ['su', 'sl', 'fu', 'fl'].forEach(function (k) { if (typeof arms[k] === 'number') p[k] = arms[k]; }); }
    else { p.su = arms.su; p.sl = arms.sl; p.fu = arms.fu; p.fl = arms.fl; }
    [['N', fN], ['F', fF]].forEach(function (q) { p['f' + q[0]] = q[1].ank; p['ft' + q[0]] = q[1].ft; p['kb' + q[0]] = q[1].kb; });
    return p;
  }
  function pt(x, y) { return { x: x, y: y }; }
  var DOWN = { su: 4, sl: 6, fu: -4, fl: -2 }, BACK = { su: -78, sl: -70, fu: -82, fl: -74 }, FWD = { su: 92, sl: 96, fu: 88, fl: 92 };
  var REACH = { su: 140, sl: 150, fu: 136, fl: 146 }, RUN1 = { su: 40, sl: 80, fu: -30, fl: 10 }, RUN2 = { su: -30, sl: 10, fu: 40, fl: 80 };

  /* ---------- 1. the precision jump (floor → the front edge of a low box) ---------- */
  function precisionClip() {
    var B = BOXES.precision[0], T = top(B) - 3, X0 = 230;
    var stand = Q(X0, GA - 87.9, 0, 10, DOWN, toe(X0 + 10, GA, 90), toe(X0 + 6, GA, 90));
    var onTop = Q(310, T - 87.9, 0, 0, DOWN, toe(320, T, 90), toe(316, T, 90));
    return [{ d: 700, p: stand, c: cap('雙腳併攏站在起跳線上，眼睛盯著要落地的那條邊', 'Feet together at the take-off line, eyes fixed on the edge you will land on') },
      { d: 460, p: Q(X0 - 10, 150, 38, -10, BACK, toe(X0 + 10, GA, 90), toe(X0 + 6, GA, 90)), c: cap('屈膝、髖部往後坐，手臂往後擺蓄力', 'Bend the knees, sit the hips back and swing the arms back to load') },
      { d: 190, p: Q(X0 + 16, 117, 22, 0, REACH, toe(X0 + 14, GA, 30), toe(X0 + 10, GA, 30)), e: 'out', c: cap('手臂往前上方甩，雙腿同時蹬直起跳', 'Swing the arms forward and up and drive off both legs together') },
      { d: 230, p: Q(282, 96, 8, -8, FWD, toe(306, 150, 90), toe(302, 152, 90)), c: cap('空中收腿，把腳帶到身體前面準備落地', 'In the air, bring the knees up and the feet out in front, ready to land') },
      { d: 170, p: Q(298, 112, 14, -10, FWD, toe(316, T, 60), toe(312, T, 60)), e: 'in', c: cap('用前腳掌準確落在邊緣上，不是腳跟', 'Land on the balls of the feet exactly on the edge, never on the heels') },
      { d: 320, p: Q(293, 140, 42, -18, { su: 80, sl: 86, fu: 76, fl: 82 }, toe(316, T, 82), toe(312, T, 82)), c: cap('膝蓋彎曲吸收衝擊、身體前傾保持平衡，安靜地落地', 'Bend the knees to soak up the landing and lean forward to stay balanced — land quietly') },
      { d: 600, p: onTop, c: cap('穩住後才站直', 'Stick it, then stand up') },
      { d: 700, p: onTop, c: cap('落地沒有聲音、沒有晃動，才算成功', 'A good precision is silent and does not wobble') },
      { d: 20, p: onTop }];
  }

  /* ---------- 2. the drop landing (off a box to the floor) ---------- */
  function dropClip() {
    var B = BOXES.drop[0], T = top(B) - 3, X0 = 220;
    var stand = Q(X0, T - 87.9, 0, 24, DOWN, toe(X0 + 10, T, 90), toe(X0 + 6, T, 90));
    var end = Q(282, GA - 87.9, 0, 0, DOWN, toe(292, GA, 90), toe(288, GA, 90));
    return [{ d: 700, p: stand, c: cap('站在邊緣，先看清楚落地點是否平坦、不滑', 'Stand at the edge and check the landing spot first: flat and not slippery') },
      { d: 420, p: Q(X0 - 4, T - 64, 28, 18, BACK, toe(X0 + 10, T, 90), toe(X0 + 6, T, 90)), c: cap('稍微屈膝，手臂往後', 'Bend the knees a little and take the arms back') },
      { d: 220, p: Q(240, T - 72, 16, 10, FWD, toe(248, T - 4, 60), toe(244, T - 2, 60)), e: 'out', c: cap('往前輕輕踏出，不要往上跳高', 'Step gently out and forward — do not jump up') },
      { d: 260, p: Q(266, 100, 10, 0, REACH, toe(280, 180, 70), toe(276, 182, 70)), e: 'in', c: cap('落下時腿微彎、雙腳在身體下方', 'Falling, keep the legs a little bent with the feet under you') },
      { d: 140, p: Q(276, 124, 12, -6, FWD, toe(292, GA, 60), toe(288, GA, 60)), c: cap('前腳掌先著地', 'Touch down on the balls of the feet') },
      { d: 320, p: Q(270, 164, 46, -16, { su: 64, sl: 44, fu: 60, fl: 40 }, toe(292, GA, 90), toe(288, GA, 90)), c: cap('腳跟放下、髖部往後坐，用整條腿吸收；膝蓋不要超過腳尖太多', 'Let the heels down and sit the hips back, absorbing with the whole leg; keep the knees from shooting far past the toes') },
      { d: 600, p: end, c: cap('站起來。高度更高時就接著滾翻（第 3 課）', 'Stand up. From higher drops, go straight into a roll (lesson 3)') },
      { d: 700, p: end, c: cap('先從低處練，落地完全安靜後才慢慢加高', 'Start low and only go higher once every landing is silent') },
      { d: 20, p: end }];
  }

  /* ---------- 3. the parkour roll (flat ground) ---------- */
  function hipFrom(s, t) { return { x: s.x - 58 * sin(t), y: s.y + 58 * cos(t) }; }
  function A(a, b) { return Math.atan2(b.x - a.x, b.y - a.y) / D2R; }
  function mid(a, b, L1, L2, side) {
    var dx = b.x - a.x, dy = b.y - a.y, D = Math.hypot(dx, dy), d = Math.max(Math.abs(L1 - L2) + 0.01, Math.min(L1 + L2 - 0.01, D));
    var k = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - k * k)), ux = dx / D, uy = dy / D;
    return { x: a.x + ux * k - uy * h * side, y: a.y + uy * k + ux * h * side };
  }
  // the tuck, from the shoulders s and torso angle t (180 = upside down): knees to the chest, hands on the shins
  function tuck(s, t, h, fold) {
    var hip = hipFrom(s, t), thighA = 120 - t, shinA = thighA - (fold || 135);
    var knee = { x: hip.x + 44 * sin(thighA), y: hip.y + 44 * cos(thighA) }, an = { x: knee.x + 44 * sin(shinA), y: knee.y + 44 * cos(shinA) };
    var hand = { x: knee.x * 0.6 + an.x * 0.4, y: knee.y * 0.6 + an.y * 0.4 }, e = mid(s, hand, 30, 28, 1), e2 = mid(s, hand, 30, 28, -1), el = e.y < e2.y ? e : e2;
    return { x: hip.x, y: hip.y, t: t, h: h || 0, su: A(s, el), sl: A(el, hand), fu: A(s, el) - 2, fl: A(el, hand) - 2,
      fN: an, fF: { x: an.x - 2, y: an.y + 1 }, ftN: shinA + 90, ftF: shinA + 88, kbN: 1, kbF: 1, tucked: 1 };
  }
  function rollClip() {
    var run = Q(120, 124, 12, 0, RUN1, toe(150, GA, 90), toe(104, GA, 50));
    var out = Q(352, 124, 372, 0, RUN2, toe(376, GA, 90), toe(330, GA, 50));
    return [{ d: 600, p: run, c: cap('跑過來（或剛從高處落地）', 'Running in (or just landing from a drop)') },
      { d: 420, p: Q(152, 172, 72, -24, { hN: pt(214, GA - 3), hF: pt(208, GA - 3) }, toe(170, GA, 90), toe(130, GA, 40)), c: cap('往前跨一步、身體前傾，手放到前面地上，下巴收、頭轉向一側', 'Step in and lean forward, hands to the ground in front, chin tucked and the head turned to one side') },
      { d: 190, p: tuck(pt(220, LY - 12), 140, 55), c: cap('肩膀斜斜地著地 — 從一邊肩膀滾向另一邊髖部，頭不碰地', 'Go down onto one shoulder, diagonally — from that shoulder across the back to the opposite hip; the head never touches') },
      { d: 190, p: tuck(pt(228, LY - 6), 178, 55) },
      { d: 420, p: tuck(pt(236, LY), 215, 55), c: cap('身體保持圓弧，讓背部像輪子一樣滾過', 'Stay round so the back rolls over like a wheel') },
      { d: 280, p: tuck(pt(252, LY), 262, 32, 118), c: cap('滾過髖部，雙腳收在身體下面', 'Roll across the hip and bring the feet under you') },
      // the feet are planted ahead of the hips first, then the body rocks up over them (the hips used to slide back over the feet, folding the legs too far)
      { d: 240, p: Q(312, 190, 318, 10, { su: 100, sl: 92, fu: 96, fl: 88 }, toe(350, GA, 90), toe(344, GA, 80)) },
      { d: 420, p: Q(320, 166, 402, -10, FWD, toe(350, GA, 90), toe(344, GA, 70)), c: cap('順勢蹲起，不要停下來', 'Come up into a crouch without stopping') },
      { d: 500, p: out, c: cap('站起來繼續跑。滾翻把落下的衝擊轉成往前的動量', 'Stand and run on — the roll turns the impact of the fall into forward speed') },
      { d: 600, p: out, c: cap('先在草地或軟墊上慢慢練，左右兩邊都要會', 'Learn it slowly on grass or a soft mat, and on both sides') },
      { d: 1, p: out }];
  }

  /* ---------- 4. the safety vault (one hand and one foot on the box) ---------- */
  function safetyClip() {
    var B = BOXES.safety[0], T = top(B) - 3;
    var outP = Q(386, 124, 10, 0, RUN1, toe(410, GA, 90), toe(362, GA, 50));
    return [{ d: 560, p: Q(200, 124, 10, 0, RUN1, toe(226, GA, 90), toe(176, GA, 45)), c: cap('穩定地跑向障礙物（大約腰的高度）', 'Run steadily at the obstacle (about waist height)') },
      { d: 300, p: Q(240, 124, 30, -10, { hN: pt(276, T), fu: 60, fl: 70 }, ank(272, 158, 110), toe(242, GA, 60)), c: cap('一手放在障礙物上，同側的腿抬起來', 'Put one hand on top and lift the leg on the same side') },
      { d: 280, p: Q(262, 86, 66, -30, { hN: pt(306, T), fu: 80, fl: 90 }, toe(280, T, 90), ank(230, 120, 160)), c: cap('那隻腳踩上去，像跨過去一樣，手撐著保持平衡', 'Step that foot onto it as if stepping over, with the hand there for balance') },
      { d: 260, p: Q(302, 88, 36, -10, FWD, toe(298, T, 60), ank(348, 112, 90)), c: cap('另一條腿從旁邊跨過去，手和腳推離障礙物', 'Swing the other leg through beside the hand, then push off with the hand and foot') },
      { d: 220, p: Q(346, 125, 15, 0, RUN2, ank(313, 122, -85), toe(360, GA, 70)), e: 'in', c: cap('用前面的腳落地，順勢繼續跑', 'Land on the leading foot and keep running') },
      { d: 420, p: outP, c: cap('全程低、穩、不停下來', 'Stay low and smooth, never stopping') },
      { d: 600, p: outP, c: cap('這是最安全的第一個翻越動作：隨時都有手和腳在障礙物上', 'The safest first vault: a hand and a foot are always on the obstacle') },
      { d: 20, p: outP }];
  }

  /* ---------- 5. the kong (monkey) vault ---------- */
  function kongClip() {
    var B = BOXES.kong[0], T = top(B) - 3;
    var outP = Q(400, 124, 10, 0, DOWN, toe(410, GA, 90), toe(406, GA, 90));
    return [{ d: 560, p: Q(170, 124, 12, 0, RUN1, toe(196, GA, 90), toe(146, GA, 45)), c: cap('加速跑向障礙物', 'Run at the obstacle with some speed') },
      { d: 260, p: Q(242, 121, 40, -10, REACH, toe(226, GA, 40), toe(222, GA, 40)), c: cap('雙腳一起起跳，手臂往前伸', 'Take off from both feet with the arms reaching forward') },
      { d: 240, p: Q(262, 100, 80, -10, { hN: pt(322, T), hF: pt(321, T) }, ank(180, 110, -80), ank(184, 116, -80)), e: 'out', c: cap('身體往前撲，雙手同時放到障礙物上', 'Dive forward and put both hands on the obstacle together') },
      { d: 220, p: Q(275, 98, 80, -14, { hN: pt(318, T), hF: pt(317, T) }, ank(275, 134, 55), ank(271, 135, 55)), c: cap('肩膀移到手的上方，膝蓋收到胸前', 'Bring the shoulders over the hands and tuck the knees to the chest') },
      { d: 220, p: Q(320, 96, 25, 0, REACH, ank(350, 128, 100), ank(346, 130, 100)), e: 'out', c: cap('手用力推開，雙腳從兩手之間穿過', 'Push hard off the hands and let the feet pass through between them') },
      { d: 200, p: Q(370, 128, 18, 0, FWD, toe(392, GA, 60), toe(388, GA, 60)), e: 'in', c: cap('雙腳前腳掌落地', 'Land on the balls of both feet') },
      { d: 300, p: Q(386, 150, 34, -10, FWD, toe(400, GA, 88), toe(396, GA, 88)), c: cap('屈膝吸收，然後繼續跑', 'Bend to absorb, then run on') },
      { d: 600, p: outP, c: cap('先在低矮的障礙物上練「撲 — 撐 — 收腿」，再加高加長', 'Practise dive — push — tuck on a low obstacle first, then go higher and longer') },
      { d: 20, p: outP }];
  }

  /* ---------- 6. the wall run (to a climb-up) ---------- */
  var WG = pt(WALL.x0 + 6, WT - 3), WG2 = pt(WALL.x0 + 4, WT - 3);   // the hands over the top of the wall
  function wallrunClip() {
    var press = Q(304, 16, 14, -10, { hN: WG, hF: WG2 }, toe(318, 98, 160), toe(319, 84, 155));
    return [{ d: 520, p: Q(200, 124, 12, 0, RUN1, toe(226, GA, 90), toe(176, GA, 45)), c: cap('跑向牆，最後一步不要太近', 'Run at the wall; do not get too close on the last step') },
      { d: 260, p: Q(250, 120, 10, -16, REACH, toe(266, GA, 70), ank(278, 160, 110)), c: cap('最後一步踏地，另一隻腳抬起準備踩牆', 'Plant the last step and lift the other foot towards the wall') },
      { d: 240, p: Q(290, 112, 5, -30, { su: 170, sl: 172, fu: 168, fl: 170 }, toe(272, 205, 40), toe(319, 140, 150)), e: 'out', c: cap('前腳掌踩在牆上，往上蹬（不是往牆裡推）', 'Put the ball of the foot on the wall and drive up — not into the wall') },
      { d: 240, p: Q(293, 96, 12, -20, { hN: WG, hF: WG2 }, ank(292, 170, 90), toe(319, 120, 150)), e: 'out', c: cap('雙手抓住牆頂', 'Catch the top of the wall with both hands') },
      { d: 420, p: Q(306, 88, 0, -10, { hN: WG, hF: WG2 }, toe(319, 150, 150), toe(319, 158, 150)), c: cap('「貓掛」：手臂伸直、雙腳踩牆，先穩住', 'Cat hang: arms straight and both feet on the wall — get steady first') },
      { d: 420, p: Q(298, 50, 4, -10, { hN: WG, hF: WG2 }, toe(319, 110, 150), toe(319, 90, 150)), c: cap('腳往上走牆，手臂把胸口拉到牆頂', 'Walk the feet up the wall and pull the chest up to the top') },
      { d: 420, p: press, c: cap('手肘越過牆頂後，把手撐直（像撐體一樣）', 'Get the elbows over the top, then press up on straight arms like a dip') },
      { d: 700, p: press, c: cap('再把一條腿跨上去。先在矮牆練，手指和肩膀要有足夠力量', 'Then swing a leg up. Learn it on low walls first; fingers and shoulders need the strength') },
      { d: 20, p: press }];
  }

  var CLIPS = { precision: precisionClip, drop: dropClip, roll: rollClip, safety: safetyClip, kong: kongClip, wallrun: wallrunClip };

  /* every in-between pose is nudged (hips moved by the smallest amount, torso lean by a few degrees) until the hands and feet
   * reach their targets and no joint goes through the floor, a box or the wall */
  function surface(id, x) {                                // the highest surface under x (floor or a box top)
    var y = FLOOR; (BOXES[id] || []).forEach(function (b) { if (x > b.x0 - 1 && x < b.x1 + 1) y = Math.min(y, top(b)); });
    if (id === 'wallrun' && x > WALL.x0 - 1) y = Math.min(y, WT);
    return y;
  }
  function inside(id, q) {                                 // how deep a point is inside a box or the wall
    var d = 0;
    (BOXES[id] || []).forEach(function (b) { if (q.x > b.x0 + 1 && q.x < b.x1 - 1 && q.y > top(b) + 1) d = Math.max(d, Math.min(q.x - b.x0, b.x1 - q.x, q.y - top(b))); });
    if (id === 'wallrun' && q.x > WALL.x0 + 1 && q.y > WT + 1) d = Math.max(d, Math.min(q.x - WALL.x0, q.y - WT));
    return d;
  }
  function bad(id, p) {
    var J = w.KTFigure.solve(p, { groundY: FLOOR, scale: 1, cx: 0 }), v = 0, n;
    var dist = function (a, b) { return Math.hypot(a.x - b.x, a.y - b.y); };
    ['N', 'F'].forEach(function (s) {
      if (p['h' + s]) v += Math.max(0, dist(J['h' + s], p['h' + s]) - 0.3) * 4;
      if (p['f' + s]) v += Math.max(0, dist(J['a' + s], p['f' + s]) - 0.3) * 4;
    });
    for (n in J) {
      var q = J[n]; if (!q || typeof q.x !== 'number') continue;
      var lim = surface(id, q.x) - (n === 'head' ? 11 : 3) + 0.5;
      if (p.tucked && n !== 'head') lim = surface(id, q.x) - 5 + 0.5;
      v += Math.max(0, q.y - lim) + inside(id, q) * 2;
    }
    return v;
  }
  var STEPS = (function () {
    var o = [], dx, dy, dt;
    for (dx = -16; dx <= 16; dx++) for (dy = -18; dy <= 12; dy++) for (dt = -8; dt <= 8; dt += 4) o.push([dx, dy, dt, dx * dx + dy * dy + dt * dt * 0.8]);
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
      else if (q === 'hN' || q === 'hF') continue;          // (a hand target at one end only: the angles carry the arm)
      else o[q] = k < 0.5 ? a[q] : b[q];
    }
    for (q in b) if (o[q] === undefined && q !== 'hN' && q !== 'hF') o[q] = b[q];
    return o;
  }
  // every key pose also gets its arms as angles (read from the solved pose), and every angle turns the short way from one key pose
  // to the next; a hand target (a hand on a box) is kept only between two poses that both have one — switching from a target to
  // angles half-way made the hand jump 60–120 units in 20 ms (the kong, the safety vault, the roll)
  function withAngles(p) {
    var J = w.KTFigure.solve(m({ su: 4, sl: 6, fu: -4, fl: -2, ftN: 90, ftF: 90, kbN: 1, kbF: 1 }, p), { groundY: FLOOR, scale: 1, cx: 0 });
    return m(p, { su: A(J.shN, J.eN), sl: A(J.eN, J.hN), fu: A(J.shF, J.eF), fl: A(J.eF, J.hF) });
  }
  var ANG = ['t', 'h', 'su', 'sl', 'fu', 'fl', 'ftN', 'ftF'];
  var ARM = { su: 1, sl: 1, fu: 1, fl: 1 };
  // an arm turns the short way round EXCEPT that it never sweeps through the zone behind the head (pointing up and back,
  // 200..255 degrees): that would bend the shoulder 200+ degrees backwards. Between hanging and overhead it goes through the front.
  function armWay(a, b) {
    var best = null, j, c, lo, hi, n, hit;
    for (j = -2; j <= 2; j++) {
      c = b + 360 * j; lo = Math.min(a, c); hi = Math.max(a, c); hit = false;
      for (n = -3; n <= 3; n++) if (lo < 255 + 360 * n && hi > 200 + 360 * n) hit = true;
      if (!hit && (best === null || Math.abs(c - a) < Math.abs(best - a))) best = c;
    }
    if (best === null) { best = b; while (best - a > 180) best -= 360; while (best - a < -180) best += 360; }
    return best;
  }
  function unwrap(F) {
    for (var i = 1; i < F.length; i++) ANG.forEach(function (k) {
      var a = F[i - 1].p[k], b = F[i].p[k]; if (typeof a !== 'number' || typeof b !== 'number') return;
      if (k === 't') return;                                 // (the torso's turn is written out in full: the roll goes all the way round)
      if (ARM[k]) { b = armWay(a, b); F[i].p[k] = b; return; }
      while (b - a > 180) b -= 360; while (b - a < -180) b += 360; F[i].p[k] = b;
    });
    return F;
  }
  /* ---------- wrist, hand shape and foot detail (owner's orders 18 Dec 2026) ----------
   * Set on the key poses after the arms are solved: hs = hand shape ('open' fingers spread, palm pressing or reaching; 'grip' closed
   * round something; 'claw' fingers hooked, catching an edge), flat = the way the fingers point when the palm lies flat on a
   * surface (90 = forward): the wrist then bends by what the forearm's own angle needs (limit about 75 degrees back). */
  function wClamp(v) { v = ((v + 540) % 360) - 180; return Math.max(-70, Math.min(75, v)); }
  function dtl(F, i, o) {
    var f = F[i]; if (!f || !o) return; var q = {};
    if (o.hs) { q.hsN = o.hs; q.hsF = o.hs; }
    if (o.flat !== undefined) { q.wN = wClamp(o.flat - f.p.sl); q.wF = wClamp(o.flat - f.p.fl); }
    if (typeof o.ft === 'number') { q.ftN = o.ft; q.ftF = o.ft; }
    if (typeof o.ftAdd === 'number') { q.ftN = f.p.ftN + o.ftAdd; q.ftF = f.p.ftF + o.ftAdd; }
    f.p = m(f.p, q);
  }
  var DETAIL = {
    precision: function (F) { [1, 2, 3, 4, 5].forEach(function (i) { dtl(F, i, { hs: 'open' }); }); dtl(F, 3, { ft: 70 }); },    // caption: arms swing and balance; feet "out in front, ready to land" (foot angle: assumption)
    drop: function (F) { [2, 3, 4, 5].forEach(function (i) { dtl(F, i, { hs: 'open' }); }); },                                    // caption: arms forward for balance; feet already on the balls (60) then heels down (90)
    roll: function (F) { dtl(F, 1, { hs: 'open', flat: 90 }); [2, 3, 4, 5].forEach(function (i) { dtl(F, i, { hs: 'grip', ftAdd: -20 }); }); dtl(F, 6, { hs: 'open' }); dtl(F, 7, { hs: 'open' }); },   // caption: "hands to the ground in front"; tuck = hands on the shins, toes relaxed-pointed (assumption)
    safety: function (F) { dtl(F, 1, { hs: 'open', flat: 90 }); dtl(F, 2, { hs: 'open', flat: 90 }); dtl(F, 3, { hs: 'open' }); },   // caption: "one hand on top", then push off with the hand
    kong: function (F) { dtl(F, 1, { hs: 'open' }); dtl(F, 2, { hs: 'open', flat: 90 }); dtl(F, 3, { hs: 'open', flat: 90 }); dtl(F, 4, { hs: 'open' }); },   // caption: "both hands on the obstacle together", push hard off the hands
    wallrun: function (F) { dtl(F, 1, { hs: 'open' }); dtl(F, 2, { hs: 'open' }); [3, 4, 5].forEach(function (i) { dtl(F, i, { hs: 'claw' }); }); dtl(F, 6, { hs: 'open', flat: 90 }); dtl(F, 7, { hs: 'open', flat: 90 }); }   // caption: "catch the top of the wall", cat hang, then "press up on straight arms like a dip"
  };
  function refine(id, F) {
    F = F.map(function (f) { return m(f, { p: withAngles(f.p) }); });
    if (DETAIL[id]) DETAIL[id](F);
    F = unwrap(F);
    var out = [], N = 6;
    F.forEach(function (f, i) {
      var b = F[(i + 1) % F.length].p, ease = EASE[f.e || 'io'], same = JSON.stringify(f.p) === JSON.stringify(b);
      if (f.d <= 20 || same || i === F.length - 1) { out.push({ d: f.d, e: f.e, c: f.c, p: fit(id, f.p) }); return; }
      for (var k = 0; k < N; k++) out.push({ d: f.d / N, e: 'lin', c: k ? undefined : f.c, p: fit(id, k ? mix(f.p, b, ease(k / N)) : f.p) });
    });
    return out;
  }
  var CACHE = {};
  var SCALE = { precision: 0.7, drop: 0.66, roll: 0.74, safety: 0.62, kong: 0.6, wallrun: 0.5 };

  function makeClip(s, view, level, lang) {
    var F0 = CACHE[s.id] || (CACHE[s.id] = refine(s.id, CLIPS[s.id]())), sc = SCALE[s.id], cx = 220;
    return {
      scale: sc, base: { x: 200, y: 124, t: 0, h: 0, su: 4, sl: 6, fu: -4, fl: -2, ftN: 90, ftF: 90, kbN: 1, kbF: 1 }, cx: cx, ticks: false, advance: 0,
      labelAt: [140, 34], still: 0.3, frames: F0, freeHands: true,
      props: function (J, c) {
        var sx = function (x) { return cx + (x - cx) * c.scale; }, sy = function (y) { return c.gy + (y - FLOOR) * c.scale; }, back = '';
        (BOXES[s.id] || []).forEach(function (b) {
          var x0 = sx(b.x0), x1 = sx(b.x1), y0 = sy(top(b));
          back += S.rect(x0, y0, x1 - x0, c.gy - y0, '#B9A98F', '#6E604A', 1.5);                       // a wooden vault box
          back += S.line({ x: x0 + 2, y: y0 + 3 }, { x: x1 - 2, y: y0 + 3 }, '#D8CBB4', 1.5);
        });
        if (s.id === 'wallrun') {
          var wx = sx(WALL.x0), wy = sy(WT);
          back += S.rect(wx, wy, 420 - wx, c.gy - wy, '#C9C4BA', '#5D6475', 2);                          // the wall
          for (var yy = wy + 14; yy < c.gy; yy += 14) back += S.line({ x: wx, y: yy }, { x: 420, y: yy }, '#B3ADA2', 1);   // blocks
        }
        return { back: back, front: '', hud: '' };
      }
    };
  }

  /* ---------- the six lessons ---------- */
  var LIST = [
    { id: 'precision', n: 1, zh: '精準跳', py: 'Precision Jump', en: 'The Precision Jump',
      type: cap('跳躍與落地', 'Jumping and landing'), muscles: cap('腿部爆發力、腳踝、平衡', 'Leg power, ankles, balance'),
      equip: cap('平坦的地面、低矮穩固的箱子或路緣', 'Flat ground, a low solid box or kerb'), dose: cap('5 組 × 3 次，每次都要「定住」', '5 × 3, sticking every landing'),
      tags: { zh: ['眼睛先看落點', '前腳掌、安靜落地'], en: ['Eyes on the landing first', 'Balls of the feet, silent'] },
      note: cap('看落點 · 擺臂屈膝 · 雙腳起跳 · 前腳掌定住', 'LOOK · SWING AND SINK · TWO-FOOT TAKE-OFF · STICK IT'),
      how: cap('雙腳併攏站在起跳線上，眼睛一直盯著要落地的位置。手臂往後擺、屈膝下沉蓄力，接著手臂往前上方甩、雙腿同時蹬直起跳。在空中把膝蓋提起、雙腳帶到身體前面，用前腳掌準確落在目標上，膝蓋彎曲吸收衝擊、身體微微前傾，穩穩定住不晃動，最後才站直。',
        'Stand with the feet together at the take-off line and keep your eyes on the spot you will land on. Swing the arms back and sink into the knees to load, then throw the arms forward and up and drive off both legs together. In the air bring the knees up and the feet out in front, land on the balls of the feet exactly on the target, bend the knees to soak up the impact with a slight forward lean, and stick the landing without a wobble before you stand up.'),
      mistakes: cap('落地時腳跟先著地（震到膝蓋和背）；腿伸直落地；眼睛看腳而不是看落點；跳得太遠落空；落地後往後倒或多走一步。', 'Landing heels first (the shock goes into the knees and back); landing on straight legs; looking at your feet instead of the target; jumping too far and overshooting; falling back or taking an extra step after landing.'),
      practice: cap('先在地上畫兩條線練，距離從一個腳長開始；每次都要安靜、定住 2 秒。熟練後才跳到低矮的路緣或箱子上。', 'Start between two lines on the ground, one foot-length apart; every landing silent and held for 2 seconds. Only then jump onto a low kerb or box.'),
      use: cap('精準跳是跑酷最基本的跳躍：學會控制起跳和落地，才能安全地做更大的動作。', 'The precision is the basic jump of parkour: control of take-off and landing is what makes every bigger move safe.'),
      bars: [['爆發力', 'Power', 85], ['落地控制', 'Landing control', 95], ['平衡', 'Balance', 92], ['判斷距離', 'Judging distance', 90]] },

    { id: 'drop', n: 2, zh: '跳落著地', py: 'Drop Landing', en: 'The Drop Landing',
      type: cap('落地', 'Landing'), muscles: cap('腿、髖部、腳踝', 'Legs, hips, ankles'),
      equip: cap('穩固的箱子或矮牆，下面是平坦不滑的地面', 'A solid box or low wall over flat, non-slip ground'), dose: cap('從膝蓋高度開始，3 組 × 5 次', 'From knee height, 3 × 5'),
      tags: { zh: ['先看再落', '整條腿吸收'], en: ['Look before you drop', 'Absorb with the whole leg'] },
      note: cap('看落點 · 往前踏出 · 前腳掌著地 · 坐下吸收', 'LOOK · STEP OUT · BALLS OF THE FEET · SIT INTO IT'),
      how: cap('站在邊緣先確認落地點平坦、不滑、沒有障礙。稍微屈膝，往前輕輕踏出（不要往上跳高），落下時雙腳在身體下方、腿微彎。前腳掌先著地，接著腳跟放下、髖部往後坐，用腳踝、膝蓋和髖部一起吸收衝擊，安靜地蹲住再站起來。高度再高時，落地後直接接滾翻。',
        'At the edge, check that the landing spot is flat, dry and clear. Bend the knees a little and step out gently forward — do not jump up. Fall with the feet under you and the legs slightly bent. Touch down on the balls of the feet, then let the heels down and sit the hips back so ankles, knees and hips share the impact; hold the crouch quietly before standing. From higher drops, roll straight out of the landing.'),
      mistakes: cap('腿伸直、腳跟先著地；只彎膝蓋不坐髖，膝蓋往前衝過腳尖；落在不平或會滑的地方；高度增加得太快；落地發出很大聲音。', 'Landing heels first on straight legs; bending only at the knees so they shoot far past the toes instead of sitting the hips back; landing on uneven or slippery ground; raising the height too fast; loud landings.'),
      practice: cap('從膝蓋高度開始，每次落地都要安靜；10 次都安靜無痛後，才加高約 10 公分。', 'Start at knee height with silent landings; only after 10 silent, pain-free landings go up about 10 cm.'),
      use: cap('每一個跑酷動作最後都要落地，安全的落地技術能保護膝蓋、腳踝和背部。', 'Every parkour move ends with a landing, and good landing technique protects your knees, ankles and back.'),
      bars: [['落地控制', 'Landing control', 98], ['腿力', 'Leg strength', 85], ['腳踝穩定', 'Ankle stability', 88], ['判斷高度', 'Judging height', 85]] },

    { id: 'roll', n: 3, zh: '跑酷滾翻', py: 'Parkour Roll', en: 'The Parkour Roll',
      type: cap('滾翻', 'Rolling'), muscles: cap('核心、肩膀、全身協調', 'Core, shoulders, whole-body coordination'),
      equip: cap('草地或軟墊', 'Grass or a soft mat'), dose: cap('左右各 5 次，慢慢做', '5 each side, slowly'),
      tags: { zh: ['斜斜地滾', '頭不碰地'], en: ['Diagonal', 'The head never touches'] },
      note: cap('往前跨 · 手放地 · 肩膀斜滾 · 起身繼續跑', 'STEP IN · HANDS DOWN · DIAGONAL OVER ONE SHOULDER · RUN OUT'),
      how: cap('往前跨一步、身體前傾，雙手放到前面地上，下巴收、頭轉向一側。讓一邊肩膀先著地，沿著背部斜斜地滾到另一邊的髖部（不是直直地滾過脊椎），頭完全不碰地。身體保持圓弧，雙腳收到身體下方，順勢蹲起並繼續往前跑。',
        'Step in and lean forward, hands to the ground in front, chin tucked and the head turned to one side. Go down onto one shoulder and roll diagonally across the back to the opposite hip — not straight down the spine — with the head never touching. Stay round, bring the feet under you, come up into a crouch and keep running.'),
      mistakes: cap('頭或後腦碰地；直直地滾過脊椎（背骨會撞地）；用手腕硬撐；身體打開變平、「砸」在地上；滾完停在地上沒有起身。', 'The head touching down; rolling straight down the spine so the vertebrae bang the ground; jamming the wrists; opening up flat and slamming down; finishing lying on the ground instead of coming up.'),
      practice: cap('先從跪姿、在軟墊上慢慢滾；熟練後從蹲姿、再從走路、最後從小跑開始。左右兩邊都要練。', 'Begin kneeling on a soft mat and roll slowly; then from a squat, from walking and finally from a jog. Practise both sides.'),
      use: cap('滾翻把落地的衝擊轉成往前的動量，從高處落下時保護膝蓋，也是跌倒時的安全技巧。', 'The roll turns the impact of a landing into forward momentum, protects the knees after big drops and is a safe way to fall.'),
      bars: [['安全', 'Safety', 95], ['協調', 'Coordination', 92], ['身體感覺', 'Body awareness', 90], ['核心', 'Core', 75]] },

    { id: 'safety', n: 4, zh: '安全翻越', py: 'Safety Vault', en: 'The Safety Vault',
      type: cap('翻越', 'Vaulting'), muscles: cap('腿、肩膀、協調', 'Legs, shoulders, coordination'),
      equip: cap('腰部高度的穩固箱子、矮牆或欄杆', 'A solid waist-high box, low wall or rail'), dose: cap('左右各 5 次', '5 each side'),
      tags: { zh: ['一手一腳在上面', '最容易學的翻越'], en: ['A hand and a foot on top', 'The easiest vault'] },
      note: cap('跑近 · 一手放上 · 同側腳踩上 · 另一腿跨過 · 落地跑', 'RUN IN · HAND ON · FOOT ON · OTHER LEG THROUGH · RUN ON'),
      how: cap('穩定地跑向障礙物，一手放在上面，同側的腳也踩上去，像跨過去一樣。手和腳在障礙物上撐著時，另一條腿從旁邊（手的外側）跨過去，接著手和腳推離障礙物，用前面的腳落地、順勢繼續跑。全程身體低、穩，不要停下來。',
        'Run steadily at the obstacle, put one hand on top and step the foot on the same side onto it as if stepping over. With that hand and foot on the obstacle, swing the other leg through beside the hand, then push away with the hand and foot, land on the leading foot and keep running. Stay low and smooth the whole way through.'),
      mistakes: cap('跑太快、還沒準備好就上；手放太遠或太近；整個人蹲在障礙物上停住；落地時往後倒；在會滑或會晃的障礙物上練。', 'Running in too fast before you are ready; putting the hand too far or too close; stopping crouched on top of the obstacle; falling back on the landing; practising on something slippery or wobbly.'),
      practice: cap('先走過去練、在障礙物上停一下也可以；熟練後改用慢跑，再慢慢連成一個流暢的動作。', 'Walk through it first — stopping on top is fine at the start; then jog it, and slowly join it into one smooth move.'),
      use: cap('安全翻越隨時都有手和腳在障礙物上，是學其他翻越前最好的第一步。', 'With a hand and a foot always on the obstacle, the safety vault is the best first step before every other vault.'),
      bars: [['協調', 'Coordination', 90], ['安全', 'Safety', 92], ['節奏', 'Rhythm', 85], ['肩膀', 'Shoulders', 70]] },

    { id: 'kong', n: 5, zh: '猴式翻越', py: 'Kong Vault', en: 'The Kong (Monkey) Vault',
      type: cap('翻越', 'Vaulting'), muscles: cap('肩膀、核心、腿部爆發力', 'Shoulders, core, leg power'),
      equip: cap('穩固的長箱子或矮牆（先從低的開始）', 'A solid long box or low wall (start low)'), dose: cap('5–8 次，每次之間休息', '5–8 tries, rest between'),
      tags: { zh: ['撲 — 撐 — 收腿', '雙手同時推'], en: ['Dive — push — tuck', 'Both hands push together'] },
      note: cap('跑近 · 雙腳起跳撲出 · 雙手撐 · 收腿穿過 · 落地', 'RUN IN · TWO-FOOT DIVE · BOTH HANDS · TUCK THROUGH · LAND'),
      how: cap('加速跑向障礙物，雙腳一起起跳，身體往前撲、手臂往前伸。雙手同時放到障礙物上，肩膀移到手的上方，膝蓋收到胸前。接著雙手用力推開，雙腳從兩手之間穿過，用前腳掌落地、屈膝吸收，順勢繼續跑。',
        'Run at the obstacle with some speed, take off from both feet and dive forward with the arms reaching out. Put both hands on the obstacle together, bring the shoulders over the hands and tuck the knees to the chest. Then push hard off the hands, let the feet pass through between them, land on the balls of the feet, bend to absorb and run on.'),
      mistakes: cap('起跳太近、膝蓋撞到障礙物；只用一隻手撐；推得不夠，腳卡住；撲出時害怕、頭往後仰；在太高或太長的障礙物上直接嘗試。', 'Taking off too close so the knees hit the obstacle; landing with only one hand; not pushing enough so the feet catch; flinching back with the head as you dive; trying it straight away on something too high or too long.'),
      practice: cap('先在地上練「青蛙跳」：雙手撐地、雙腳收到手前面；再到低矮的箱子上，先腳落在箱子上（撲上），最後才完整穿過。', 'Start with frog jumps on the ground — hands down, feet tucked through in front; then on a low box, landing the feet on top first (a kong-up), and only then go all the way over.'),
      use: cap('猴式翻越能讓你又快又遠地越過長的障礙物，是跑酷最具代表性的動作之一。', 'The kong takes you fast and far over long obstacles and is one of the signature moves of parkour.'),
      bars: [['爆發力', 'Power', 90], ['肩膀', 'Shoulders', 88], ['勇氣', 'Commitment', 92], ['協調', 'Coordination', 90]] },

    { id: 'wallrun', n: 6, zh: '踏牆攀上', py: 'Wall Run and Climb-Up', en: 'The Wall Run and Climb-Up',
      type: cap('攀爬', 'Climbing'), muscles: cap('腿部爆發力、背、手臂、手指', 'Leg power, back, arms, fingers'),
      equip: cap('穩固、頂端好抓的牆（先從矮牆開始）', 'A solid wall with a good top edge (start low)'), dose: cap('3–5 次，休息要夠', '3–5 tries with full rest'),
      tags: { zh: ['往上蹬，不是往牆推', '先貓掛再爬上'], en: ['Drive up, not into the wall', 'Cat hang, then climb up'] },
      note: cap('跑近 · 一腳踩牆往上 · 抓牆頂 · 貓掛 · 拉 · 撐', 'RUN IN · ONE STEP UP THE WALL · CATCH · CAT HANG · PULL · PRESS'),
      how: cap('跑向牆，最後一步在牆前約一步的距離踏地，另一隻腳的前腳掌踩在牆上，用力往上蹬（不是往牆裡推），同時雙手往上伸抓住牆頂。先在「貓掛」穩住：手臂伸直、雙腳踩牆。接著腳往上走牆、手臂把胸口拉到牆頂，手肘越過牆頂後把手撐直，最後一條腿跨上去。',
        'Run at the wall and plant your last step about a stride away; put the ball of the other foot on the wall and drive upwards — not into the wall — while both hands reach for the top. Settle in a cat hang first: arms straight, both feet on the wall. Then walk the feet up the wall as the arms pull the chest to the top, get the elbows over, press up on straight arms and swing one leg onto the top.'),
      mistakes: cap('最後一步太靠近牆，腳只能往牆裡推；整個腳掌貼牆而滑掉；只用手拉、腳沒有走牆；手肘還沒越過牆頂就想撐；牆頂不穩或太尖銳。', 'Getting too close on the last step so the foot can only push into the wall; putting the whole sole on the wall and slipping; hauling with the arms while the feet do nothing; trying to press before the elbows are over the top; a loose or sharp wall top.'),
      practice: cap('先在矮牆上分開練：只練「踩牆抓牆頂」、只練「貓掛到撐上」；手指和肩膀的力量要先練好（懸吊、引體向上、撐體）。', 'Split it on a low wall: just the step-and-catch, then just cat hang to press-up. Build finger and shoulder strength first (hangs, pull-ups, dips).'),
      use: cap('踏牆讓你爬上比自己伸手高的牆，是跑酷越過高障礙的基本方法。', 'The wall run gets you up walls higher than your reach and is the basic way over tall obstacles in parkour.'),
      bars: [['爆發力', 'Power', 90], ['上肢力量', 'Upper-body strength', 92], ['手指力', 'Grip', 85], ['協調', 'Coordination', 88]] }
  ];

  w.PARKOUR = { LIST: LIST, makeClip: makeClip, BOXES: BOXES, WALL: WALL, FLOOR: FLOOR };
})(window);
