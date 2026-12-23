/* Modern pentathlon (Olympic) — 6 lessons: epee en garde and lunge, front crawl, obstacle monkey bars, obstacle finish wall, laser pistol shooting, running (laser run).
 *
 * WHAT THE SPORT IS NOW (confirmed on the UIPM site, uipmworld.org, opened on 18 Dec 2026): riding was replaced by the OBSTACLE discipline.
 *  - UIPM news, 16 Oct 2023, "Los Angeles, here we come: Modern Pentathlon confirmed for LA 2028": the LA28 programme is Obstacle, Fencing, Swimming and Laser Run;
 *    the Obstacle replaces Riding. UIPM "Get started with the new Modern Pentathlon": the four disciplines; the Obstacle was added by the 72nd UIPM Congress, Nov 2022.
 *  - UIPM "Modern Pentathlon set to front up LA 2028" (14 Jul 2025): four days, 15-18 July 2028. UIPM World Cup previews of 2025 and 2026 (Budapest, Cairo): fencing is
 *    knock-out one-minute bouts, the obstacle is a head-to-head 70 m course with eight obstacles, swimming was 200 m freestyle and became 100 m freestyle in 2026 (1:10 =
 *    250 points), the laser run is 600 m legs with shooting stops (five in 2026). UIPM 2026 Congress: the new order puts the Obstacle first, then Fencing, Swimming, Laser Run.
 *    UIPM news 15 Dec 2026: the IOC Executive Board referred modern pentathlon to the Brisbane 2032 comparison phase; LA28 is not affected.
 *
 * SOURCES OPENED (rule numbers are the federation's; technique wording is our own):
 *  - UIPM "Obstacle Laser Run Competition Guidelines", as of 1 January 2026: 70 m course, eight obstacles in order (1 Steps, 2 Big Wheel, 3 Rings, 4 Over-Under-Through, 5 Wheels,
 *    6 Balance Beam, 7 Monkey Bars, 8 Finish Wall); a failed obstacle may be repeated by returning along the outside of it; a laser series is 5 targets, unlimited shots, at most
 *    50 seconds, valid zone 59.5 mm; shooting distance 5 or 10 m; the target centre is 1.40 m (+/-0.05 m) above the floor of the shooting point; a table or bench about 0.7-0.8 m
 *    high; the athlete stands with both feet on the ground, without support, inside the station; the pistol is held and shot with one hand only and the unarmed hand must not support
 *    the armed arm or hand; the pistol must touch the table between every shot; the station area is 1-2 m wide and at least 1.5 m deep. (These guidelines are for the stand-alone
 *    Obstacle Laser Run events, which share the laser-run rules with modern pentathlon; the pentathlon's own competition rules PDFs were too large to open.)
 *  - Northwest Fencing Center "Beginner Epee Guide" (2025): the epee target is the whole body; a double touch (both fencers within 40 ms) scores for both; lunge order: arm extends first,
 *    then the front foot kicks forward while the back leg pushes; the lunge ends with the front leg at a right angle and the back leg straight, both arms extended; recovery: unlock the back
 *    knee, push with the front leg.   FIE "Lunge performance and its determinants" (static.fie.org): head straight, front arm fully extended, point at shoulder level, rear arm thrown down
 *    with an open hand, body erect (no lean), front toe up with the heel about 5 cm off the floor, thigh and shin at right angles with knee and heel in line, rear leg straightens and the
 *    rear sole stays on the floor.   dkp1500 lunge page: the arm is straight before the foot lands.
 *  - swimming.org (Swim England) "Improving front crawl technique": flat, streamlined body, head in line with the spine, water line between eyebrows and hairline, the hips rotate less
 *    than the shoulders, slightly bent elbow on reaching, thumb-first entry, catch then sweep through the water, small steady kick, breathe by turning the head with the shoulders.
 *  - Spartan "climbing wall how to" and "monkey bars tutorial": wall: push off with the dominant foot and reach with the hands, walk the feet up the wall, hook a heel or leg over the top, lie on
 *    the chest and swing the legs over, lower while holding on and land softly; monkey bars: commit early, swing the legs like a pendulum, reach far, dry hands.
 *
 * NOT CONFIRMED / ASSUMPTIONS (marked in the report): obstacle sizes (the guidelines opened give no sizes for the monkey bars or the finish wall; the bar here is drawn about 2.2 m high with
 *  rungs 45 units apart and the wall 1.75 m high with a flat top 80 units wide - illustrative); the pistol is drawn as a simple shape, about 25 cm long; the epee blade is drawn about 90 cm;
 *  the exact angles of the rear arm in the lunge, the front foot (toe up 15 degrees), the feet apart on the shooting station, the running form (the same run cycle as our athletics sprint
 *  lesson, slower), wrist and hand shapes.
 * Scale: 0.0095 m per figure unit.
 */
(function (w) {
  'use strict';
  var KF = w.KTFigure, S = KF.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(zh, en) { return (w.KT && w.KT.pick) ? w.KT.pick(zh, en) : en; }
  function ring(c, r, op) { return op > 0.02 ? S.circle(c, r, 'none', C.red, 1.6, ' opacity="' + (Math.round(op * 100) / 100) + '"') : ''; }
  function legs(n, f) { return { tu: n[0], tl: n[1], bu: f[0], bl: f[1] }; }
  function arms(n, f) { return { su: n[0], sl: n[1], fu: f[0], fl: f[1] }; }
  var DARK = '#3A3F4E', GREY = '#8F95A3', BROWN = '#8A6A3A';
  var GYD = 214;

  /* ======================= 1. EPEE: en garde and lunge ======================= */
  var X0 = 96, BL = 95;                                   // the fencer's hip, the blade length drawn (about 90 cm)
  var LEGS_G = { x: X0, t: 0, h: 0, fN: { x: 38, y: 72 }, fF: { x: -30, y: 72 }, ftN: 90, ftF: 90, kbN: 1, kbF: 1 };
  var GUARD = { su: 32, sl: 78, fu: -50, fl: -165 };
  var FBASE = { x: X0, t: 0, h: 0, fN: { x: 38, y: 72 }, fF: { x: -30, y: 72 }, ftN: 90, ftF: 90, kbN: 1, kbF: 1, su: 32, sl: 78, fu: -50, fl: -165, hsN: 'grip', hsF: 'open', wN: 0, wF: 0, mf: 0, mh: 0, ms: 0, fvis: 1, lunge: 0 };
  function FP() { return m.apply(null, [FBASE].concat([].slice.call(arguments))); }
  // the lunge end: front shin upright, front thigh nearly level, back leg straight, rear arm thrown back and down, hips travelled 38 so the back foot stays where it was
  var LUNGE = { x: X0 + 38, t: 4, fN: { x: 42, y: 56 }, fF: { x: -67, y: 56 }, ftN: 105, ftF: 90, su: 86, sl: 88, fu: -70, fl: -70 };
  function fenceClip() {
    return [
      { d: 1000, p: FP({ ms: 1 }), c: cap('預備姿勢：前腳指向對手，後腳橫向成直角，兩膝彎曲，持劍手在前', 'En garde: front foot points at the opponent, back foot at a right angle, knees bent, weapon hand forward') },
      { d: 600, p: FP({ su: 84, sl: 90, mh: 1, lunge: 0.2 }), c: cap('弓步第一步：持劍的手臂先伸直，劍尖指向對手', 'First move of the lunge: the weapon arm extends first, the point aims at the opponent') },
      { d: 300, p: FP({ x: X0 + 18, su: 86, sl: 90, fN: { x: 40, y: 62 }, fF: { x: -48, y: 68 }, ftN: 105, fu: -60, fl: -90, mf: 1, lunge: 0.6, t: 2 }), e: 'out', c: cap('前腳向前踢出、後腿蹬地，後手往後甩', 'The front foot kicks forward as the back leg pushes; the rear arm swings back') },
      { d: 400, p: FP(LUNGE, { lunge: 1, mf: 1 }), c: cap('弓步完成：前小腿垂直、前膝在腳跟上方，後腿伸直，劍尖約在肩膀高度', 'End of the lunge: front shin upright, knee over the heel, back leg straight, the point about shoulder height') },
      { d: 500, p: FP(LUNGE, { lunge: 1, mf: 1 }), c: cap('身體保持直立，不要往前倒；後腳底留在地上', 'Keep the body upright, no lean forward; the rear sole stays on the floor') },
      { d: 400, p: FP({ x: X0 + 18, su: 70, sl: 84, fu: -62, fl: -100, fN: { x: 44, y: 62 }, fF: { x: -48, y: 66 }, ftN: 100, lunge: 0.5, ms: 1 }), c: cap('收回：先放鬆後膝，再用前腿把身體推回來', 'Recover: unlock the back knee, then push yourself back with the front leg') },
      { d: 800, p: FP({ ms: 1 }), c: cap('回到預備姿勢，準備下一次', 'Back to en garde, ready for the next action') }
    ];
  }
  function fenceProps(J, c) {
    var sc = c.scale, p = c.pose, hnd = J.hN, a = 90 * D2R, back = '', fr = '', g, i;
    // the epee: grip behind the hand, a small guard in front of it, the blade nearly level (it rises 3 degrees)
    var dir = { x: Math.cos(3 * D2R), y: -Math.sin(3 * D2R) };
    var g0 = { x: hnd.x - 8 * sc * dir.x, y: hnd.y - 8 * sc * dir.y }, g1 = { x: hnd.x + 4 * sc * dir.x, y: hnd.y + 4 * sc * dir.y }, tip = { x: hnd.x + BL * sc * dir.x, y: hnd.y + BL * sc * dir.y };
    fr += S.line(g0, g1, '#5D6475', 3.2 * sc) + S.line({ x: g1.x, y: g1.y - 6 * sc }, { x: g1.x, y: g1.y + 6 * sc }, DARK, 2.2) + S.line(g1, tip, '#B7BDC8', 1.6) + S.circle(tip, 1.1, DARK, DARK, 1);
    // the opponent: a plain target figure (not animated) and a dotted line showing the distance
    var ox = 274, oy = c.gy, k = sc;
    back += S.line({ x: ox - 14 * k, y: oy }, { x: ox + 24 * k, y: oy - 4 * k }, DARK, 2) + S.line({ x: ox, y: oy }, { x: ox + 6 * k, y: oy - 84 * k }, '#B9BDC8', 7 * k, ' stroke-linecap="round"');
    back += S.circle({ x: ox + 8 * k, y: oy - 170 * k }, 12 * k, '#EEF1F6', '#B9BDC8', 1.6) + S.line({ x: ox + 8 * k, y: oy - 84 * k }, { x: ox + 8 * k, y: oy - 158 * k }, '#B9BDC8', 14 * k, ' stroke-linecap="round"');
    fr += ring(J.aN, 14, p.mf) + ring(hnd, 12, p.mh) + ring(J.hip, 15, p.ms);
    return { back: back, front: fr, hud: '' };
  }

  /* ======================= 2. FRONT CRAWL (adapted from our aquatics lesson) ======================= */
  var YS = 144, TINT = '#6FB1E8', LINE = '#2F7BD8';
  function mapper(c, cx) { var sc = c.scale, gy = c.gy; return { sx: function (x) { return cx + (x - cx) * sc; }, sy: function (y) { return gy + (y - gy) * sc; }, sc: sc }; }
  function water(M, c, ys, x0, x1, bottom) {
    var y = M.sy(ys), s = c.s || 0, pts = [], i, back = '';
    for (i = 0; i <= 42; i++) { var xx = x0 + (x1 - x0) * i / 42; pts.push({ x: xx, y: y + 1.1 * Math.sin(xx * 0.06 + s * 0.09) }); }
    var poly = pts.concat([{ x: x1, y: bottom }, { x: x0, y: bottom }]), front = S.poly(poly, 'none', 0, TINT, ' fill-opacity="0.30"') + S.poly(pts, LINE, 1.8);
    for (i = 0; i < 9; i++) {
      var px = ((i * 53 + 17 - s * M.sc) % 470 + 470) % 470 - 25, py = y + 14 + (i % 4) * 11 + (i % 3) * 3;
      if (py < bottom - 3) back += S.line({ x: px, y: py }, { x: px + 16 + (i % 3) * 6, y: py }, '#BCD9F2', 1.4);
    }
    return { back: back, front: front };
  }
  function tab(T, ph) {
    ph = ph - Math.floor(ph);
    for (var i = 1; i < T.length; i++) if (ph <= T[i][0]) { var a = T[i - 1], b = T[i], k = (ph - a[0]) / (b[0] - a[0]); return { su: a[1] + (b[1] - a[1]) * k, sl: a[2] + (b[2] - a[2]) * k }; }
    return { su: T[T.length - 1][1], sl: T[T.length - 1][2] };
  }
  function tabU(T, x, drift) { var n = Math.floor(x + 1e-9), r = tab(T, x - n); return { su: r.su + drift * n, sl: r.sl }; }
  function wr(sl, on) { return on ? -cl(sl * 0.5, -25, 25) : 0; }
  function flutter(th, dir) { var u = Math.sin(th), flex = cl(9 + 8 * Math.sin(th + 0.9), 2, 24), tu = dir * (88 + 9 * u); return { u: u, tu: tu, tl: tu - flex }; }
  function kick(thN, dir, extra) { var a = flutter(thN, dir), b = flutter(thN + Math.PI, dir); return m({ tu: a.tu, tl: a.tl, bu: b.tu, bl: b.tl, ftN: a.tl + 40, ftF: b.tl + 40 }, extra); }
  var T_FS = [[0.00, 100, 88], [0.07, 92, 84], [0.17, 60, 20], [0.30, 35, -55], [0.42, -30, -70], [0.52, -80, -92],
    [0.57, -112, -85], [0.68, -170, -40], [0.80, -215, 55], [0.92, -245, 80], [1.00, -260, 88]];
  var FS_N = 24, FS_HX = 212, FS_HY = 150;
  function crawlPose(k) {
    var ph = k / FS_N, A = tabU(T_FS, ph, -360), B = tabU(T_FS, ph + 0.5, -360), th = 2 * Math.PI * 3 * ph;
    var breath = Math.max(0, Math.cos(ph * 2 * Math.PI)) * (ph < 0.2 || ph > 0.8 ? 1 : 0), recN = (ph % 1) >= 0.55, recF = ((ph + 0.5) % 1) >= 0.55;
    return kick(th, -1, { x: FS_HX, y: FS_HY, t: 88, h: 10 - 20 * breath, su: A.su, sl: A.sl, fu: B.su, fl: B.sl, hsN: recN ? 'relaxed' : 'blade', hsF: recF ? 'relaxed' : 'blade', wN: wr(A.sl, recN), wF: wr(B.sl, recF), s: k * 100 / FS_N });
  }
  function swimClip() {
    var F = [], i, caps = {
      0: cap('身體平直、頭和脊椎成一線，眼睛看池底，水線在眉毛和髮際之間', 'Flat, streamlined body, head in line with the spine, eyes down, the water line between eyebrows and hairline'),
      3: cap('打水小而穩，從髖部帶動，腳踝放鬆', 'A small, steady kick from the hips with loose ankles'),
      4: cap('入水：手肘稍微彎、拇指先入水，往前伸', 'Entry: slightly bent elbow, thumb first, reaching forward'),
      8: cap('抓水後向後、向內再向外划', 'After the catch, sweep the hand back, in and then out'),
      12: cap('臀部轉得比肩膀少；推水到大腿旁', 'Hips rotate less than the shoulders; push through to the thigh'),
      16: cap('手臂放鬆地從空中回到前方', 'The arm recovers relaxed through the air'),
      22: cap('換氣：頭跟著肩膀一起轉向一側', 'Breathe: turn the head with the shoulders to one side')
    };
    for (i = 0; i < FS_N; i++) F.push({ d: 75, e: 'lin', p: crawlPose(i), c: caps[i] });
    var last = crawlPose(FS_N); last.s = 100; F.push({ d: 1, e: 'lin', p: last });
    return F;
  }

  /* ======================= 3. OBSTACLE: monkey bars (the camera follows: the rungs slide back) ======================= */
  var BY = -19, RUNG = 45, R0 = 120;                       // bar height world y (about 2.2 m above the floor: assumption), rung spacing, first rung's screen x
  function bar(o) {                                         // phi = swing angle (+ = feet forward), px = where the body hangs from, near/far = hand screen x
    var phi = o.phi * D2R, hip = { x: o.px + 114 * Math.sin(phi), y: BY + 114 * Math.cos(phi) }, k = o.phi;
    return { x: hip.x, y: hip.y, t: -o.phi, h: o.hd == null ? 0 : o.hd, hN: { x: o.nx, y: BY }, hF: { x: o.fx, y: BY },
      tu: k, tl: k - 10, bu: k, bl: k - 10, ftN: k - 10 + 30, ftF: k - 10 + 30, hsN: 'grip', hsF: 'grip', wN: 0, wF: 0, s: o.s || 0, mh: o.mh || 0, ms: o.ms || 0, mf: 0 };
  }
  function barClip() {
    return [
      { d: 900, p: bar({ phi: 0, px: R0, nx: R0 + 4, fx: R0 - 4, s: 0, mh: 1 }), c: cap('抓住橫桿：手臂伸長，雙手握緊，身體放鬆下垂', 'Grab the bar: arms long, a firm grip, body hanging loose') },
      { d: 600, p: bar({ phi: -18, px: R0, nx: R0 + 4, fx: R0 - 4, s: 0, ms: 1 }), c: cap('先向後擺，把雙腿當成鐘擺', 'Swing back first, using the legs like a pendulum') },
      { d: 600, p: bar({ phi: 22, px: R0 - 4, nx: R0 + RUNG, fx: R0 - 4, s: 0, mh: 1 }), c: cap('向前擺的時候，一隻手伸向下一根橫桿，伸得遠一點', 'Swinging forward, one hand reaches for the next rung, reaching far') },
      { d: 500, p: bar({ phi: 14, px: R0 + RUNG * 0.25, nx: R0 + RUNG - 12, fx: R0 - 12, s: 12 }), c: cap('這隻手抓牢後，身體跟著向前', 'When that hand is firm, the body travels forward') },
      { d: 600, p: bar({ phi: 6, px: R0 + RUNG * 0.5, nx: R0 + RUNG - 22, fx: R0 + RUNG - 22 + 4, s: 22, mh: 1 }), c: cap('另一隻手放開後馬上跟著抓住同一根橫桿，然後再向後擺', 'The other hand lets go and takes the same rung, and the swing starts again') }
    ];
  }
  function barProps(J, c) {
    var sc = c.scale, gy = c.gy, p = c.pose, cx = 210, back = '', fr = '', x, s = p.s || 0, by = gy + (BY - GYD) * sc;
    function X(x) { return cx + (x - cx) * sc; }
    back += S.line({ x: X(40 - s), y: by - 7 * sc }, { x: 420, y: by - 7 * sc }, '#5D6475', 3);
    for (x = R0 - RUNG * 3; x < 560; x += RUNG) back += S.line({ x: X(x - s), y: by - 7 * sc }, { x: X(x - s), y: by + 2 * sc }, '#5D6475', 2) + S.circle({ x: X(x - s), y: by }, 3.4 * sc, '#E8ECF2', DARK, 1.5);
    back += S.line({ x: X(-30 - s % RUNG), y: by - 7 * sc }, { x: X(-30 - s % RUNG), y: gy }, '#B9BDC8', 3);
    fr += ring(J.hN, 13, p.mh) + ring(J.hip, 15, p.ms);
    return { back: back, front: fr, hud: '' };
  }

  /* ======================= 4. OBSTACLE: the finish wall ======================= */
  var WX = 250, WT = 30, WP = 372;                          // wall face x, top y (about 1.75 m: assumption), where the flat top ends
  var WB = { t: 0, h: 0, hsN: 'grip', hsF: 'grip', kbN: 1, kbF: 1, wN: 0, wF: 0, ftN: 90, ftF: 90, face: 1, mh: 0, mf: 0, ms: 0 };
  function WPz(o) { return m(WB, o); }
  var ARM_F = [52, 128], ARM_B = [-42, 38], DRIVE = [68, -12], OFF = [-28, -40];
  function wallClip() {
    return [
      { d: 700, p: m({ x: 120, y: 127, t: 10, h: -4, mh: 0, mf: 0, ms: 0, hsN: 'relaxed', hsF: 'relaxed', ftN: 90, ftF: 90, face: 1, fN: { x: 128, y: 211 }, fF: { x: 100, y: 184 }, hN: { x: 152, y: 112 }, hF: { x: 96, y: 150 }, kbN: 1, kbF: 1 }), c: cap('助跑到牆前，眼睛看牆頂', 'Run in, eyes on the top of the wall') },
      { d: 500, p: WPz({ x: 226, y: 110, t: 22, h: -6, hN: { x: 253, y: 30 }, hF: { x: 258, y: 30 }, fN: { x: 246, y: 140 }, fF: { x: 212, y: 160 }, mh: 1, mf: 1 }), c: cap('用主導腳蹬牆起跳，雙手同時伸向牆頂', 'Push off with the dominant foot on the wall and reach for the top with both hands') },
      { d: 600, p: WPz({ x: 233, y: 90, t: 16, h: -6, hN: { x: 260, y: 30 }, hF: { x: 264, y: 30 }, fN: { x: 247, y: 128 }, fF: { x: 247, y: 156 }, mf: 1 }), c: cap('雙腳踩上牆面往上走，手臂用力拉', 'Walk the feet up the wall while the arms pull') },
      // the heel hook: the leg goes up out to the side, partly towards the viewer, so it is drawn shorter (lgN); the hips hang back under straight arms, then come up over the wall
      { d: 420, p: WPz({ x: 212, y: 92, t: 4, h: -4, hN: { x: 256, y: 30 }, hF: { x: 262, y: 30 }, fN: { x: 248, y: 108 }, fF: { x: 246, y: 134 }, lgN: 0.46 }) },
      { d: 520, p: WPz({ x: 205, y: 86, t: 1, h: -4, hN: { x: 256, y: 30 }, hF: { x: 262, y: 30 }, fN: { x: 258, y: 30 }, fF: { x: 246, y: 126 }, ftN: 110, lgN: 0.88, ms: 1 }), c: cap('把一隻腳跟勾上牆頂，胸口貼到牆頂', 'Hook one heel over the top and bring the chest to the top of the wall') },
      { d: 300, p: WPz({ x: 224, y: 56, t: 10, h: -4, hN: { x: 266, y: 30 }, hF: { x: 272, y: 30 }, fN: { x: 262, y: 30 }, fF: { x: 247, y: 122 }, ftN: 100, lgN: 0.51, ms: 1 }) },
      { d: 260, p: WPz({ x: 240, y: 18, t: 46, h: -4, hN: { x: 312, y: 28 }, hF: { x: 318, y: 28 }, fN: { x: 265, y: 30 }, fF: { x: 236, y: 104 }, ftN: 60, ftF: 60, lgN: 0.29, ms: 1 }) },
      { d: 260, p: WPz({ x: 257, y: 14, t: 76, h: -4, hN: { x: 340, y: 24 }, hF: { x: 346, y: 24 }, fN: { x: 250, y: 31 }, fF: { x: 216, y: 76 }, ftN: -20, ftF: 20, lgN: 0.24, ms: 1 }) },
      { d: 460, p: WPz({ x: 270, y: 22, t: 86, h: -4, hN: { x: 362, y: 24 }, hF: { x: 366, y: 24 }, fN: { x: 206, y: 30 }, fF: { x: 198, y: 42 }, ftN: -60, ftF: -50, ms: 1 }), c: cap('趴在牆頂，把雙腿甩過去', 'Lie on the chest on top and swing the legs over') },
      // turning over the top: the body swings round (face 1 to -1) with the hands staying on the far edge of the wall
      { d: 460, p: WPz({ x: 322, y: 52, t: 46, h: 0, hN: { x: 392, y: 28 }, hF: { x: 388, y: 28 }, fN: { x: 330, y: 128 }, fF: { x: 318, y: 130 }, face: 0, mh: 1, ms: 0 }) },
      { d: 900, p: WPz({ x: 392, y: 118, t: 6, h: 0, hN: { x: 416, y: 30 }, hF: { x: 412, y: 30 }, fN: { x: 396, y: 196 }, fF: { x: 388, y: 199 }, face: -1, mh: 1, ms: 0 }), c: cap('抓著牆頂慢慢放低身體，然後輕輕落地', 'Lower yourself while holding the top, then land softly') },
      { d: 20, p: WPz({ x: 392, y: 118, t: 6, h: 0, hN: { x: 416, y: 30 }, hF: { x: 412, y: 30 }, fN: { x: 396, y: 196 }, fF: { x: 388, y: 199 }, face: -1, mh: 1, ms: 0 }) }
    ];
  }
  function wallProps(J, c) {
    var sc = c.scale, gy = c.gy, p = c.pose, cx = 210, back = '', fr = '';
    function X(x) { return cx + (x - cx) * sc; } function Y(y) { return gy + (y - GYD) * sc; }
    back += S.poly([{ x: X(WX), y: Y(WT) }, { x: X(WP), y: Y(WT) }, { x: X(WP), y: Y(214) }, { x: X(WX), y: Y(214) }], '#5D6475', 1.8, '#E3E7EE');
    back += S.line({ x: X(WX), y: Y(WT) }, { x: X(WP), y: Y(WT) }, DARK, 3);
    for (var i = 1; i < 4; i++) back += S.line({ x: X(WX), y: Y(WT + i * 46) }, { x: X(WP), y: Y(WT + i * 46) }, '#C9CDD6', 1);
    fr += ring(J.hN, 13, p.mh) + ring(J.aN, 13, p.mf) + ring(J.hip, 15, p.ms);
    return { back: back, front: fr, hud: '' };
  }

  /* ======================= 5. LASER PISTOL SHOOTING ======================= */
  var SBASE = { x: 130, t: 0, h: 0, fN: { x: 14, y: 88 }, fF: { x: -14, y: 88 }, ftN: 90, ftF: 90, kbN: 1, kbF: 1, su: 6, sl: 10, fu: 4, fl: 8, hsN: 'relaxed', hsF: 'relaxed', wN: 0, wF: 0, pt: 0, dot: 0, mh: 0, mf: 0, ms: 0, ps: 0 };
  function SP_() { return m.apply(null, [SBASE].concat([].slice.call(arguments))); }
  var TBL_X = 196, TBL_H = 80;                              // the table's left edge and height (0.75 m, inside the 0.7-0.8 m range)
  function shootClip() {
    return [
      { d: 1000, p: SP_({ ms: 1 }), c: cap('站在射擊台內：兩腳都踩在地上，手槍放在桌上', 'At the station: both feet on the ground inside it, the pistol on the table') },
      { d: 700, p: SP_({ t: 36, fN: { x: 12, y: 84 }, fF: { x: -16, y: 84 }, su: 60, sl: 80, hN: { x: 56, y: 10 }, hsN: 'grip', mh: 1 }), c: cap('用射擊手拿起手槍（只用一隻手）', 'Pick the pistol up with the shooting hand (one hand only)') },
      { d: 700, p: SP_({ t: 8, su: 64, sl: 76, hsN: 'grip', pt: 1, ps: 1 }), c: cap('手臂抬起來，另一隻手放在身邊不幫忙', 'Raise the arm; the other hand stays at the side and gives no support') },
      { d: 900, p: SP_({ t: 2, su: 88, sl: 90, hsN: 'grip', pt: 1, ps: 1, mh: 1 }), c: cap('手臂伸直瞄準：身體站穩，眼睛、手槍和靶成一線', 'Arm out, aim: a steady body, eye, pistol and target in one line') },
      { d: 500, p: SP_({ t: 2, su: 88, sl: 90, hsN: 'grip', pt: 1, ps: 1, dot: 1, mh: 1 }), c: cap('平穩地扣扳機：雷射點在靶的有效區內就算中', 'Squeeze steadily: a laser dot inside the valid zone counts as a hit') },
      { d: 800, p: SP_({ t: 30, fN: { x: 12, y: 84 }, fF: { x: -16, y: 84 }, su: 60, sl: 80, hN: { x: 56, y: 10 }, hsN: 'grip', pt: 0, ps: 1, mh: 1 }), c: cap('每一槍之間，手槍都要碰到桌面', 'Between every shot the pistol must touch the table') },
      { d: 900, p: SP_({ ms: 1 }), c: cap('五個靶都中了（或 50 秒到）就可以跑了', 'Five targets hit (or 50 seconds gone): time to run') }
    ];
  }
  function shootProps(J, c) {
    var sc = c.scale, gy = c.gy, p = c.pose, cx = 210, back = '', fr = '', hnd = J.hN, pt = p.pt || 0;
    function X(x) { return cx + (x - cx) * sc; } function Y(y) { return gy + (y - GYD) * sc; }
    // the shooting station (the lines on the floor), the table and the target far away
    back += S.line({ x: X(70), y: gy + 4 }, { x: X(190), y: gy + 4 }, C.red, 1.4, ' stroke-dasharray="4 3"');
    back += S.poly([{ x: X(TBL_X), y: Y(214 - TBL_H) }, { x: X(TBL_X + 60), y: Y(214 - TBL_H) }, { x: X(TBL_X + 60), y: gy }, { x: X(TBL_X), y: gy }], '#5D6475', 1.4, '#E3E7EE');
    back += S.line({ x: X(TBL_X), y: Y(214 - TBL_H) }, { x: X(TBL_X + 60), y: Y(214 - TBL_H) }, DARK, 3);
    var tx = X(380), ty = Y(214 - 147);
    back += S.line({ x: tx, y: ty + 30 }, { x: tx, y: gy }, '#B9BDC8', 2) + S.circle({ x: tx, y: ty }, 13 * sc, '#FFFFFF', DARK, 1.8) + S.circle({ x: tx, y: ty }, 6 * sc, C.red, DARK, 1);
    back += S.text(tx + 6, gy - 6, pick('10 公尺（縮短畫出）', '10 m (not to scale)'), { size: 8.5, anchor: 'start', fill: GREY });
    // the pistol: on the table or in the hand, a simple shape about 25 cm long
    var onT = { x: X(TBL_X + 10), y: Y(214 - TBL_H) - 4 * sc }, pos = { x: onT.x + (hnd.x - onT.x) * pt, y: onT.y + (hnd.y - onT.y) * pt }, L = 26 * sc;
    back += S.poly([{ x: pos.x - 4 * sc, y: pos.y - 4 * sc }, { x: pos.x + L, y: pos.y - 4 * sc }, { x: pos.x + L, y: pos.y + 1 * sc }, { x: pos.x + 2 * sc, y: pos.y + 1 * sc }, { x: pos.x - 2 * sc, y: pos.y + 12 * sc }, { x: pos.x - 7 * sc, y: pos.y + 12 * sc }, { x: pos.x - 5 * sc, y: pos.y }], DARK, 1.4, '#C9CDD6');
    if ((p.dot || 0) > 0.5) fr += S.line({ x: pos.x + L, y: pos.y - 2 * sc }, { x: tx - 13 * sc, y: ty }, C.red, 1.2, ' stroke-dasharray="2 2"') + S.circle({ x: tx, y: ty }, 2.4, C.red, C.red, 1);
    fr += ring(hnd, 13, p.mh) + ring(J.hip, 15, p.ms);
    return { back: back, front: fr, hud: '' };
  }

  /* ======================= 6. RUNNING (laser run): the sprint lesson's cycle, slower, on the spot ======================= */
  var TD = [16, 6], MID = [2, -16], HEEL = [8, -112];
  function runClip() {
    var T = { t: 6, h: -4, hsN: 'relaxed', hsF: 'relaxed', ftN: 90, ftF: 90, kbN: 1, kbF: 1 };
    return [
      { d: 220, p: m(T, legs(TD, HEEL), arms(ARM_B, ARM_F), { s: 0 }), c: cap('上身稍微前傾、挺直，視線看前方', 'Upright with a slight forward lean, eyes ahead') },
      { d: 200, p: m(T, legs(MID, DRIVE), arms([-8, 70], [10, 90]), { s: 16 }), c: cap('步子輕快，腳在身體下方落地', 'Light, quick steps, the foot landing under the body') },
      { d: 220, p: m(T, legs(OFF, DRIVE), arms(ARM_F, ARM_B), { s: 34, lift: 6 }), c: cap('手肘彎成約 90 度，前後擺動、不要橫過身體', 'Elbows about 90 degrees, swinging forward and back, never across the body') },
      { d: 220, p: m(T, legs(HEEL, TD), arms(ARM_F, ARM_B), { s: 52 }), c: cap('保持放鬆的肩膀和手，到射擊台前再慢下來', 'Keep the shoulders and hands relaxed, and slow down as you reach the station') },
      { d: 200, p: m(T, legs(DRIVE, MID), arms([10, 90], [-8, 70]), { s: 68 }) },
      { d: 220, p: m(T, legs(DRIVE, OFF), arms(ARM_B, ARM_F), { s: 86, lift: 6 }) }
    ];
  }

  /* ======================= the clip ======================= */
  function makeClip(s, view, level, lang) {
    var id = s.id, base = { x: 200, lift: 0, mf: 0, mh: 0, ms: 0, s: 0 };
    if (id === 'swim') {
      return { scale: 1.15, groundY: 212, cx: 210, ground: false, ticks: false, advance: 100, labelAt: [340, 34], still: 0.05, frames: swimClip(),
        base: { x: FS_HX, y: FS_HY, t: 88, h: 10, hsN: 'blade', hsF: 'blade', wN: 0, wF: 0, luN: 1, luF: 1, laN: 1, laF: 1 },
        props: function (J, c) { var M = mapper(c, 210), wt = water(M, c, YS, 0, 420, 262); return { back: wt.back, front: wt.front, hud: '' }; } };
    }
    if (id === 'fence') return { scale: 0.8, cx: 210, ground: true, ticks: false, advance: 0, labelAt: [340, 34], still: 0.3, frames: fenceClip(), base: FBASE, props: fenceProps };
    if (id === 'bars') return { scale: 0.8, cx: 210, ground: false, advance: RUNG, labelAt: [350, 40], still: 0.3, frames: barClip(), base: { x: R0, y: BY + 114, t: 0, h: 0, hN: { x: R0, y: BY }, hF: { x: R0, y: BY }, tu: 0, tl: -10, bu: 0, bl: -10, ftN: 20, ftF: 20, hsN: 'grip', hsF: 'grip', wN: 0, wF: 0, s: 0, mh: 0, ms: 0, mf: 0 },
      props: function (J, c) { var pr = barProps(J, c), gy = c.gy; pr.back += S.line({ x: 0, y: gy }, { x: 420, y: gy }, C.ink, 2.5); return pr; } };
    if (id === 'wall') return { scale: 0.8, cx: 210, ground: true, ticks: false, advance: 0, labelAt: [100, 40], still: 0.3, frames: wallClip(), base: m(WB, { lgN: 1, x: 120, t: 10, mf: 0, mh: 0, ms: 0 }), props: wallProps };
    if (id === 'shoot') return { scale: 0.8, cx: 210, ground: true, ticks: false, advance: 0, labelAt: [350, 40], still: 0.3, frames: shootClip(), base: SBASE, props: shootProps };
    return { scale: 0.8, cx: 210, ground: true, advance: 104, labelAt: [350, 40], still: 0.3, frames: runClip(), base: { x: 200, t: 6, h: -4 }, props: function () { return { back: '', front: '', hud: '' }; } };
  }

  /* ======================= the six lessons ======================= */
  var LIST = [
    { id: 'fence', n: 1, zh: '重劍：預備姿勢與弓步', py: 'Zhong Jian: Gong Bu', en: 'Epee Lunge',
      type: { zh: '擊劍', en: 'Fencing' }, muscles: { zh: '大腿、小腿、核心', en: 'Thighs, calves, core' },
      equip: { zh: '重劍、面罩、擊劍服與手套', en: 'Epee, mask, fencing jacket and glove' }, dose: { zh: '先慢練動作順序，再加快；每組 10 次', en: 'Slow for the order of the movements, then faster; 10 per set' },
      tags: { zh: ['手先伸、腳後踢', '身體保持直立'], en: ['Hand first, foot second', 'Keep the body upright'] },
      note: { zh: '先伸手 · 前腳踢出 · 後腿蹬直 · 收回', en: 'ARM FIRST · KICK THE FRONT FOOT · DRIVE THE BACK LEG · RECOVER' },
      how: { zh: '重劍的有效部位是全身，而且雙方在 40 毫秒內同時刺中，雙方都得分（西北擊劍中心「重劍入門」）。預備姿勢：前腳指向對手、後腳橫向、兩膝彎曲。弓步的順序：持劍的手臂先伸直，然後前腳向前踢出，同時後腿蹬地；刺中前手臂就要完全伸直（dkp1500 弓步頁）。弓步完成時：頭擺正，劍尖大約在肩膀高度，後手向下甩開、手掌張開，上身保持直立不要前倒，前腳腳尖朝上、腳跟離地約 5 公分，前大腿和小腿成直角、膝蓋和腳跟成一線，後腿伸直、後腳底留在地面（國際擊劍總會「弓步表現及其決定因素」）。收回時先放鬆後膝，再用前腿把身體推回來（西北擊劍中心）。',
        en: 'In epee the whole body is the target, and if both fencers hit within 40 milliseconds both score (Northwest Fencing Center, Beginner Epee Guide). En garde: the front foot points at the opponent, the back foot is sideways and both knees are bent. The order of the lunge: the weapon arm extends first, then the front foot kicks forward as the back leg pushes; the arm must be fully straight before the foot lands (dkp1500 lunge page). At the end of the lunge: the head is straight, the point is about shoulder height, the rear arm is thrown down and back with an open hand, the body stays upright and does not lean, the front toe is up with the heel about 5 cm off the floor, the front thigh and shin make a right angle with the knee and heel in line, and the rear leg is straight with its sole on the floor (FIE, Lunge performance and its determinants). To recover, unlock the back knee and push back with the front leg (Northwest Fencing Center). The lesson is drawn from the side; the opponent is a plain target.' },
      mistakes: { zh: '腳先動、手後伸；身體往前倒；後腳跟離地或後腿彎曲；前膝超過腳尖；收回時用身體往後倒。', en: 'The foot moving before the hand; leaning the body forward; the rear heel coming off the floor or the back leg bent; the front knee going past the toes; recovering by leaning back.' },
      practice: { zh: '先分開練：只練伸手，再只練前腳踢出，再合在一起；每次結束都停一下，檢查前小腿是否垂直。', en: 'Practise in parts: only the arm, then only the front foot kick, then together; pause at the end each time and check that the front shin is upright.' },
      use: { zh: '現代五項的擊劍是一分鐘的重劍淘汰賽，弓步是最主要的進攻動作之一。', en: 'Modern pentathlon fencing is epee in one-minute knock-out bouts; the lunge is one of the main attacking actions.' },
      bars: [['爆發力', 'Explosiveness', 85], ['平衡', 'Balance', 88], ['時機', 'Timing', 90], ['協調', 'Coordination', 85]] },

    { id: 'swim', n: 2, zh: '自由式（捷泳）', py: 'Zi You Shi', en: 'Front Crawl',
      type: { zh: '游泳', en: 'Swimming' }, muscles: { zh: '肩、背、核心、腿', en: 'Shoulders, back, core, legs' },
      equip: { zh: '泳池、泳鏡', en: 'Pool and goggles' }, dose: { zh: '先練短距離（25 公尺），再加長；每次休息一下', en: 'Short lengths (25 m) first, then longer; rest between' },
      tags: { zh: ['身體平直、頭在脊椎延長線上', '小而穩的打水'], en: ['Flat body, head in line with the spine', 'A small, steady kick'] },
      note: { zh: '身體平 · 拇指先入水 · 向後划 · 轉頭換氣', en: 'FLAT BODY · THUMB FIRST · SWEEP BACK · TURN TO BREATHE' },
      how: { zh: '現代五項的游泳是自由式：2026 年的比賽為 100 公尺（以前是 200 公尺），1 分 10 秒得 250 分（UIPM 世界盃賽事預告）。技術要點（Swim England 的捷泳技巧）：身體平直而流線，頭和脊椎成一線、水線在眉毛和髮際之間；伸臂時手肘稍微彎、拇指先入水；入水後先抓水、再向後向內再向外划；臀部轉動比肩膀少；打水小而穩；換氣時頭跟著肩膀一起轉向一側。',
        en: 'The swim in modern pentathlon is freestyle: in 2026 events it is 100 m (it used to be 200 m), with 1:10 worth 250 points (UIPM World Cup previews). Technique points (Swim England, front crawl tips): a flat, streamlined body with the head in line with the spine and the water line between the eyebrows and the hairline; a slightly bent elbow when reaching and a thumb-first entry; after the entry catch the water and then sweep the hand back, in and out; the hips rotate less than the shoulders; a small, steady kick; breathe by turning the head with the shoulders to one side.' },
      mistakes: { zh: '頭抬太高、腰下沉；伸臂太直而伸太遠；打水太大從膝蓋踢；換氣時把頭抬起來。', en: 'The head too high so the hips sink; overreaching with a straight arm; a big kick from the knees; lifting the head to breathe.' },
      practice: { zh: '先用浮板練打水，再練單手划水，最後完整的自由式；數每一次呼吸之間划幾下。', en: 'Practise the kick with a board, then one-arm drills, then full crawl; count the strokes between breaths.' },
      use: { zh: '游泳是現代五項四項中的一項；游得省力，才有力氣完成後面的雷射跑。', en: 'Swimming is one of the four disciplines; swimming efficiently leaves energy for the laser run.' },
      bars: [['耐力', 'Endurance', 88], ['肩部', 'Shoulders', 80], ['協調', 'Coordination', 88], ['呼吸', 'Breathing', 85]] },

    { id: 'bars', n: 3, zh: '障礙：猴子杠', py: 'Zhang Ai: Hou Zi Gang', en: 'Monkey Bars',
      type: { zh: '障礙賽', en: 'Obstacle' }, muscles: { zh: '握力、肩膀、背、核心', en: 'Grip, shoulders, back, core' },
      equip: { zh: '猴子杠（吊環橫桿）', en: 'Monkey bars (hanging rungs)' }, dose: { zh: '先練短距離，手保持乾燥，每組 3 次', en: 'Short sets, hands dry, 3 per set' },
      tags: { zh: ['腿當鐘擺', '手伸遠一點'], en: ['Legs as a pendulum', 'Reach far'] },
      note: { zh: '抓牢 · 向後擺 · 向前擺並伸手 · 另一隻手跟上', en: 'GRIP · SWING BACK · SWING FORWARD AND REACH · THE OTHER HAND FOLLOWS' },
      how: { zh: '猴子杠是障礙賽的第 7 個障礙（UIPM 障礙雷射跑比賽指南 2026）：全場 70 公尺有 8 個障礙，順序是階梯、大輪、吊環、上下穿越、輪子、平衡木、猴子杠、終點牆。要點（Spartan 的猴子杠教學）：一旦決定就要馬上動；把雙腿當鐘擺來擺動；手伸遠一點；手保持乾燥。如果沒過，選手可以沿著障礙外側回到起點重試（指南 7.2.7）。圖中的橫桿高度和橫桿間隔是示意；指南沒有寫猴子杠的尺寸。',
        en: 'The monkey bars are obstacle 7 (UIPM Obstacle Laser Run Competition Guidelines, 2026): the 70 m course has eight obstacles in this order: steps, big wheel, rings, over-under-through, wheels, balance beam, monkey bars, finish wall. Key points (Spartan monkey bars tutorial): commit early; swing the legs like a pendulum; reach far; keep the hands dry. After a failed attempt the athlete may return along the outside of the obstacle and try again (guidelines, 7.2.7). The bar height and rung spacing in the picture are illustrative: the guidelines give no sizes for the monkey bars.' },
      mistakes: { zh: '猶豫不前、手臂彎曲拉太緊；身體不擺、只靠手臂拉；手濕滑；只看手不看下一根橫桿。', en: 'Hesitating; bending the arms and pulling too hard; not swinging and using only the arms; wet hands; looking at the hands and not at the next rung.' },
      practice: { zh: '先練低的橫桿，雙腳可以輕輕碰地；練習向後擺、向前擺的節奏；手上塗粉保持乾燥。', en: 'Start on low bars where the feet can brush the floor; practise the back-and-forward rhythm; use chalk for dry hands.' },
      use: { zh: '猴子杠要靠握力和身體的擺動；掌握節奏，就能省下手臂的力氣。', en: 'The monkey bars need grip and a body swing; with the rhythm you save arm strength.' },
      bars: [['握力', 'Grip', 92], ['肩膀', 'Shoulders', 85], ['協調', 'Coordination', 85], ['核心', 'Core', 80]] },

    { id: 'wall', n: 4, zh: '障礙：終點牆', py: 'Zhang Ai: Zhong Dian Qiang', en: 'Finish Wall',
      type: { zh: '障礙賽', en: 'Obstacle' }, muscles: { zh: '手臂、背、大腿、核心', en: 'Arms, back, thighs, core' },
      equip: { zh: '終點牆（有牆頂平台）', en: 'The finish wall (with a platform on top)' }, dose: { zh: '先在低的牆練，再慢慢加高', en: 'Start on a low wall and build up slowly' },
      tags: { zh: ['腳蹬牆、手抓牆頂', '落地要輕'], en: ['Foot on the wall, hands on the top', 'Land softly'] },
      note: { zh: '助跑 · 蹬牆 · 勾腳 · 趴上去 · 放低', en: 'RUN IN · PUSH OFF THE WALL · HOOK A HEEL · LIE ON TOP · LOWER' },
      how: { zh: '終點牆是第 8 個，也是最後一個障礙；指南提到牆上有一道門，選手要能安全地從牆的結構上下來（UIPM 指南 2026）。爬牆的要點（Spartan 的攀牆教學）：用主導腳蹬牆起跳，雙手伸向牆頂；把雙腳走上牆面；一隻腳跟或一條腿勾上牆頂；趴在胸口上，把雙腿甩過去；抓著牆頂慢慢放低，輕輕落地。牆的高度和牆頂平台的形狀，指南沒有寫；圖中是示意。',
        en: 'The finish wall is the eighth and last obstacle; the guidelines mention a gate up the wall and say athletes must be able to descend safely from the wall structure (UIPM guidelines, 2026). Climbing points (Spartan climbing-wall guide): push off the wall with the dominant foot and reach the top with both hands; walk the feet up the wall; hook a heel or a leg over the top; lie on the chest and swing the legs over; lower yourself while holding on and land softly. The guidelines opened do not give the wall height or the shape of the top platform; the picture is illustrative.' },
      mistakes: { zh: '只用手臂拉、腳沒有踩上牆；跳下來而不是放低；落地時膝蓋伸直；沒有確認牆後是否有人。', en: 'Pulling with the arms only and not using the feet; jumping down instead of lowering; landing with straight knees; not checking that the landing area is clear.' },
      practice: { zh: '先在低的牆練蹬牆和放低；練習落地時彎膝，雙腳同時著地。', en: 'On a low wall practise the push-off and lowering; practise landing with bent knees and both feet together.' },
      use: { zh: '終點牆是障礙的最後一關；之後選手要馬上去進行擊劍之外的下一個項目。', en: 'The finish wall is the last obstacle; after it the athlete moves straight on to the next stage of the day.' },
      bars: [['上肢力量', 'Upper-body strength', 88], ['爆發力', 'Explosiveness', 85], ['協調', 'Coordination', 85], ['安全意識', 'Safety sense', 80]] },

    { id: 'shoot', n: 5, zh: '雷射手槍射擊', py: 'Lei She Shou Qiang', en: 'Laser Pistol',
      type: { zh: '射擊', en: 'Shooting' }, muscles: { zh: '核心、肩膀、手臂', en: 'Core, shoulder, arm' },
      equip: { zh: '雷射手槍、電子靶、射擊台', en: 'Laser pistol, electronic targets and a shooting station' }, dose: { zh: '用雷射手槍在安全的地方練，每組 5 靶', en: 'With a laser pistol in a safe place, sets of 5 targets' },
      tags: { zh: ['只用一隻手', '每槍之間碰桌面'], en: ['One hand only', 'Touch the table between shots'] },
      note: { zh: '兩腳著地 · 一隻手拿槍 · 瞄準扣扳機 · 槍碰桌面', en: 'BOTH FEET DOWN · ONE HAND · AIM AND SQUEEZE · PISTOL TO THE TABLE' },
      how: { zh: '雷射跑的一組射擊是打中 5 個靶，射擊次數不限，最多 50 秒，靶的有效區直徑 59.5 毫米；射擊距離是 5 或 10 公尺，靶心離地面 1.40 公尺（上下 5 公分）（UIPM 指南 2026）。規則：選手兩腳都踩在地上、不能靠任何東西支撐、整個人在射擊台內；手槍只能用一隻手握住和發射，另一隻手不能扶持持槍的手臂或手；每發射一次，手槍都必須碰到桌面；桌子或長凳大約 70 至 80 公分高。5 個靶都中了就可以跑；50 秒到了還沒打完也可以跑（不罰分）。圖中兩腳的間距、站姿的角度是示意。',
        en: 'A laser-run series is hitting 5 targets with unlimited shots in at most 50 seconds on a target with a valid zone of 59.5 mm; the distance is 5 or 10 m and the target centre is 1.40 m (+/-5 cm) above the floor of the shooting point (UIPM guidelines, 2026). The rules: the athlete stands with both feet on the ground, without support, completely inside the station; the pistol is held and shot with one hand only, and the unarmed hand must not support the armed arm or hand; the pistol must touch the table between every shot; the table or bench is about 0.7 to 0.8 m high. After the 5 hits, or when 50 seconds have passed, the athlete may run (no penalty for missing targets). The foot spacing and stance angle in the picture are illustrative.' },
      mistakes: { zh: '忘了讓手槍碰桌面（會被罰）；另一隻手去扶持持槍的手；腳踩出射擊台；槍在手裡亂晃、忘了放鬆呼吸。', en: 'Forgetting to touch the pistol to the table (a penalty); the other hand supporting the shooting arm; a foot outside the station; waving the pistol about and not controlling the breath.' },
      practice: { zh: '用雷射手槍在安全的地方，先練「拿槍—瞄準—放回桌面」的順序，每次都碰到桌面，再練速度；先跑一小段再練，習慣心跳加快時射擊。', en: 'With a laser pistol in a safe place first practise the order: lift, aim, return to the table every time; then add speed; later run a short distance first to get used to shooting with a racing heart.' },
      use: { zh: '射擊的時間直接影響跑步的成績；穩定而快速地射擊可以省下不少時間。', en: 'Shooting time counts directly in the laser run; steady, quick shooting saves seconds.' },
      bars: [['穩定', 'Steadiness', 90], ['專注', 'Focus', 92], ['規則意識', 'Rule awareness', 85], ['冷靜', 'Composure', 88]] },

    { id: 'run', n: 6, zh: '雷射跑：跑步', py: 'Lei She Pao: Pao Bu', en: 'Running',
      type: { zh: '跑步', en: 'Running' }, muscles: { zh: '大腿、小腿、核心', en: 'Thighs, calves, core' },
      equip: { zh: '跑鞋', en: 'Running shoes' }, dose: { zh: '先慢跑 600 公尺，休息後再加長', en: 'Start with an easy 600 m, rest, then build up' },
      tags: { zh: ['輕快、放鬆', '到射擊台前慢下來'], en: ['Light and relaxed', 'Slow down at the station'] },
      note: { zh: '上身挺直 · 輕快步 · 手肘 90 度 · 放鬆', en: 'TALL · LIGHT STEPS · ELBOWS AT 90 · RELAXED' },
      how: { zh: '雷射跑是跑步和射擊交替：2026 年的比賽是 5 段 600 公尺的跑步，每一段中間都有一次射擊（UIPM 世界盃賽事預告）；2028 年洛杉磯的比賽順序是障礙、擊劍、游泳、雷射跑（UIPM 2026 年大會決定）。跑步的姿勢（我們的短跑課的跑步動作，放慢使用，屬於示意）：上身挺直稍微前傾，步子輕快，腳在身體下方落地，手肘彎成約 90 度前後擺動、不要橫過身體，肩膀和手放鬆。到射擊台前要把呼吸和速度慢下來，才能穩定地射擊。',
        en: 'The laser run alternates running and shooting: in 2026 events it is five 600 m running legs, each with a shooting visit (UIPM World Cup previews); the LA28 order is Obstacle, Fencing, Swimming, Laser Run (decided at the UIPM Congress 2026). The running form here (the same run cycle as our athletics sprint lesson, used slower, so an illustration): upright with a slight forward lean, light quick steps with the foot landing under the body, elbows bent about 90 degrees and swinging forward and back, not across the body, shoulders and hands relaxed. Slow your breathing and speed as you reach the station so that you can shoot steadily.' },
      mistakes: { zh: '一開始跑太快，到射擊台時呼吸很亂；步子太大、腳在身體前面落地；手臂橫過身體。', en: 'Starting too fast so that the breathing is ragged at the station; over-striding with the foot landing in front of the body; arms swinging across the body.' },
      practice: { zh: '用「跑 600 公尺 + 一次射擊」為一組來練，慢慢加快；練習在到射擊台前 20 公尺開始放慢。', en: 'Practise in sets of a 600 m run plus one shooting visit, getting faster step by step; start slowing 20 m before the station.' },
      use: { zh: '雷射跑是比賽的最後一項，也是最後決定名次的一項。', en: 'The laser run is the last discipline and the one that decides the final order.' },
      bars: [['耐力', 'Endurance', 90], ['節奏', 'Pacing', 88], ['放鬆', 'Relaxation', 80], ['冷靜', 'Composure', 80]] }
  ];

  w.PENTATHLON = { LIST: LIST, makeClip: makeClip };
})(window);
