/* Handball — 5 lessons: overhead shoulder pass, dribble, jump shot (with the three-step rule), body feint and the
 * goalkeeper's stance and save.
 * Side view of a right-handed player moving and throwing towards +x. Near arm / near leg = right side.
 * Simplifications: the jump shot is drawn much closer to the goal than the real 9 m so that both fit in the picture,
 * and there is no defender drawn; the body feint really goes sideways (fake one way, go the other), which a side view
 * cannot show, so it is drawn as the dip and turn of the shoulders onto the fake foot and the push-off past the
 * defender; the goalkeeper's save is drawn as a high ball taken in front of the body (a real keeper also stretches an
 * arm and a leg out to the side).
 * Legs are worked out from where the feet stand (legsAt), so a planted foot stays put between frames.
 * The ball: `bn` = in the near (right) hand, `b2` = in both hands, `bo` = the direction from the hand(s) to the ball's
 * centre (same angle convention as the limbs: 0 = below the hand, 90 = in front, 180 = on top), `bx`/`bh` = free
 * position and height in figure units, `bv` = shown. 0.0095 m per figure unit: a size-3 ball is about 19 cm across
 * (radius 10 units) and the goal is 2 m high (210 units). Our own wording of widely taught technique; the rules in the
 * guide follow the IHF Rules of the Game (indoor handball).
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, D2R = Math.PI / 180, DIM = w.KTFigure.DIM;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function hold(fr, d) { var last = fr[fr.length - 1]; fr.push({ d: d || 20, p: m(last.p) }); return fr; }   // calm held end, then cut to the start
  function r1(v) { return Math.round(v * 10) / 10; }

  /* two-bone solve (same as the figure engine): from a joint to a target dx forward, dy down; bend +1 = knee forward */
  function ik(dx, dy, L1, L2, bend) {
    var d = Math.sqrt(dx * dx + dy * dy);
    d = Math.max(Math.abs(L1 - L2) + 0.01, Math.min(L1 + L2 - 0.01, d));
    var a0 = Math.atan2(dx, dy) / D2R, c = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d);
    var ua = a0 + bend * Math.acos(Math.max(-1, Math.min(1, c))) / D2R;
    var mx = L1 * Math.sin(ua * D2R), my = L1 * Math.cos(ua * D2R);
    return [r1(ua), r1(Math.atan2(dx - mx, dy - my) / D2R)];
  }
  /* legs from the feet: hip at x and hh above the floor, each ankle at [x, height above the floor] */
  function legsAt(x, hh, n, f) {
    var a = ik(n[0] - x, hh - n[1], DIM.thigh, DIM.shin, 1), b = ik(f[0] - x, hh - f[1], DIM.thigh, DIM.shin, 1);
    return { x: x, tu: a[0], tl: a[1], bu: b[0], bl: b[1] };
  }
  /* arms from the hands: hand positions [forward, up] from the hip, for a torso lean t; bend -1 = elbow down / back */
  function armsAt(t, n, f) {
    var sx = DIM.torso * Math.sin(t * D2R), sy = DIM.torso * Math.cos(t * D2R);
    var a = ik(n[0] - sx, sy - n[1], DIM.upper, DIM.fore, -1), b = ik(f[0] - sx, sy - f[1], DIM.upper, DIM.fore, -1);
    return { su: a[0], sl: a[1], fu: b[0], fl: b[1] };
  }
  function arms(n, f) { return { su: n[0], sl: n[1], fu: f[0], fl: f[1] }; }

  var R = 10;                                                      // ball radius in figure units
  var GOAL_H = 210, GOAL_D = 100;                                  // goal 2 m high; the net about 1 m deep
  var G = { ftN: 90, ftF: 90 };
  /* both hands at the chest: a hand 24 forward of and 18 below the shoulder, so the elbows are bent about 120 degrees (the old spot, 8 units from the shoulder, folded them to 170) */
  var CHEST = function (t) { var sx = DIM.torso * Math.sin(t * D2R), sy = DIM.torso * Math.cos(t * D2R); return armsAt(t, [sx + 24, sy - 18], [sx + 26, sy - 16]); };

  /* ---------- 1. overhead shoulder pass ---------- */
  function passClip() {
    var X = 150;
    var set = m({ t: 6, h: -4, b2: 1, bn: 0, bo: 90, bv: 1 }, G, legsAt(X, 82, [X + 4, 0], [X - 8, 0]), CHEST(6));
    var cock = m({ t: 2, h: -4, b2: 0, bn: 1, bo: 150, bv: 1 }, G, legsAt(X + 10, 80, [X - 8, 0], [X + 36, 0]), arms([-94, 176], [82, 92]));
    var whip = m({ t: 16, h: -8, b2: 0, bn: 1, bo: 110, bv: 1, face: 0.85 }, G, legsAt(X + 20, 78, [X - 8, 4], [X + 36, 0]), arms([150, 116], [30, 120]), { ftN: 60 });
    var rel = m({ t: 24, h: -10, b2: 0, bn: 0, bo: 90, bv: 1, bx: X + 118, bh: 150 }, G, legsAt(X + 24, 76, [X - 4, 6], [X + 36, 0]), arms([96, 80], [16, 130]), { ftN: 50 });
    var fin = m(rel, { bx: 560, bh: 150, t: 26 }, legsAt(X + 26, 76, [X + 2, 8], [X + 36, 0]), arms([30, 34], [10, 128]), { ftN: 40 });
    return hold([{ d: 500, p: set, c: cap('雙手持球在胸前，看著隊友', 'Ball in both hands at the chest, eyes on your team-mate') },
      { d: 300, p: cock, c: cap('左腳朝目標跨出，右手把球帶到肩後上方，手肘與肩同高', 'Step towards the target with the left foot and take the ball back above the right shoulder, elbow at shoulder height') },
      { d: 160, p: whip, c: cap('轉髖轉肩，手肘領先往前', 'Turn the hips and shoulders; the elbow leads forward') },
      { d: 200, p: rel, c: cap('手臂伸直往前甩，手腕下壓出手', 'Whip the arm through straight and flick the wrist to release') },
      { d: 700, p: fin, c: cap('手臂順勢收到身體另一側，重心在前腳', 'Let the arm follow through across the body, weight on the front foot') }]);
  }

  /* ---------- 2. dribble (in place, then catch: the three-second / three-step count starts) ---------- */
  function dribbleClip() {
    var X = 150, DR = m({ t: 16, h: -14, b2: 0, bo: 0, bv: 1 }, G, legsAt(X, 78, [X + 12, 0], [X - 14, 0]));
    var guard = [44, 40], bx = X + 40;
    var top = m(DR, armsAt(16, [40, 12], guard), { bn: 1 }), push = m(DR, armsAt(16, [42, -6], guard), { bn: 1 });
    var floor = m(DR, armsAt(16, [42, 4], guard), { bn: 0, bx: bx, bh: R });
    var catchP = m({ t: 8, h: -6, bn: 0, b2: 1, bo: 90, bv: 1 }, G, legsAt(X, 82, [X + 12, 0], [X - 14, 0]), CHEST(8));
    return hold([{ d: 300, p: top, c: cap('身體微屈，右手手指把球往下按', 'Slightly bent, push the ball down with the fingers of the right hand') },
      { d: 180, p: push, c: cap('用手指和手腕運球，球不高過腰', 'Use the fingers and wrist; the ball comes back no higher than the waist') },
      { d: 170, p: floor, c: cap('球落在右腳前方，眼睛看場上', 'It bounces ahead of the right foot while your eyes look at the court') },
      { d: 200, p: top, c: cap('左手臂護球，跑動中也一樣', 'The left arm protects the ball, also on the run') },
      { d: 180, p: push },
      { d: 170, p: floor },
      { d: 260, p: top },
      { d: 700, p: catchP, c: cap('雙手接住球：從現在起最多 3 步、3 秒，而且不能再運球', 'Catch with both hands: from now on you have at most 3 steps and 3 seconds, and no second dribble') }]);
  }

  /* ---------- 3. jump shot: catch, three steps, take off from the left foot, throw at the top ---------- */
  var GOAL_X = 520;
  function jumpshotClip() {
    var X = 110;
    var f1 = m({ t: 14, h: -10, b2: 0, bn: 0, bo: 90, bv: 1, bx: X + 70, bh: 150 }, G, legsAt(X, 82, [X + 6, 0], [X - 22, 10]), armsAt(14, [44, 62], [46, 64]), { ftF: 40 });
    var s1 = m({ t: 12, h: -10, b2: 1, bn: 0, bo: 90, bv: 1 }, G, legsAt(X + 40, 80, [X + 20, 6], [X + 56, 0]), armsAt(12, [38, 54], [40, 56]), { ftN: 50 });
    var s2 = m({ t: 8, h: -10, b2: 0, bn: 1, bo: 150, bv: 1 }, G, legsAt(X + 90, 80, [X + 106, 0], [X + 70, 6]), arms([-70, 150], [70, 90]), { ftF: 50 });
    var s3 = m({ t: 4, h: -10, b2: 0, bn: 1, bo: 150, bv: 1 }, G, legsAt(X + 140, 80, [X + 122, 6], [X + 158, 0]), arms([-96, 178], [84, 100]), { ftN: 50 });
    var air = m({ t: 0, h: -10, lift: 34, b2: 0, bn: 1, bo: 150, bv: 1, x: X + 176, tu: 90, tl: 6, bu: -6, bl: -12, ftN: 80, ftF: 20 }, arms([-100, 176], [110, 120]));
    var top = m(air, { x: X + 196, lift: 48, t: 4, face: 0.85 }, arms([-60, 180], [100, 110]));
    var thr = m(air, { x: X + 210, lift: 40, t: 22, face: 1, bn: 1, bo: 110 }, arms([150, 112], [40, 110]), { tu: 70, tl: -6 });
    var rel = m(thr, { bn: 0, x: X + 222, lift: 26, t: 30, bx: GOAL_X + 30, bh: 150 }, arms([60, 64], [20, 110]), { tu: 50, tl: -10, bu: -10, bl: -24 });
    var land = m({ t: 16, h: -10, b2: 0, bn: 0, bo: 0, bv: 1, bx: GOAL_X + 70, bh: R }, G, legsAt(X + 232, 78, [X + 244, 0], [X + 222, 0]), armsAt(16, [34, 30], [30, 34]));
    return hold([{ d: 280, p: f1, c: cap('跑動中接球，眼睛看球門', 'Catch the ball on the run, eyes on the goal') },
      { d: 240, p: s1, c: cap('第 1 步：左腳落地，雙手持球', 'Step 1: the left foot lands, ball in both hands') },
      { d: 240, p: s2, c: cap('第 2 步：右腳落地，右手把球往後帶', 'Step 2: the right foot lands and the right hand takes the ball back') },
      { d: 240, p: s3, c: cap('第 3 步：左腳踏地起跳，手臂舉高到肩後', 'Step 3: plant the left foot to take off; the arm is up and back') },
      { d: 220, p: air, c: cap('左腳蹬地往上跳，右膝上提', 'Drive up off the left foot, right knee up') },
      { d: 160, p: top, c: cap('在最高點越過防守者的手臂', 'At the top you are above the defenders\' arms') },
      { d: 140, p: thr, c: cap('轉肩、手肘領先，用力把球往下甩向球門角落', 'Turn the shoulders, elbow first, and whip the ball down at a corner of the goal') },
      { d: 300, p: rel, c: cap('出手後才落地——在球門區上空出手是允許的', 'Release before you land — throwing while in the air over the goal area is allowed') },
      { d: 700, p: land, c: cap('屈膝落地，保持平衡', 'Land with bent knees and stay balanced') }]);
  }

  /* ---------- 4. body feint (see the note at the top) ---------- */
  function feintClip() {
    var X = 140;
    var set = m({ t: 10, h: -8, b2: 1, bn: 0, bo: 90, bv: 1 }, G, legsAt(X, 80, [X + 6, 0], [X - 10, 0]), CHEST(10));
    var fake = m({ t: 22, h: -14, b2: 1, bn: 0, bo: 90, bv: 1, face: 0.55 }, G, legsAt(X + 18, 72, [X + 6, 4], [X + 48, 0]), CHEST(22), { ftN: 60 });
    var push = m({ t: 26, h: -18, b2: 1, bn: 0, bo: 90, bv: 1, face: 0.8 }, G, legsAt(X + 40, 72, [X + 60, 6], [X + 48, 0]), CHEST(26), { ftF: 60 });
    var go = m({ t: 24, h: -16, b2: 1, bn: 0, bo: 90, bv: 1, face: 1 }, G, legsAt(X + 62, 76, [X + 86, 0], [X + 48, 6]), CHEST(24), { ftF: 50 });
    var fin = m({ t: 12, h: -8, b2: 1, bn: 0, bo: 90, bv: 1, face: 1 }, G, legsAt(X + 78, 80, [X + 86, 0], [X + 70, 0]), CHEST(12));
    return hold([{ d: 500, p: set, c: cap('雙手持球面對防守者，屈膝準備', 'Face the defender, ball in both hands, knees bent') },
      { d: 300, p: fake, c: cap('第 1 步：左腳往一側大步跨出，肩膀和球一起往那邊壓，讓防守者跟過來', 'Step 1: a big step with the left foot to one side, dipping the shoulders and the ball that way to pull the defender across') },
      { d: 200, p: push, c: cap('左腳用力蹬地，身體轉回另一側', 'Push hard off the left foot and turn back the other way') },
      { d: 260, p: go, c: cap('第 2 步：右腳跨過防守者身旁，加速通過', 'Step 2: the right foot steps past the defender and you accelerate through') },
      { d: 700, p: fin, c: cap('第 3 步前就要投、傳或運球', 'Before a fourth step you must shoot, pass or bounce the ball') }]);
  }

  /* ---------- 5. goalkeeper: stance and a high save ---------- */
  var GK_LINE = 0;                                                  // the goal line (the keeper's goal is on the left)
  function keeperClip() {
    var X = 96;
    var st = m({ t: 10, h: -8, b2: 0, bn: 0, bo: 90, bv: 1, bx: 520, bh: 170 }, G, legsAt(X, 76, [X + 8, 0], [X - 8, 0]), armsAt(10, [34, 92], [30, 90]));
    var step = m(st, { bx: 330, bh: 186 }, legsAt(X + 12, 74, [X + 26, 0], [X - 2, 0]), armsAt(10, [36, 94], [32, 92]));
    var save = m({ t: 4, h: -10, lift: 16, b2: 1, bn: 0, bo: 120, bv: 1, x: X + 18, tu: 6, tl: -4, bu: -2, bl: -8, ftN: 30, ftF: 30 }, armsAt(4, [36, 136], [36, 134]));
    var give = m({ t: 14, h: -8, b2: 1, bn: 0, bo: 90, bv: 1 }, G, legsAt(X + 18, 74, [X + 30, 0], [X + 6, 0]), CHEST(14));
    var fin = m(give, { t: 10 }, legsAt(X + 18, 78, [X + 28, 0], [X + 8, 0]), CHEST(10));
    return hold([{ d: 500, p: st, c: cap('守門員站姿：雙腳與肩同寬、屈膝、重心在前腳掌，雙手舉在頭的兩側', 'Keeper\'s stance: feet shoulder-width apart, knees bent, weight on the balls of the feet, hands up beside the head') },
      { d: 300, p: step, c: cap('隨著射手移動，往前一步縮小射門角度', 'Move with the shooter and step out to cut down the angle') },
      { d: 200, p: save, c: cap('高球：向球跳起，雙手手掌迎向球', 'High shot: spring at the ball and meet it with both palms') },
      { d: 300, p: give, c: cap('接住後收到胸前，屈膝落地', 'Bring the ball in to the chest and land with bent knees') },
      { d: 700, p: fin, c: cap('站穩後馬上找隊友發動快攻', 'Steady yourself, then look for a team-mate to start the fast break') }]);
  }

  /* dress(id, F): wrist and hand-shape detail for every move (added 18 Dec 2026; the feet were already set by hand in every pose).
   * Tables are per frame (index = frame): w = [near, far] wrist bend in degrees from the forearm line (plus = hand cocked back / fingers up,
   * minus = hand flicked forward / down); hs = [near, far] hand shape ('claw' = fingers spread round the ball).
   * unwrap(F): the elbow-forearm angles are carried the short way round between frames, so an elbow never swings through a straight, hyper-extended arm. */
  var CL = ['claw', 'claw'], OP = ['open', 'open'], RX = ['relaxed', 'relaxed'], GR = ['grip', 'grip'];
  var DETAIL = {
    pass: { hs: [CL, ['claw', 'open'], ['claw', 'open'], ['open', 'relaxed'], RX], w: [[15, 15], [40, 0], [20, 0], [-45, 0], [-20, 0]] },
    dribble: { hs: [['claw', 'open'], ['claw', 'open'], ['claw', 'open'], ['claw', 'open'], ['claw', 'open'], ['claw', 'open'], ['claw', 'open'], CL],
      w: [[10, 0], [-35, 0], [-15, 0], [10, 0], [-35, 0], [-15, 0], [10, 0], [15, 15]] },
    jumpshot: { hs: [OP, CL, ['claw', 'open'], ['claw', 'open'], ['claw', 'open'], ['claw', 'open'], ['claw', 'open'], ['open', 'relaxed'], RX],
      w: [[0, 0], [15, 15], [35, 0], [40, 0], [40, 0], [40, 0], [10, 0], [-45, 0], [0, 0]] },
    feint: { hs: [CL, CL, CL, CL, CL], w: [[15, 15], [15, 15], [15, 15], [15, 15], [15, 15]] },
    keeper: { hs: [OP, OP, OP, GR, GR], w: [[10, 10], [10, 10], [30, 30], [0, 0], [0, 0]] }
  };
  /* The throwing arm goes from the chest to the cocked position (upper arm back, forearm up) by straightening the elbow and bending it the other
   * way round in the picture (the shoulder turns the arm over), never by folding it flat on the way: an extra short frame in between sets that path
   * (a frame marked keep is left as written by unwrap). */
  function cockPath(F, i, mid, cockForearm) {
    var fr = F[i], d = fr.d, a = { d: Math.round(d * 0.4), p: m(fr.p, mid), c: fr.c, keep: true };
    fr.d = d - a.d; fr.p = m(fr.p, { sl: cockForearm }); fr.keep = true;
    F.splice(i, 0, a);
    return F;
  }
  function unwrap(F) {
    var prev = null;
    F.forEach(function (fr) {
      if (fr.keep) { prev = fr.p; return; }
      if (prev) ['su', 'sl', 'fu', 'fl'].forEach(function (k) {
        if (typeof fr.p[k] === 'number' && typeof prev[k] === 'number') { var d = fr.p[k] - prev[k]; fr.p[k] -= 360 * Math.round(d / 360); }
      });
      prev = fr.p;
    });
    return F;
  }
  function dress(id, F) {
    var T = DETAIL[id] || {}, n = F.length;
    F.forEach(function (fr, i) {
      var j = i === n - 1 ? i - 1 : i, hs = (T.hs && T.hs[j]) || RX, w = (T.w && T.w[j]) || [0, 0];
      fr.p.hsN = hs[0]; fr.p.hsF = hs[1]; fr.p.wN = w[0]; fr.p.wF = w[1];
    });
    return F;
  }
  function clips(id) {
    var F = id === 'pass' ? passClip() : id === 'dribble' ? dribbleClip() : id === 'jumpshot' ? jumpshotClip() : id === 'feint' ? feintClip() : keeperClip();
    F = dress(id, F);                                                                       // hand and wrist tables use the original frame numbers
    if (id === 'pass') cockPath(F, 1, { su: -40, sl: 20 }, 176 - 360);
    if (id === 'jumpshot') cockPath(F, 2, { su: -30, sl: 20 }, 150 - 360);
    return unwrap(F);
  }

  /* the goal from the side: the near post at the goal line, the crossbar and the net running back behind it */
  function goalSvg(sx, sh, gx, dir) {
    var out = '', back = gx + dir * GOAL_D, x0 = sx(gx), x1 = sx(back), top = sh(GOAL_H), lo = sh(0);
    out += S.line({ x: x1, y: sh(GOAL_H - 30) }, { x: x1, y: lo }, '#B9BCC4', 1.2);                  // the net's back
    out += S.line({ x: x0, y: top }, { x: x1, y: sh(GOAL_H - 30) }, '#B9BCC4', 1.2);                 // the net's roof
    for (var k = 1; k < 4; k++) {
      var xx = x0 + (x1 - x0) * k / 4;
      out += S.line({ x: xx, y: top + (sh(GOAL_H - 30) - top) * k / 4 }, { x: xx, y: lo }, '#D5D7DC', 0.8);
    }
    for (var j = 1; j < 5; j++) { var yy = top + (lo - top) * j / 5; out += S.line({ x: x0, y: yy }, { x: x1, y: yy }, '#D5D7DC', 0.8); }
    out += S.line({ x: x0, y: lo }, { x: x0, y: top }, '#D92D20', 3.4, ' stroke-linecap="butt" stroke-dasharray="6 6"');   // red-and-white post
    out += S.line({ x: x0, y: top }, { x: x0 + (x1 - x0) * 0.25, y: top + 1 }, '#D92D20', 3);        // the crossbar end-on
    return out;
  }
  function ballSvg(c, r) {
    var a = S.circle(c, r, '#FFFFFF', '#2B2F3A', 1.1);
    a += '<path d="M' + r1(c.x - r * 0.8) + ' ' + r1(c.y - r * 0.3) + ' Q' + r1(c.x) + ' ' + r1(c.y + r * 0.5) + ' ' + r1(c.x + r * 0.8) + ' ' + r1(c.y - r * 0.3) + '" fill="none" stroke="#1F5FBF" stroke-width="1.4"/>';
    a += '<path d="M' + r1(c.x - r * 0.3) + ' ' + r1(c.y - r * 0.9) + ' Q' + r1(c.x + r * 0.2) + ' ' + r1(c.y) + ' ' + r1(c.x - r * 0.2) + ' ' + r1(c.y + r * 0.9) + '" fill="none" stroke="#D92D20" stroke-width="1.4"/>';
    return a;
  }

  /* a held ball also gets bx / bh (where the hand holds it, in figure units), so a tween to or from a free ball
     starts from the hand and the 3D Lab can read the ball's place in every frame */
  function fillBall(F, base) {
    var LIMB = { t: 0, h: 0, su: 8, sl: 14, fu: -8, fl: -2, tu: 3, tl: 0, bu: -3, bl: 0, s: 0 };
    F.forEach(function (fr) {
      var p = m(LIMB, base, fr.p), att = (p.bn || 0) + (p.bf || 0) + (p.b2 || 0) + (p.bft || 0);
      if (!(p.bv > 0.5) || att < 0.999 || typeof fr.p.bx === 'number') return;
      var J = w.KTFigure.solve(p, { groundY: 0, scale: 1, cx: 0 }), a = (p.bo || 0) * D2R, ux = Math.sin(a), uy = Math.cos(a);
      var mid = S.mid(J.hN, J.hF), k = 0.85;
      var c = p.b2 > 0.5 ? { x: mid.x + ux * R * k, y: mid.y + uy * R * k } : p.bf > 0.5 ? { x: J.hF.x + ux * R, y: J.hF.y + uy * R } :
        p.bft > 0.5 ? { x: J.tN.x + 2, y: J.tN.y - R } : { x: J.hN.x + ux * R, y: J.hN.y + uy * R };
      fr.p = m(fr.p, { bx: r1(c.x), bh: r1(-c.y) });
    });
    return F;
  }

  function makeClip(s, view, level, lang) {
    var F = clips(s.id), js = s.id === 'jumpshot', gk = s.id === 'keeper', scale = js ? 0.55 : gk ? 0.6 : 0.68, cx = 210;
    return {
      scale: scale, base: { x: 150, face: 1, lift: 0, ftN: 90, ftF: 90, bv: 0, bn: 0, bf: 0, b2: 0, bft: 0, bat: 0, bo: 0, bx: 0, bh: 0 }, cx: cx, ground: false, advance: 0,
      labelAt: [300, 34], still: 0.3, frames: fillBall(F, { x: 150, face: 1, lift: 0, ftN: 90, ftF: 90, bv: 0, bn: 0, bf: 0, b2: 0, bft: 0, bat: 0, bo: 0, bx: 0, bh: 0 }),
      props: function (J, c) {
        var sc = c.scale, gy = c.gy, back = '', fr = '', p = c.pose;
        var sx = function (x) { return cx + (x - cx) * sc; }, sh = function (h) { return gy - h * sc; };
        back += S.line({ x: 0, y: gy }, { x: 420, y: gy }, C.ink, 2.5, ' stroke-linecap="butt"');              // the court
        if (js) back += goalSvg(sx, sh, GOAL_X, 1);
        if (gk) back += goalSvg(sx, sh, GK_LINE, -1);
        if ((p.bv || 0) > 0.5) {
          var cl = function (v) { return Math.max(0, Math.min(1, v || 0)); };
          var bn = cl(p.bn), bf = cl(p.bf), b2 = cl(p.b2), bt = cl(p.bft), ab = Math.max(0, 1 - bn - bf - b2 - bt), a = (p.bo || 0) * D2R, ux = Math.sin(a), uy = Math.cos(a);
          var one = { x: J.hN.x + ux * R * sc, y: J.hN.y + uy * R * sc }, mid = S.mid(J.hN, J.hF);
          var far = { x: J.hF.x + ux * R * sc, y: J.hF.y + uy * R * sc }, toe = { x: J.tN.x + 2 * sc, y: J.tN.y - R * sc };
          var both = { x: mid.x + ux * R * 0.85 * sc, y: mid.y + uy * R * 0.85 * sc };
          var ball = { x: sx(p.bx) * ab + one.x * bn + far.x * bf + both.x * b2 + toe.x * bt, y: sh(p.bh) * ab + one.y * bn + far.y * bf + both.y * b2 + toe.y * bt };
          fr += ballSvg(ball, R * sc);
        }
        return { back: back, front: fr, hud: '' };
      }
    };
  }

  /* ---------- the five lessons ---------- */
  var LIST = [
    { id: 'pass', n: 1, zh: '肩上傳球', py: 'Shoulder Pass', en: 'Overhead Shoulder Pass',
      type: { zh: '傳球', en: 'Passing' }, muscles: { zh: '肩膀、核心轉體、腿', en: 'Shoulder, core rotation, legs' },
      equip: { zh: '手球、同伴或牆', en: 'Handball, a partner or a wall' }, dose: { zh: '3 組 × 20 次傳球', en: '3 sets × 20 passes' },
      tags: { zh: ['最常用的傳球', '手肘與肩同高'], en: ['The most-used pass', 'Elbow at shoulder height'] },
      note: { zh: '跨步 · 球到肩後 · 手肘領先 · 甩腕', en: 'STEP · BALL BACK · ELBOW LEADS · FLICK' },
      how: { zh: '雙手持球在胸前，看著隊友。左腳（右手傳球時）朝目標跨出，同時右手把球帶到肩膀後上方，手肘約與肩同高，左手臂指向目標。接著轉髖、轉肩，手肘領先往前，手臂伸直往前甩，最後手腕下壓把球送出。球要平直、快速地傳到隊友胸前或他正要跑去的位置。',
        en: 'Hold the ball in both hands at the chest and look at your team-mate. Step towards the target with the left foot (for a right-handed pass) while the right hand takes the ball back above the shoulder, elbow about shoulder height, and the left arm points at the target. Then turn the hips and shoulders, let the elbow lead, whip the arm through straight and flick the wrist to release. Pass flat and fast to your team-mate\'s chest or to the space they are running into.' },
      mistakes: { zh: '手肘太低（像推鉛球）；只用手臂、不跨步也不轉身；傳球前眼睛只看球；傳球太高、太慢，給對手抄截機會。', en: 'A low elbow (pushing it like a shot put); using only the arm with no step or turn; looking at the ball instead of the target; a slow, loopy pass the defence can intercept.' },
      practice: { zh: '兩人相距 6–8 公尺互傳，先原地，再邊跑邊傳；也可以對著牆上胸口高的目標連續傳 20 次。', en: 'Pass in pairs 6–8 m apart, first standing, then on the move; or throw 20 times at a chest-high target on a wall.' },
      use: { zh: '手球比賽中大多數的傳球都是肩上傳球；傳得快，進攻才能撕開防守。', en: 'Most passes in a handball game are shoulder passes; fast passing is what pulls a defence apart.' },
      bars: [['準確度', 'Accuracy', 92], ['速度', 'Speed', 88], ['轉體', 'Rotation', 85], ['肩膀力量', 'Shoulder power', 82]] },

    { id: 'dribble', n: 2, zh: '運球', py: 'Dribble', en: 'The Dribble',
      type: { zh: '控球', en: 'Ball handling' }, muscles: { zh: '手指、前臂、協調', en: 'Fingers, forearm, coordination' },
      equip: { zh: '手球', en: 'Handball' }, dose: { zh: '3 組 × 30 秒（原地與跑動）', en: '3 sets × 30 s (standing and running)' },
      tags: { zh: ['只能運一次', '接球後 3 步、3 秒'], en: ['Only one dribble', '3 steps and 3 seconds after the catch'] },
      note: { zh: '手指按球 · 不高過腰 · 抬頭 · 接球後最多 3 步', en: 'FINGERS · BELOW THE WAIST · EYES UP · 3 STEPS AFTER THE CATCH' },
      how: { zh: '身體微屈、抬頭，用右手手指和手腕把球往下按，讓球落在身體前側、彈回不高過腰。跑動時球在跑動方向的前方一點，左手臂護球。手球規則規定：持球最多 3 步、3 秒；你可以運球（連續拍球），但一旦用雙手接住球，就不能再運球，只能再走最多 3 步，然後必須傳球或射門。',
        en: 'Stay slightly bent with your head up and push the ball down with the fingers and wrist of the right hand so it bounces a little ahead of you and comes back no higher than the waist. On the run, keep it slightly ahead in the direction you are going, with the left arm protecting it. The rules allow at most 3 steps and 3 seconds while holding the ball; you may dribble, but once you catch the ball in your hands you may not dribble again — you then have up to 3 more steps before you must pass or shoot.' },
      mistakes: { zh: '用手掌拍球；低頭看球；運球後接住又再運（兩次運球）；持球走超過 3 步或超過 3 秒；在不需要時運球，拖慢進攻。', en: 'Slapping with the palm; looking down at the ball; catching and then dribbling again (a double dribble); more than 3 steps or 3 seconds holding the ball; dribbling when a pass would be quicker.' },
      practice: { zh: '原地每手運球 30 秒；再沿著半場邊線運球跑，到底後雙手接球、走 3 步傳出。', en: 'Dribble in place for 30 seconds with each hand; then dribble at a run along the sideline to half-way, catch, take 3 steps and pass.' },
      use: { zh: '運球讓你在空間中推進或擺脫防守，但手球主要靠傳球，運球要用在必要時。', en: 'The dribble moves you into space or away from a defender, but handball is mainly a passing game — dribble only when it helps.' },
      bars: [['控球', 'Ball control', 90], ['協調', 'Coordination', 88], ['視野', 'Vision', 85], ['規則意識', 'Rule awareness', 85]] },

    { id: 'jumpshot', n: 3, zh: '跳起射門', py: 'Jump Shot', en: 'Jump Shot',
      type: { zh: '射門', en: 'Shooting' }, muscles: { zh: '腿部爆發力、核心、肩膀', en: 'Leg drive, core, shoulder' },
      equip: { zh: '手球、球門', en: 'Handball, a goal' }, dose: { zh: '3 組 × 8 次射門', en: '3 sets × 8 shots' },
      tags: { zh: ['3 步助跑', '在防守者上方出手'], en: ['A three-step run-up', 'Shoot over the defence'] },
      note: { zh: '接球 · 左右左 · 左腳起跳 · 最高點出手', en: 'CATCH · LEFT-RIGHT-LEFT · TAKE OFF LEFT · THROW AT THE TOP' },
      how: { zh: '跑動中接球，接著最多走 3 步：左、右、左。第 2 步時右手已把球帶到肩後，第 3 步左腳用力踏地往上起跳，右膝上提。在最高點、高過防守者的手臂時轉肩，手肘領先，用力把球往下甩向球門的角落。出手後再落地，屈膝緩衝。只要起跳點在 6 公尺球門區線外，在球門區上空出手是允許的。',
        en: 'Catch the ball on the run and then take no more than three steps: left, right, left. By the second step the right hand has taken the ball back above the shoulder; on the third the left foot plants and you drive up, right knee high. At the top, above the defenders\' arms, turn the shoulders, lead with the elbow and whip the ball down at a corner of the goal. Release before you land, then land with bent knees. As long as you take off outside the 6 m goal-area line, you may throw while flying over the goal area.' },
      mistakes: { zh: '接球後走 4 步（走步）；起跳時踩到 6 公尺線；跳得往前衝而不是往上；手肘太低、出手太晚；射門總是對著守門員的身體。', en: 'Four steps after the catch (a step violation); touching the 6 m line as you take off; jumping forwards instead of up; a low elbow or a late release; always shooting at the goalkeeper\'s body.' },
      practice: { zh: '先不拿球喊「左 — 右 — 左 — 跳」練步法；再從同伴的傳球接球射門，瞄準球門四個角落上掛的標誌；3 組 × 8 次。', en: 'First walk the footwork with no ball, saying "left — right — left — up"; then catch a partner\'s pass and shoot at targets hung in the four corners of the goal — 3 sets of 8.' },
      use: { zh: '跳起射門讓後衛從 9 公尺外越過防守牆得分，是手球最典型的射門。', en: 'The jump shot lets a back-court player score over the defensive wall from 9 m — handball\'s signature shot.' },
      bars: [['爆發力', 'Explosive power', 92], ['協調', 'Coordination', 90], ['步法', 'Footwork', 88], ['準確度', 'Accuracy', 85]] },

    { id: 'feint', n: 4, zh: '身體假動作', py: 'Body Feint', en: 'Body Feint',
      type: { zh: '一對一', en: 'One-on-one' }, muscles: { zh: '大腿、腳踝、核心', en: 'Thighs, ankles, core' },
      equip: { zh: '手球、標誌錐或同伴', en: 'Handball, a cone or a partner' }, dose: { zh: '每邊 3 組 × 8 次', en: '3 sets × 8 each way' },
      tags: { zh: ['假一邊、走另一邊', '步數要算清楚'], en: ['Fake one way, go the other', 'Count your steps'] },
      note: { zh: '大步假動作 · 壓肩 · 蹬地 · 貼身通過', en: 'BIG FAKE STEP · DIP THE SHOULDERS · PUSH OFF · GO PAST CLOSE' },
      how: { zh: '雙手持球面對防守者，屈膝準備。左腳往一側大步跨出，肩膀和球一起往那邊壓，讓防守者相信你要從那邊過。防守者一移動，左腳立刻用力蹬地，身體轉回另一側，右腳從防守者身旁跨過，加速貼身通過。持球時每一步都算：假動作和突破加起來最多 3 步，之後要傳、射或運球。',
        en: 'Face the defender with the ball in both hands and the knees bent. Take a big step to one side with the left foot, dipping the shoulders and the ball that way so the defender believes you are going there. As soon as the defender moves, push hard off the left foot, turn back the other way and step past close to them with the right foot, accelerating through. Every step counts while you hold the ball: the fake and the break together may use no more than 3 steps before you pass, shoot or bounce the ball.' },
      mistakes: { zh: '假動作太小，防守者不會上當；離防守者太遠才做；突破時繞大圈；走步；撞向防守者（進攻犯規）。', en: 'A fake too small to fool anyone; starting it too far from the defender; looping wide instead of going past close; taking too many steps; running into the defender (an offensive foul).' },
      practice: { zh: '先用標誌錐當防守者，左右各做 8 次；再請同伴做被動防守，最後換成真正的一對一。', en: 'Use a cone as the defender and do 8 each way; then a partner defends passively; then play it for real, one-on-one.' },
      use: { zh: '身體假動作是擺脫防守、製造射門或傳球空間的基本武器。', en: 'The body feint is the basic weapon for beating a defender and opening space to shoot or pass.' },
      bars: [['敏捷', 'Agility', 92], ['爆發力', 'Explosiveness', 88], ['欺敵', 'Deception', 90], ['平衡', 'Balance', 85]] },

    { id: 'keeper', n: 5, zh: '守門員站姿與撲救', py: 'Goalkeeping', en: 'Goalkeeper Stance and Save',
      type: { zh: '守門', en: 'Goalkeeping' }, muscles: { zh: '腿、核心、反應', en: 'Legs, core, reaction' },
      equip: { zh: '手球、球門', en: 'Handball, a goal' }, dose: { zh: '3 組 × 10 次撲救', en: '3 sets × 10 saves' },
      tags: { zh: ['只有守門員能進球門區', '縮小射門角度'], en: ['Only the keeper may stand in the goal area', 'Cut down the angle'] },
      note: { zh: '屈膝 · 雙手在頭旁 · 向前縮角度 · 手掌迎球', en: 'KNEES BENT · HANDS UP · STEP OUT · PALMS TO THE BALL' },
      how: { zh: '雙腳與肩同寬、膝蓋微彎，重心在前腳掌，雙手舉在頭的兩側、手掌朝前。隨著射手移動，站在射手和兩根門柱中間的連線上，並往前一步縮小射門角度。高球時向球跳起，用雙手手掌迎向球、擋住或接住；低球時則用腳和手往下封。救下球後收到胸前，馬上找隊友發動快攻。',
        en: 'Feet shoulder-width apart, knees slightly bent, weight on the balls of the feet, hands up beside the head with the palms forward. Move with the shooter so you stay on the line between the ball and the middle of the goal, and step out to cut down the angle. For a high shot, spring at the ball and meet it with both palms to block or catch it; for a low one, go down with a leg and an arm. Bring the ball in to the chest and look straight away for a team-mate to start the fast break.' },
      mistakes: { zh: '站在球門線上不前移；雙手放低；腳跟著地反應太慢；射門前就先倒下猜方向；救球後發呆，錯過快攻。', en: 'Staying on the goal line instead of stepping out; hands too low; flat-footed on the heels; diving before the shot to guess; standing still after the save and missing the fast break.' },
      practice: { zh: '同伴從 7 公尺外用中等力量往不同高度投球，你練站位和手掌迎球；熟練後增加速度和角度。', en: 'A partner throws at medium pace from 7 m at different heights while you work on your position and meeting the ball with the palms; add speed and angles as you improve.' },
      use: { zh: '守門員是防守的最後一道防線，也是快攻的起點。', en: 'The goalkeeper is the last line of defence and the first pass of the fast break.' },
      bars: [['反應', 'Reaction', 94], ['站位', 'Positioning', 90], ['爆發力', 'Explosiveness', 85], ['勇氣', 'Courage', 85]] }
  ];

  w.HANDBALL = { LIST: LIST, makeClip: makeClip, GOAL_X: GOAL_X, KEEPER_GOAL_X: GK_LINE };   // x positions in figure units, for the 3D Lab
})(window);
