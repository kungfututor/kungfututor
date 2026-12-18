/* Lacrosse — 5 lessons: cradling, the overhand pass, catching with soft hands, the ground ball and the overhand shot.
 * Side view of a right-handed player moving or throwing towards +x. Simplifications: a real player carries the stick
 * beside the right ear and turns side-on to throw, so the stick swings in a plane a little to the right of the body;
 * here it is drawn in the plane of the picture. The stick head is drawn edge-on: a frame line with the net pocket
 * bulging behind it, the open face looking the way the ball comes in or goes out.
 * The stick (about 100 cm = 106 units at 0.0095 m per unit: an 80-unit shaft and a 26-unit head) is drawn from the
 * near hand (the right, top hand) along the pose key `ra` (absolute angle like the limbs: 0 = down, 90 = forward,
 * 180 = up). `sd` = how far the near hand sits from the butt end, where the far (left) hand holds the stick. `pk` =
 * which side the pocket hangs (1 = behind the face, -1 = turned over, e.g. face up for a ground ball). The left arm
 * reaches across the body to the butt end, so it is drawn foreshortened (`luF`/`laF` < 1). The poses are written as
 * positions (feet, hips, near hand) and turned into joint angles below, so the feet stand on the floor and the left
 * hand really holds the butt of the stick.
 * The ball: `bx`/`bh` = position and centre height above the ground in figure units, `bat` = in the pocket,
 * `bv` = shown. GOAL_X = where the goal's front post stands (figure units), shared with the 3D Lab.
 * Our own wording of widely taught technique; the rules in the guide follow World Lacrosse's sixes format.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }

  /* ---------- a small pose solver (same body sizes and arm / leg solving as kt-figure.js) ---------- */
  function P(o, l, a) { return { x: o.x + l * Math.sin(a * D2R), y: o.y + l * Math.cos(a * D2R) }; }
  function ang(a, b) { return Math.atan2(b.x - a.x, b.y - a.y) / D2R; }
  function dist(a, b) { return Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)); }
  function ik(base, tgt, L1, L2, bend) {
    var dx = tgt.x - base.x, dy = tgt.y - base.y, d = Math.sqrt(dx * dx + dy * dy);
    d = Math.max(Math.abs(L1 - L2) + 0.01, Math.min(L1 + L2 - 0.01, d));
    var a0 = Math.atan2(dx, dy) / D2R, c = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d);
    var ua = a0 + bend * Math.acos(Math.max(-1, Math.min(1, c))) / D2R;
    return [ua, ang(P(base, L1, ua), tgt)];
  }
  var WARN = [];

  var GOAL_X = 470, GOAL_H = 193, GOAL_D = 120;                 // a 1.83 m goal; the net runs back behind it
  /* the stick: an 80-unit shaft from the butt to the throat, then a 26-unit head. Head frame and pocket points are
     (distance past the throat, offset towards the face); the pocket offsets are scaled by -pk. */
  var SHAFT = 80, HEAD = 26;
  var FRAME = [[0, 0], [8, 0.8], [16, 1.2], [23, 1.6], [26, 1]];
  var POCKET = [[2, 0], [7, 4.5], [13, 6.5], [19, 5.5], [24, 2], [26, 1]];
  var R = 4.5;                                                     // ball radius: a 6.3 cm ball is 3.3 units, drawn a little larger to be seen
  function headPts(hand, ra, sd, pk) {
    var a = ra * D2R, ux = Math.sin(a), uy = Math.cos(a), fx = -Math.cos(a), fy = Math.sin(a), d0 = SHAFT - sd;
    var at = function (d, o) { return { x: hand.x + ux * (d0 + d) + fx * o, y: hand.y + uy * (d0 + d) + fy * o }; };
    return { frame: FRAME.map(function (q) { return at(q[0], q[1] * pk); }), pocket: POCKET.map(function (q) { return at(q[0], -q[1] * pk); }),
      ball: at(14, -Math.max(0.6, 6.5 * Math.abs(pk) - R + 0.5) * (pk < 0 ? -1 : 1)) };
  }
  function lowest(h) { var low = -1e9; h.frame.concat(h.pocket).forEach(function (q) { low = Math.max(low, q.y); }); return low; }
  function groundRa(hand, fy, sd, pk, ra0) {
    var best = ra0, be = 1e9;
    for (var r = ra0 - 60; r <= ra0 + 60; r += 0.25) {
      var e = Math.abs(lowest(headPts(hand, r, sd, pk)) - (fy - 2)) + 0.002 * Math.abs(r - ra0);
      if (e < be) { be = e; best = r; }
    }
    if (be > 1) WARN.push('stick cannot reach the ground ' + be.toFixed(1));
    return Math.round(best * 4) / 4;
  }
  /* o: x = hip; H = hip-to-ankle height; n / f = [world x of the near / far ankle, how high it is lifted];
     t, h = trunk and head; hand = [x from the hip, height above the floor] of the near hand; sd; pk;
     ra = angle or 'g' (head on the ground, searched near ra0). Returns the pose, the ball-in-pocket spot and the
     spot just in front of the head's tip (for a ball waiting on the ground). */
  function pose(o) {
    var H = o.H, fy = H + 3, hip = { x: 0, y: 0 }, sd = o.sd || 48, pk = o.pk === undefined ? 1 : o.pk;
    var p = { x: o.x, t: o.t, h: o.h || 0, sd: sd, pk: pk, ftN: 90, ftF: 90 };
    [['n', 'tu', 'tl'], ['f', 'bu', 'bl']].forEach(function (k) {
      var tg = { x: o[k[0]][0] - o.x, y: H - (o[k[0]][1] || 0) };
      if (dist(hip, tg) > 87.9) WARN.push('leg too short ' + k[0] + ' ' + dist(hip, tg).toFixed(1));
      var r = ik(hip, tg, 44, 44, 1); p[k[1]] = r[0]; p[k[2]] = r[1];
      /* a foot lifted off the floor (a step) hangs relaxed with the toes slightly pointed; a foot on the floor stays flat */
      if ((o[k[0]][1] || 0) > 5) p[k[0] === 'n' ? 'ftN' : 'ftF'] = r[1] + 90 - 20;
    });
    var sh = P(hip, 58, 180 - o.t), hd = { x: o.hand[0], y: fy - o.hand[1] };
    if (dist(sh, hd) > 57.9) WARN.push('near hand out of reach ' + dist(sh, hd).toFixed(1));
    var a = ik(sh, hd, 30, 28, o.nb || -1); p.su = a[0]; p.sl = a[1];             // nb = 1: elbow back (the cocked throwing arm)
    hd = P(P(sh, 30, a[0]), 28, a[1]);
    p.ra = o.ra === 'g' ? groundRa(hd, fy, sd, pk, o.ra0 === undefined ? 70 : o.ra0) : o.ra;
    var u = { x: Math.sin(p.ra * D2R), y: Math.cos(p.ra * D2R) }, butt = { x: hd.x - (sd - 2.5) * u.x, y: hd.y - (sd - 2.5) * u.y };
    if (dist(sh, butt) > 57.9) WARN.push('bottom hand out of reach ' + dist(sh, butt).toFixed(1));
    var k = Math.round(Math.min(1, Math.max(0.5, dist(sh, butt) / 52)) * 100) / 100;
    var b = ik(sh, butt, 30 * k, 28 * k, -1); p.fu = b[0]; p.fl = b[1]; p.luF = k; p.laF = k;
    var hp = headPts(hd, p.ra, sd, pk), tip = null;
    hp.frame.concat(hp.pocket).forEach(function (q) { if (!tip || q.x > tip.x) tip = q; });
    var spot = { x: o.x + hp.ball.x, h: fy - hp.ball.y }, front = { x: o.x + tip.x + R + 0.5, h: R + 1.5 };
    ['bv', 'bat', 'bx', 'bh'].forEach(function (k) { if (o[k] !== undefined) p[k] = o[k]; });
    if (o.bat === 1 && o.bx === undefined) { p.bx = spot.x; p.bh = spot.h; }        // the same spot as a plain position, for the 3D Lab
    for (var q in p) if (typeof p[q] === 'number') p[q] = Math.round(p[q] * 100) / 100;
    return { p: p, spot: spot, front: front };
  }
  /* keep every angle within 180° of the frame before it, so no limb or stick spins the long way round */
  var ANG = ['su', 'sl', 'fu', 'fl', 'tu', 'tl', 'bu', 'bl', 'ra'];
  function seq(fr) {
    for (var i = 1; i < fr.length; i++) ANG.forEach(function (k) {
      var a = fr[i - 1].p[k], b = fr[i].p[k];
      if (typeof a !== 'number' || typeof b !== 'number') return;
      while (b - a > 180) b -= 360;
      while (b - a < -180) b += 360;
      fr[i].p[k] = b;
    });
    return fr;
  }
  function hold(fr, d) { var last = fr[fr.length - 1]; fr.push({ d: d || 60, p: m(last.p) }); return seq(fr); }  // calm held end, then cut to the start
  function F(d, q, c) { return c ? { d: d, p: q.p, c: c } : { d: d, p: q.p }; }

  /* carrying position: stick upright beside the right ear, top hand just below the head of the stick, bottom hand at
     the butt in front of the waist */
  function carry(x, extra) {
    return pose(m({ x: x, H: 82, n: [x - 10], f: [x + 14], t: 6, h: -4, hand: [26, 136], ra: 178, bv: 1, bat: 1 }, extra || {}));
  }

  /* ---------- 1. cradling ---------- */
  function cradleClip() {
    var a = carry(120);
    var b = pose({ x: 138, H: 80, n: [150, 12], f: [134], t: 10, h: -6, hand: [32, 134], ra: 164, bv: 1, bat: 1 });
    var c = pose({ x: 156, H: 80, n: [170], f: [134], t: 10, h: -6, hand: [22, 138], ra: 192, bv: 1, bat: 1 });
    var d = pose({ x: 176, H: 80, n: [170], f: [188, 12], t: 10, h: -6, hand: [32, 134], ra: 164, bv: 1, bat: 1 });
    var e = carry(192, { n: [182], f: [206] });
    return hold([F(500, a, cap('上手（右手）握在桿頭下方，下手（左手）握住桿尾，球桿直立在右耳旁', 'Top (right) hand just below the head, bottom (left) hand on the butt end; stick upright by the right ear')),
      F(300, b, cap('跑起來，上手的手腕往外轉，桿頭跟著擺出去', 'Start running; the top wrist rolls out and the head swings out with it')),
      F(300, c, cap('再把手腕轉回來——離心力讓球留在網袋裡', 'Roll the wrist back in — the swing keeps the ball pressed into the pocket')),
      F(300, d, cap('配合步伐有節奏地來回擺動，下手放鬆當作支點', 'Keep the rhythm with your steps; the bottom hand stays loose as the pivot')),
      F(300, e, cap('停下時球桿回到耳旁，用身體保護球桿', 'Stop with the stick back by the ear, the body between the stick and a defender')),
      F(700, e, cap('定住：球在網袋裡，隨時可以傳或射', 'Hold: ball in the pocket, ready to pass or shoot'))], 60);
  }

  /* ---------- 2. overhand pass ---------- */
  function passClip() {
    var a = carry(140, { n: [130], f: [154] });
    var b = pose({ x: 142, H: 80, n: [130], f: [176, 10], t: 2, h: -4, hand: [-14, 162], nb: 1, ra: 215, bv: 1, bat: 1 });
    var c = pose({ x: 152, H: 78, n: [130], f: [180], t: 8, h: -6, hand: [0, 168], nb: 1, ra: 198, bv: 1, bat: 1 });
    var d = pose({ x: 162, H: 78, n: [130], f: [180], t: 16, h: -8, hand: [36, 158], ra: 140, bv: 1, bat: 1 });
    var e = pose({ x: 166, H: 78, n: [130], f: [180], t: 26, h: -10, hand: [50, 128], ra: 92, bv: 1, bat: 0 });
    e.p.bx = d.spot.x + 110; e.p.bh = d.spot.h + 8;
    var f = m(e.p, { bx: 480, bh: e.p.bh + 10 });
    return hold([F(500, a, cap('持桿在耳旁，眼睛看傳球對象', 'Stick by the ear, eyes on the team-mate you are passing to')),
      F(360, b, cap('側身，球桿往後舉到右肩後上方，下手在胸前指向目標，左腳往前跨', 'Turn side-on, take the stick back above and behind the right shoulder, bottom hand in front pointing at the target, and step with the left foot')),
      F(220, c, cap('左腳落地，上手開始從肩上往前推', 'The left foot lands; the top hand starts to push forward over the shoulder')),
      F(160, d, cap('上手往前推、下手往腋下拉，像槓桿一樣把球甩出', 'Top hand pushes, bottom hand pulls in towards the armpit — a lever that whips the ball out')),
      F(300, e, cap('隨揮：桿頭指向目標，球飛向隊友的桿頭', 'Follow through: the head of the stick points at the target as the ball flies to your team-mate\'s stick')),
      { d: 700, p: f, c: cap('定住隨揮姿勢', 'Hold the follow-through') }], 60);
  }

  /* ---------- 3. catching with soft hands ---------- */
  function catchClip() {
    var ft = { n: [140], f: [162] };
    var a = pose(m({ x: 150, H: 82, t: 4, h: -8, hand: [28, 140], ra: 176, bv: 1, bat: 0, bx: 430, bh: 176 }, ft));
    var c = pose(m({ x: 152, H: 82, t: 6, h: -8, hand: [36, 146], ra: 166, bv: 1, bat: 1 }, ft));
    var b = pose(m({ x: 152, H: 82, t: 6, h: -8, hand: [36, 146], ra: 166, bv: 1, bat: 0 }, ft));
    b.p.bx = c.spot.x + 60; b.p.bh = c.spot.h + 4;
    var d = pose(m({ x: 148, H: 82, t: 2, h: -6, hand: [14, 142], ra: 196, bv: 1, bat: 1 }, ft));
    var e = pose(m({ x: 150, H: 82, t: 6, h: -4, hand: [26, 136], ra: 178, bv: 1, bat: 1 }, ft));
    return hold([F(500, a, cap('桿頭舉在耳旁，網袋朝向傳球者，給他一個目標', 'Stick head up by the ear with the pocket facing the passer — give them a target')),
      F(320, b, cap('眼睛跟著球，球桿稍微往前迎', 'Watch the ball all the way and reach the stick slightly out to meet it')),
      F(140, c, cap('球進網袋', 'The ball goes into the pocket')),
      F(300, d, cap('「軟手」：球進網的同時讓球桿順勢往後收，吸收球的力量', 'Soft hands: as it lands, let the stick give back with the ball to soak up its speed')),
      F(300, e, cap('馬上開始搖桿，把球桿帶回耳旁保護', 'Go straight into a cradle and bring the stick back by the ear to protect it')),
      F(700, e, cap('定住：球穩穩在網袋裡', 'Hold: the ball is safe in the pocket'))], 60);
  }

  /* ---------- 4. ground ball ---------- */
  function scoopClip() {
    var b = pose({ x: 150, H: 50, n: [176], f: [124], t: 60, h: -42, hand: [64, 28], ra: 'g', ra0: 60, pk: -1, bv: 1, bat: 0 });
    var ball = b.front;
    var a = pose({ x: 110, H: 78, n: [98], f: [126], t: 16, h: -12, hand: [34, 128], ra: 166, bv: 1, bat: 0, bx: ball.x, bh: ball.h });
    b.p.bx = ball.x; b.p.bh = ball.h;
    var c = pose({ x: 160, H: 50, n: [176], f: [124], t: 60, h: -42, hand: [67, 28], ra: 'g', ra0: 60, pk: -1, bv: 1, bat: 1 });
    var d = pose({ x: 176, H: 76, n: [176], f: [194, 12], t: 14, h: -8, hand: [28, 136], ra: 178, bv: 1, bat: 1 });
    var e = carry(190, { n: [176], f: [206] });
    return hold([F(500, a, cap('朝球跑過去，眼睛盯著地上的球', 'Run hard at the ball, eyes on it')),
      F(360, b, cap('屈膝壓低身體，右腳跨到球旁；下手放低，讓球桿幾乎貼平地面', 'Bend the knees and get low, right foot beside the ball; drop the bottom hand so the stick is almost flat')),
      F(240, c, cap('不減速，桿頭貼地從球下方「鏟」過去', 'Don\'t slow down — slide the head along the ground and through the ball')),
      F(300, d, cap('一進網就把球桿立起來帶到耳旁，繼續往前跑', 'As soon as it is in, bring the stick straight up to the ear and keep running')),
      F(300, e, cap('站穩，開始搖桿保護球', 'Settle and cradle to protect the ball')),
      F(700, e, cap('定住：成功拿到地面球', 'Hold: ground ball won'))], 60);
  }

  /* ---------- 5. overhand shot ---------- */
  function shotClip() {
    var a = carry(120, { n: [110], f: [134] });
    var b = pose({ x: 132, H: 80, n: [110], f: [160, 12], t: 0, h: -4, hand: [-20, 160], nb: 1, ra: 228, bv: 1, bat: 1 });
    var c = pose({ x: 146, H: 76, n: [110], f: [178], t: 6, h: -6, hand: [-8, 168], nb: 1, ra: 208, bv: 1, bat: 1 });
    var d = pose({ x: 158, H: 70, n: [110], f: [178], t: 22, h: -10, hand: [40, 154], ra: 138, bv: 1, bat: 1 });
    var e = pose({ x: 162, H: 68, n: [110], f: [178], t: 40, h: -22, hand: [52, 86], ra: 52, bv: 1, bat: 0 });
    e.p.bx = d.spot.x + 130; e.p.bh = 80;
    var f = m(e.p, { bx: GOAL_X + 20, bh: 50 });
    return hold([F(500, a, cap('持桿在耳旁，抬頭看球門和守門員', 'Stick by the ear, head up to see the goal and the goalkeeper')),
      F(320, b, cap('側身，雙手把球桿遠遠拉到身後，左腳朝球門跨出', 'Turn side-on, take the stick well back behind you with both hands, and step at the goal with the left foot')),
      F(200, c, cap('左腳落地撐住，髖部先往前轉', 'Plant the left foot and let the hips turn first')),
      F(130, d, cap('肩膀跟著轉，上手用力推、下手用力拉，在頭的前上方出手', 'The shoulders follow; push hard with the top hand, pull hard with the bottom hand, and release up in front of the head')),
      F(300, e, cap('隨揮：桿頭一路往下壓向球門，身體跟著前傾', 'Follow through: snap the head down towards the goal and let the body carry forward')),
      { d: 700, p: f, c: cap('定住，看球進網', 'Hold, and watch the ball into the net') }], 60);
  }

  /* dress(F): hand and wrist detail (added 18 Dec 2026). Both hands hold the stick ('grip'); each wrist turns the hand to follow the stick in it
   * (stick angle `ra` against the forearm), kept inside the wrist's range: the cradle rolls the top wrist out and back, the pass and shot cock it. */
  function wrapA(a) { while (a > 180) a -= 360; while (a <= -180) a += 360; return a; }
  function clampW(v) { return Math.max(-70, Math.min(80, v)); }
  function dress(F) {
    F.forEach(function (fr) {
      var p = fr.p;
      p.wN = clampW(wrapA(p.ra - p.sl)); p.wF = clampW(wrapA(p.ra - p.fl)); p.hsN = 'grip'; p.hsF = 'grip';
    });
    return F;
  }
  /* The throwing arm goes from the carry position to the cocked one (upper arm back, forearm up) by straightening the elbow and bending it the other
   * way round in the picture as the shoulder turns the arm over, never by folding it flat on the way: an extra short frame sets that path. */
  function cockPath(F, i, mid) {
    var fr = F[i], d = Math.round(fr.d * 0.4), a = { d: d, p: m(fr.p, mid), c: fr.c };
    fr.d -= d;
    for (var j = i; j < F.length; j++) F[j].p.sl -= 360;
    F.splice(i, 0, a);
    return F;
  }
  function clips(id) {
    var F = dress(id === 'cradle' ? cradleClip() : id === 'pass' ? passClip() : id === 'catch' ? catchClip() : id === 'scoop' ? scoopClip() : shotClip());
    if (id === 'pass') cockPath(F, 1, { su: -40, sl: 80, fu: -6, fl: 60 });
    if (id === 'shot') cockPath(F, 1, { su: -40, sl: 80, fu: -6, fl: 60 });
    return F;
  }

  /* stick: a dark shaft from the butt to the throat, then the head edge-on: a white frame line and the net pocket */
  function stickSvg(hand, ra, sd, pk, sc) {
    var a = ra * D2R, ux = Math.sin(a), uy = Math.cos(a);
    var at = function (d) { return { x: hand.x + ux * d * sc, y: hand.y + uy * d * sc }; };
    var hp = headPts({ x: 0, y: 0 }, ra, sd, pk), toS = function (q) { return { x: hand.x + q.x * sc, y: hand.y + q.y * sc }; };
    var frame = hp.frame.map(toS), pocket = hp.pocket.map(toS);
    var net = S.poly(pocket.concat([frame[0]]), '#6B7180', 1.1, 'rgba(107,113,128,.35)');
    for (var i = 1; i < pocket.length - 1; i++) net += S.line(pocket[i], S.mid(frame[Math.min(i, frame.length - 1)], frame[Math.min(i - 1, frame.length - 1)]), '#A3A8B4', 0.7);
    var svg = S.line(at(-sd), at(SHAFT - sd), '#22252E', 3) + net + S.poly(frame, '#2B2F3A', 3.8) + S.poly(frame, '#FFFFFF', 1.6);
    return { svg: svg, ball: toS(hp.ball) };
  }

  function makeClip(s, view, level, lang) {
    var F2 = clips(s.id), scale = 0.7, cx = 210;
    return {
      scale: scale, base: { x: 150, ra: 178, sd: 48, pk: 1, ftN: 90, ftF: 90, luF: 1, laF: 1, face: 1, lift: 0, bv: 0, bx: 0, bh: 0, bn: 0, bf: 0, b2: 0, bft: 0, bat: 0 },
      cx: cx, ground: false, advance: 0, labelAt: [300, 34], still: 0.3, frames: F2,
      props: function (J, c) {
        var sc = c.scale, gy = c.gy, back = '', fr = '', p = c.pose;
        var sx = function (x) { return cx + (x - cx) * sc; }, sh = function (h) { return gy - h * sc; };
        back += S.line({ x: 0, y: gy }, { x: 420, y: gy }, C.ink, 2.5, ' stroke-linecap="butt"');             // the field
        if (s.id === 'shot') {                                                                                  // the goal, seen from the side
          var gx = sx(GOAL_X), gt = sh(GOAL_H), gb = sx(GOAL_X + GOAL_D);
          back += S.poly([{ x: gx, y: gt }, { x: gb, y: gy }], '#B9BCC4', 1.2);
          for (var i = 1; i < 6; i++) back += S.line({ x: gx + (gb - gx) * i / 6, y: gy }, { x: gx + (gb - gx) * i / 6, y: gt + (gy - gt) * i / 6 }, '#D5D7DD', 0.8);
          back += S.line({ x: gx, y: gy }, { x: gx, y: gt }, '#E0632A', 3.2) + S.line({ x: gx, y: gt }, { x: gx + 6 * sc, y: gt }, '#E0632A', 3.2);   // post and crossbar
        }
        var st = stickSvg(J.hN, typeof p.ra === 'number' ? p.ra : 178, typeof p.sd === "number" ? p.sd : 48, typeof p.pk === 'number' ? p.pk : 1, sc);
        fr += st.svg;
        if ((p.bv || 0) > 0.5) {
          var bt = Math.max(0, Math.min(1, p.bat || 0)), ab = 1 - bt;
          var ball = { x: sx(p.bx) * ab + st.ball.x * bt, y: sh(p.bh) * ab + st.ball.y * bt };
          fr += S.circle(ball, R * sc, '#F4D23C', '#8C7412', 1.1);
        }
        return { back: back, front: fr, hud: '' };
      }
    };
  }

  /* ---------- the five lessons ---------- */
  var LIST = [
    { id: 'cradle', n: 1, zh: '搖桿控球', py: 'Cradling', en: 'Cradling',
      type: { zh: '控球 · 基礎', en: 'Ball control · basics' }, muscles: { zh: '前臂、手腕、肩膀', en: 'Forearms, wrists, shoulders' },
      equip: { zh: '袋棍球桿、球、手套', en: 'Stick, ball, gloves' }, dose: { zh: '4 組 × 30 秒（走 → 慢跑 → 快跑）', en: '4 × 30 s (walk, jog, run)' },
      tags: { zh: ['桿在耳旁', '手腕帶動'], en: ['Stick by the ear', 'Wrists do the work'] },
      note: { zh: '上手靠近桿頭 · 下手放鬆 · 手腕轉 · 桿在耳旁', en: 'TOP HAND HIGH · LOOSE BOTTOM HAND · ROLL · BY THE EAR' },
      how: { zh: '右手（上手）握在桿頭下方不遠處，左手（下手）輕輕握住桿尾，球桿直立在右耳旁。搖桿主要靠上手的手腕：往外轉、再轉回來，讓桿頭在耳旁來回擺動；下手放鬆當作支點。這個擺動產生的離心力會把球壓在網袋裡，即使跑動或被碰撞也不容易掉。配合步伐保持節奏，讓身體擋在球桿和防守者之間。',
        en: 'The right (top) hand holds the shaft a little below the head and the left (bottom) hand holds the butt end loosely, with the stick upright beside the right ear. The cradle comes mainly from the top wrist: roll it out, then back in, so the head swings to and fro beside the ear while the bottom hand stays loose as the pivot. The swinging presses the ball into the pocket, so it stays in while you run or get bumped. Keep the rhythm with your steps and keep your body between the stick and the defender.' },
      mistakes: { zh: '用整隻手臂大幅揮動；下手握太緊；球桿伸到身體前方容易被打掉；邊跑邊低頭看網袋。', en: 'Swinging the whole arm in big arcs; gripping hard with the bottom hand; holding the stick out in front where it can be checked; looking down at the pocket while running.' },
      practice: { zh: '先原地搖桿 30 秒，再走路、慢跑、快跑各 30 秒，全程不看網袋；熟練後換成只用上手單手搖桿。', en: 'Cradle on the spot for 30 seconds, then walking, jogging and running for 30 seconds each, never looking at the pocket; once it is easy, try it one-handed with the top hand.' },
      use: { zh: '搖桿讓你帶球跑動時不掉球，也是傳球和射門的起點。', en: 'Cradling keeps the ball in while you move, and every pass and shot starts from it.' },
      bars: [['控球', 'Ball control', 92], ['手腕', 'Wrists', 90], ['節奏', 'Rhythm', 86], ['視野', 'Vision', 80]] },

    { id: 'pass', n: 2, zh: '過肩傳球', py: 'Overhand Pass', en: 'The Overhand Pass',
      type: { zh: '傳球', en: 'Passing' }, muscles: { zh: '肩膀、手臂、核心轉體', en: 'Shoulders, arms, core rotation' },
      equip: { zh: '球桿、球、同伴或擋牆', en: 'Stick, ball, a partner or a wall' }, dose: { zh: '3 組 × 20 次', en: '3 sets × 20 passes' },
      tags: { zh: ['上手推、下手拉', '桿頭指向目標'], en: ['Push top, pull bottom', 'Point the head at the target'] },
      note: { zh: '側身 · 桿在肩後 · 推拉 · 指向目標', en: 'SIDE-ON · STICK BACK · PUSH AND PULL · POINT AT THE TARGET' },
      how: { zh: '側身站，左肩對著目標。球桿往後舉到右肩後上方，桿頭在後，下手（左手）在胸前、桿尾指向目標。左腳朝目標跨出，同時上手往前推、下手往腋下拉，兩手像槓桿一樣讓桿頭從肩上甩過。大約在頭的前上方出球，最後桿頭指向隊友的桿頭。',
        en: 'Stand side-on with the left shoulder towards the target. Take the stick back so the head is above and behind the right shoulder, with the bottom (left) hand in front of the chest and the butt pointing at the target. Step at the target with the left foot as the top hand pushes forward and the bottom hand pulls in towards the armpit, so the two hands work like a lever and whip the head over the shoulder. The ball leaves up in front of the head, and you finish with the head of your stick pointing at your team-mate\'s stick.' },
      mistakes: { zh: '正面對著目標、沒有側身；只用上手推、下手不拉；桿頭太低變成側甩；出球太晚讓球砸地；隨揮沒有指向目標。', en: 'Facing the target square-on instead of side-on; pushing with the top hand only and not pulling with the bottom; dropping the head into a sidearm throw; releasing late so the ball hits the ground; not finishing towards the target.' },
      practice: { zh: '對著牆在 5 公尺外傳接，每組 20 次，目標是牆上一個方框；再和同伴拉遠到 10–15 公尺。', en: 'Throw at a box marked on a wall from 5 m and catch the rebound, 20 per set; then pass with a partner at 10–15 m.' },
      use: { zh: '快速準確的傳球讓球比防守者跑得更快，在 6 人制的小場地尤其重要。', en: 'Quick, accurate passing moves the ball faster than any defender can run — especially important on the small sixes field.' },
      bars: [['準確度', 'Accuracy', 92], ['協調', 'Coordination', 88], ['轉體', 'Rotation', 82], ['力量', 'Power', 75]] },

    { id: 'catch', n: 3, zh: '軟手接球', py: 'Soft-Hands Catch', en: 'Catching with Soft Hands',
      type: { zh: '接球', en: 'Catching' }, muscles: { zh: '手眼協調、前臂、手腕', en: 'Hand-eye, forearms, wrists' },
      equip: { zh: '球桿、球、同伴或擋牆', en: 'Stick, ball, a partner or a wall' }, dose: { zh: '3 組 × 20 次', en: '3 sets × 20 catches' },
      tags: { zh: ['給傳球者目標', '順勢往後收'], en: ['Give a target', 'Give with the ball'] },
      note: { zh: '桿頭在耳旁 · 看球進網 · 往後收 · 馬上搖桿', en: 'HEAD BY THE EAR · WATCH IT IN · GIVE BACK · CRADLE AT ONCE' },
      how: { zh: '把桿頭舉在耳旁，網袋朝向傳球者，給他一個清楚的目標。眼睛跟著球直到進網，球桿稍微往前迎。球進網的那一刻，讓球桿順勢往後收（像用網子接住一顆雞蛋），把球的力量吸收掉，接著馬上開始搖桿，把球桿帶回耳旁保護。',
        en: 'Hold the head of the stick up by your ear with the pocket facing the passer, so they have a clear target. Watch the ball all the way into the net, reaching the stick slightly out to meet it. As it lands, let the stick give back with the ball — like catching an egg in a net — to soak up its speed, then go straight into a cradle and bring the stick back beside your ear.' },
      mistakes: { zh: '球桿握死不動，球彈出網袋；用桿頭去「打」球；眼睛提早離開球；接到球後把球桿放到身體前方。', en: 'A stiff stick that lets the ball bounce out; stabbing at the ball with the head; taking the eyes off it too early; dropping the stick out in front after the catch.' },
      practice: { zh: '對著牆輕傳後接球，每次都數「進網—收—搖」；每組 20 次，再逐漸加大力量和距離。', en: 'Throw softly at a wall and catch the rebound, saying "in — give — cradle" each time, 20 per set; then build up the pace and distance.' },
      use: { zh: '接得穩才能傳得快；好的接球能讓你一接到球就馬上傳出或射門。', en: 'Clean catching is what makes fast passing possible; a good catch lets you pass or shoot the moment the ball arrives.' },
      bars: [['手眼協調', 'Hand-eye', 92], ['手感', 'Soft hands', 92], ['專注', 'Focus', 86], ['反應', 'Reaction', 84]] },

    { id: 'scoop', n: 4, zh: '地面球', py: 'Ground Ball', en: 'The Ground Ball',
      type: { zh: '搶球', en: 'Winning the ball' }, muscles: { zh: '大腿、臀部、核心', en: 'Thighs, glutes, core' },
      equip: { zh: '球桿、數顆球', en: 'Stick, several balls' }, dose: { zh: '3 組 × 10 顆', en: '3 sets × 10 balls' },
      tags: { zh: ['壓低身體', '跑過球、不停下'], en: ['Get low', 'Run through, don\'t stop'] },
      note: { zh: '屈膝 · 下手放低 · 鏟過去 · 立刻舉桿', en: 'BEND THE KNEES · BOTTOM HAND LOW · SCOOP THROUGH · STICK UP' },
      how: { zh: '朝球全速跑過去，眼睛盯著球。快到球時屈膝壓低身體（不是只彎腰），右腳跨到球旁；把下手放低，讓球桿幾乎貼平地面、網袋朝上。不要減速，讓桿頭貼著地面從球下方鏟過去，球一進網就把球桿立起來帶到耳旁，邊跑邊搖桿保護球。',
        en: 'Run hard at the ball with your eyes on it. As you arrive, bend the knees to get low (not just the waist) and put the right foot beside the ball; drop the bottom hand so the stick is almost flat with the pocket facing up. Without slowing down, slide the head along the ground and through the ball, and as soon as it is in, bring the stick straight up beside the ear and cradle as you run on.' },
      mistakes: { zh: '只彎腰不屈膝；下手太高讓桿頭戳到球把球推走；到球前減速或停下；撿到球後球桿留在低處被打掉。', en: 'Bending at the waist without bending the knees; a high bottom hand so the head stabs the ball away; slowing down or stopping at the ball; leaving the stick low after the scoop where it can be checked.' },
      practice: { zh: '把 10 顆球排成一列相隔 5 公尺，一路跑過去一顆一顆撿起、舉桿到耳旁，再放下下一顆；3 組。', en: 'Line up 10 balls 5 m apart and run the line scooping each one, bringing the stick to the ear and dropping the ball before the next — 3 runs.' },
      use: { zh: '搶到地面球就是拿到球權；比賽中很多球都是在地上決定的。', en: 'Winning a ground ball wins possession, and a great many possessions in a game are decided on the ground.' },
      bars: [['腿力', 'Leg strength', 88], ['積極度', 'Hustle', 92], ['技術', 'Technique', 88], ['平衡', 'Balance', 84]] },

    { id: 'shot', n: 5, zh: '過肩射門', py: 'Overhand Shot', en: 'The Overhand Shot',
      type: { zh: '射門', en: 'Shooting' }, muscles: { zh: '腿、髖部與核心轉體、肩膀、手臂', en: 'Legs, hip and core rotation, shoulders, arms' },
      equip: { zh: '球桿、球、球門', en: 'Stick, balls, a goal' }, dose: { zh: '3 組 × 10 球', en: '3 sets × 10 shots' },
      tags: { zh: ['髖先轉、肩再轉', '桿頭往下壓'], en: ['Hips, then shoulders', 'Snap the head down'] },
      note: { zh: '側身 · 拉遠 · 髖肩依序轉 · 往下壓', en: 'SIDE-ON · STICK BACK · HIPS THEN SHOULDERS · SNAP DOWN' },
      how: { zh: '射門和過肩傳球的動作相同，只是更大、更快。側身，雙手把球桿遠遠拉到身後，讓雙手離開身體、增加擺動距離。左腳朝球門跨出撐住，髖部先轉、肩膀再跟著轉，上手用力推、下手用力拉，在頭的前上方出手。隨揮時桿頭一路往下壓向球門，身體跟著前傾。瞄準守門員難以伸到的角落，而不是守門員本身。',
        en: 'The shot is the overhand pass made bigger and faster. Turn side-on and take the stick well back with both hands, hands away from the body for a longer swing. Step at the goal and plant the left foot, let the hips turn first and the shoulders follow, then push hard with the top hand and pull hard with the bottom hand, releasing up in front of the head. Follow through by snapping the head of the stick down towards the goal and letting the body carry forward. Aim for the corners the goalkeeper cannot reach, not at the goalkeeper.' },
      mistakes: { zh: '雙手貼著身體、擺動太短；手臂先動、身體沒轉；出手太早讓球飛高；射門前低頭看球桿，沒看守門員的位置。', en: 'Hands tight to the body so the swing is short; arms first with no body turn; releasing early so the ball sails high; looking at your stick instead of where the goalkeeper is.' },
      practice: { zh: '在球門四個角掛上目標，從 8 公尺外每組射 10 球，記錄命中數；熟練後改成接球後馬上射門。', en: 'Hang targets in the four corners of the goal and take 10 shots per set from 8 m, counting the hits; once it is steady, shoot straight off a catch.' },
      use: { zh: '在 6 人制有限的進攻時間內，一個又快又準的射門最能把機會變成分數。', en: 'With the shot clock running in sixes, a quick, accurate shot is what turns a chance into a goal.' },
      bars: [['力量', 'Power', 90], ['準確度', 'Accuracy', 88], ['轉體', 'Rotation', 90], ['時機', 'Timing', 85]] }
  ];

  w.LACROSSE = { LIST: LIST, makeClip: makeClip, GOAL_X: GOAL_X };
  if (WARN.length && w.console) w.console.warn('lacrosse-data:', WARN.join('; '));
})(window);
