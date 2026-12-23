/* Aquatics (Olympic swimming, diving and water polo) — 7 lessons: front crawl (freestyle), backstroke, breaststroke,
 * butterfly, the racing (grab) start, the forward dive in pike (101B, 3 m springboard) and the water polo shot with the eggbeater kick.
 *
 * SOURCES (all opened by the builder on 18 Dec 2026; rule numbers are the federation's, technique wording is our own):
 *   World Aquatics, Swimming Rules (Part Two of the Competition Regulations, English text as hosted by Special Olympics:
 *     media.specialolympics.org/.../World-Aquatics-Swimming-Rules-EN.pdf): 4 the start (4.1.3 one foot at the front of the platform, 4.1.4 stationary),
 *     5 freestyle (5.3 head must break the surface by 15 m), 6 backstroke (6.2 on the back, roll less than 90 degrees; 6.3), 7 breaststroke (7.1 - 7.7),
 *     8 butterfly (8.1 - 8.6), 15.3.1 / 15.4.1 Olympic pool (25 m wide, 2.5 m deep, minimum), 15.8.1 starting platform 0.5 - 0.75 m above the water.
 *   World Aquatics, Diving Technical Rules (in force 3 Dec 2022, resources.fina.org): D 1.5.2 / 1.5.8 dive numbers and positions (101B = forward, pike),
 *     D 2.3 events (3 metre springboard, 10 metre platform), D 5.2.1 seven judges, D 8.1.1 0 - 10 points, D 8.2.2 start, D 8.4 take-off, D 8.5.8 pike, D 8.6 entry.
 *   World Aquatics, Water Polo Competition Regulations (Part Six, extract of the 18 Feb 2026 Competition Regulations, copy hosted by bwpl.org):
 *     8.2.11 (no two hands on the ball, feet may not touch the bottom), 9.1 / 9.7 shot clock 28 s and what counts as a shot, 20.2 field of play 25 m x 20 m,
 *     water at least 2.00 m deep, 21.2.4 / 21.2.5 ball circumference, 21.6 goal 3.0 m wide, crossbar 0.9 m above the water.
 *   Technique (read in full): swimming.org (Swim England "Just Swim" front crawl tips); GreatSwim.org front crawl basics; Nuffield Health "how to swim
 *     backstroke correctly" and "how to swim breaststroke correctly"; Columbia Association "How to Master the Butterfly Stroke"; SimplySwim "Mastering your
 *     swimming start"; Human Kinetics "Dive starts" (grab start); Swim Outlet guides "How to Eggbeater for Water Polo", "How to Throw a Water Polo Ball" and
 *     "How to Do a Forward Dive Pike".
 *
 * Side view. The swimmer faces +x and is drawn on the spot with the water scrolling past (s / advance). The water is a line at the surface with a pale
 * tint below it, drawn OVER the swimmer so the submerged body reads as under water. Units: 0.0095 m per figure unit. Poses use the mannequin's own angles
 * (0 = down, +90 = forward, +/-180 = up). A swimmer lies along the x axis: the torso angle t = 90 is flat on the front, thighs and shins at -90 trail straight
 * behind. Backstroke is the same figure lying on its back: written head-left with t = -90 and turned round with face = -1, so every angle (knee bends
 * towards the back of the leg, foot pointed away from the shin) keeps the human sense.
 * The arms go round in a full circle each stroke; angles are therefore written as continuous running numbers (for example 100 down to -260) and the last
 * frame is a 1 ms copy of the first one turned by 360 degrees, so the loop never swings the arm backwards.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* ---------- the water ---------- */
  var YS = 144;                                   // the water surface in figure units (world y, down is bigger)
  var TINT = '#6FB1E8', LINE = '#2F7BD8';

  /* world (figure) units -> screen, the same mapping the engine applies to the figure */
  function mapper(c, cx) {
    var sc = c.scale, gy = c.gy;
    return { sx: function (x) { return cx + (x - cx) * sc; }, sy: function (y) { return gy + (y - gy) * sc; }, sc: sc };
  }
  /* the water: pale tint under the surface line (drawn over the swimmer) and a few streaks that slide past to show the speed */
  function water(M, c, ys, x0, x1, bottom, opt) {
    opt = opt || {};
    var y = M.sy(ys), s = c.s || 0, pts = [], i, wob = opt.still ? 0 : 1.1;
    for (i = 0; i <= 42; i++) { var xx = x0 + (x1 - x0) * i / 42; pts.push({ x: xx, y: y + wob * Math.sin(xx * 0.06 + s * 0.09) }); }
    var poly = pts.concat([{ x: x1, y: bottom }, { x: x0, y: bottom }]);
    var back = '', front = S.poly(poly, 'none', 0, TINT, ' fill-opacity="0.30"') + S.poly(pts, LINE, 1.8);
    if (!opt.noStreaks) {
      for (i = 0; i < 9; i++) {
        var px = ((i * 53 + 17 - s * M.sc * 1.0) % 470 + 470) % 470 - 25, py = y + 14 + (i % 4) * 11 + (i % 3) * 3;
        if (py < bottom - 3) back += S.line({ x: px, y: py }, { x: px + 16 + (i % 3) * 6, y: py }, '#BCD9F2', 1.4);
      }
    }
    return { back: back, front: front };
  }
  /* lane rope: floats of blue, white and red along the far side, sliding past */
  function rope(M, c, ys, x0, x1) {
    var s = c.s || 0, out = '', cols = ['#2F7BD8', '#FFFFFF', '#D92D20', '#FFFFFF'], y = M.sy(ys) - 1.5;
    for (var i = -2; i < 40; i++) {
      var px = x0 + i * 12 - ((s * M.sc) % 48 + 48) % 48;
      if (px < x0 || px > x1) continue;
      out += S.circle({ x: px, y: y }, 2.7, cols[((i % 4) + 4) % 4], '#5D6475', 0.6);
    }
    return out;
  }

  /* running-number arm tables: rows [phase 0..1, upper arm, forearm]; `drift` = how much the upper arm has turned by phase 1 */
  function tab(T, ph) {
    ph = ph - Math.floor(ph);
    for (var i = 1; i < T.length; i++) if (ph <= T[i][0]) {
      var a = T[i - 1], b = T[i], k = (ph - a[0]) / (b[0] - a[0]);
      return { su: a[1] + (b[1] - a[1]) * k, sl: a[2] + (b[2] - a[2]) * k };
    }
    return { su: T[T.length - 1][1], sl: T[T.length - 1][2] };
  }
  function tabU(T, x, drift) {                    // x runs on past 1: each lap adds the drift to the upper arm
    var n = Math.floor(x + 1e-9), r = tab(T, x - n);
    return { su: r.su + drift * n, sl: r.sl };
  }
  function wr(sl, on) { return on ? -cl(sl * 0.5, -25, 25) : 0; }          // a relaxed hand hangs a little below the forearm line

  /* the legs of a flutter kick (u: +1 leg at its highest, -1 at its lowest); `dir` = -1 for a swimmer on the front, +1 on the back */
  function flutter(th, dir) {
    var u = Math.sin(th), flex = cl(9 + 8 * Math.sin(th + 0.9), 2, 24), tu = dir * (88 + 9 * u);
    return { u: u, tu: tu, tl: tu - flex };
  }
  function kick(thN, dir, extra) {
    var a = flutter(thN, dir), b = flutter(thN + Math.PI, dir);
    return m({ tu: a.tu, tl: a.tl, bu: b.tu, bl: b.tl, ftN: a.tl + 40, ftF: b.tl + 40 }, extra);
  }

  /* =====================  1. FRONT CRAWL (freestyle)  ===================== */
  /* rows: phase, upper arm, forearm. The near arm: reach (0), catch (.17), pull, finish at the thigh (.52), recover with a high elbow (.68 - .92). */
  var T_FS = [[0.00, 100, 88], [0.07, 92, 84], [0.17, 60, 20], [0.30, 35, -55], [0.42, -30, -70], [0.52, -80, -92],
    [0.57, -112, -85], [0.68, -170, -40], [0.80, -215, 55], [0.92, -245, 80], [1.00, -260, 88]];
  var FS_N = 24, FS_HX = 212, FS_HY = 150;
  function crawlPose(k) {
    var ph = k / FS_N, A = tabU(T_FS, ph, -360), B = tabU(T_FS, ph + 0.5, -360), th = 2 * Math.PI * 3 * ph;
    var breath = Math.max(0, Math.cos((ph - 0.0) * 2 * Math.PI * 1.0)) * (ph < 0.2 || ph > 0.8 ? 1 : 0);   // head turns while the near arm reaches and the far arm is at the thigh
    var recN = (ph % 1) >= 0.55, recF = ((ph + 0.5) % 1) >= 0.55;
    return kick(th, -1, {
      x: FS_HX, y: FS_HY, t: 88, h: 10 - 20 * breath, su: A.su, sl: A.sl, fu: B.su, fl: B.sl,
      hsN: recN ? 'relaxed' : 'blade', hsF: recF ? 'relaxed' : 'blade', wN: wr(A.sl, recN), wF: wr(B.sl, recF),
      s: k * 100 / FS_N
    });
  }
  function crawlClip() {
    var F = [], i, caps = {
      0: cap('伸臂：手指先入水，入水點在頭的前方，手肘略彎，不要伸得太遠', 'Reach: the hand slips in fingertips first, just ahead of the head, elbow slightly bent — don\'t overreach'),
      3: cap('打水：小而快、從髖部帶動，腳尖伸直、腳踝放鬆', 'Kick: small and quick from the hips, toes pointed, ankles loose'),
      4: cap('抓水：手指朝下、手掌朝後，手肘高、前臂垂直', 'Catch: fingertips down, palm back, elbow high and the forearm near vertical'),
      8: cap('划水：手向後推，讓身體越過手往前', 'Pull: press the hand back and let the body travel past it'),
      12: cap('推水到大腿旁：手臂伸直在大腿旁離水', 'Push to the thigh: the arm finishes straight beside the thigh and leaves the water'),
      16: cap('空中回手：手肘先出水、前臂放鬆下垂，手貼近水面往前', 'Recover: elbow leaves first, forearm and hand hang relaxed and skim just above the water'),
      22: cap('換氣：一臂在前、另一臂在大腿時轉頭吸氣，一隻耳朵留在水中', 'Breathe: when one arm is forward and the other at the thigh, turn the head to the side and keep one ear in the water')
    };
    for (i = 0; i < FS_N; i++) F.push({ d: 75, e: 'lin', p: crawlPose(i), c: caps[i] });
    var last = crawlPose(FS_N); last.s = 100;
    F.push({ d: 1, e: 'lin', p: last });
    return F;
  }

  /* =====================  2. BACKSTROKE  ===================== */
  /* head-left on its back, then turned round: angles run the other way round (+360 per stroke). Straight-armed recovery over the water (up), pull under. */
  var T_BS = [[0.00, 270, 270], [0.10, 300, 290], [0.20, 340, 300], [0.32, 410, 320], [0.44, 435, 390], [0.54, 450, 440],
    [0.62, 480, 480], [0.78, 540, 540], [0.90, 590, 590], [1.00, 630, 630]];
  var BS_N = 24, BS_HX = 212, BS_HY = 148;
  // (the forearm goes round with the arm, so each lap adds a full turn to it too; without it the forearm spun back a whole turn as the hand went in)
  function bsArm(x) { var r = tabU(T_BS, x, 360); r.sl += 360 * Math.floor(x + 1e-9); return r; }
  function backPose(k) {
    var ph = k / BS_N, A = bsArm(ph), B = bsArm(ph + 0.5), th = 2 * Math.PI * 3 * ph;
    var rec = function (x) { x = x - Math.floor(x); return x >= 0.58; };
    return kick(th, 1, {
      x: BS_HX, y: BS_HY, t: -90, h: 0, face: -1, su: A.su, sl: A.sl, fu: B.su, fl: B.sl,
      hsN: 'blade', hsF: 'blade', wN: 0, wF: 0, s: k * 100 / BS_N
    });
  }
  function backClip() {
    var F = [], i, caps = {
      0: cap('平躺在水面：頭保持中立、眼睛看天花板，肩與髖在同一水平線上', 'Lie flat on the back: head still and neutral, eyes up, shoulders and hips level'),
      2: cap('打水：從髖部帶動、腿伸直但不鎖死、腳尖伸直', 'Kick from the hips with straight but not locked legs and pointed toes'),
      4: cap('入水：手臂伸直，在肩線上方入水，小指先入水', 'Entry: arm straight above the shoulder line, little finger first'),
      8: cap('划水：手臂彎曲往下往後推，同時身體略微滾轉', 'Pull: the arm bends and presses down and back as the body rolls a little'),
      13: cap('推到大腿旁：手伸直在大腿旁', 'Finish: the hand ends straight beside the thigh'),
      16: cap('空中回手：手臂伸直，拇指先離水，劃一道弧線過頭上方', 'Recover: arm straight, thumb leaves the water first, swinging over in a smooth arc'),
      21: cap('一臂入水時另一臂離水：兩臂一直在動', 'One arm enters as the other leaves — the arms never stop')
    };
    for (i = 0; i < BS_N; i++) F.push({ d: 75, e: 'lin', p: backPose(i), c: caps[i] });
    var last = backPose(BS_N); last.s = 100;
    F.push({ d: 1, e: 'lin', p: last });
    return F;
  }


  /* =====================  3. BREASTSTROKE  ===================== */
  /* both arms and both legs move together; the legs are the same in every frame, so the near and far limbs share their numbers */
  function bsLegs(tu, flex, ft) { var tl = tu - flex; return { tu: tu, tl: tl, bu: tu, bl: tl, ftN: tl + 90 + ft, ftF: tl + 90 + ft }; }
  function bsP(x, o) { return m({ x: 212, y: 150, t: 88, h: 12, hsN: 'blade', hsF: 'blade', wN: 0, wF: 0, s: x }, o); }
  function breastClip() {
    var GL = bsP(0, m({ su: 92, sl: 90, fu: 92, fl: 90 }, bsLegs(-88, 2, -50)));
    var OUT = bsP(6, m({ su: 78, sl: 68, fu: 78, fl: 68, t: 88, h: 14 }, bsLegs(-88, 2, -50)));
    var CATCH = bsP(10, m({ su: 55, sl: 45, fu: 55, fl: 45, t: 83, h: 6, hsN: 'blade' }, bsLegs(-84, 14, -20)));
    var IN = bsP(14, m({ su: 15, sl: 105, fu: 15, fl: 105, t: 72, h: -15, wN: 0, wF: 0 }, bsLegs(-62, 70, 10)));
    var REC = bsP(20, m({ su: 60, sl: 80, fu: 60, fl: 80, t: 80, h: -2 }, bsLegs(-45, 110, 35)));
    var KICK = bsP(40, m({ su: 88, sl: 88, fu: 88, fl: 88, t: 86, h: 14 }, bsLegs(-70, 62, 35)));
    var END = bsP(66, m({ su: 92, sl: 90, fu: 92, fl: 90 }, bsLegs(-88, 2, -50)));
    return [{ d: 500, p: GL, c: cap('滑行：手臂與雙腿伸直成流線，身體平放水面', 'Glide: arms and legs stretched out in one long line, body flat on the water') },
      { d: 350, p: OUT, c: cap('外掃：雙手同時向外、向下分開', 'Out-sweep: both hands part together, out and slightly down') },
      { d: 350, p: CATCH, c: cap('抓水：手肘高、雙手向後下方推', 'Catch: elbows high, hands press back and down') },
      { d: 350, p: IN, c: cap('內掃與換氣：雙手收到下巴下方，抬頭吸氣，雙腳開始收向臀部（手不能划過髖線）', 'In-sweep and breath: hands come together under the chin as the head lifts to breathe and the heels start to draw up (hands may not go back past the hip line)') },
      { d: 300, p: REC, c: cap('前伸與收腿：雙手向前送出，腳跟靠近臀部、腳尖朝外', 'Shoot forward: hands push out in front while the heels draw up to the seat, feet turned out') },
      { d: 260, p: KICK, c: cap('蹬腿：腳掌外翻向後畫圈蹬水，雙腿同時動作', 'Kick: the turned-out feet sweep back in a circle, both legs together') },
      { d: 600, p: END, c: cap('併腿再滑行：腳尖伸直，頭回到雙臂之間', 'Legs snap together and you glide again: toes pointed, head back between the arms') },
      { d: 300, p: m(END, { s: 70 }) }];
  }

  /* =====================  4. BUTTERFLY  ===================== */
  function flyLegs(t, deg, flex, ft) { var tu = -t + deg, tl = tu - flex; return { tu: tu, tl: tl, bu: tu, bl: tl, ftN: tl + 90 + ft, ftF: tl + 90 + ft }; }
  function flyP(s, o) { return m({ x: 212, hsN: 'blade', hsF: 'blade', wN: 0, wF: 0, s: s, luN: 1, luF: 1, laN: 1, laF: 1 }, o); }
  function flyClip() {
    function arms(a, b, k, extra) { return m({ su: a, sl: b, fu: a, fl: b, luN: k, luF: k, laN: k, laF: k }, extra); }
    var B0 = flyP(0, m({ y: 146, t: 98, h: 18 }, arms(100, 88, 1), flyLegs(98, 22, 5, -50)));
    var B1 = flyP(10, m({ y: 147, t: 96, h: 20 }, arms(58, 14, 1), flyLegs(96, -3, 6, -45)));
    var B2 = flyP(25, m({ y: 150, t: 90, h: 8 }, arms(18, -55, 1), flyLegs(90, -2, 8, -50)));
    var B3 = flyP(45, m({ y: 153, t: 76, h: -14 }, arms(-62, -88, 1), flyLegs(76, 8, 4, -50)));
    var B4 = flyP(64, m({ y: 151, t: 84, h: 0, hsN: 'relaxed', hsF: 'relaxed' }, arms(-125, -125, 0.6), flyLegs(84, -6, 8, -45)));
    var B5 = flyP(80, m({ y: 149, t: 90, h: 10, hsN: 'relaxed', hsF: 'relaxed' }, arms(-203, -203, 0.45), flyLegs(90, -6, 8, -45)));
    var B6 = m(B0, arms(-260, 88, 1), { s: 100 });
    return [{ d: 240, e: 'lin', p: B0, c: cap('入水與第一次打水：雙手與肩同寬入水，同時第一次海豚打水，頭在雙臂之間', 'Entry and first kick: both hands enter about shoulder-width apart as the first dolphin kick drives down, head between the arms') },
      { d: 190, e: 'lin', p: B1, c: cap('抓水：胸口下壓，雙手向外、向下', 'Catch: press the chest down; hands sweep out and down') },
      { d: 230, e: 'lin', p: B2, c: cap('划水：手肘高於手，雙手往胸下收，像鑰匙孔形', 'Pull: elbows higher than the hands, the hands draw in under the chest in a keyhole shape') },
      { d: 270, e: 'lin', p: B3, c: cap('推水、第二次打水與換氣：雙手推過髖部，第二次打水，抬頭吸一口氣', 'Push, second kick and breath: hands press past the hips, the second kick drives down and the head lifts for a quick breath') },
      { d: 210, e: 'lin', p: B4, c: cap('出水：雙臂同時離水，頭先回到水中', 'Exit: both arms leave the water together; the head goes back down first') },
      { d: 230, e: 'lin', p: B5, c: cap('回手：雙臂伸直、貼近水面同時向前擺（從側面看是朝向或遠離鏡頭）', 'Recover: both arms swing forward together, straight and low over the water (seen from the side they swing towards and away from you)') },
      { d: 1, e: 'lin', p: B6 }];
  }

  /* ---------- little solvers (the figure sizes of kt-figure.js: torso 58, neck 17, thigh and shin 44, upper arm 30, forearm 28) ---------- */
  function P(o, l, a) { return { x: o.x + l * Math.sin(a * D2R), y: o.y + l * Math.cos(a * D2R) }; }
  function ang(a, b) { return Math.atan2(b.x - a.x, b.y - a.y) / D2R; }
  function ik(base, tgt, L1, L2, bend) {
    var dx = tgt.x - base.x, dy = tgt.y - base.y, d = Math.sqrt(dx * dx + dy * dy);
    d = Math.max(Math.abs(L1 - L2) + 0.01, Math.min(L1 + L2 - 0.01, d));
    var a0 = Math.atan2(dx, dy) / D2R, c = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), al = Math.acos(Math.max(-1, Math.min(1, c))) / D2R;
    var ua = a0 + bend * al;
    return [ua, ang(P(base, L1, ua), tgt)];
  }
  /* a whole pose from the hip, the torso angle and where the ankles and hands are (world units); knees forward, elbows back */
  function fig(hip, t, h, an, af, hn, hf, o) {
    var sh = P(hip, 58, 180 - t), q = { x: hip.x, y: hip.y, t: t, h: h }, r;
    if (an) { r = ik(hip, an, 44, 44, 1); q.tu = r[0]; q.tl = r[1]; }
    if (af) { r = ik(hip, af, 44, 44, 1); q.bu = r[0]; q.bl = r[1]; }
    if (hn) { r = ik(sh, hn, 30, 28, -1); q.su = r[0]; q.sl = r[1]; }
    if (hf) { r = ik(sh, hf, 30, 28, -1); q.fu = r[0]; q.fl = r[1]; }
    return m(q, o);
  }
  /* a stretched body along a line: legs trail behind, arms stretched ahead of the head (hip -> shoulder angle a from straight down) */
  function line(hip, a, o) {
    var t = 180 - a;
    return m({ x: hip.x, y: hip.y, t: t, h: 0, su: a, sl: a, fu: a, fl: a, tu: -t, tl: -t, bu: -t, bl: -t, ftN: -t + 40, ftF: -t + 40, hsN: 'blade', hsF: 'blade' }, o);
  }

  /* =====================  5. THE RACING (GRAB) START  ===================== */
  var ST_SC = 0.6, WALL = 20, YS5 = 172, TOP = YS5 - 74;       // platform top 0.74 m above the water (rules: 0.5 to 0.75 m)
  var ST_E = { x: WALL + 300, y: YS5 };                          // where the hands go in
  var ANK_N = { x: WALL - 9, y: TOP - 4 }, ANK_F = { x: WALL - 11, y: TOP - 4 };
  function startClip() {
    var ft = { ftN: 72, ftF: 72 };
    var P0 = fig({ x: WALL - 14, y: ANK_N.y - 86 }, 3, 0, ANK_N, ANK_F, null, null, m(ft, { su: 8, sl: 14, fu: -6, fl: 2, hsN: 'relaxed', hsF: 'relaxed' }));
    var hand = { x: WALL + 1, y: TOP - 12 };
    var P1 = fig({ x: WALL - 52, y: TOP - 80 }, 104, 12, ANK_N, ANK_F, hand, { x: WALL + 1.5, y: TOP - 12.5 }, m(ft, { hsN: 'grip', hsF: 'grip', wN: 0, wF: 0 }));
    var P2 = fig({ x: WALL - 28, y: TOP - 82 }, 96, 6, ANK_N, ANK_F, { x: WALL + 88, y: TOP - 78 }, { x: WALL + 90, y: TOP - 79 }, m(ft, { hsN: 'relaxed', hsF: 'relaxed', wN: 0, wF: 0 }));
    var P25 = fig({ x: WALL + 20, y: TOP - 66 }, 80, 2, ANK_N, ANK_F, { x: WALL + 132, y: TOP - 94 }, { x: WALL + 134, y: TOP - 95 }, m({ ftN: 55, ftF: 55, hsN: 'blade', hsF: 'blade' }));
    var hipT = { x: ANK_N.x + 78, y: ANK_N.y - 40.6 };
    var P3 = line(hipT, 117.5, { ftN: 60, ftF: 60 });
    var F1 = line({ x: WALL + 98, y: TOP - 78 }, 110), F2 = line({ x: WALL + 135, y: TOP - 92 }, 95), F3 = line({ x: WALL + 170, y: TOP - 62 }, 76);
    function axis(sA, a, extra) { var d = P({ x: 0, y: 0 }, 1, a); return line({ x: ST_E.x + sA * d.x, y: ST_E.y + sA * d.y }, a, extra); }
    var F4 = axis(-116, 60), F5 = axis(-66, 60), F6 = axis(-8, 60), F7 = axis(40, 62), F8 = axis(96, 66);
    var G1 = line({ x: ST_E.x + 95, y: YS5 + 55 }, 80), G2 = line({ x: ST_E.x + 98, y: YS5 + 60 }, 90, { tu: -92, tl: -100, bu: -88, bl: -80, ftN: -60, ftF: -50 });
    var G3 = line({ x: ST_E.x + 100, y: YS5 + 60 }, 90, { tu: -84, tl: -78, bu: -96, bl: -104, ftN: -38, ftF: -64 });
    return [{ d: 800, p: P0, c: cap('上台：至少一隻腳踩在跳台前緣（手放哪裡都可以）', 'Step up: at least one foot on the front of the platform (where the hands go is free)') },
      { d: 700, p: P1, c: cap('預備：腳趾扣住前緣、雙手抓前緣、膝微彎、臀部抬高、頭低，然後完全靜止', 'Take your marks: toes over the front edge, hands gripping it, knees slightly bent, hips high, head down — then hold perfectly still') },
      { d: 500, p: P1 },
      { d: 160, p: P2, c: cap('槍響：雙臂用力向前甩，雙腿開始蹬', 'Signal: throw the arms forward as the legs start to drive') },
      { d: 110, p: P25 },
      { d: 110, p: P3, c: cap('離台：雙腳同時蹬，全身伸成一直線', 'Take-off: both legs push together and the whole body stretches into one line') },
      { d: 130, p: F1 },
      { d: 160, p: F2, c: cap('空中：雙臂伸過頭、頭夾在雙臂間、雙腿併攏、腳尖伸直', 'Flight: arms overhead, head between them, legs together, toes pointed') },
      { d: 150, p: F3 },
      { d: 110, p: F4, c: cap('入水：雙手先入水，全身沿同一條線穿過去，水花就小', 'Entry: hands first, the whole body follows the same line so there is little splash') },
      { d: 100, p: F5 }, { d: 100, p: F6 }, { d: 120, p: F7 }, { d: 140, p: F8 },
      { d: 260, p: G1 },
      { d: 300, p: G2, c: cap('水下：保持流線型並打水，頭最晚要在 15 公尺處浮出水面（規則 5.3）', 'Under water: stay streamlined and kick — the head must break the surface by the 15 m mark (rule 5.3)') },
      { d: 300, p: G3 },
      { d: 500, p: G3 }];
  }

  /* =====================  6. FORWARD DIVE PIKE (101B), 3 m SPRINGBOARD  ===================== */
  var DV_SC = 0.45, DYS = 283, DBY = DYS - 316, BEND_X = 205, BOARD_X0 = 60, FULC = 110;   // 3 m above the water; the board is drawn shorter than the real one
  function tipY(bd) { return DBY + 22 * bd; }
  function dive() {
    var ft = { ftN: 38, ftF: 38 };
    function onBoard(bd, hipY, t, o) {
      var ty = tipY(bd) - 3.5, an = { x: 196, y: ty }, af = { x: 192, y: ty };
      return fig({ x: 193, y: hipY }, t, 0, an, af, null, null, m({ bd: bd }, o));
    }
    var D0 = onBoard(0, tipY(0) - 3.5 - 87.5, 0, m({ su: 150, sl: 152, fu: 150, fl: 152, hsN: 'relaxed', hsF: 'relaxed', ftN: 85, ftF: 85 }));
    var D1 = onBoard(1, tipY(1) - 3.5 - 70, 14, m({ su: -45, sl: -40, fu: -45, fl: -40, hsN: 'relaxed', hsF: 'relaxed', ftN: 85, ftF: 85 }));
    var D2 = onBoard(-0.4, tipY(-0.4) - 3.5 - 87, 2, m({ su: 135, sl: 138, fu: 135, fl: 138, hsN: 'relaxed', hsF: 'relaxed', ftN: 40, ftF: 40, bd: -0.4 }));
    function pose(hip, t, phi, arms, o) {
      var tu = -t + phi;
      return m({ x: hip.x, y: hip.y, t: t, h: 0, tu: tu, tl: tu, bu: tu, bl: tu, ftN: tu + 40, ftF: tu + 40, bd: 0, hsN: 'blade', hsF: 'blade' }, arms, o);
    }
    var up = { su: 150, sl: 152, fu: 150, fl: 152 };
    var D3 = pose({ x: 198, y: DBY - 112 }, 6, 0, up);
    var D4 = pose({ x: 208, y: DBY - 146 }, 30, 40, { su: 140, sl: 130, fu: 140, fl: 130 });
    // the pike: torso forward and down, legs straight and together pointing down, hands reach for the toes
    var t5 = 135, phi5 = 130, hip5 = { x: 226, y: DBY - 158 }, tu5 = -t5 + phi5, an5 = P(hip5, 88, tu5);
    var D5 = pose(hip5, t5, phi5, {}, { hsN: 'open', hsF: 'open' });
    var arm5 = fig(hip5, t5, 8, null, null, { x: an5.x + 3, y: an5.y - 12 }, { x: an5.x + 1, y: an5.y - 14 }, {});
    D5 = m(D5, { su: arm5.su, sl: arm5.sl, fu: arm5.fu, fl: arm5.fl, h: 10 });
    var D6 = pose({ x: 242, y: DBY - 112 }, 155, 80, { su: 35, sl: 35, fu: 35, fl: 35 }, { h: 8 });
    var D7 = pose({ x: 258, y: DBY - 30 }, 172, 25, { su: 14, sl: 8, fu: 14, fl: 8 });
    var D8 = pose({ x: 270, y: DYS - 116 }, 180, 0, { su: 0, sl: 0, fu: 0, fl: 0 });
    var D9 = m(D8, { y: DYS - 30 }), D10 = m(D8, { y: DYS + 52 }), D11 = m(D8, { y: DYS + 92 });
    var CAM = [0, 0, 0, 0, 0, 0, 50, 110, 150, 160, 160, 160, 160];            // the picture follows the diver down: figure and scenery move up together
    var out = [{ d: 800, p: D0, c: cap('起始姿勢：站在板端，身體挺直、頭正、雙臂伸直', 'Start: stand tall at the end of the board, body straight, head up, arms straight') },
      { d: 450, p: D1, c: cap('壓板：屈膝壓下跳板，雙臂向後擺', 'Press the board: bend the knees so the board dips, arms swing back') },
      { d: 190, p: D2, c: cap('起跳：雙腳同時蹬板，跳板彈起，雙臂上擺，起跳要高要穩', 'Take-off: both feet drive off as the board springs up and the arms swing up — high and balanced') },
      { d: 260, p: D3 },
      { d: 190, p: D4 },
      { d: 300, p: D5, c: cap('屈體：身體在髖部折起，雙腿伸直併攏、腳尖伸直，雙手摸腳尖', 'Pike: fold at the hips with the legs straight and together, toes pointed, and reach for the toes') },
      { d: 240, p: D6, c: cap('打開：身體展開，雙臂前伸到頭上', 'Open: the body unfolds and the arms stretch out beyond the head') },
      { d: 200, p: D7 },
      { d: 160, p: D8, c: cap('入水：身體垂直、手先入水、雙腳併攏、腳尖伸直', 'Entry: vertical, hands first, feet together, toes pointed') },
      { d: 160, p: D9 }, { d: 200, p: D10 }, { d: 300, p: D11, c: cap('整個身體都入水，這一跳才算完成', 'The dive is finished once the whole body is under the water') },
      { d: 400, p: D11 }];
    return out.map(function (f, i) { f.p = m(f.p, { cam: CAM[i], y: f.p.y - CAM[i] }); return f; });
  }

  /* =====================  7. WATER POLO: THE EGGBEATER AND THE SHOT  ===================== */
  var WP_YS = 150, WP_HX = 110, GOAL_X = 430, BALL_R = 11;       // ball 0.22 m across (circumference 0.65 - 0.71 m, rules 21.2.4 / 21.2.5)
  var WP_N = 30;
  var WP_KEYS = [   // frame, hip height below the surface, torso lean, then the throwing (near) arm
    { k: 0,  hy: 46, t: -6, su: 75, sl: 88, bm: 0, hs: 'open' },
    { k: 5,  hy: 46, t: -6, su: 75, sl: 88, bm: 0, hs: 'open' },
    { k: 8,  hy: 30, t: -8, su: 55, sl: 125, bm: 1, hs: 'grip' },
    { k: 9,  hy: 20, t: -10, su: 20, sl: 120, bm: 1, hs: 'grip' },
    { k: 10, hy: 19, t: -11, su: -45, sl: 60, bm: 1, hs: 'grip' },
    { k: 11, hy: 21, t: -12, su: -85, sl: -135, bm: 1, hs: 'grip' },
    { k: 12, hy: 24, t: -12, su: -90, sl: -188, bm: 1, hs: 'grip' },
    { k: 15, hy: 22, t: -14, su: -90, sl: -192, bm: 1, hs: 'grip' },
    { k: 16, hy: 23, t: -8, su: -176, sl: -190, bm: 1, hs: 'grip' },
    { k: 17, hy: 24, t: -2, su: -260, sl: -210, bm: 1, hs: 'grip' },
    { k: 18, hy: 26, t: 6, su: -220, sl: -210, bm: 2, bf: 0, hs: 'grip', wN: 30 },
    { k: 25, hy: 30, t: 6, su: -290, sl: -300, bm: 2, bf: 1, hs: 'relaxed', wN: 0 },
    { k: 29, hy: 46, t: -6, su: -340, sl: -335, bm: 2, bf: 1, hs: 'relaxed', wN: 0 },
    { k: 30, hy: 46, t: -6, su: -285, sl: -272, bm: 2, bf: 1, hs: 'open', wN: 0 }
  ];
  function wpAt(k) {                                   // interpolate the key list at frame k (a number)
    var a = WP_KEYS[0], b = WP_KEYS[WP_KEYS.length - 1], i, o = {}, key;
    for (i = 1; i < WP_KEYS.length; i++) if (k <= WP_KEYS[i].k) { a = WP_KEYS[i - 1]; b = WP_KEYS[i]; break; }
    var f = b.k === a.k ? 0 : cl((k - a.k) / (b.k - a.k), 0, 1);
    ['hy', 't', 'su', 'sl', 'wN', 'bf'].forEach(function (n) { var va = a[n] === undefined ? 0 : a[n], vb = b[n] === undefined ? 0 : b[n]; o[n] = va + (vb - va) * f; });
    o.bm = f < 0.5 ? a.bm : b.bm; o.hs = f < 0.5 ? a.hs : b.hs;
    if (a.bm === 2 && b.bm === 2) o.bf = a.bf + (b.bf - a.bf) * f;
    return o;
  }
  function wpPose(k) {
    var q = wpAt(k), ph = 2 * Math.PI * k / 8, rise = (46 - q.hy) / 24;                 // the legs work harder as the body rises
    var sw = 28 + 6 * rise, tuN = 84 + 6 * Math.cos(ph), tuF = 86 + 6 * Math.cos(ph + Math.PI);
    var tlN = tuN - (88 + sw * Math.sin(ph)), tlF = tuF - (88 - sw * Math.sin(ph));
    var sculF = 8 * Math.sin(2 * ph);
    return { x: WP_HX, y: WP_YS + q.hy, t: q.t, h: 0, su: q.su, sl: q.sl, fu: 62 + sculF, fl: 92 - sculF * 1.5,
      tu: tuN, tl: tlN, bu: tuF, bl: tlF, ftN: tlN + 120, ftF: tlF + 120,
      hsN: q.hs, hsF: 'open', wN: q.wN, wF: 10, bm: q.bm, bf: q.bf };
  }
  var WP_REL = (function () {                                  // where the ball leaves the hand (world units), from the release pose
    var p = wpPose(18), full = m({ x: 200, y: 150, t: 0, h: 0, su: 8, sl: 14, fu: -8, fl: -2, tu: 3, tl: 0, bu: -3, bl: 0, face: 1 }, p);
    var J = w.KTFigure.solve(full, { groundY: 214, scale: 1, cx: 0 });
    return { x: J.hN.x, y: J.hN.y - 8 };
  })();
  function polo() {
    var F = [], k, caps = {
      0: cap('準備：打「蛋攪器」踢水（雙腿輪流畫圈），上身挺直，球放在身前水面', 'Ready: eggbeater (the legs circle in turn) to hold yourself up, body upright, the ball in front on the water'),
      5: cap('手從球下面撈起球，五指與手掌都托住它', 'Scoop the ball from underneath, with the palm and all five fingertips on it'),
      10: cap('腿用力一蹬把身體抬高，肩膀和球都離開水面', 'The legs drive harder and lift you so the shoulders and the ball clear the water'),
      13: cap('引臂：手肘露出水面，球在頭後；眼睛看著球門，另一手在身前划水保持平衡', 'Cock: elbow out of the water, ball behind the head; eyes on the goal while the other hand sculls in front for balance'),
      17: cap('擲球：從肩膀發力，轉動身體，手肘不要比手先出去', 'Throw: power from the shoulder with a body turn — the elbow does not lead the hand'),
      19: cap('出手：球從指尖滾出，手腕一抖', 'Release: the ball rolls off the fingertips with a flick of the wrist'),
      24: cap('收尾：手臂停在身前，繼續打蛋攪器，準備下一個動作', 'Finish with the arm in front and keep eggbeatering, ready for what comes next')
    };
    for (k = 0; k < WP_N; k++) F.push({ d: 100, e: 'lin', p: wpPose(k), c: caps[k] });
    F.push({ d: 1, e: 'lin', p: wpPose(WP_N) });
    return F;
  }
  function poloProps(J, c, cx) {
    var M = mapper(c, cx), p = c.pose, back = '', fr = '', i, sc = M.sc;
    var wt = water(M, c, WP_YS, 0, 420, 262, { noStreaks: true });
    // the goal: post and crossbar 0.9 m above the water (about 95 units), the net behind it; seen from the side so the far post hides behind the near one
    var gx = M.sx(GOAL_X), top = M.sy(WP_YS - 95), wy = M.sy(WP_YS);
    back += S.line({ x: gx, y: wy + 28 * sc }, { x: gx, y: top }, '#FFFFFF', 3.4, ' stroke-opacity="1"') + S.line({ x: gx, y: wy + 28 * sc }, { x: gx, y: top }, '#8A93A6', 0.9);
    back += S.line({ x: gx, y: top }, { x: gx + 30 * sc, y: top + 6 * sc }, '#8A93A6', 1.4);
    for (i = 1; i < 6; i++) back += S.line({ x: gx + i * 6 * sc, y: top + 2 * sc + i * 1.1 * sc }, { x: gx + i * 6 * sc, y: wy }, '#C5CAD6', 0.8);
    back += S.line({ x: gx + 30 * sc, y: top + 6 * sc }, { x: gx + 30 * sc, y: wy }, '#C5CAD6', 0.8);
    var hud = S.text(gx + 4, top - 6, '0.9 m', { size: 9, weight: 600, fill: '#5D6475', anchor: 'middle' });
    // the ball
    var bm = Math.round(p.bm || 0), pos, bf = cl(p.bf || 0, 0, 1);
    if (bm === 0) pos = { x: M.sx(WP_HX + 66), y: M.sy(WP_YS - 6) };
    else if (bm === 1) pos = { x: J.hN.x, y: J.hN.y - 10 * sc };
    else {
      var R = { x: M.sx(WP_REL.x), y: M.sy(WP_REL.y) }, G = { x: M.sx(GOAL_X + 14), y: M.sy(WP_YS - 56) };
      pos = { x: R.x + (G.x - R.x) * bf, y: R.y + (G.y - R.y) * bf - 26 * sc * Math.sin(Math.PI * bf) };
    }
    var behind = bm === 2 && bf > 0.97;
    var ball = S.circle(pos, BALL_R * sc, '#F2C230', '#8A6A12', 1.4) + S.line({ x: pos.x - BALL_R * sc * 0.8, y: pos.y }, { x: pos.x + BALL_R * sc * 0.8, y: pos.y }, '#8A6A12', 0.7);
    fr += ball;
    return { back: back + (bm === 0 ? '' : ''), front: fr + wt.front, hud: hud };
  }

  /* ---------- the clips ---------- */
  function makeClip(s, view, level, lang) {
    var id = s.id, cx = 210;
    if (id === 'freestyle' || id === 'backstroke') {
      var back = id === 'backstroke', F = back ? backClip() : crawlClip();
      return {
        scale: 1.15, groundY: 212, cx: cx, ground: false, ticks: false, advance: 100, labelAt: [340, 34], still: 0.05, frames: F,
        base: { x: back ? BS_HX : FS_HX, y: back ? BS_HY : FS_HY, t: back ? -90 : 88, h: 10, face: back ? -1 : 1, hsN: 'blade', hsF: 'blade', wN: 0, wF: 0, luN: 1, luF: 1, laN: 1, laF: 1 },
        props: function (J, c) {
          var M = mapper(c, cx), ys = back ? YS - 2 : YS, wt = water(M, c, ys, 0, 420, 262);
          return { back: wt.back + rope(M, c, ys - 24, 0, 420), front: wt.front, hud: '' };
        }
      };
    }
    if (id === 'breaststroke' || id === 'butterfly') {
      var fly = id === 'butterfly';
      return {
        scale: 1.15, groundY: 212, cx: cx, ground: false, ticks: false, advance: fly ? 95 : 75, labelAt: [340, 34], still: 0.05, frames: fly ? flyClip() : breastClip(),
        base: { x: 212, y: 150, t: 88, h: 12, hsN: 'blade', hsF: 'blade', wN: 0, wF: 0, luN: 1, luF: 1, laN: 1, laF: 1 },
        props: function (J, c) {
          var M = mapper(c, cx), wt = water(M, c, YS, 0, 420, 262);
          return { back: wt.back + rope(M, c, YS - 24, 0, 420), front: wt.front, hud: '' };
        }
      };
    }
    if (id === 'start') {
      return {
        scale: ST_SC, groundY: 235, cx: cx, ground: false, ticks: false, advance: 0, labelAt: [340, 34], still: 0.3, frames: startClip(),
        base: { x: WALL, y: TOP - 90, t: 0, h: 0, hsN: 'relaxed', hsF: 'relaxed', wN: 0, wF: 0, luN: 1, luF: 1, laN: 1, laF: 1 },
        props: function (J, c) {
          var M = mapper(c, cx), wt = water(M, c, YS5, 0, 420, 262, { noStreaks: true }), back = '', deck = YS5 - 30;
          back += S.line({ x: 0, y: M.sy(deck) }, { x: M.sx(WALL), y: M.sy(deck) }, C.ink, 2.2);                     // the pool deck
          back += S.line({ x: M.sx(WALL), y: M.sy(deck) }, { x: M.sx(WALL), y: 262 }, '#5D6475', 2.2);               // the end wall
          back += S.poly([{ x: M.sx(WALL - 62), y: M.sy(deck) }, { x: M.sx(WALL - 62), y: M.sy(TOP) }, { x: M.sx(WALL + 3), y: M.sy(TOP) }, { x: M.sx(WALL + 3), y: M.sy(deck) }], '#5D6475', 1.6, '#D8DCE4');   // the starting block
          back += S.line({ x: M.sx(WALL - 62), y: M.sy(TOP) }, { x: M.sx(WALL + 3), y: M.sy(TOP) }, '#3A3F4E', 2.4);
          var hud = S.text(M.sx(WALL) + 6, M.sy(YS5) + 14, 'platform: 0.5–0.75 m above the water', { size: 8.5, weight: 600, fill: '#5D6475', anchor: 'start' });
          back += S.line({ x: M.sx(WALL - 74), y: M.sy(TOP) }, { x: M.sx(WALL - 74), y: M.sy(YS5) }, '#5D6475', 0.9);
          back += S.line({ x: M.sx(WALL - 78), y: M.sy(TOP) }, { x: M.sx(WALL - 70), y: M.sy(TOP) }, '#5D6475', 0.9) + S.line({ x: M.sx(WALL - 78), y: M.sy(YS5) }, { x: M.sx(WALL - 70), y: M.sy(YS5) }, '#5D6475', 0.9);
          return { back: back, front: wt.front, hud: hud };
        }
      };
    }
    if (id === 'dive') {
      return {
        scale: DV_SC, groundY: 214, cx: BEND_X, ground: false, ticks: false, advance: 0, labelAt: [340, 34], still: 0.3, frames: dive(),
        base: { x: 193, y: DBY - 90, t: 0, h: 0, bd: 0, cam: 0, hsN: 'relaxed', hsF: 'relaxed', wN: 0, wF: 0, luN: 1, luF: 1, laN: 1, laF: 1 },
        props: function (J, c) {
          var cam = c.pose.cam || 0, M0 = mapper(c, BEND_X), M = { sc: M0.sc, sx: M0.sx, sy: function (y) { return M0.sy(y - cam); } };
          var wt = water(M, c, DYS, 0, 420, 262, { noStreaks: true }), back = '', pts = [], i, bd = c.pose.bd || 0, D = 22 * bd;
          for (i = 0; i <= 14; i++) { var x = BOARD_X0 + (BEND_X - BOARD_X0) * i / 14, u = Math.max(0, (x - FULC) / (BEND_X - FULC)); pts.push({ x: M.sx(x), y: M.sy(DBY + D * u * u) }); }
          back += S.line({ x: M.sx(BOARD_X0 + 8), y: M.sy(DBY) }, { x: M.sx(BOARD_X0 + 8), y: M.sy(DYS) }, '#8A93A6', 4);                       // the tower
          back += S.poly([{ x: M.sx(FULC - 8), y: M.sy(DBY + 14) }, { x: M.sx(FULC), y: M.sy(DBY + 1) }, { x: M.sx(FULC + 8), y: M.sy(DBY + 14) }], '#5D6475', 1.2, '#C9C7C0');
          back += S.poly(pts, '#3A3F4E', 3.6) + S.poly(pts, '#E7C26A', 1.8);                                                                     // the springboard
          back += S.line({ x: M.sx(BOARD_X0 - 26), y: M.sy(DBY) }, { x: M.sx(BOARD_X0 - 26), y: M.sy(DYS) }, '#5D6475', 0.9, ' stroke-dasharray="3 3"');
          var hud = S.text(M.sx(BOARD_X0 - 30), (M.sy(DBY) + M.sy(DYS)) / 2, '3 m', { size: 10, weight: 700, fill: '#5D6475', anchor: 'end' });
          return { back: back, front: wt.front, hud: hud };
        }
      };
    }
    if (id === 'waterpolo') {
      return {
        scale: 0.8, groundY: 214, cx: cx, ground: false, ticks: false, advance: 0, labelAt: [340, 34], still: 0.3, frames: polo(),
        base: { x: WP_HX, y: WP_YS + 46, t: -6, h: 0, bm: 0, bf: 0, hsN: 'open', hsF: 'open', wN: 0, wF: 10, luN: 1, luF: 1, laN: 1, laF: 1 },
        props: function (J, c) { return poloProps(J, c, cx); }
      };
    }
    return { scale: 0.8, frames: [{ d: 400, p: {} }, { d: 400, p: {} }] };
  }

  /* ---------- the seven lessons ---------- */
  var LIST = [
    { id: 'freestyle', n: 1, zh: '自由式（捷泳）', py: 'Front Crawl', en: 'Freestyle',
      type: { zh: '游泳 · 自由式', en: 'Swim · freestyle' }, muscles: { zh: '肩、背、核心、腿', en: 'Shoulders, back, core, legs' },
      equip: { zh: '泳池、泳鏡、泳帽', en: 'Pool, goggles, swim cap' }, dose: { zh: '8 × 25 公尺，每趟休息 20 秒', en: '8 × 25 m with 20 s rest' },
      tags: { zh: ['兩臂輪流划', '轉頭換氣'], en: ['The arms take turns', 'Turn the head to breathe'] },
      note: { zh: '伸臂 · 抓水 · 划水 · 回手 · 換氣', en: 'REACH · CATCH · PULL · RECOVER · BREATHE' },
      how: { zh: '臉朝下俯臥在水面，身體盡量拉長、放平，頭與脊椎成一直線。一隻手在頭前方、手指先入水，手肘略彎，不要伸太遠；接著手指朝下、手掌朝後，手肘高、前臂垂直去「抓水」，再把水往後推，讓身體越過手往前，推到大腿旁。回手時手肘先出水，前臂和手放鬆，貼近水面往前送。一隻手入水時另一隻手正好離水，動作不停。打水要小而快、由髖部帶動，腳尖伸直、腳踝放鬆。換氣：一臂在前、另一臂在大腿時，轉頭到一側吸氣，一隻耳朵留在水中；臉回水中就吐氣。',
        en: 'Lie face-down and stretch out long and flat, the head in line with the spine. One hand slips in ahead of the head, fingertips first with the elbow slightly bent — don\'t overreach. Then "catch" the water: fingertips down, palm back, elbow high and the forearm near vertical. Press the water back so the body travels past the hand, and finish beside the thigh. On the way forward the elbow leaves first and the forearm and hand hang relaxed, skimming just above the surface. One hand enters as the other leaves, so the arms never stop. Kick small and quick from the hips, toes pointed, ankles loose. To breathe, turn the head to one side when one arm is forward and the other is at the thigh, keeping one ear in the water; breathe out as the face goes back in.' },
      mistakes: { zh: '抬頭換氣（腿會下沉）；入水伸太遠；手在水下畫「S」形或只往後拉手；打水太用力；一邊換氣、只會一側。', en: 'Lifting the head to breathe (the legs sink); overreaching on entry; pulling the hand in an S-shape or just dragging it backwards instead of moving the body past it; kicking too hard; only ever breathing to one side.' },
      practice: { zh: '先扶浮板只打水，再加上手臂；每次游 25 公尺，專心練一個重點（例如只練換氣）。左右兩邊都練換氣。', en: 'Kick with a float first, then add the arms; swim 25 m at a time and work on one point only (for example just the breathing). Practise breathing to both sides.' },
      use: { zh: '自由式比賽中規則允許任何泳姿（規則 5.1），本課教的是大家最常用的捷泳；比賽中除了出發與轉身後，身體必須有一部分露出水面，且最多只能潛泳 15 公尺（5.3）。', en: 'A freestyle race lets you swim any style (rule 5.1); this lesson teaches front crawl. Some part of the body must stay at the surface, except for the turn and up to 15 m after the start and each turn (rule 5.3).' },
      bars: [['耐力', 'Endurance', 90], ['協調', 'Coordination', 85], ['核心', 'Core', 80], ['換氣', 'Breathing', 82]] },

    { id: 'backstroke', n: 2, zh: '仰式', py: 'Backstroke', en: 'Backstroke',
      type: { zh: '游泳 · 仰式', en: 'Swim · backstroke' }, muscles: { zh: '肩、背、核心、髖', en: 'Shoulders, back, core, hips' },
      equip: { zh: '泳池、泳帽（可加泳鏡）', en: 'Pool, swim cap (goggles optional)' }, dose: { zh: '8 × 25 公尺，每趟休息 20 秒', en: '8 × 25 m with 20 s rest' },
      tags: { zh: ['平躺、頭不動', '兩臂不停'], en: ['Flat on the back, head still', 'The arms never stop'] },
      note: { zh: '平躺 · 小指入水 · 伸直回手 · 髖部打水', en: 'FLAT · LITTLE FINGER IN · STRAIGHT RECOVERY' },
      how: { zh: '仰臥在水面，肩與髖在同一水平，頭保持中立、眼睛看天花板。手臂提供大部分推進力：手臂伸直過頭，離水時拇指先出，過臉旁時手掌轉向外側，小指先入水；入水後手臂彎曲，往下、往後推水，一直推到大腿旁。一隻手入水時另一隻手離水，兩臂不停。腿靠近、伸直但不鎖死、腳尖伸直，從髖部打水，不是從膝蓋。嘴巴一直在水面上，可以穩定呼吸。',
        en: 'Lie on your back with the shoulders and hips level, the head neutral and the eyes looking up. The arms give most of the power: the straight arm leaves the water thumb first, swings overhead and turns as it passes the face so the little finger goes in first. Under water the arm bends and presses down and back to the thigh. One arm enters as the other leaves, so the arms never stop. Keep the legs close together, straight but not locked, toes pointed, and kick from the hips, not the knees. The mouth stays out of the water, so you can breathe steadily.' },
      mistakes: { zh: '頭往後仰或看腳（肩或腿會下沉）；從膝蓋打水；兩臂停住或同時動；身體滾轉到 90° 以上（比賽規則不允許）。', en: 'Tilting the head back or looking at the feet (the shoulders or legs sink); kicking from the knees; pausing an arm or moving both together; rolling 90 degrees or more onto the side (not allowed in a race).' },
      practice: { zh: '先仰臥打水，雙手放在大腿旁，感覺身體平穩；再加單臂划水，最後才兩臂連續，每次 25 公尺。', en: 'Kick on your back with the hands by your thighs to feel steady; add one-arm strokes, then the full stroke, in 25 m swims.' },
      use: { zh: '仰式比賽是在水中出發（兩手抓住出發握把，規則 6.1），整個比賽都要仰泳，身體可以滾轉，但不到 90°（6.2），到達終點時也必須仰著觸壁（6.5）。', en: 'Backstroke races start in the water with both hands on the starting grips (rule 6.1). You must stay on your back for the whole race; a roll of less than 90 degrees is allowed (rule 6.2), and you must touch the wall on your back at the finish (rule 6.5).' },
      bars: [['背部力量', 'Back strength', 85], ['平衡', 'Balance', 88], ['協調', 'Coordination', 84], ['核心', 'Core', 80]] },

    { id: 'breaststroke', n: 3, zh: '蛙式', py: 'Breaststroke', en: 'Breaststroke',
      type: { zh: '游泳 · 蛙式', en: 'Swim · breaststroke' }, muscles: { zh: '胸、肩、大腿內側、臀', en: 'Chest, shoulders, inner thighs, hips' },
      equip: { zh: '泳池、泳鏡、泳帽', en: 'Pool, goggles, swim cap' }, dose: { zh: '8 × 25 公尺，每趟休息 30 秒', en: '8 × 25 m with 30 s rest' },
      tags: { zh: ['手腳同時動', '拉、呼吸、蹬、滑行'], en: ['Arms and legs move together', 'Pull, breathe, kick, glide'] },
      note: { zh: '雙手同時 · 抬頭換氣 · 蹬腿 · 滑行', en: 'BOTH ARMS TOGETHER · BREATHE · KICK · GLIDE' },
      how: { zh: '身體平放在水面，雙臂伸直在前。先雙手同時向外、向下分開，手肘抬高，再往內收到下巴下方——手不可以划過髖部連線（規則 7.4）。雙手收回時抬頭吸氣；當手臂往前伸出時，頭回到水中並吐氣。雙腳在手拉水時往臀部收，手往前伸時用力往外後方蹬，腳尖向外翻，雙腿同時動作（7.6），蹬完併攏、腳尖伸直，然後滑行一下。順序永遠是：一次手、一次腿。',
        en: 'Lie flat with the arms stretched forward. Both hands part together, out and down with the elbows high, then draw in under the chin — the hands may not go back past the hip line (rule 7.4). The head lifts to breathe as the hands come in; as the arms shoot forward the head goes back down and you breathe out. While the hands pull, the heels draw up towards the seat; as the arms reach forward the feet kick out and back, turned outwards, both legs together (rule 7.6); then snap the legs together, point the toes and glide a moment. The order is always one arm stroke, then one kick.' },
      mistakes: { zh: '頭抬太低吸不到氣，或太高增加阻力；雙腿下沉；兩腿不同時動（剪刀腿）；手划過髖部。', en: 'Lifting the head too little to breathe, or so high that it adds drag; letting the legs drop; alternating the legs (a scissor kick); pulling the hands back past the hips.' },
      practice: { zh: '先分開練：只做手臂、只做腿，每個動作之間停一下，再慢慢連起來；每次 25 公尺。', en: 'Practise the parts separately — arms only, then legs only, with a pause between each — then join them up slowly; swim 25 m at a time.' },
      use: { zh: '蛙式規則最多：雙手雙腳都要同時動、身體要在胸前，一個划手配一個蹬腿（7.3）；每個完整動作週期頭都要露出水面（7.5）；觸壁要用雙手分開、同時觸壁（7.7）。', en: 'Breaststroke has the most rules: arms and legs move together, the body stays on the breast, one arm stroke then one kick (rule 7.3); some part of the head must break the surface in every cycle (7.5); and the wall is touched with both hands separated at the same time (7.7).' },
      bars: [['節奏', 'Timing', 92], ['髖與膝靈活度', 'Hip and knee mobility', 85], ['耐力', 'Endurance', 80], ['協調', 'Coordination', 88]] },

    { id: 'butterfly', n: 4, zh: '蝶式', py: 'Butterfly', en: 'Butterfly',
      type: { zh: '游泳 · 蝶式', en: 'Swim · butterfly' }, muscles: { zh: '肩、胸、背、核心', en: 'Shoulders, chest, back, core' },
      equip: { zh: '泳池、泳鏡、泳帽', en: 'Pool, goggles, swim cap' }, dose: { zh: '6 × 25 公尺，每趟休息 30 秒', en: '6 × 25 m with 30 s rest' },
      tags: { zh: ['一次手臂、兩次打水', '身體像波浪'], en: ['Two kicks to every arm stroke', 'The body moves like a wave'] },
      note: { zh: '波浪身體 · 兩次海豚打水 · 雙臂同時 · 低回手', en: 'BODY WAVE · 2 KICKS · ARMS TOGETHER' },
      how: { zh: '身體像波浪：頭先帶動，接著胸、髖、腳依序起伏，頭保持中立向下。雙手在與肩同寬處入水，手臂伸直。每一次手臂划水打兩次腿：第一次在雙手入水時，第二次在划水結束、雙手離水時。划水時雙手先向外、再向內畫一個半圓，手肘高過手，最後把手掌往後推過髖部。換氣要快：手臂開始水下划水時抬頭吸一口氣，雙手離水前頭就回到水裡。雙臂同時伸直、貼近水面往前擺。',
        en: 'The body moves like a wave: the head leads, then the chest, hips and feet follow, with the head neutral and facing down. Both hands enter about shoulder-width apart with straight arms. Kick twice for every arm stroke: once as the hands go in and once as the pull finishes and the hands leave the water. In the pull the hands sweep out and then in in a half circle with the elbows higher than the hands, and finish by pushing the palms back past the hips. Breathe quickly as the underwater pull starts, and get the head back in before the arms leave the water. Both arms swing forward together, straight and low over the surface.' },
      mistakes: { zh: '手臂畫太大的圓（傷肩）；只用膝蓋打水，讓髖部掉下去；漏掉第二次（出水）打水；換氣太晚、抬頭太高。', en: 'Making huge arm circles (hard on the shoulders); kicking from the knees so the hips sink; missing the second kick as the arms leave the water; breathing late and lifting the head too high.' },
      practice: { zh: '先練海豚打水（臉朝下、雙手前伸，也可側躺），再做單臂蝶式（左、右、左、右），最後才雙臂；每次 25 公尺。', en: 'Practise dolphin kick on its own (face down with the arms forward, or on your side), then one-arm butterfly (left, right, left, right), and only then the full stroke, 25 m at a time.' },
      use: { zh: '蝶式規則：雙臂必須同時在水上向前、同時在水下向後（8.3）；腿的上下動作要同時，不可以用蛙式蹬腿（8.4）；觸壁要用雙手分開、同時觸壁（8.5）。', en: 'Butterfly rules: both arms come forward together over the water and go back together under it (rule 8.3); the leg movements must be together and a breaststroke kick is not allowed (rule 8.4); the wall is touched with both hands separated at the same time (rule 8.5).' },
      bars: [['肩部力量', 'Shoulder strength', 92], ['核心', 'Core', 90], ['節奏', 'Timing', 88], ['耐力', 'Endurance', 82]] },

    { id: 'start', n: 5, zh: '出發跳水', py: 'Racing Start', en: 'Racing Start',
      type: { zh: '游泳 · 出發', en: 'Swim · start' }, muscles: { zh: '腿、臀、核心、肩', en: 'Legs, hips, core, shoulders' },
      equip: { zh: '出發台、深水池（教練在旁）', en: 'Starting block, deep water, a coach watching' }, dose: { zh: '6–8 次，每次之間充分休息', en: '6–8 starts with plenty of rest between' },
      tags: { zh: ['聽到信號才動', '入水成一條線'], en: ['Move only on the signal', 'Enter in one line'] },
      note: { zh: '腳趾扣前緣 · 靜止 · 甩臂 · 蹬 · 流線入水', en: 'TOES OVER EDGE · STILL · THROW · DRIVE' },
      how: { zh: '上台後，至少一隻腳要踩在台前緣（規則 4.1.3），雙腳可以靠近（約 15–30 公分），腳趾扣住前緣。聽到「各就位」後，雙手抓前緣，膝微彎、臀部抬高、頭低下，重心盡量往前，然後完全靜止，等槍響（4.1.4）。槍響時雙臂用力往前甩，雙腿同時蹬台，身體伸成一直線離台；空中雙臂過頭、頭夾在雙臂間、雙腿併攏、腳尖伸直；手先入水，全身沿同一條線穿過去，水花就小。入水後保持流線型並打水，最晚在 15 公尺處頭要露出水面。',
        en: 'Step up with at least one foot on the front of the platform (rule 4.1.3); the feet can sit close together (about 15–30 cm apart) with the toes curled over the front edge. On "take your marks" grip the front edge, bend the knees slightly, lift the hips, drop the head and move your weight as far forward as you can — then hold perfectly still until the signal (rule 4.1.4). On the signal throw the arms forward and push with both legs together, stretching into one line as you leave the block. In the air the arms are overhead with the head between them, the legs together and the toes pointed; the hands go in first and the whole body follows the same line, which keeps the splash small. Stay streamlined and kick under water; the head must break the surface by the 15 m mark.' },
      mistakes: { zh: '信號前就動（可能被取消資格，規則 4.4）；信號後腳趾先離開台面；雙腿沒併攏就入水、水花很大；在台上搖晃或提早掉下水。', en: 'Moving before the signal (you may be disqualified, rule 4.4); lifting the toes off the block after the signal; entering with the legs apart so the splash is big; rocking on the block or falling in early.' },
      practice: { zh: '先在池邊地面練「甩臂加跳」，再到由教練確認水夠深的水域，才從出發台練習；每次都完全靜止再起跳。', en: 'First practise the arm throw and jump on dry land, then start from a block only over water that your coach has checked is deep enough; hold completely still every time before you go.' },
      use: { zh: '奧運泳池出發台高出水面 0.5 至 0.75 公尺（規則 15.8.1）；自由式、蛙式、蝶式和混合式都是從台上跳水出發。', en: 'At the Olympic Games the platform top is 0.5 to 0.75 m above the water (rule 15.8.1); freestyle, breaststroke, butterfly and individual medley races all start with a dive.' },
      bars: [['爆發力', 'Power', 92], ['反應', 'Reaction', 85], ['流線姿勢', 'Streamline', 88], ['專注', 'Focus', 80]] },

    { id: 'dive', n: 6, zh: '向前屈體跳水', py: 'Forward Dive, Pike', en: 'Forward Dive (Pike)',
      type: { zh: '跳水 · 3 公尺板', en: 'Diving · 3 m board' }, muscles: { zh: '腿、核心、髖部柔軟度', en: 'Legs, core, hip flexibility' },
      equip: { zh: '跳板、深水池、教練與救生員', en: 'Springboard, deep pool, a coach and a lifeguard' }, dose: { zh: '先從 1 公尺板練，每次 4–6 跳', en: '4–6 dives, learned first from the 1 m board' },
      tags: { zh: ['入水要垂直', '腳尖伸直、雙腿併攏'], en: ['Enter vertically', 'Toes pointed, legs together'] },
      note: { zh: '站直 · 壓板 · 起跳 · 屈體 · 展開 · 垂直入水', en: 'PRESS · TAKE OFF · PIKE · OPEN · VERTICAL' },
      how: { zh: '編號 101B：1 = 向前組，0 = 沒有飛身動作，1 = 半個翻騰，B = 屈體（跳水技術規則 D 1.5）。起始姿勢：站在板端，身體挺直、頭正、雙臂伸直（D 8.2.2）。壓板：屈膝讓跳板下沉；起跳：雙腳同時蹬板（D 8.4.2），要高、要穩，從板端起跳（D 8.4.4）。上升到最高點時在髖部折起（屈體）：雙腿伸直併攏、腳尖伸直（D 8.5.8），雙手去摸腳尖。然後身體打開，雙臂伸到頭上、手併攏，雙腳併攏、腳尖伸直，以垂直姿勢手先入水（D 8.6.1、8.6.3）。整個身體入水，這一跳才算完成（D 8.6.7）。',
        en: 'The number 101B: 1 = the front group, 0 = no flying action, 1 = one half somersault, B = pike (Diving Technical Rules D 1.5). Start: stand at the end of the board, body straight, head up, arms straight (D 8.2.2). Press the board by bending the knees, then take off with both feet together (D 8.4.2), high and balanced from the end of the board (D 8.4.4). At the top fold at the hips into the pike: legs straight and together, toes pointed (D 8.5.8), hands reaching for the toes. Then open out, arms stretched beyond the head with the hands together, feet together and toes pointed, and enter vertically, hands first (D 8.6.1, 8.6.3). The dive is complete when the whole body is under the water (D 8.6.7).' },
      mistakes: { zh: '起跳時把頭往下甩（會轉過頭、失去高度）；屈體時膝蓋彎曲；打開太晚、入水時身體不垂直；離板太近、碰到板端（會被扣分）。', en: 'Throwing the head down at take-off (it over-rotates you and loses height); bending the knees in the pike; opening too late so the entry is not vertical; taking off too close to the board or touching its end (the judges deduct).' },
      practice: { zh: '依序練：先在 1 公尺板上做原地站立的跳水（先不加助跑與跳步），熟了才加跳步，最後再練屈體；每一步都要教練在旁，並確認水夠深。', en: 'Build up in order: a standing version from the 1 m board before you add the hurdle (the springy step into the take-off), and the pike last — always with a coach watching and after checking the water is deep enough.' },
      use: { zh: '奧運跳水項目分 3 公尺跳板和 10 公尺跳台（D 2.3）。比賽由 7 位裁判各打 0 至 10 分，看起始姿勢與助跑、起跳、空中和入水（D 5.2.1、D 8.1.1、D 8.1.3）。', en: 'Olympic diving is from the 3 m springboard and the 10 m platform (D 2.3). Seven judges each give 0 to 10 points for the start and approach, the take-off, the flight and the entry (D 5.2.1, D 8.1.1, D 8.1.3).' },
      bars: [['空中感', 'Air sense', 90], ['核心', 'Core', 88], ['髖部柔軟度', 'Hip flexibility', 85], ['勇氣', 'Courage', 90]] },

    { id: 'waterpolo', n: 7, zh: '蛋攪器與射門', py: 'Eggbeater and Shot', en: 'Eggbeater and Shot',
      type: { zh: '水球 · 基本技術', en: 'Water polo · basics' }, muscles: { zh: '腿、核心、肩、手臂', en: 'Legs, core, shoulders, arm' },
      equip: { zh: '水球、水球門、泳池（深到腳碰不到底）', en: 'Water polo ball, goal, a pool deep enough that you cannot touch the bottom' }, dose: { zh: '蛋攪器 3 × 30 秒；射門 3 組 × 6 球', en: 'Eggbeater 3 × 30 s; shots 3 sets × 6' },
      tags: { zh: ['腿托住身體、雙手自由', '肩膀露出水面'], en: ['The legs hold you up, the hands are free', 'Shoulders out of the water'] },
      note: { zh: '蛋攪器 · 從下方撈球 · 引臂 · 肩發力 · 指尖出球', en: 'EGGBEATER · SCOOP · COCK · THROW · RELEASE' },
      how: { zh: '蛋攪器：雙腿輪流向內畫圈，大腿與上身約成 90°、像坐在椅子上，腳掌勾起（不是繃直），雙腿不會互碰，雙手因此可以自由接球、傳球或防守。射門：先用蛋攪器把自己撐高，讓肩膀露出水面。手從球的下方撈起球，手掌和五根手指都托著球。側身對球門，手肘露出水面、球在頭後，眼睛看球門而不是看球；另一隻手在身前輕輕划水保持平衡。從肩膀發力、轉動身體往前擲，手肘不要比手先出去；讓球從指尖滾出，手腕一抖。最後手臂停在身前。',
        en: 'Eggbeater: the legs circle in turn, each one sweeping inwards, the thighs about 90 degrees to the body as if sitting on a chair, the feet flexed rather than pointed, the legs never touching — which leaves both hands free to catch, pass or defend. The shot: use the eggbeater to lift yourself so the shoulders clear the water. Scoop the ball from underneath with the palm and all five fingertips. Turn side-on to the goal with the elbow out of the water and the ball behind the head, eyes on the goal and not on the ball, while the other hand sculls lightly in front for balance. Throw from the shoulder with a body turn, the elbow not leading the hand; let the ball roll off the fingertips with a flick of the wrist. Finish with the arm in front.' },
      mistakes: { zh: '傳球或射門時改用蛙式或剪刀腿（身體會上下晃）；腳尖繃直而不是勾起；兩腿碰在一起；從球的上方抓球；手肘拖過水面或搶在手前面；眼睛看手臂或球。', en: 'Switching to a breaststroke or scissor kick when passing or shooting (the body bobs up and down); pointing the toes instead of flexing the feet; letting the legs touch; picking the ball up from the top; dragging the elbow through the water or letting it lead the hand; watching the arm or the ball.' },
      practice: { zh: '在深水區練蛋攪器，手先划水、再用手肘、再手臂舉出水面，由 10–20 秒慢慢加長；射門時先不加對手，再練傳球後接射門。', en: 'Practise the eggbeater in deep water, first sculling with the hands, then the elbows, then with the arms out of the water, from 10–20 seconds and building up; shoot without a defender first.' },
      use: { zh: '水球每隊場上 7 人（含守門員）；球門寬 3.0 公尺、橫梁離水面 0.9 公尺；球要在 28 秒內射門，球離手並有意射門即算（規則 9.1、9.7）；場上球員不可以踩池底、也不可以雙手同時碰球（守門員在自己的 6 公尺區內除外）（8.2.11）。', en: 'Each team has 7 players in the water, one of them the goalkeeper; the goal is 3.0 m wide with the crossbar 0.9 m above the water; a team must shoot within 28 seconds, and a shot counts once the ball leaves the hand with the intention to score (rules 9.1, 9.7); field players may not touch the pool floor or touch the ball with two hands at once (a goalkeeper inside their own 6 m area excepted) (rule 8.2.11).' },
      bars: [['腿部耐力', 'Leg endurance', 92], ['肩部力量', 'Shoulder strength', 88], ['平衡', 'Balance', 85], ['準確度', 'Accuracy', 80]] }
  ];

  w.AQUATICS = { LIST: LIST, makeClip: makeClip };
})(window);
