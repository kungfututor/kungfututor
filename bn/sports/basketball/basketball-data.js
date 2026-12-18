/* Basketball — 6 lessons: triple-threat stance, dribble, chest pass, right-hand lay-up, jump shot (BEEF) and the
 * defensive stance and slide. Covers both Olympic events (5x5 and 3x3): the skills are the same.
 * Side view of a right-handed player moving towards +x; the basket is on the right. Near arm / near leg = right side.
 * Simplifications: the ball is drawn where the hands hold it in a side view (both hands overlap); the defensive slide
 * is really a sideways movement, which a side view cannot show, so it is drawn as the same push-and-slide footwork
 * going back along the line of the drive (a retreat slide).
 * Legs are worked out from where the feet stand (legsAt), so a planted foot stays put between frames.
 * The ball: `bn` = in the near (right) hand, `b2` = in both hands, `bo` = the direction from the hand(s) to the ball's
 * centre (same angle convention as the limbs: 0 = below the hand, 90 = in front, 180 = on top), `bx`/`bh` = free
 * position and height in figure units, `bv` = shown. 0.0095 m per figure unit: a size-7 ball is about 24 cm across
 * (radius 12.6 units) and the ring is 3.05 m high (321 units). Our own wording of widely taught technique; the rules
 * in the guide follow the FIBA Official Basketball Rules and the FIBA 3x3 rules.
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
  function armsAt(t, n, f, bn, bf) {
    var sx = DIM.torso * Math.sin(t * D2R), sy = DIM.torso * Math.cos(t * D2R);
    var a = ik(n[0] - sx, sy - n[1], DIM.upper, DIM.fore, bn || -1), b = ik(f[0] - sx, sy - f[1], DIM.upper, DIM.fore, bf || -1);
    return { su: a[0], sl: a[1], fu: b[0], fl: b[1] };
  }
  function arms(n, f) { return { su: n[0], sl: n[1], fu: f[0], fl: f[1] }; }

  var R = 12.6;                                                    // ball radius in figure units
  /* the basket (FIBA): ring 3.05 m high, 45 cm across, its front 15 cm from the board; board 1.05 m tall, bottom edge 2.90 m */
  var BOARD_X = 606, RIM_H = 321, RIM_N = BOARD_X - 16 - 47, RIM_F = BOARD_X - 16, RIM_C = (RIM_N + RIM_F) / 2, BOARD_LO = 305, BOARD_HI = 416;

  /* ---------- 1. triple-threat stance ---------- */
  var TX = 150;
  function ttPose(x, extra) {
    return m({ t: 24, h: -16, ftN: 90, ftF: 90, b2: 1, bn: 0, bo: 90, bv: 1 }, legsAt(x, 74, [x + 8, 0], [x - 10, 0]), armsAt(24, [18, 16], [21, 18]), extra || {});
  }
  function stanceClip() {
    var TT = ttPose(TX);
    return hold([{ d: 600, p: TT, c: cap('三重威脅：雙腳與肩同寬、屈膝，雙手把球護在右髖旁', 'Triple-threat: feet shoulder-width apart, knees bent, ball held at the right hip in both hands') },
      { d: 500, p: m(TT, { h: -26 }), c: cap('抬頭看籃框和隊友——此刻你可以投、傳或運', 'Eyes up on the rim and your team-mates — from here you can shoot, pass or dribble') },
      { d: 300, p: m(ttPose(TX), legsAt(TX + 6, 72, [TX + 40, 0], [TX - 10, 0]), { t: 26 }), c: cap('刺探步：右腳快速往前踏一小步，左腳（軸心腳）不離地', 'Jab step: a short, sharp step forward with the right foot; the left (pivot) foot stays down') },
      { d: 360, p: TT, c: cap('收回右腳，回到三重威脅', 'Bring the right foot back to triple-threat') },
      { d: 700, p: TT, c: cap('球貼近身體，隨時準備', 'Ball close to the body, ready for anything') }]);
  }

  /* ---------- 2. dribble (in place, then pick the ball up) ---------- */
  function dribbleClip() {
    var X = 150, DR = m({ t: 30, h: -28, ftN: 90, ftF: 90, b2: 0, bo: 0, bv: 1 }, legsAt(X, 70, [X + 14, 0], [X - 16, 0]));
    var guard = [56, 24], bx = X + 46;
    var top = m(DR, armsAt(30, [42, 4], guard), { bn: 1 }), push = m(DR, armsAt(30, [46, -14], guard), { bn: 1 });
    var floor = m(DR, armsAt(30, [46, -6], guard), { bn: 0, bx: bx, bh: R });
    var pick = m({ t: 24, h: -18, ftN: 90, ftF: 90, bn: 0, b2: 1, bo: 90, bv: 1 }, legsAt(X, 74, [X + 14, 0], [X - 16, 0]), armsAt(24, [26, 10], [30, 12]));
    return hold([{ d: 300, p: top, c: cap('低重心、屈膝，右手指腹把球控在腰的高度', 'Low stance, knees bent; the ball on the right-hand fingertips at waist height') },
      { d: 180, p: push, c: cap('用手指和手腕把球往下按，不是用手掌拍', 'Push the ball down with the fingers and wrist — don\'t slap it with the palm') },
      { d: 170, p: floor, c: cap('球落在右腳前側，不高過腰', 'It bounces just in front of the right foot and comes back no higher than the waist') },
      { d: 200, p: top, c: cap('手接住球再順勢往上帶；眼睛看前方，左手臂護球', 'Meet it and ride it up; eyes up the court, the left arm shields the ball') },
      { d: 180, p: push },
      { d: 170, p: floor },
      { d: 260, p: top },
      { d: 300, p: m(DR, armsAt(30, [30, 2], [30, 4]), { bn: 0, b2: 1, bo: 90 }), c: cap('結束運球時雙手接球——之後不能再運（兩次運球）', 'End the dribble by catching with both hands — you may not dribble again (double dribble)') },
      { d: 700, p: pick, c: cap('回到三重威脅', 'Back to triple-threat') }]);
  }

  /* ---------- 3. chest pass ---------- */
  function chestClip() {
    var X = 150, SET = m({ t: 8, h: -6, ftN: 90, ftF: 90, bn: 0, b2: 1, bo: 90, bv: 1 }, legsAt(X, 80, [X + 2, 0], [X - 14, 0]), armsAt(8, [22, 44], [24, 46]));
    var step = m(SET, { t: 12, h: -10 }, legsAt(X + 12, 78, [X + 2, 0], [X + 36, 0]), armsAt(12, [34, 46], [36, 48]));
    var push = m(SET, { t: 14, h: -12 }, legsAt(X + 16, 77, [X + 2, 0], [X + 36, 0]), armsAt(14, [72, 50], [73, 52]));
    var fin = m(push, { b2: 0, bx: 560, bh: 124 });
    return hold([{ d: 500, p: SET, c: cap('球在胸前，雙手拇指在球後、手指張開，手肘收在身側', 'Ball at the chest: thumbs behind it, fingers spread, elbows tucked in') },
      { d: 260, p: step, c: cap('朝目標跨出一步，重心往前移', 'Step towards your target and move the weight forward') },
      { d: 140, p: push, c: cap('雙臂一起往前推直，手腕往外翻、拇指朝下', 'Push both arms out straight, turning the wrists out so the thumbs finish pointing down') },
      { d: 260, p: m(push, { b2: 0, bx: X + 16 + 72 + 40, bh: 77 + 50 + 2 }), c: cap('球沿直線飛到隊友胸口高度', 'The ball flies flat to your team-mate\'s chest') },
      { d: 700, p: fin, c: cap('雙手停在收勢位置，掌心朝外', 'Hold the finish, palms facing out') }]);
  }

  /* ---------- 4. right-hand lay-up (two steps after the gather) ---------- */
  function layupClip() {
    var g = { ftN: 90, ftF: 90 }, L = 60;
    /* last dribble: mid-stride, right hand above the ball as it hits the floor */
    var f1 = m({ t: 16, h: -10, bn: 0, b2: 0, bo: 0, bv: 1, bx: L + 312, bh: R }, g, legsAt(L + 270, 80, [L + 252, 0], [L + 296, 4]), armsAt(16, [36, 20], [26, 30]));
    /* step 1: the right foot lands as both hands gather the ball */
    var f2 = m({ t: 14, h: -12, bn: 0, b2: 1, bo: 90, bv: 1 }, g, legsAt(L + 318, 80, [L + 334, 0], [L + 292, 6]), armsAt(14, [30, 26], [32, 28]), { ftF: 50 });
    /* step 2: the left foot plants for take-off, ball high on the right */
    var f3 = m({ t: 10, h: -14, bn: 0, b2: 1, bo: 120, bv: 1 }, g, legsAt(L + 372, 78, [L + 356, 6], [L + 392, 0]), armsAt(10, [22, 66], [24, 68]), { ftN: 50 });
    /* take-off: the right knee drives up, the right hand lifts the ball (the left foot pushes off last) */
    var f4 = m({ t: 6, h: -14, lift: 26, bn: 1, b2: 0, bo: 160, bv: 1 }, arms([150, 164], [130, 150]), { x: L + 408, tu: 92, tl: 4, bu: -8, bl: -14, ftN: 70, ftF: 24 });
    /* the top: arm fully up, the ball rolls off the fingertips */
    var f5 = m(f4, { x: L + 426, t: 2, lift: 46, bo: 170 }, arms([168, 172], [120, 140]), { tu: 86, tl: 0 });
    var off = m(f5, { bn: 0, bx: BOARD_X - R - 2, bh: RIM_H + 40, lift: 34, x: L + 440 }, arms([150, 160], [100, 120]), { tu: 50, tl: -4, bu: -4, bl: -10 });
    var land = m({ t: 14, h: -12, bn: 0, b2: 0, bo: 0, bv: 1, bx: RIM_C, bh: RIM_H - 30 }, g, legsAt(L + 444, 76, [L + 456, 0], [L + 436, 0]), armsAt(14, [30, 40], [26, 36]));
    var rest = m(land, { bx: RIM_C - 6, bh: R });
    return hold([{ d: 300, p: f1, c: cap('帶球切入，最後一次運球', 'Drive in; the last dribble') },
      { d: 260, p: f2, c: cap('第一步：右腳落地，同時雙手收球', 'Step 1: the right foot lands as both hands gather the ball') },
      { d: 240, p: f3, c: cap('第二步：左腳踏地準備起跳，球護在右側高處', 'Step 2: the left foot plants for take-off; the ball is protected high on the right') },
      { d: 220, p: f4, c: cap('左腳起跳、右膝上提，右手把球往上送', 'Jump off the left foot, drive the right knee up and lift the ball with the right hand') },
      { d: 200, p: f5, c: cap('在最高點手臂伸直，用指尖輕輕放球', 'At the top, arm straight, let the ball roll softly off the fingertips') },
      { d: 300, p: off, c: cap('球擦籃板方框的上角落入籃框', 'The ball kisses the top corner of the square on the backboard and drops in') },
      { d: 300, p: land, c: cap('雙腳落地、屈膝緩衝', 'Land on both feet with bent knees') },
      { d: 700, p: rest, c: cap('站穩，準備回防或搶籃板', 'Balanced, ready to get back on defence or rebound') }]);
  }

  /* ---------- 5. jump shot: B.E.E.F. (balance, eyes, elbow, follow-through) ---------- */
  function shotClip() {
    var X = 300, g = { ftN: 90, ftF: 90 };
    var setp = m({ t: 18, h: -14, bn: 0, b2: 1, bo: 90, bv: 1 }, g, legsAt(X, 76, [X + 8, 0], [X - 10, 0]), armsAt(18, [24, 12], [28, 14]));
    /* set point: ball above the right eye, elbow under the ball, the left hand on its side */
    var up = m({ t: 6, h: -12, bn: 1, b2: 0, bo: 165, bv: 1 }, g, legsAt(X, 72, [X + 8, 0], [X - 10, 0]), arms([100, 172], [70, 150]));
    var jump = m(up, { x: X, t: 2, h: -10, lift: 22, bo: 170, tu: 4, tl: -2, bu: 2, bl: -6, ftN: 30, ftF: 30 }, arms([140, 176], [100, 160]));
    var rel = m(jump, { lift: 30, bo: 172 }, arms([160, 164], [120, 150]));
    var flight = m(rel, { bn: 0, bx: 452, bh: 412, lift: 18 }, arms([160, 150], [110, 140]));
    var land = m({ t: 8, h: -12, bn: 0, b2: 0, bo: 90, bv: 1, bx: RIM_C, bh: RIM_H + 4 }, g, legsAt(X + 2, 78, [X + 10, 0], [X - 8, 0]), arms([158, 140], [100, 130]));
    var rest = m(land, { bx: RIM_C - 4, bh: R });
    return hold([{ d: 500, p: setp, c: cap('B 平衡：雙腳與肩同寬，投籃腳稍前，屈膝', 'B — Balance: feet shoulder-width apart, shooting foot slightly ahead, knees bent') },
      { d: 300, p: up, c: cap('E 眼睛：盯著籃框；把球舉到右眼上方', 'E — Eyes on the rim; bring the ball up above the right eye') },
      { d: 220, p: jump, c: cap('E 手肘：手肘在球正下方、對準籃框，左手只扶在球側', 'E — Elbow under the ball, in line with the rim; the left hand only rests on the side') },
      { d: 160, p: rel, c: cap('垂直起跳，在接近最高點時伸直手臂出手', 'Jump straight up and straighten the arm to release near the top') },
      { d: 300, p: flight, c: cap('F 隨球動作：手腕下壓像「天鵝頸」，球帶著後旋高弧線飛出', 'F — Follow-through: snap the wrist down into a "gooseneck"; the ball flies on a high arc with backspin') },
      { d: 300, p: land, c: cap('落在起跳的位置，手保持隨球姿勢', 'Land where you took off and keep the follow-through up') },
      { d: 700, p: rest, c: cap('空心入網', 'Nothing but net') }]);
  }

  /* ---------- 6. defensive stance and slide (drawn as a retreat slide; see the note at the top) ---------- */
  function defenceClip() {
    var X = 230, HH = 66;
    function st(x, n, f, t) { return m({ t: t || 30, h: -26, ftN: 90, ftF: 90, bv: 0 }, legsAt(x, HH, n, f), armsAt(t || 30, [54, 100], [62, 10])); }
    var A = st(X, [X + 18, 0], [X - 22, 0]);
    var B = st(X - 18, [X + 18, 0], [X - 56, 2]);
    var C2 = st(X - 34, [X - 16, 0], [X - 56, 0]);
    var D = st(X - 52, [X - 16, 2], [X - 90, 0]);
    var E = st(X - 68, [X - 50, 0], [X - 90, 0]);
    return hold([{ d: 600, p: A, c: cap('防守姿勢：雙腳比肩寬、臀部壓低、背打直；一手在上、一手在下封傳球路線', 'Stance: feet wider than the shoulders, hips low, back straight; one hand up, one hand low in the passing lane') },
      { d: 240, p: B, c: cap('前腳蹬地，後腳先往後跨出', 'Push off the front foot and step out with the back foot first') },
      { d: 240, p: C2, c: cap('前腳滑步跟上——雙腳不交叉、不併攏', 'Slide the front foot after it — the feet never cross or click together') },
      { d: 240, p: D, c: cap('保持低重心，頭不上下起伏', 'Stay low; the head does not bob up and down') },
      { d: 300, p: E },
      { d: 700, p: E, c: cap('停下時仍是防守姿勢，擋在對手和籃框之間', 'Stop in the same stance, between your player and the basket') }]);
  }

  /* dress(id, F): wrist and hand-shape detail for every move (added 18 Dec 2026). Feet were already set by hand (ftN / ftF) in every pose.
   * Tables are per frame: w = [near, far] wrist bend in degrees from the forearm line (minus = hand folded down / forward, plus = hand cocked back),
   * hs = [near, far] hand shape. A held ball gets 'claw' (fingers spread round the ball, as the chest-pass caption says); a free hand is open or relaxed.
   * unwrap(F): the elbow-forearm angles are carried the short way round between frames, so an arm bends the way an elbow bends (never through a hyper-extended arm). */
  var DETAIL = {
    stance: { hs: [['claw', 'claw']] },
    dribble: {
      hs: [['claw', 'open'], ['claw', 'open'], ['claw', 'open'], ['claw', 'open'], ['claw', 'open'], ['claw', 'open'], ['claw', 'open'], ['claw', 'claw'], ['claw', 'claw']],
      w: [[10, 0], [-35, 0], [-15, 0], [10, 0], [-35, 0], [-15, 0], [10, 0], [15, 15], [15, 15]] },
    chest: {
      hs: [['claw', 'claw'], ['claw', 'claw'], ['claw', 'claw'], ['open', 'open'], ['open', 'open']],
      w: [[20, 20], [20, 20], [-30, -30], [-45, -45], [-50, -50]] },
    layup: {
      hs: [['claw', 'relaxed'], ['claw', 'claw'], ['claw', 'claw'], ['claw', 'relaxed'], ['claw', 'relaxed'], ['open', 'relaxed'], ['relaxed', 'relaxed'], ['relaxed', 'relaxed']],
      w: [[-20, 0], [15, 15], [20, 20], [30, 0], [-10, 0], [-30, 0], [0, 0], [0, 0]] },
    shot: {
      hs: [['claw', 'claw'], ['claw', 'claw'], ['claw', 'open'], ['claw', 'open'], ['relaxed', 'open'], ['relaxed', 'open'], ['relaxed', 'open']],
      w: [[10, 10], [45, 10], [45, 10], [0, 10], [-65, 0], [-65, 0], [-65, 0]] },
    defence: { hs: [['open', 'open']] }
  };
  function unwrap(F) {
    var prev = null;
    F.forEach(function (fr) {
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
      var j = i === n - 1 ? i - 1 : i, hs = (T.hs && (T.hs[j] || T.hs[0])) || [], w = (T.w && T.w[j]) || [0, 0];
      fr.p.hsN = hs[0] || 'relaxed'; fr.p.hsF = hs[1] || 'relaxed'; fr.p.wN = w[0]; fr.p.wF = w[1];
    });
    return F;
  }
  function clips(id) {
    return dress(id, unwrap(id === 'stance' ? stanceClip() : id === 'dribble' ? dribbleClip() : id === 'chest' ? chestClip() :
      id === 'layup' ? layupClip() : id === 'shot' ? shotClip() : defenceClip()));
  }

  /* the basket from the side: the board edge-on, the ring as a line, the net hanging below */
  function hoopSvg(sx, sh, sc) {
    var out = '', ny = RIM_H - 42;
    out += S.line({ x: sx(BOARD_X + 4), y: sh(RIM_H + 18) }, { x: 430, y: sh(RIM_H + 18) }, '#5D6475', 3);               // support arm
    out += S.rect(sx(BOARD_X), sh(BOARD_HI), Math.max(2, 4 * sc), (BOARD_HI - BOARD_LO) * sc, '#FFFFFF', '#2B2F3A', 1.4);  // backboard
    out += S.line({ x: sx(RIM_F), y: sh(RIM_H) }, { x: sx(BOARD_X), y: sh(RIM_H) }, '#2B2F3A', 2);                      // ring bracket
    [[RIM_N, RIM_N + 8], [RIM_F, RIM_F - 8], [RIM_N + 16, RIM_N + 18], [RIM_F - 16, RIM_F - 18]].forEach(function (q) {
      out += S.line({ x: sx(q[0]), y: sh(RIM_H) }, { x: sx(q[1]), y: sh(ny) }, '#B9BCC4', 1);
    });
    out += S.line({ x: sx(RIM_N + 4), y: sh(RIM_H - 20) }, { x: sx(RIM_F - 4), y: sh(RIM_H - 20) }, '#B9BCC4', 1);
    out += S.line({ x: sx(RIM_N + 8), y: sh(ny) }, { x: sx(RIM_F - 8), y: sh(ny) }, '#B9BCC4', 1);
    out += S.line({ x: sx(RIM_N), y: sh(RIM_H) }, { x: sx(RIM_F), y: sh(RIM_H) }, '#E8590C', 3);                         // the ring
    return out;
  }
  function ballSvg(c, r) {
    var a = S.circle(c, r, '#E8742A', '#7A3410', 1.2);
    a += S.line({ x: c.x - r, y: c.y }, { x: c.x + r, y: c.y }, '#7A3410', 0.9);
    a += S.line({ x: c.x, y: c.y - r }, { x: c.x, y: c.y + r }, '#7A3410', 0.9);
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
    var F = clips(s.id), hoop = s.id === 'layup' || s.id === 'shot', scale = hoop ? 0.5 : 0.68, cx = 210;
    return {
      scale: scale, base: { x: 150, face: 1, lift: 0, ftN: 90, ftF: 90, bv: 0, bn: 0, bf: 0, b2: 0, bft: 0, bat: 0, bo: 0, bx: 0, bh: 0 }, cx: cx, ground: false, advance: 0,
      labelAt: [300, 34], still: 0.3, frames: fillBall(F, { x: 150, face: 1, lift: 0, ftN: 90, ftF: 90, bv: 0, bn: 0, bf: 0, b2: 0, bft: 0, bat: 0, bo: 0, bx: 0, bh: 0 }),
      props: function (J, c) {
        var sc = c.scale, gy = c.gy, back = '', fr = '', p = c.pose;
        var sx = function (x) { return cx + (x - cx) * sc; }, sh = function (h) { return gy - h * sc; };
        back += S.line({ x: 0, y: gy }, { x: 420, y: gy }, C.ink, 2.5, ' stroke-linecap="butt"');              // the court
        if ((p.bv || 0) > 0.5) {
          var cl = function (v) { return Math.max(0, Math.min(1, v || 0)); };
          var bn = cl(p.bn), bf = cl(p.bf), b2 = cl(p.b2), bt = cl(p.bft), ab = Math.max(0, 1 - bn - bf - b2 - bt), a = (p.bo || 0) * D2R, ux = Math.sin(a), uy = Math.cos(a);
          var one = { x: J.hN.x + ux * R * sc, y: J.hN.y + uy * R * sc }, mid = S.mid(J.hN, J.hF);
          var far = { x: J.hF.x + ux * R * sc, y: J.hF.y + uy * R * sc }, toe = { x: J.tN.x + 2 * sc, y: J.tN.y - R * sc };
          var both = { x: mid.x + ux * R * 0.85 * sc, y: mid.y + uy * R * 0.85 * sc };
          var ball = { x: sx(p.bx) * ab + one.x * bn + far.x * bf + both.x * b2 + toe.x * bt, y: sh(p.bh) * ab + one.y * bn + far.y * bf + both.y * b2 + toe.y * bt };
          fr += ballSvg(ball, R * sc);
        }
        if (hoop) fr += hoopSvg(sx, sh, sc);                                                                       // the ring in front of the ball
        return { back: back, front: fr, hud: '' };
      }
    };
  }

  /* ---------- the six lessons ---------- */
  var LIST = [
    { id: 'stance', n: 1, zh: '三重威脅站姿', py: 'Triple-Threat', en: 'Triple-Threat Stance',
      type: { zh: '基礎 · 持球', en: 'Basics · with the ball' }, muscles: { zh: '大腿、臀部、核心', en: 'Thighs, hips, core' },
      equip: { zh: '籃球', en: 'Basketball' }, dose: { zh: '3 組 × 10 次（接球 → 三重威脅 → 刺探步）', en: '3 sets × 10 (catch → triple-threat → jab step)' },
      tags: { zh: ['接球後的第一個姿勢', '可投、可傳、可運'], en: ['The first position after every catch', 'Shoot, pass or dribble'] },
      note: { zh: '屈膝 · 球在右髖 · 抬頭 · 軸心腳不動', en: 'KNEES BENT · BALL AT THE HIP · EYES UP · PIVOT FOOT DOWN' },
      how: { zh: '接到球後立刻面向籃框，雙腳與肩同寬、膝蓋彎曲，重心放在前腳掌。雙手把球握緊、護在右髖（投籃手那一側）旁邊，手肘稍微向外撐開保護球。抬頭看籃框和隊友。從這個姿勢你可以直接投籃、傳球或運球突破，所以防守者猜不到你的下一步。可以用右腳做「刺探步」試探防守，但左腳（軸心腳）不能離地。',
        en: 'As soon as you catch the ball, face the basket with the feet shoulder-width apart, knees bent and the weight on the balls of the feet. Hold the ball firmly at the right hip (the shooting side) with the elbows out a little to protect it. Look up at the rim and your team-mates. From here you can shoot, pass or drive, so the defender cannot tell what comes next. Test the defender with a quick jab step of the right foot, but keep the left (pivot) foot on the floor.' },
      mistakes: { zh: '站直、膝蓋鎖死；把球舉在頭上或伸到身體前面讓人抄；低頭看球；接球後馬上運球，失去威脅。', en: 'Standing tall with straight knees; holding the ball over the head or out in front where it can be poked away; looking down at the ball; dribbling straight after the catch and losing the threat.' },
      practice: { zh: '自己拋球給自己（或同伴傳球），接球時雙腳落地成三重威脅，再做一次刺探步收回；3 組 × 10 次。', en: 'Toss the ball to yourself (or have a partner pass), land in triple-threat on the catch, then jab and recover — 3 sets of 10.' },
      use: { zh: '好的三重威脅讓防守者必須同時防投、防傳、防切，替你創造空間。', en: 'A good triple-threat forces the defender to guard the shot, the pass and the drive at once, which opens space for you.' },
      bars: [['平衡', 'Balance', 92], ['護球', 'Ball security', 88], ['視野', 'Court vision', 85], ['爆發力', 'Explosiveness', 75]] },

    { id: 'dribble', n: 2, zh: '運球', py: 'Dribble', en: 'The Dribble',
      type: { zh: '控球', en: 'Ball handling' }, muscles: { zh: '手指、前臂、大腿', en: 'Fingers, forearm, thighs' },
      equip: { zh: '籃球', en: 'Basketball' }, dose: { zh: '每手 3 組 × 30 秒', en: '3 sets × 30 s with each hand' },
      tags: { zh: ['低、用指腹、抬頭', '左右手都要練'], en: ['Low, fingertips, eyes up', 'Train both hands'] },
      note: { zh: '低重心 · 指腹控球 · 不高過腰 · 抬頭', en: 'STAY LOW · FINGERTIPS · BELOW THE WAIST · EYES UP' },
      how: { zh: '屈膝壓低重心，上身微向前傾但抬頭看前方。用指腹（不是掌心）控球，靠手指和手腕把球往下按，讓球落在運球手那一側的腳前。球彈起時手先迎上去、再順勢往上帶，控制球不要高過腰。另一隻手臂彎曲擋在身前保護球。結束運球時用雙手接住球——接住後就不能再運球。',
        en: 'Bend the knees to get low, lean the chest a little forward but keep the head up and look up the court. Control the ball with the finger pads, not the palm, pushing it down with the fingers and wrist so it bounces beside and just in front of the foot on the dribbling side. Meet the ball as it comes up and ride it, keeping it below the waist. The other arm stays bent in front of you to shield the ball. When you stop, catch it with both hands — after that you may not dribble again.' },
      mistakes: { zh: '用手掌拍球；低頭看球；球彈得太高、離身體太遠；站得太直；運球時手掌翻到球底下（翻腕違例）。', en: 'Slapping with the palm; looking down at the ball; bouncing it too high or too far from the body; standing tall; letting the hand turn under the ball (a carry).' },
      practice: { zh: '原地每手運球 30 秒，眼睛看著牆上的目標；再做左右手交叉運球和繞錐運球；每手 3 組。', en: 'Dribble in place for 30 seconds with each hand while looking at a mark on the wall; then crossovers and cone weaves — 3 sets with each hand.' },
      use: { zh: '運球讓你帶球推進、突破防守，也是製造傳球和投籃機會的基礎。', en: 'Dribbling moves the ball up the court, beats defenders and sets up passes and shots.' },
      bars: [['控球', 'Ball control', 92], ['協調', 'Coordination', 88], ['視野', 'Vision', 85], ['腿部耐力', 'Leg endurance', 75]] },

    { id: 'chest', n: 3, zh: '胸前傳球', py: 'Chest Pass', en: 'Chest Pass',
      type: { zh: '傳球', en: 'Passing' }, muscles: { zh: '胸部、三頭肌、手腕', en: 'Chest, triceps, wrists' },
      equip: { zh: '籃球、牆或同伴', en: 'Basketball, a wall or a partner' }, dose: { zh: '3 組 × 20 次傳球', en: '3 sets × 20 passes' },
      tags: { zh: ['最快、最準的傳球', '拇指朝下收勢'], en: ['The quickest, most accurate pass', 'Thumbs finish down'] },
      note: { zh: '球在胸前 · 跨步 · 推直 · 拇指朝下', en: 'BALL AT THE CHEST · STEP · PUSH · THUMBS DOWN' },
      how: { zh: '雙手握球在胸前，拇指在球後面、手指張開，手肘自然收在身側。眼睛看著目標，朝目標跨出一步，把重心往前移；同時雙臂往前推直，手腕往外翻，最後拇指朝下、掌心朝外。球應該平直地飛到隊友胸口的高度。',
        en: 'Hold the ball at the chest with the thumbs behind it, the fingers spread and the elbows relaxed by your sides. Look at the target, step towards it and move the weight forward while both arms push out straight, turning the wrists out so the thumbs finish pointing down and the palms face out. The ball should travel flat to your team-mate\'s chest.' },
      mistakes: { zh: '手肘向外張開；只用手臂不跨步；傳球時眼睛只看球；拋物線太高、太慢；傳到隊友腳下或頭上。', en: 'Elbows flaring out; using only the arms without a step; looking at the ball instead of the target; a slow, loopy pass; passing at the feet or over the head.' },
      practice: { zh: '在牆上貼一個胸口高的目標，距離 3–4 公尺，連續傳 20 次並接住反彈球；再和同伴邊移動邊傳。', en: 'Tape a chest-high target on a wall, stand 3–4 m away and pass 20 times, catching each rebound; then pass with a partner on the move.' },
      use: { zh: '胸前傳球是最快、最常用的傳球；好的傳球讓全隊動起來。', en: 'The chest pass is the quickest and most used pass; good passing gets the whole team moving.' },
      bars: [['準確度', 'Accuracy', 92], ['時機', 'Timing', 88], ['力量', 'Power', 80], ['視野', 'Vision', 86]] },

    { id: 'layup', n: 4, zh: '右手上籃', py: 'Lay-Up', en: 'Right-Hand Lay-Up',
      type: { zh: '投籃 · 切入', en: 'Scoring · drive' }, muscles: { zh: '腿部爆發力、核心、肩膀', en: 'Leg drive, core, shoulder' },
      equip: { zh: '籃球、籃框', en: 'Basketball, a basket' }, dose: { zh: '每邊 3 組 × 10 次', en: '3 sets × 10 from each side' },
      tags: { zh: ['右、左、跳', '利用籃板'], en: ['Right, left, up', 'Use the backboard'] },
      note: { zh: '右腳 · 左腳 · 右膝上提 · 擦板', en: 'RIGHT FOOT · LEFT FOOT · RIGHT KNEE UP · OFF THE GLASS' },
      how: { zh: '從右側帶球切入。最後一次運球後，右腳落地的同時雙手把球收起，接著左腳踏出一步作為起跳腳。左腳起跳、右膝往上提，右手把球往上送，手臂伸直，在最高點用指尖輕輕把球放出去，讓球擦過籃板方框的右上角落入籃框。收球後最多只能走兩步，然後雙腳屈膝落地。',
        en: 'Drive in from the right. On the last dribble, gather the ball in both hands as the right foot lands, then take one more step with the left foot — that is your take-off foot. Jump off the left foot, drive the right knee up and lift the ball with the right hand, arm straight, rolling it softly off the fingertips at the top so it kisses the top corner of the square on the backboard and drops in. You get two steps after the gather; land on both feet with bent knees.' },
      mistakes: { zh: '用錯腳起跳（右手上籃卻用右腳起跳）；收球後走三步（走步）；離籃框太近或太遠才起跳；用力把球砸向籃板；起跳時往前衝而不是往上跳。', en: 'Taking off on the wrong foot (right foot for a right-hand lay-up); three steps after the gather (travelling); jumping from too close or too far; slamming the ball into the board; flying forward instead of jumping up.' },
      practice: { zh: '先不拿球，喊口令「右 — 左 — 跳」練步法；再拿球從一次運球開始，最後從罰球線延伸處切入；左右兩邊各 3 組 × 10 次。', en: 'Without a ball, say "right — left — up" and walk the footwork; then add the ball starting from one dribble, then drive from the wing — 3 sets of 10 on each side.' },
      use: { zh: '上籃是最高命中率的投籃方式，快攻和切入時最常用。', en: 'The lay-up is the highest-percentage shot in the game — the finish on fast breaks and drives.' },
      bars: [['步法', 'Footwork', 92], ['協調', 'Coordination', 90], ['手感', 'Touch', 86], ['彈跳', 'Jump', 80]] },

    { id: 'shot', n: 5, zh: '跳投（BEEF）', py: 'Jump Shot', en: 'Jump Shot (BEEF)',
      type: { zh: '投籃', en: 'Shooting' }, muscles: { zh: '腿、核心、肩膀、手腕', en: 'Legs, core, shoulder, wrist' },
      equip: { zh: '籃球、籃框', en: 'Basketball, a basket' }, dose: { zh: '5 個點 × 10 球', en: '10 shots from each of 5 spots' },
      tags: { zh: ['平衡 · 眼睛 · 手肘 · 隨球', '從籃下開始練'], en: ['Balance · Eyes · Elbow · Follow-through', 'Start close to the basket'] },
      note: { zh: 'B 平衡 · E 眼睛 · E 手肘 · F 隨球', en: 'B BALANCE · E EYES · E ELBOW · F FOLLOW-THROUGH' },
      how: { zh: '用 BEEF 四個字記住重點。B（平衡）：雙腳與肩同寬，投籃腳稍微在前，膝蓋彎曲。E（眼睛）：從頭到尾盯著籃框。E（手肘）：右手托在球的下方，手肘在球的正下方、對準籃框，左手只輕扶在球的側面。F（隨球）：雙腳垂直起跳，在接近最高點時把手臂伸直，手腕下壓讓球帶著後旋、以高弧線飛出，手腕保持「天鵝頸」直到球進。落地時回到起跳的位置。',
        en: 'Remember it as BEEF. B — Balance: feet shoulder-width apart, shooting foot slightly ahead, knees bent. E — Eyes: on the rim from start to finish. E — Elbow: the right hand under the ball with the elbow right underneath it, pointing at the rim; the left hand only rests on the side. F — Follow-through: jump straight up, straighten the arm near the top of the jump and snap the wrist down so the ball flies on a high arc with backspin; hold the "gooseneck" until the ball lands. Land where you took off.' },
      mistakes: { zh: '手肘向外張開（「雞翅膀」）；左手也出力把球推歪；出手太平、沒有弧度；往前或往側邊跳；出手後立刻放下手。', en: 'The elbow flaring out (a "chicken wing"); the guide hand pushing the ball off line; a flat shot with no arc; jumping forwards or sideways; dropping the hand straight after the release.' },
      practice: { zh: '先在籃下一步距離只用右手投「單手投籃」10 球，專注手肘和隨球；之後每次後退一步，最後在 5 個點各投 10 球。', en: 'Start one step from the basket and shoot 10 one-handed shots, thinking only of the elbow and follow-through; step back one pace at a time, then take 10 shots from each of 5 spots.' },
      use: { zh: '跳投讓你在防守者面前得分；穩定的投籃動作是好射手的基礎。', en: 'The jump shot lets you score over a defender; a repeatable form is what makes a good shooter.' },
      bars: [['手感', 'Touch', 92], ['一致性', 'Consistency', 92], ['平衡', 'Balance', 88], ['腿部力量', 'Leg power', 78]] },

    { id: 'defence', n: 6, zh: '防守姿勢與滑步', py: 'Defensive Slide', en: 'Defensive Stance and Slide',
      type: { zh: '防守 · 步法', en: 'Defence · footwork' }, muscles: { zh: '大腿、臀部、小腿', en: 'Thighs, glutes, calves' },
      equip: { zh: '不需要器材（可用標誌錐）', en: 'None (cones help)' }, dose: { zh: '4 組 × 20 秒滑步', en: '4 sets × 20 s of slides' },
      tags: { zh: ['雙腳不交叉', '一手上、一手下'], en: ['Feet never cross', 'One hand up, one down'] },
      note: { zh: '臀部低 · 背打直 · 蹬步再滑 · 雙腳不交叉', en: 'HIPS LOW · BACK STRAIGHT · PUSH AND SLIDE · NEVER CROSS' },
      how: { zh: '雙腳比肩寬、膝蓋彎曲、臀部壓低，背部挺直、抬頭，重心在前腳掌。一手舉高干擾投籃或傳球，另一手放低封住傳球路線。對手移動時，用遠離移動方向的那隻腳蹬地，靠近移動方向的腳先跨出，另一腳再滑步跟上；雙腳不交叉、也不併攏，頭保持在同一高度。動畫用側面角度把滑步畫成沿切入方向後退；實際上滑步多半是往左右兩側。',
        en: 'Feet wider than the shoulders, knees bent and hips low, back straight and head up, weight on the balls of the feet. One hand goes up to bother a shot or pass, the other stays low in the passing lane. When your player moves, push off the foot away from the direction you are going, step out with the leading foot and slide the other one after it; the feet never cross or click together and the head stays at the same height. The side-view animation shows the slide going back along the line of the drive; in a game most slides go to the side.' },
      mistakes: { zh: '站直、只彎腰不彎膝；雙腳交叉或跳著移動；頭上下起伏；伸手抄球而失去位置；雙腳併攏被一步突破。', en: 'Standing tall or bending at the waist instead of the knees; crossing the feet or hopping; the head bobbing up and down; reaching for the ball and losing position; feet together so one step beats you.' },
      practice: { zh: '兩個標誌錐相距 4 公尺，低姿勢滑步來回 20 秒，休息 20 秒；4 組。可在腳踝套彈力帶增加阻力。', en: 'Set two cones 4 m apart and slide between them in a low stance for 20 seconds, then rest 20 seconds — 4 sets. A mini-band round the ankles adds resistance.' },
      use: { zh: '好的防守步法讓你擋在對手和籃框之間，不必犯規就能阻止得分。', en: 'Good defensive footwork keeps you between your player and the basket, stopping the score without fouling.' },
      bars: [['腿部耐力', 'Leg endurance', 92], ['步法', 'Footwork', 90], ['反應', 'Reaction', 88], ['紀律', 'Discipline', 85]] }
  ];

  w.BASKETBALL = { LIST: LIST, makeClip: makeClip, HOOP_X: RIM_C, BOARD_X: BOARD_X };   // x positions in figure units, for the 3D Lab
})(window);
