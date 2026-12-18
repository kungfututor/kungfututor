/* Sport climbing — 6 lessons: straight arms and quiet feet, high step and rock-over, flagging, the dyno,
 * bouldering down-climb and safe fall, and the speed-climbing start.
 * Side view: the wall is a vertical line at WALL_X on the right (+x) and the climber faces it. Holds stick out of the wall
 * face; each lesson's holds are listed in HOLDS (x, y in figure units, k: 'h' = hand hold, 'f' = foothold). Poses are
 * absolute (hip x / y with hand and foot targets, like gymnastics and the pull-up), so a hand grips exactly the top of its
 * hold and a toe stands exactly on its foothold; the hold positions were chosen to fit the key frames.
 * `lift` in each pose = how high the lowest toe is above the floor (or the crash mat in lesson 5) — a hint for the 3D Lab;
 * the 2D figure is placed by its absolute hip position.
 * Simplifications of the side view: a climber's knees often turn out to the side (frog position); here they bend towards
 * the wall and stay just short of it, so the hips sit a little further from the wall than in real life when the feet are
 * high. The flag leg in lesson 3 really goes out to the side of the body; drawn here it reaches back and down.
 *
 * 3D Lab hints:  held: none (no item in the hands in any lesson).
 *   quiet, highstep, flag, dyno, speed: kit 'wall' at WALL_X with the lesson's HOLDS; the body is off the floor (lift) once
 *   both feet are on holds.  fall: kit 'wall' + crash mat (MAT: x0..x1, top MAT.h above the floor); the landing, the roll
 *   back and the final lying pose are on the mat top, not the floor.  speed: the first pose has the near foot on the floor.
 * Our own wording of widely taught climbing technique; the rules in the guide follow the IFSC rules as we understand them.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  var sin = function (a) { return Math.sin(a * D2R); }, cos = function (a) { return Math.cos(a * D2R); };

  var WALL_X = 300;                               // the wall face
  var FLOOR = 214, GA = 211;                      // floor line; an ankle (and a flat foot's toe) standing on it
  var MAT = { x0: 96, x1: WALL_X, h: 30 };        // lesson 5 crash mat: 30 units ≈ 30 cm thick, right up to the wall
  var MT = FLOOR - MAT.h;                         // mat top

  /* holds: hand holds are bigger; a hand grips the top of the hold, a toe stands on the top of a foothold */
  function H(y, c) { return { x: WALL_X, y: y, k: 'h', c: c || '#E0A526' }; }
  function F(y, c) { return { x: WALL_X, y: y, k: 'f', c: c || '#3E8ED0' }; }
  function grip(o) { return { x: WALL_X - 5.5, y: o.y - 3.6 }; }
  function toe(o) { return { x: WALL_X - 3, y: o.y - 3.6 }; }
  function pt(x, y) { return { x: x, y: y }; }
  function isHold(o) { return o && (o.k === 'h' || o.k === 'f'); }

  /* one pose: hip (x, y), torso lean t, head tilt h, hands (a hold or a point), feet: a hold, or [hold or toe point, foot
   * angle, knee side], or { ank: ankle point, ft: foot angle }. Foot angle 90 = flat, pointing at the wall; 95 = heel a
   * little lower than the toes (standing on an edge); lower = up on the toes. */
  function Q(x, y, t, h, hN, hF, fN, fF) {
    var p = { x: x, y: y, t: t, h: h, hN: isHold(hN) ? grip(hN) : hN, hF: isHold(hF) ? grip(hF) : hF }, low = -1e9;
    [['N', fN], ['F', fF]].forEach(function (q) {
      var s = q[0], v = q[1], ft, kb = 1, ank, tp;
      if (v && v.ank) { ank = v.ank; ft = v.ft; tp = { x: ank.x + 10 * sin(ft), y: ank.y + 10 * cos(ft) }; }
      else {
        if (!Array.isArray(v)) v = [v];
        tp = isHold(v[0]) ? toe(v[0]) : v[0];
        ft = typeof v[1] === 'number' ? v[1] : isHold(v[0]) ? 95 : 90;
        if (typeof v[2] === 'number') kb = v[2];
        ank = { x: tp.x - 10 * sin(ft), y: tp.y - 10 * cos(ft) };
      }
      p['f' + s] = ank; p['ft' + s] = ft; p['kb' + s] = kb;
      low = Math.max(low, ank.y, tp.y);
    });
    p.lift = Math.max(0, Math.round(GA - low));
    return p;
  }
  function floorToe(x) { return [pt(x, GA), 90]; }
  function matToe(x) { return [pt(x, MT - 3), 90]; }

  /* ---------- 1. straight arms and quiet feet ---------- */
  var L1 = { a: H(14), b: H(20, '#D9534F'), fa: F(196), fb: F(190), fc: F(176, '#4CAF7A'), fd: F(168, '#4CAF7A'), hc: H(-8, '#4CAF7A') };
  function quietClip() {
    var top = Q(266, 89, -4, -14, L1.hc, L1.b, L1.fc, L1.fd);
    return [{ d: 600, p: Q(265, 112, -8, 0, L1.a, L1.b, L1.fa, L1.fb), c: cap('雙臂伸直掛在手點上，用骨架而不是肌肉支撐體重', 'Hang on straight arms: let the skeleton, not the biceps, hold your weight') },
      { d: 420, p: Q(260, 113, 0, 26, L1.a, L1.b, [pt(291, 180), 100], L1.fb), c: cap('低頭看著下一個腳點，把腳抬起', 'Look down at the next foothold and lift the foot') },
      { d: 460, p: Q(255, 113, 6, 26, L1.a, L1.b, L1.fc, L1.fb), c: cap('「安靜的腳」：腳尖準確、無聲地放在腳點上', 'Quiet feet: place the toe precisely and silently on the hold') },
      { d: 460, p: Q(252, 112, 6, 20, L1.a, L1.b, L1.fc, L1.fd), c: cap('另一隻腳也看著放好，手臂仍然伸直', 'Place the other foot the same way, arms still straight') },
      { d: 520, p: Q(266, 89, -4, -6, L1.a, L1.b, L1.fc, L1.fd), c: cap('用腿往上推，髖部貼近岩壁', 'Push up with the legs and bring the hips in to the wall') },
      { d: 420, p: top, c: cap('站起來後才伸手去抓下一個手點', 'Only then reach up for the next hold') },
      { d: 700, p: top, c: cap('伸直手臂，重心穩在腳上', 'Arm straight again, weight settled on the feet') },
      { d: 20, p: top }];                                                               // a near cut back to the start
  }

  /* ---------- 2. high step and rock-over ---------- */
  var L2 = { a: H(14), b: H(20, '#D9534F'), fa: F(196), fb: F(184), fh: F(124, '#4CAF7A'), hc: H(-52, '#4CAF7A') };
  function highstepClip() {
    var top = Q(268, 42, -2, -12, L2.hc, L2.b, L2.fh, { ank: pt(274, 124), ft: 60 });
    return [{ d: 600, p: Q(262, 109, -8, 0, L2.a, L2.b, L2.fa, L2.fb), c: cap('雙臂伸直，雙腳踩在低處的腳點', 'Straight arms, both feet on low footholds') },
      { d: 520, p: Q(246, 108, 6, 20, L2.a, L2.b, L2.fh, L2.fb), c: cap('高抬腳：髖部稍微離開岩壁，把腳尖放到髖部高度的腳點上', 'High step: let the hips come away from the wall and put the toe on a hold at hip height') },
      { d: 560, p: Q(252, 96, 12, 10, L2.a, L2.b, L2.fh, { ank: pt(270, 180), ft: 60 }), c: cap('「翻上去」：手拉、身體前傾，把髖部移到高腳的上方', 'Rock over: pull with the hands, lean in and move the hips over the high foot') },
      { d: 520, p: Q(253, 66, 10, 0, L2.a, L2.b, L2.fh, { ank: pt(272, 152), ft: 60 }), c: cap('重心完全壓在高腳上，開始用這條腿站起', 'With all the weight on the high foot, start to stand up on that leg') },
      { d: 460, p: top, c: cap('站直這條腿，伸手抓高處的手點', 'Straighten the leg and reach the high hold') },
      { d: 700, p: top, c: cap('穩住，下面的腳輕靠岩壁保持平衡', 'Settle; the lower foot rests lightly on the wall for balance') },
      { d: 20, p: top }];
  }

  /* ---------- 3. flagging ---------- */
  var L3 = { a: H(26), b: H(34, '#D9534F'), fa: F(196), fb: F(188), hc: H(4, '#4CAF7A') };
  function flagLeg(x, y, a) { return { ank: pt(x + 87 * sin(a), y + 87 * cos(a)), ft: a }; }   // the flag: a straight far leg, toes pointed
  function flagClip() {
    var top = Q(263, 109, 4, -16, L3.hc, L3.b, L3.fa, flagLeg(263, 109, -32));
    return [{ d: 600, p: Q(263, 112, -6, 0, L3.a, L3.b, L3.fa, L3.fb), c: cap('雙手抓好，雙腳踩在腳點上', 'Both hands on, both feet on footholds') },
      { d: 520, p: Q(262, 110, 0, 0, L3.a, L3.b, L3.fa, flagLeg(262, 110, -24)), c: cap('「旗式」：一條腿離開腳點、伸直往外（側後方）推，當作平衡的配重', 'Flag: take one foot off and push that straight leg out to the side and back as a counterweight') },
      { d: 520, p: Q(264, 109, 2, -12, L3.a, L3.b, L3.fa, flagLeg(264, 109, -30)), c: cap('重心放在支撐腳上，身體不會轉開（不會「開門」）', 'Weight on the standing foot; the flag stops the body swinging open like a door') },
      { d: 460, p: top, c: cap('穩穩伸手抓下一個手點', 'Reach smoothly for the next hold') },
      { d: 700, p: top, c: cap('抓穩後停住，旗腳一直保持伸直', 'Hold it; the flag leg stays long the whole time') },
      { d: 20, p: top }];
  }

  /* ---------- 4. the dyno ---------- */
  var L4 = { a: H(40), b: H(46, '#D9534F'), fa: F(152), fb: F(160), ht: H(-42, '#4CAF7A'), fc: F(116, '#4CAF7A'), fd: F(124, '#4CAF7A') };
  function dynoClip() {
    var catchF = pt(WALL_X - 7, L4.ht.y - 1);                                            // the far hand matches the same hold, just under the near hand
    var hang = Q(255, 53, -2, -4, L4.ht, catchF, L4.fc, L4.fd);
    return [{ d: 520, p: Q(250, 128, 12, -20, L4.a, L4.b, L4.fa, L4.fb), c: cap('雙腳踩高，雙手抓好起步點，眼睛盯著目標手點', 'Feet up high, hands on the start holds, eyes on the target hold') },
      { d: 420, p: Q(244, 136, 16, -32, L4.a, L4.b, L4.fa, L4.fb), c: cap('往下沉：屈膝、髖部下沉、手臂伸直，像彈簧一樣蓄力', 'Sink: bend the knees, drop the hips onto straight arms and load like a spring') },
      { d: 220, p: Q(267, 68, -2, -24, L4.a, L4.b, [L4.fa, 70], [L4.fb, 70]), e: 'out', c: cap('雙腿爆發蹬伸，手臂把身體拉向岩壁', 'Drive hard with the legs; the arms pull the body into the wall') },
      { d: 240, p: Q(271, 25, 0, -14, L4.ht, pt(286, -26), { ank: pt(280, 104), ft: 40 }, { ank: pt(276, 110), ft: 40 }), e: 'out', c: cap('在最高點（「死點」）放手，抓住目標手點', 'Let go at the top of the move (the dead point) and catch the target hold') },
      { d: 420, p: hang, c: cap('手臂伸直吸收擺盪，雙腳踩回岩壁', 'Absorb the swing on straight arms and get the feet back on the wall') },
      { d: 700, p: hang, c: cap('穩住再繼續', 'Settle before you move on') },
      { d: 20, p: hang }];
  }

  /* ---------- 5. bouldering: down-climb and safe fall ---------- */
  var L5 = { a: H(64), b: H(70, '#D9534F'), fa: F(154), fb: F(162), fc: F(176, '#4CAF7A'), c: H(98, '#4CAF7A') };
  function fallClip() {
    var lie = Q(204, MT - 5, -90, 21, pt(203.8, MT - 7.5), pt(203.6, MT - 7), matToe(262), matToe(258));
    return [{ d: 600, p: Q(253, 96, 4, 0, L5.a, L5.b, L5.fa, L5.fb), c: cap('抱石：完成路線後，盡量往下爬，不要從高處跳', 'Bouldering: after the problem, climb down as far as you can instead of jumping from the top') },
      { d: 480, p: Q(252, 104, 4, 24, L5.a, L5.b, L5.fc, L5.fb), c: cap('先看好再把腳往下放', 'Look first, then move a foot down') },
      { d: 480, p: Q(251, 116, 2, 20, L5.c, L5.b, L5.fc, L5.fb), c: cap('手也一個一個往下換', 'Bring the hands down one at a time') },
      { d: 300, p: Q(240, 120, 6, 16, pt(272, 70), pt(268, 74), [pt(262, 176), 70], [pt(258, 180), 70]), e: 'in', c: cap('離墊子不高時放手，輕輕推離岩壁，看著落點', 'When the mat is close, let go, push gently off the wall and look at where you land') },
      { d: 380, p: Q(228, 140, 30, 10, pt(268, 118), pt(266, 122), matToe(258), matToe(254)), c: cap('雙腳同時落地、膝蓋彎曲，手臂往前不要撐地', 'Land on both feet with bent knees; arms forward, do not reach back for the mat') },
      { d: 420, p: Q(213, MT - 5, -22, 20, pt(244, 150), pt(242, 152), matToe(254), matToe(250)), c: cap('順勢坐下往後', 'Sit down and go with it backwards') },
      { d: 460, p: Q(185, MT - 21, -92, 52, pt(172, 158), pt(170, 160), [pt(230, 120), 140], [pt(226, 122), 140]), c: cap('圓背往後滾到背上，收下巴、手不往後撐', 'Roll back onto your rounded back, chin tucked, hands not reaching back') },
      { d: 700, p: lie, c: cap('躺在墊子上停住，確認沒事再起身', 'Lie still on the mat and check you are fine before getting up') },
      { d: 20, p: lie }];
  }

  /* ---------- 6. speed-climbing start ---------- */
  var RED = '#D92D20';
  var L6 = { s1: H(80, RED), sf1: F(166, RED), s2: H(28, RED), sf2: F(140, RED), s3: H(-30, RED) };
  function speedClip() {
    var top = Q(267, 52, 0, -10, L6.s3, L6.s2, L6.sf2, { ank: pt(270, 134), ft: 50 });
    return [{ d: 600, p: Q(248, 126, 12, -22, L6.s1, pt(238, 106), floorToe(274), L6.sf1), c: cap('預備：一手抓第一個手點、一腳踩第一個腳點，另一腳在地上', 'Set: one hand on the first hold, one foot on the first foothold, the other foot on the ground') },
      { d: 260, p: Q(254, 98, 8, -24, L6.s1, L6.s2, [pt(284, 170), 60], L6.sf1), e: 'out', c: cap('聽到訊號就爆發：腳點的腳用力蹬，另一手直接衝向下一個點', 'On the signal, explode: drive off the foothold and throw the free hand at the next hold') },
      { d: 240, p: Q(252, 86, 10, -14, L6.s1, L6.s2, L6.sf2, [L6.sf1, 70]), c: cap('地上的腳直接上到第二個腳點', 'The ground foot goes straight up to the next foothold') },
      { d: 260, p: top, e: 'out', c: cap('手腳不停，一路往上推', 'Keep the hands and feet moving and keep pushing upwards') },
      { d: 700, p: top, c: cap('練習時先把前幾步做到又快又準', 'In training, make the first few moves fast and exact first') },
      { d: 20, p: top }];
  }

  /* hands (the owner's order: wrist and hand shape must be detailed). A hand that is on a hold curls over it ('claw': fingers
   * hooked round the hold); a hand that is reaching, throwing or catching in the air is open (captions: reach, throw the free
   * hand, catch the hold). The wrist is left straight (the hold sits in line with the forearm on these straight-arm hangs).
   * Feet and ankles were already set pose by pose in this file (standing on an edge 95, toes pointed in the air). */
  function hands(F) {
    F.forEach(function (f) {
      var p = f.p; p.wN = 0; p.wF = 0;
      p.hsN = p.hN && Math.abs(p.hN.x - (WALL_X - 5.5)) < 0.01 ? 'claw' : 'open';
      p.hsF = p.hF && Math.abs(p.hF.x - (WALL_X - 5.5)) < 0.01 ? 'claw' : 'open';
    });
    return F;
  }
  var CLIPS = { quiet: quietClip, highstep: highstepClip, flag: flagClip, dyno: dynoClip, fall: fallClip, speed: speedClip };

  /* The key poses put each hand and toe on its hold. Between two key poses the hips travel in a straight line, and on the
   * way a bent knee or elbow could poke through the wall or a hand fall short of its hold. So every move is cut into
   * sixths, and each in-between pose is nudged (hips moved by the smallest amount, torso lean by a few degrees) until
   * the hands and feet reach their targets exactly, knees and elbows stay in front of the wall face and nothing sinks
   * into the floor or the mat. */
  function bad(p, onMat) {
    var J = w.KTFigure.solve(p, { groundY: FLOOR, scale: 1, cx: 0 }), v = 0, n;
    var dist = function (a, b) { return Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)); };
    var over = function (a, lim) { return a > lim ? a - lim : 0; };
    ['N', 'F'].forEach(function (s) {
      v += over(dist(J['h' + s], p['h' + s]), 0.3) * 4 + over(dist(J['a' + s], p['f' + s]), 0.3) * 4;
      v += over(J['k' + s].x, WALL_X - 4.5) + over(J['e' + s].x, WALL_X - 3);
    });
    for (n in J) {
      if (n === 'head') continue;
      if (n !== 'hN' && n !== 'hF' && n !== 'tN' && n !== 'tF') v += over(J[n].x, WALL_X - 2);
      v += over(J[n].y, (onMat && J[n].x > MAT.x0 ? MT - 2.5 : GA + 0.5));
    }
    v += over(J.sh.x, WALL_X - 14) + over(J.hip.x, WALL_X - 12) + over(J.head.x, WALL_X - 17) + over(J.head.y, (onMat && J.head.x > MAT.x0 ? MT : FLOOR) - 11);
    return v;
  }
  var STEPS = (function () {                               // small nudges, smallest first
    var o = [], dx, dy, dt;
    for (dx = -24; dx <= 8; dx++) for (dy = -16; dy <= 16; dy++) for (dt = -8; dt <= 12; dt += 4) o.push([dx, dy, dt, dx * dx + dy * dy + dt * dt * 0.8]);
    return o.sort(function (a, b) { return a[3] - b[3]; });
  })();
  function fit(p, onMat) {
    if (bad(p, onMat) < 0.05) return p;
    var best = p, bv = 1e9;
    for (var i = 0; i < STEPS.length; i++) {
      var q = m(p, { x: p.x + STEPS[i][0], y: p.y + STEPS[i][1], t: p.t + STEPS[i][2] }), v = bad(q, onMat);
      if (v < 0.05) return q;
      if (v < bv) { bv = v; best = q; }
    }
    return best;
  }
  var EASE = { io: function (k) { return 0.5 - 0.5 * Math.cos(Math.PI * k); }, lin: function (k) { return k; }, out: function (k) { return 1 - (1 - k) * (1 - k); }, 'in': function (k) { return k * k; } };
  function mix(a, b, k) {
    var o = {}, q;
    for (q in a) {
      if (typeof a[q] === 'number') o[q] = a[q] + (b[q] - a[q]) * k;
      else if (a[q] && typeof a[q].x === 'number') o[q] = { x: a[q].x + (b[q].x - a[q].x) * k, y: a[q].y + (b[q].y - a[q].y) * k };
      else o[q] = a[q];
    }
    return o;
  }
  function refine(F, onMat) {
    var out = [], N = 6;
    F.forEach(function (f, i) {
      var b = F[(i + 1) % F.length].p, ease = EASE[f.e || 'io'], same = JSON.stringify(f.p) === JSON.stringify(b);
      if (f.d <= 20 || same || i === F.length - 1) { out.push({ d: f.d, e: f.e, c: f.c, p: fit(f.p, onMat) }); return; }
      for (var k = 0; k < N; k++) out.push({ d: f.d / N, e: 'lin', c: k ? undefined : f.c, p: fit(k ? mix(f.p, b, ease(k / N)) : f.p, onMat) });
    });
    return out;
  }
  var CACHE = {};
  var SCALE = { quiet: 0.66, highstep: 0.56, flag: 0.7, dyno: 0.56, fall: 0.7, speed: 0.6 };   // lessons that climb higher are drawn smaller
  var HOLDS = { quiet: L1, highstep: L2, flag: L3, dyno: L4, fall: L5, speed: L6 };

  /* a hold: half an ellipse on the wall face */
  function holdSvg(o, sx, sy, sc) {
    var rx = (o.k === 'h' ? 7 : 5.2) * sc, ry = (o.k === 'h' ? 5 : 3.8) * sc, cx = sx(o.x), cy = sy(o.y), pts = [];
    for (var i = 0; i <= 12; i++) { var q = (90 + i * 15) * D2R; pts.push({ x: cx + Math.sin(q) * rx, y: cy + Math.cos(q) * ry }); }
    return S.poly(pts, '#2B2F3A', 1.2, o.c);
  }

  function makeClip(s, view, level, lang) {
    var F0 = CACHE[s.id] || (CACHE[s.id] = refine(hands(CLIPS[s.id]()), s.id === 'fall')), sc = SCALE[s.id], cx = 210, speed = s.id === 'speed', H0 = HOLDS[s.id];
    return {
      scale: sc, base: { x: 250, y: 120, t: 0, h: 0, lift: 0, ftN: 95, ftF: 95, kbN: 1, kbF: 1 }, cx: cx, ticks: false, advance: 0,
      labelAt: [140, 34], still: 0.3, frames: F0,
      props: function (J, c) {
        var sx = function (x) { return cx + (x - cx) * c.scale; }, sy = function (y) { return c.gy + (y - FLOOR) * c.scale; };
        var wx = sx(WALL_X), back = '', k;
        back += S.rect(wx, 0, 420 - wx, c.gy, speed ? '#E6EAF2' : '#ECE6DB');                    // the wall, side-on
        for (var yy = c.gy - 18; yy > 0; yy -= 22) for (var xx = wx + 12; xx < 420; xx += 22) back += S.circle({ x: xx, y: yy }, 1.2, '#C9C2B4');   // bolt-on holes
        back += S.line({ x: wx, y: 0 }, { x: wx, y: c.gy }, '#5D6475', 2.5, ' stroke-linecap="butt"');
        if (s.id === 'fall') {                                                                  // crash mat
          var mx = sx(MAT.x0), my = sy(MT);
          back += S.rect(mx, my, wx - mx, c.gy - my, '#3E6FB0', '#24497A', 1.5) + S.line({ x: mx + 2, y: my + 3 }, { x: wx - 2, y: my + 3 }, '#6F97CF', 1.5);
        }
        for (k in H0) back += holdSvg(H0[k], sx, sy, c.scale);
        return { back: back, front: '', hud: '' };
      }
    };
  }

  /* ---------- the six lessons ---------- */
  var LIST = [
    { id: 'quiet', n: 1, zh: '直臂與安靜的腳', py: 'Straight Arms, Quiet Feet', en: 'Straight Arms and Quiet Feet',
      type: { zh: '基礎技術', en: 'Basic technique' }, muscles: { zh: '腿、前臂、核心', en: 'Legs, forearms, core' },
      equip: { zh: '攀岩鞋、粉袋、抱石牆或頂繩路線', en: 'Climbing shoes, chalk bag, a bouldering wall or top-rope route' }, dose: { zh: '3 條簡單路線，每條慢慢爬 2 次', en: '3 easy routes, climbed slowly twice each' },
      tags: { zh: ['用腿推，不用手拉', '腳放下去不能有聲音'], en: ['Push with the legs, don\'t pull with the arms', 'No noise when the foot goes down'] },
      note: { zh: '手臂伸直 · 看腳 · 輕放腳尖 · 腿推上去', en: 'STRAIGHT ARMS · WATCH THE FOOT · PLACE THE TOE · LEGS PUSH UP' },
      how: { zh: '抓好手點後讓手臂伸直，把體重掛在骨架上，而不是一直用二頭肌拉著。低頭看清楚下一個腳點，用腳尖（大拇趾那一側）準確、輕輕地放上去，放好就不要再挪動或拖腳。兩腳都放好後，用腿把身體往上推，髖部貼近岩壁，站穩了才伸手去抓下一個手點。',
        en: 'Once your hands are on, let the arms hang straight so the skeleton carries your weight instead of bent biceps. Look down at the next foothold and place the tip of your shoe (the big-toe edge) on it precisely and softly — once it is on, do not shuffle or drag it. With both feet set, push your body up with the legs, bring the hips in to the wall, and only reach for the next hold once you are standing.' },
      mistakes: { zh: '一直彎手臂拉，很快前臂就「爆」（充血無力）；腳沒看就亂踩，在牆上刮出聲音；腳點放好後一直挪；用手拉上去而不是用腿推。', en: 'Climbing with bent, pulling arms so the forearms pump out fast; stabbing at holds without looking and scraping the wall; re-adjusting a foot once it is placed; hauling up on the arms instead of pushing with the legs.' },
      practice: { zh: '「安靜腳」練習：爬一條很簡單的路線，每一步腳都不能發出聲音；有聲音就退回重放。每條路線爬 2 次。', en: 'Silent feet drill: climb a very easy route where no foot placement may make a sound — if it does, take it off and place it again. Twice per route.' },
      use: { zh: '這是所有攀岩動作的基礎：省下手臂的力氣，路線越長越重要。', en: 'This is the base of every climbing move: it saves your arms, and the longer the route the more it matters.' },
      bars: [['腳法', 'Footwork', 95], ['省力', 'Efficiency', 92], ['平衡', 'Balance', 85], ['前臂耐力', 'Forearm endurance', 70]] },

    { id: 'highstep', n: 2, zh: '高抬腳與翻上', py: 'High Step and Rock-Over', en: 'High Step and Rock-Over',
      type: { zh: '腳法', en: 'Footwork' }, muscles: { zh: '臀部、大腿、髖部柔軟度', en: 'Glutes, thighs, hip mobility' },
      equip: { zh: '攀岩鞋、抱石牆', en: 'Climbing shoes, bouldering wall' }, dose: { zh: '每腳 5 次，3 組', en: '5 per leg, 3 sets' },
      tags: { zh: ['髖部移到腳上方', '用腿站起來'], en: ['Hips over the foot', 'Stand up on the leg'] },
      note: { zh: '高抬腳 · 身體前傾 · 髖部移上去 · 站起來', en: 'HIGH FOOT · LEAN IN · HIPS OVER · STAND UP' },
      how: { zh: '找一個大約髖部高度的腳點，讓髖部稍微離開岩壁，把腳抬高、腳尖放穩。接著用手輕拉、身體往前靠，把髖部移到這隻高腳的正上方，讓全部重量壓在這隻腳上。然後像從椅子上站起來一樣，用這條腿把自己推高，站直後再伸手抓高處的手點。',
        en: 'Find a foothold at about hip height, let your hips come away from the wall a little, lift the foot and set the toe firmly. Then pull gently with the hands and lean in to move your hips right over the high foot so all the weight sits on it. Now stand up on that leg as if rising from a chair, and reach the high hold once the leg is straight.' },
      mistakes: { zh: '髖部一直貼著牆，腳抬不上去；重心還在下面的腳就想站起來；只用手拉上去；站起來時膝蓋往內倒。', en: 'Keeping the hips glued to the wall so the foot cannot get high; trying to stand while the weight is still on the lower foot; hauling up with the arms; letting the knee cave in as you stand.' },
      practice: { zh: '在很好抓的牆上，每次都找一個高腳點，做「翻上去 — 站直 — 停 2 秒」，每腳 5 次。', en: 'On a wall with big holds, pick a high foothold each time and do rock over — stand up — hold 2 seconds, 5 times per leg.' },
      use: { zh: '當手點很小、但腳點很高時，高抬腳讓你用腿完成動作，而不是用手。', en: 'When the handholds are poor but there is a high foothold, the high step lets your legs do the move instead of your arms.' },
      bars: [['髖部柔軟度', 'Hip mobility', 90], ['腿力', 'Leg drive', 88], ['平衡', 'Balance', 88], ['重心轉移', 'Weight shift', 92]] },

    { id: 'flag', n: 3, zh: '旗式平衡', py: 'Flagging', en: 'Flagging for Balance',
      type: { zh: '平衡技術', en: 'Balance technique' }, muscles: { zh: '核心、髖部、支撐腿', en: 'Core, hips, standing leg' },
      equip: { zh: '攀岩鞋、抱石牆', en: 'Climbing shoes, bouldering wall' }, dose: { zh: '左右各 5 次', en: '5 each side' },
      tags: { zh: ['腿當配重', '防止身體「開門」'], en: ['A leg as a counterweight', 'Stops the barn-door swing'] },
      note: { zh: '一腳站 · 另一腳伸直推出 · 重心不轉開 · 伸手', en: 'ONE FOOT ON · OTHER LEG OUT STRAIGHT · NO SWING · REACH' },
      how: { zh: '當你只有一隻腳能踩、伸手時身體會像門一樣轉開，就用「旗式」：把沒有腳點的那條腿伸直，往身體側面或後方推出去，腳尖輕貼著牆或懸空，當作配重。重量放在支撐腳上，身體就能保持在手點下方，穩穩地伸手抓下一個點。',
        en: 'When only one foot has a hold and reaching makes your body swing open like a door, flag: straighten the leg that has no foothold and push it out to the side or behind you, toe lightly on the wall or in the air, as a counterweight. Keep the weight on the standing foot so the body stays under the handholds, and reach smoothly for the next hold.' },
      mistakes: { zh: '旗腳彎著沒有力；把旗腳放在錯的一邊，反而更轉開；伸手太快、重心沒放到支撐腳；旗腳一離開身體又馬上縮回來。', en: 'A bent, lazy flag leg; flagging on the wrong side so you swing even more; reaching too fast before the weight is on the standing foot; pulling the flag back in the moment you reach.' },
      practice: { zh: '在垂直牆上，先「三點不動、一手伸出」：一手兩腳抓好，拿掉一隻腳做旗式，再伸手摸高點後回來；左右各 5 次。', en: 'On a vertical wall, take one foot off, flag with it, touch a high hold with the free hand and come back — 5 times each side.' },
      use: { zh: '旗式讓你不用多一個腳點也能保持平衡，是爬長距離側拉和側身動作的關鍵。', en: 'Flagging gives you balance without an extra foothold and is the key to long side-pull and side-on moves.' },
      bars: [['平衡', 'Balance', 95], ['核心', 'Core', 85], ['身體感覺', 'Body awareness', 90], ['柔軟度', 'Flexibility', 70]] },

    { id: 'dyno', n: 4, zh: '動態跳抓', py: 'Dyno', en: 'Dynamic Move (Dyno)',
      type: { zh: '動態技術', en: 'Dynamic technique' }, muscles: { zh: '腿部爆發力、背、手指', en: 'Leg power, back, fingers' },
      equip: { zh: '攀岩鞋、抱石牆、厚墊', en: 'Climbing shoes, bouldering wall, thick mats' }, dose: { zh: '5–8 次，每次之間充分休息', en: '5–8 tries, full rest between' },
      tags: { zh: ['腿先發力', '在最高點抓'], en: ['Legs start it', 'Catch at the top'] },
      note: { zh: '下沉 · 腿爆發 · 最高點抓 · 吸收擺盪', en: 'SINK · DRIVE · CATCH AT THE TOP · ABSORB' },
      how: { zh: '先把腳踩高、手臂伸直，眼睛盯著目標手點。屈膝下沉，像彈簧一樣蓄力，接著雙腿爆發蹬伸，手臂把身體拉向岩壁。在動作的最高點（「死點」，身體瞬間幾乎不動）放手去抓目標，抓到後讓手臂伸直、肩膀收緊，吸收往下的擺盪，再把腳踩回岩壁。',
        en: 'Set the feet high and the arms straight, eyes locked on the target. Sink by bending the knees to load like a spring, then drive hard with both legs while the arms pull the body into the wall. Let go at the top of the move — the dead point, where you hang still for an instant — and catch the target. Absorb the swing on straight arms with the shoulders engaged, then get the feet back on the wall.' },
      mistakes: { zh: '只用手臂往上甩；眼睛沒有一直盯著目標；太早或太晚放手；抓到時手臂彎曲、肩膀放鬆而被甩掉；在墊子不夠的地方練習。', en: 'Throwing with the arms only; taking your eyes off the target; letting go too early or too late; catching with bent arms and loose shoulders so the swing rips you off; practising where the mats do not cover the fall.' },
      practice: { zh: '先練「死點」：目標放近一點，只做到手輕輕碰到就好；熟練後再拉遠距離。每次 5–8 次，休息要夠。', en: 'Start with dead points to a close hold, just tapping it; increase the distance as it gets smooth. 5–8 tries a session with full rest.' },
      use: { zh: '當下一個手點太遠、靜態伸手到不了時，動態跳抓是唯一的辦法；在比賽抱石中很常見。', en: 'When the next hold is too far to reach statically, a dynamic move is the only way — and competition bouldering is full of them.' },
      bars: [['爆發力', 'Power', 95], ['時機', 'Timing', 92], ['手指力', 'Finger strength', 85], ['協調', 'Coordination', 90]] },

    { id: 'fall', n: 5, zh: '下攀與安全落地', py: 'Down-Climb and Safe Fall', en: 'Down-Climb and Safe Fall',
      type: { zh: '抱石安全', en: 'Bouldering safety' }, muscles: { zh: '腿、核心、落地控制', en: 'Legs, core, landing control' },
      equip: { zh: '抱石牆、夠大的厚墊（crash pad）', en: 'Bouldering wall, large crash mats' }, dose: { zh: '從低處開始，練 5 次落地', en: 'Start low; practise 5 landings' },
      tags: { zh: ['能爬下就爬下', '雙腳落地往後滾'], en: ['Climb down when you can', 'Land on both feet, roll back'] },
      note: { zh: '往下爬 · 看落點 · 雙腳屈膝落地 · 往後滾', en: 'CLIMB DOWN · LOOK · BOTH FEET, KNEES BENT · ROLL BACK' },
      how: { zh: '完成或放棄一條抱石路線時，先盡量往下爬，用腳一步一步往下、手一個一個往下換，降低落下的高度。離墊子不高時看好落點、放手並輕輕推離岩壁。雙腳同時落地、膝蓋彎曲吸收衝擊，手臂往前不要往後撐地，然後順勢坐下、圓背往後滾到背上，收下巴保護頭部。',
        en: 'When you finish or give up on a boulder problem, climb down as far as you can first — feet down one at a time, then the hands — to lower the height you fall from. When the mat is close, look at where you will land, let go and push gently off the wall. Land on both feet with bent knees to soak up the impact, keep the arms forward instead of reaching back, then sit down and roll back onto your rounded back with the chin tucked to protect the head.' },
      mistakes: { zh: '從最高點直接跳下；落地時腿伸直；用手往後撐地（容易手腕或手肘受傷）；落在墊子邊緣或兩塊墊子的縫隙；墊子下面有人走過。', en: 'Jumping off from the top; landing with straight legs; putting a hand back to catch yourself (wrist and elbow injuries); landing on the edge of a mat or in a gap between mats; people walking under a climber.' },
      practice: { zh: '從離墊子只有一個身高的地方開始，練 5 次「放手 — 雙腳落地 — 坐下往後滾」，熟練後才慢慢加高。', en: 'Start from about one body-height above the mat and practise let go — land on both feet — sit and roll back 5 times; only go higher once it feels automatic.' },
      use: { zh: '抱石沒有繩子，每一次都會落地；學會安全落地是開始抱石的第一課。', en: 'Bouldering has no rope, so every climb ends on the ground — learning to fall safely is lesson one.' },
      bars: [['安全', 'Safety', 98], ['落地控制', 'Landing control', 92], ['身體感覺', 'Body awareness', 85], ['腿力', 'Leg strength', 70]] },

    { id: 'speed', n: 6, zh: '速度攀登起步', py: 'Speed Start', en: 'Speed Climbing Start',
      type: { zh: '速度攀登', en: 'Speed climbing' }, muscles: { zh: '腿部爆發力、肩膀、反應', en: 'Leg power, shoulders, reaction' },
      equip: { zh: '攀岩鞋、速度攀登牆（頂繩自動確保）', en: 'Climbing shoes, a speed wall with an auto-belay' }, dose: { zh: '只練起步 3 步，5–8 次', en: 'Just the first 3 moves, 5–8 tries' },
      tags: { zh: ['每一場比賽路線都一樣', '起步決定一切'], en: ['The same route every time', 'The start decides a lot'] },
      note: { zh: '預備 · 聽訊號 · 腳蹬 · 手衝 · 不停', en: 'SET · ON THE SIGNAL · DRIVE · REACH · KEEP MOVING' },
      how: { zh: '速度攀登的路線是標準化的，所以可以把每一步背起來。預備時一手抓第一個手點、一腳踩第一個腳點，另一腳在地上，身體貼近岩壁。訊號一響就爆發：腳點的那隻腳用力蹬，另一手直接衝向下一個手點，地上的腳馬上踩上第二個腳點，手腳不停地往上推。',
        en: 'The speed route is standardised, so every move can be learned by heart. In the set position one hand is on the first hold and one foot on the first foothold, with the other foot on the ground and the body close to the wall. On the signal, explode: drive off the foothold, throw the free hand straight at the next hold, bring the ground foot straight up to the next foothold, and keep hands and feet moving upwards.' },
      mistakes: { zh: '起步前先晃動（搶跑會被判失格）；只用手拉、腳沒蹬；眼睛沒看下一個點；為了快而亂抓，反而滑掉。', en: 'Twitching before the signal (a false start); pulling with the arms instead of driving with the legs; not looking at the next hold; grabbing wildly for speed and slipping off.' },
      practice: { zh: '在有自動確保的速度牆上，只練起步 3 步，請同伴喊訊號；5–8 次，每次休息到完全恢復。', en: 'On a speed wall with an auto-belay, practise only the first three moves to a partner\'s signal — 5–8 tries with full recovery between.' },
      use: { zh: '頂尖選手爬完整面牆只要幾秒，起步的快慢往往就決定勝負。', en: 'Top climbers finish the whole wall in a few seconds, so the start often decides the race.' },
      bars: [['爆發力', 'Power', 95], ['反應', 'Reaction', 92], ['動作記憶', 'Move memory', 88], ['協調', 'Coordination', 85]] }
  ];

  w.CLIMBING = { LIST: LIST, makeClip: makeClip, WALL_X: WALL_X, MAT: MAT, HOLDS: HOLDS, FLOOR: FLOOR };
})(window);
