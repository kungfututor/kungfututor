/* Field hockey — 5 lessons: grip and ready position, open-stick dribble, push pass, hit, block tackle.
 * Side view of a right-handed player moving towards +x. Simplifications: a real player carries the ball out in front
 * and a little to the right of the body, and the flat face of the stick looks to the left (across the picture); here
 * the stick and ball are drawn in front of the body and the flat face is drawn as the side that meets the ball (+x).
 * In the block tackle a real defender lays the stick almost flat on the ground across the attacker's path; from the
 * side that stick points forward and down, which is how it is drawn here.
 * The stick (about 92 cm = 97 units, 0.0095 m per unit) is drawn from the near hand (the right, lower hand) along the
 * pose key `ra` (absolute angle like the limbs: 0 = down, 90 = forward, 180 = up). `sd` = how far the near hand sits
 * below the top of the stick; the far hand (the left) holds the very top. The poses are written as positions (feet,
 * hips, near hand) and turned into joint angles below, so the feet stand on the floor, the stick head touches the
 * ground where it should and the left hand really holds the top of the stick. The left arm reaches across the body,
 * so it is drawn foreshortened (`luF`/`laF` < 1).
 * The ball: `bx`/`bh` = position and centre height above the ground in figure units, `bat` = on the ground at the stick
 * head (the flat face), `bv` = shown. GOAL_X = where the goal's front post stands (figure units), shared with the 3D Lab.
 * Our own wording of widely taught technique; the rules in the guide follow the FIH Rules of Hockey.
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

  /* the stick: 87 units of shaft from the top to the heel, then a 10-unit hooked head that curls forward and up.
     Head points are (along the shaft, sideways towards the curl) from the heel. */
  var GOAL_X = 470, GOAL_H = 225, GOAL_D = 126;                 // goal 2.14 m high; the net runs back about 1.2 m
  var STICK = { shaft: 87, head: [[0, 0], [5, 1], [8.5, 4], [9, 8], [7, 11]] };
  var R = 5;                                                       // ball radius: a 7.3 cm ball is 3.8 units, drawn a little larger to be seen
  function headPts(hand, ra, sd) {
    var a = ra * D2R, ux = Math.sin(a), uy = Math.cos(a), vx = Math.cos(a), vy = -Math.sin(a), d0 = STICK.shaft - sd;
    return STICK.head.map(function (q) { return { x: hand.x + ux * (d0 + q[0]) + vx * q[1], y: hand.y + uy * (d0 + q[0]) + vy * q[1] }; });
  }
  /* the angle that puts the lowest point of the head on the ground (floor at y = fy, hip at 0, y down) */
  function groundRa(hand, fy, sd, ra0) {
    var best = ra0, be = 1e9;
    for (var r = ra0 - 70; r <= ra0 + 70; r += 0.25) {
      var low = -1e9;
      headPts(hand, r, sd).forEach(function (q) { low = Math.max(low, q.y); });
      var e = Math.abs(low - (fy - 2)) + 0.002 * Math.abs(r - ra0);
      if (e < be) { be = e; best = r; }
    }
    if (be > 1) WARN.push('stick cannot reach the ground ' + be.toFixed(1));
    return Math.round(best * 4) / 4;
  }
  /* o: x = hip; H = hip-to-ankle height; n / f = [world x of the near / far ankle, how high it is lifted];
     t, h = trunk and head; hand = [x from the hip, height above the floor] of the near hand; sd; ra = angle or 'g'
     (stick head on the ground, searched near ra0). Returns the pose and, in `spot`, where the ball sits on the stick. */
  function pose(o) {
    var H = o.H, fy = H + 3, hip = { x: 0, y: 0 };
    var p = { x: o.x, t: o.t, h: o.h || 0, sd: o.sd, ftN: 90, ftF: 90 };
    [['n', 'tu', 'tl'], ['f', 'bu', 'bl']].forEach(function (k) {
      var tg = { x: o[k[0]][0] - o.x, y: H - (o[k[0]][1] || 0) };
      if (dist(hip, tg) > 87.9) WARN.push('leg too short ' + k[0] + ' ' + dist(hip, tg).toFixed(1));
      var r = ik(hip, tg, 44, 44, 1); p[k[1]] = r[0]; p[k[2]] = r[1];
      /* a foot lifted off the floor (a step) hangs relaxed with the toes slightly pointed; a foot on the floor stays flat */
      if ((o[k[0]][1] || 0) > 5) p[k[0] === 'n' ? 'ftN' : 'ftF'] = r[1] + 90 - 20;
    });
    var sh = P(hip, 58, 180 - o.t), hd = { x: o.hand[0], y: fy - o.hand[1] };
    if (dist(sh, hd) > 57.9) WARN.push('near hand out of reach ' + dist(sh, hd).toFixed(1));
    var a = ik(sh, hd, 30, 28, -1); p.su = a[0]; p.sl = a[1];
    hd = P(P(sh, 30, a[0]), 28, a[1]);
    p.ra = o.ra === 'g' ? groundRa(hd, fy, o.sd, o.ra0 === undefined ? 25 : o.ra0) : o.ra;
    var u = { x: Math.sin(p.ra * D2R), y: Math.cos(p.ra * D2R) }, top = { x: hd.x - (o.sd - 2.5) * u.x, y: hd.y - (o.sd - 2.5) * u.y };
    if (dist(sh, top) > 57.9) WARN.push('top hand out of reach ' + dist(sh, top).toFixed(1));
    /* the left arm reaches across the body to the top of the stick, so from the side it looks shorter than it is:
       it is drawn foreshortened (luF / laF) rather than folded back like a wing */
    var k = Math.round(Math.min(1, Math.max(0.5, dist(sh, top) / 52)) * 100) / 100;
    var b = ik(sh, top, 30 * k, 28 * k, -1); p.fu = b[0]; p.fl = b[1]; p.luF = k; p.laF = k;
    var front = null;
    headPts(hd, p.ra, o.sd).forEach(function (q) { if (!front || q.x > front.x) front = q; });
    ['bv', 'bat', 'bx', 'bh'].forEach(function (k) { if (o[k] !== undefined) p[k] = o[k]; });
    var spot = { x: o.x + front.x + R + 0.5, h: R + 1.5 };
    if (o.bat === 1 && o.bx === undefined) { p.bx = spot.x; p.bh = spot.h; }        // the same spot as a plain position, for the 3D Lab
    for (var k in p) if (typeof p[k] === 'number') p[k] = Math.round(p[k] * 100) / 100;
    return { p: p, spot: spot };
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

  /* the ready position: feet wider than the shoulders (left foot ahead), knees bent, back fairly flat, right hand
     about halfway down the stick, stick head on the ground in front of the body */
  function ready(x, extra) {
    return pose(m({ x: x, H: 66, n: [x - 14], f: [x + 22], t: 48, h: -34, hand: [50, 55], sd: 36, ra: 'g' }, extra || {}));
  }

  /* ---------- 1. grip and ready position ---------- */
  function gripClip() {
    var up = pose({ x: 150, H: 82, n: [140], f: [164], t: 24, h: -6, hand: [40, 84], sd: 10, ra: 'g', ra0: 15 });
    var r = ready(150), look = ready(150, { h: -44 });
    return hold([F(600, up, cap('左手握在球桿最頂端，手背朝前；右手先放在左手正下方', 'Left hand right at the top of the stick, back of the hand facing forward; the right hand just below it for now')),
      F(500, up, cap('左手負責轉動球桿，右手輕輕環握、讓球桿可以在手中轉動', 'The left hand turns the stick; the right hand holds it loosely so the stick can turn inside it')),
      F(560, r, cap('右手沿球桿滑到大約一半的位置，同時屈膝、身體前傾', 'Slide the right hand about halfway down the stick as you bend the knees and lean forward')),
      F(500, r, cap('雙腳比肩寬、左腳在前，背部平直，桿頭平放在身前地上', 'Feet wider than the shoulders, left foot ahead, back flat, stick head on the ground in front of you')),
      F(700, look, cap('抬頭看場上，用眼角餘光看球', 'Head up to see the field; keep the ball in the corner of your eye'))], 60);
  }

  /* ---------- 2. open-stick dribble ---------- */
  function dribbleClip() {
    var a = ready(110, { bv: 1, bat: 1 });
    var b = pose({ x: 130, H: 68, n: [140, 12], f: [132], t: 46, h: -36, hand: [54, 56], sd: 36, ra: 'g', bv: 1, bat: 0 });
    b.p.bx = b.spot.x + 10; b.p.bh = b.spot.h;
    var c = pose({ x: 152, H: 66, n: [168], f: [132], t: 48, h: -36, hand: [50, 55], sd: 36, ra: 'g', bv: 1, bat: 1 });
    var d = pose({ x: 164, H: 68, n: [168], f: [188, 12], t: 46, h: -36, hand: [54, 56], sd: 36, ra: 'g', bv: 1, bat: 0 });
    d.p.bx = d.spot.x + 10; d.p.bh = d.spot.h;
    var e = pose({ x: 190, H: 66, n: [176], f: [212], t: 48, h: -36, hand: [50, 55], sd: 36, ra: 'g', bv: 1, bat: 1 });
    return hold([F(420, a, cap('準備姿勢，球在右腳前方、貼著球桿平面', 'Ready position, ball in front of the right foot against the flat face')),
      F(300, b, cap('用球桿平面把球輕推向前，同時跨步', 'Push the ball a short way forward with the flat face as you step')),
      F(300, c, cap('跟上去，再讓球桿碰到球——球一直在可控制的距離內', 'Catch up and meet the ball again — it never leaves your reach')),
      F(300, d, cap('再推一次，膝蓋保持彎曲，抬頭看前方', 'Push again; knees stay bent, head up')),
      F(300, e, cap('收步，把球停在球桿前', 'Settle the feet and stop the ball on the stick')),
      F(700, e, cap('定住：球在身前，可以傳、可以帶', 'Hold: ball in front, ready to pass or carry on'))], 60);
  }

  /* ---------- 3. push pass ---------- */
  function pushClip() {
    var a = pose({ x: 146, H: 62, n: [138], f: [188], t: 50, h: -36, hand: [46, 50], sd: 40, ra: 'g', ra0: 10, bv: 1, bat: 1 });
    var b = pose({ x: 164, H: 62, n: [138], f: [188], t: 50, h: -36, hand: [52, 50], sd: 40, ra: 'g', ra0: 20, bv: 1, bat: 1 });
    var c = pose({ x: 170, H: 62, n: [138], f: [188], t: 46, h: -36, hand: [56, 48], sd: 40, ra: 'g', ra0: 30, bv: 1, bat: 1 });
    var d = pose({ x: 172, H: 64, n: [138], f: [188], t: 40, h: -34, hand: [56, 54], sd: 40, ra: 52, bv: 1, bat: 0 });
    d.p.bx = c.spot.x + 70; d.p.bh = c.spot.h;
    var e = m(d.p, { bx: 480 });
    return hold([F(440, a, cap('雙手分開握低，球在身前、桿面貼著球，重心在右腳', 'Hands apart and low, ball in front with the stick face touching it, weight on the right foot')),
      F(320, b, cap('不後擺：重心從右腳移到左腳，球桿推著球走', 'No backswing: shift the weight from the right foot to the left and let the stick carry the ball')),
      F(240, c, cap('右手往前推、左手往後拉，球貼著地面送出', 'Right hand pushes, left hand pulls back; the ball leaves along the ground')),
      F(300, d, cap('隨揮：球桿低低地指向目標', 'Follow through: the stick stays low and points at the target')),
      { d: 700, p: e, c: cap('定住隨揮姿勢，看著球到達隊友', 'Hold the follow-through and watch the ball reach your team-mate') }], 60);
  }

  /* ---------- 4. the hit ---------- */
  function hitClip() {
    var a = pose({ x: 146, H: 74, n: [132], f: [170], t: 40, h: -30, hand: [40, 72], sd: 7, ra: 'g', ra0: 30, bv: 1, bat: 1 });
    var ball = a.spot;
    var b = pose({ x: 144, H: 74, n: [132], f: [170], t: 30, h: -24, hand: [-2, 96], sd: 7, ra: -100, bv: 1, bat: 0, bx: ball.x, bh: ball.h });
    var c = pose({ x: 150, H: 72, n: [132], f: [170], t: 36, h: -28, hand: [30, 80], sd: 7, ra: -62, bv: 1, bat: 0, bx: ball.x, bh: ball.h });
    var d = pose({ x: 154, H: 72, n: [132], f: [170], t: 40, h: -30, hand: [40, 72], sd: 7, ra: 'g', ra0: 25, bv: 1, bat: 1 });
    var e = pose({ x: 160, H: 74, n: [132], f: [170], t: 32, h: -24, hand: [56, 92], sd: 7, ra: 100, bv: 1, bat: 0 });
    e.p.bx = d.spot.x + 120; e.p.bh = d.spot.h;
    var f = m(e.p, { bx: 480 });
    return hold([F(500, a, cap('右手滑上來，雙手靠在一起握在球桿頂端；球在左腳前方', 'Slide the right hand up so both hands are together at the top; ball just ahead of the left foot')),
      F(380, b, cap('後擺：球桿往後舉到大約腰到肩的高度，不要舉過頭', 'Backswing: take the stick back to about waist-to-shoulder height, never over the head')),
      F(180, c, cap('下揮：手臂和身體一起轉動，眼睛看球', 'Downswing: arms and body turn together, eyes on the ball')),
      F(140, d, cap('擊球：頭在球的上方，桿面正對目標，球貼地出去', 'Contact: head over the ball, flat face square to the target, the ball goes along the ground')),
      F(300, e, cap('隨揮朝向目標，球桿不要高過肩膀', 'Follow through towards the target, stick no higher than the shoulder')),
      { d: 700, p: f, c: cap('定住平衡的收桿姿勢', 'Hold a balanced finish') }], 60);
  }

  /* ---------- 5. block tackle (the attacker and the ball come from the right) ---------- */
  function tackleClip() {
    var a = ready(150, { bv: 1, bat: 0, bx: 360, bh: R + 1.5 });
    var b = pose({ x: 146, H: 62, n: [130], f: [168], t: 50, h: -38, hand: [50, 50], sd: 42, ra: 'g', bv: 1, bat: 0, bx: 290, bh: R + 1.5 });
    var c = pose({ x: 150, H: 54, n: [126], f: [178], t: 54, h: -40, hand: [56, 34], sd: 48, ra: 'g', ra0: 55, bv: 1, bat: 1 });
    var d = ready(150, { bv: 1, bat: 1 });
    return hold([F(500, a, cap('防守準備姿勢：站在對手和球門之間，看球不看人', 'Defensive ready position: goal-side of the attacker, watching the ball, not the player')),
      F(400, b, cap('壓低重心，右手往下滑，耐心等對手把球帶離球桿', 'Get lower, slide the right hand down and wait for the attacker to let the ball off the stick')),
      F(300, c, cap('出桿阻截：球桿低而穩地放在球路上，平面迎球', 'Block: put the stick low and firm across the ball\'s path, flat face to the ball')),
      F(500, c, cap('球撞上球桿停下——不碰對手的身體或球桿', 'The ball runs into the stick and stops — no contact with the attacker\'s body or stick')),
      F(400, d, cap('把球帶走並站起來，回到準備姿勢', 'Take the ball away and come back up into the ready position')),
      F(700, d, cap('定住：球在自己的球桿上', 'Hold: the ball is yours'))], 60);
  }

  /* dress(id, F): hand and wrist detail (added 18 Dec 2026). Both hands hold the stick ('grip'); each wrist turns the hand to follow the stick in it
   * (stick angle `ra` against the forearm), kept inside the wrist's range. Grip lesson, frame 2: the right hand holds loosely so the stick can turn in it. */
  function wrapA(a) { while (a > 180) a -= 360; while (a <= -180) a += 360; return a; }
  function clampW(v) { return Math.max(-70, Math.min(80, v)); }
  function dress(id, F) {
    F.forEach(function (fr, i) {
      var p = fr.p;
      p.wN = clampW(wrapA(p.ra - p.sl)); p.wF = clampW(wrapA(p.ra - p.fl));
      p.hsN = id === 'grip' && i === 1 ? 'relaxed' : 'grip'; p.hsF = 'grip';
    });
    return F;
  }
  function clips(id) {
    return dress(id, id === 'grip' ? gripClip() : id === 'dribble' ? dribbleClip() : id === 'push' ? pushClip() : id === 'hit' ? hitClip() : tackleClip());
  }

  /* stick: a dark grip on the top third, a blue shaft and the hooked head; returns the point where the ball meets the face */
  function stickSvg(hand, ra, sd, sc) {
    var a = ra * D2R, ux = Math.sin(a), uy = Math.cos(a);
    var at = function (d) { return { x: hand.x + ux * d * sc, y: hand.y + uy * d * sc }; };
    var heel = STICK.shaft - sd;
    var pts = headPts({ x: 0, y: 0 }, ra, sd).map(function (q) { return { x: hand.x + q.x * sc, y: hand.y + q.y * sc }; });
    var svg = S.line(at(-sd), at(-sd + 30), '#22252E', 3.4) + S.line(at(-sd + 30), at(heel), '#1F5FA8', 3) +
      S.poly([at(heel - 2)].concat(pts), '#1F5FA8', 3.6);
    var front = pts[0];
    pts.forEach(function (q) { if (q.x > front.x) front = q; });
    return { svg: svg, front: front };
  }

  function makeClip(s, view, level, lang) {
    var F2 = clips(s.id), scale = 0.72, cx = 210;
    return {
      scale: scale, base: { x: 150, ra: 25, sd: 36, ftN: 90, ftF: 90, luF: 1, laF: 1, face: 1, lift: 0, bv: 0, bat: 0, bx: 300, bh: R + 1.5 },
      cx: cx, ground: false, advance: 0, labelAt: [300, 34], still: 0.3, frames: F2,
      props: function (J, c) {
        var sc = c.scale, gy = c.gy, back = '', fr = '', p = c.pose;
        var sx = function (x) { return cx + (x - cx) * sc; }, sh = function (h) { return gy - h * sc; };
        back += S.line({ x: 0, y: gy }, { x: 420, y: gy }, C.ink, 2.5, ' stroke-linecap="butt"');             // the pitch
        if (s.id === 'hit') {                                                                                   // the goal, seen from the side
          var gx = sx(GOAL_X), gt = sh(GOAL_H), gb = sx(GOAL_X + GOAL_D);
          back += S.poly([{ x: gx, y: gt }, { x: gx + 18 * sc, y: gt }, { x: gb, y: sh(46) }, { x: gb, y: gy }], '#B9BCC4', 1.2);
          for (var i = 1; i < 6; i++) back += S.line({ x: gx + (gb - gx) * i / 6, y: gy }, { x: gx + (gb - gx) * i / 6, y: gt + (sh(46) - gt) * i / 6 }, '#D5D7DD', 0.8);
          back += S.rect(gb - 2, sh(46), 3, gy - sh(46), '#5D6475');                                         // the backboard
          back += S.line({ x: gx, y: gy }, { x: gx, y: gt }, '#5D6475', 3.2) + S.line({ x: gx, y: gt }, { x: gx + 18 * sc, y: gt }, '#5D6475', 3.2);   // post and crossbar
        }
        var st = stickSvg(J.hN, typeof p.ra === 'number' ? p.ra : 25, typeof p.sd === 'number' ? p.sd : 36, sc);
        fr += st.svg;
        if ((p.bv || 0) > 0.5) {
          var bt = Math.max(0, Math.min(1, p.bat || 0)), ab = 1 - bt;
          var on = { x: st.front.x + (R + 0.5) * sc, y: gy - (R + 1.5) * sc };                    // on the ground at the stick head
          var ball = { x: sx(p.bx) * ab + on.x * bt, y: sh(p.bh) * ab + on.y * bt };
          fr += S.circle(ball, R * sc, '#FFFFFF', '#5D6475', 1.1);
        }
        return { back: back, front: fr, hud: '' };
      }
    };
  }

  /* ---------- the five lessons ---------- */
  var LIST = [
    { id: 'grip', n: 1, zh: '握桿與準備姿勢', py: 'Grip and Ready Position', en: 'Grip and Ready Position',
      type: { zh: '基礎', en: 'Basics' }, muscles: { zh: '大腿、臀部、下背、前臂', en: 'Thighs, glutes, lower back, forearms' },
      equip: { zh: '曲棍球桿、護脛、護齒', en: 'Stick, shin guards, mouthguard' }, dose: { zh: '3 組 × 30 秒低姿勢', en: '3 × 30 s in the low ready position' },
      tags: { zh: ['左手在上', '只用平面觸球'], en: ['Left hand on top', 'Flat side only'] },
      note: { zh: '左手在頂端 · 右手在中段 · 屈膝 · 抬頭', en: 'LEFT HAND ON TOP · RIGHT HAND HALFWAY · KNEES BENT · HEAD UP' },
      how: { zh: '曲棍球桿是為右手在下、左手在上而做的，左撇子也一樣這樣握。左手握在球桿最頂端，手背大致朝前，由左手負責轉動球桿；右手放在球桿中段附近，輕輕環握，讓球桿能在手中轉動。雙腳比肩寬、左腳稍前，膝蓋彎曲、背部平直前傾，桿頭平放在身前地上，平面朝向球。抬頭看場上，用眼角餘光看球。',
        en: 'Hockey sticks are made to be held left hand on top, right hand below — left-handed players hold them the same way. The left hand grips the very top with the back of the hand roughly facing forward, and it is the left hand that turns the stick; the right hand sits about halfway down and holds loosely so the stick can turn inside it. Stand with the feet wider than the shoulders, left foot a little ahead, knees bent and back flat as you lean forward, stick head on the ground in front of you with the flat face towards the ball. Keep the head up to see the field and the ball in the corner of your eye.' },
      mistakes: { zh: '右手在上（握反了）；運球時雙手併在一起；站得太直、桿頭離地；右手握太緊讓球桿轉不動；一直低頭盯著球。', en: 'Right hand on top (the wrong way round); hands together at the top while dribbling; standing tall with the stick off the ground; a tight right hand that stops the stick turning; staring down at the ball.' },
      practice: { zh: '在準備姿勢中，只用左手把球桿從正面轉到反面再轉回來，右手放鬆；3 組 × 20 次。再保持低姿勢 30 秒，同伴舉手指示方向，你抬頭說出數字。', en: 'In the ready position, turn the stick from open to reverse and back with the left hand only, right hand loose — 3 sets of 20. Then hold the low position for 30 seconds while a partner holds up fingers for you to call out, so the head stays up.' },
      use: { zh: '所有的運球、傳球和防守都從這個握法和姿勢開始。', en: 'Every dribble, pass and tackle starts from this grip and this position.' },
      bars: [['握桿', 'Grip', 92], ['平衡', 'Balance', 88], ['腿力', 'Leg strength', 82], ['視野', 'Vision', 80]] },

    { id: 'dribble', n: 2, zh: '正手運球', py: 'Open-Stick Dribble', en: 'Open-Stick Dribble',
      type: { zh: '控球', en: 'Ball control' }, muscles: { zh: '腿、核心、前臂', en: 'Legs, core, forearms' },
      equip: { zh: '球桿、球、標誌盤', en: 'Stick, ball, cones' }, dose: { zh: '4 組 × 20 公尺', en: '4 sets × 20 m' },
      tags: { zh: ['球在右腳前方', '小步輕推'], en: ['Ball ahead of the right foot', 'Small, soft pushes'] },
      note: { zh: '球在身前 · 輕推 · 跟上 · 抬頭', en: 'BALL IN FRONT · SOFT PUSHES · KEEP UP · HEAD UP' },
      how: { zh: '用準備姿勢的握法（右手在中段）起跑，球放在身前、右腳的前方偏右，貼著球桿平面。邊跑邊用平面把球輕輕往前推一小段，馬上跟上再碰到球，讓球一直在伸手可及的範圍內。膝蓋保持彎曲、身體低，抬頭看前方，只用眼角看球。速度越快，推得可以稍遠，但不能讓對手有機會搶。',
        en: 'Run with the ready-position grip (right hand halfway down), ball out in front and a little right of the right foot, against the flat face. As you run, push the ball a short way forward with the flat face, catch up and touch it again, so it never leaves your reach. Keep the knees bent and the body low, head up, watching the ball only from the corner of your eye. At higher speed you can push it a little further, but never so far that a defender can step in.' },
      mistakes: { zh: '球推得太遠失去控制；球跑到身體正前方被腳碰到（犯規）；站直跑步；一直低頭；雙手併在一起。', en: 'Pushing the ball too far and losing it; letting it drift in front of the feet so it hits a foot (a foul); running upright; head down the whole time; hands together at the top.' },
      practice: { zh: '在 20 公尺直線上運球，每 5 公尺放一個標誌盤，經過時抬頭喊出教練舉起的顏色；4 組。熟練後加快速度。', en: 'Dribble along a 20 m line with a cone every 5 m; at each cone look up and call the colour the coach shows — 4 runs. Speed up once it is easy.' },
      use: { zh: '正手運球是帶球推進最快的方法，讓你在跑動中隨時能傳球或射門。', en: 'The open-stick dribble is the fastest way to carry the ball up the field while staying ready to pass or shoot.' },
      bars: [['控球', 'Ball control', 92], ['速度', 'Speed', 85], ['視野', 'Vision', 85], ['協調', 'Coordination', 86]] },

    { id: 'push', n: 3, zh: '推球傳球', py: 'Push Pass', en: 'The Push Pass',
      type: { zh: '傳球', en: 'Passing' }, muscles: { zh: '腿、髖部、手臂', en: 'Legs, hips, arms' },
      equip: { zh: '球桿、球、同伴或擋板', en: 'Stick, ball, a partner or a rebound board' }, dose: { zh: '3 組 × 15 次', en: '3 sets × 15 passes' },
      tags: { zh: ['不後擺', '球貼地'], en: ['No backswing', 'Along the ground'] },
      note: { zh: '雙手分開 · 桿貼球 · 重心前移 · 低隨揮', en: 'HANDS APART · STICK ON THE BALL · WEIGHT FORWARD · LOW FINISH' },
      how: { zh: '推球沒有後擺，所以出球快、難以被判斷。雙手分開、握低，左肩對著目標，球在身前、桿面貼著球。重心先在右腳，接著把重心移到左腳，右手往前推、左手往後拉，讓球桿一路「帶著」球出去。球離開後球桿低低地指向目標，球貼著地面滾動。',
        en: 'The push has no backswing, so it is quick and hard to read. Hands apart and low, left shoulder towards the target, ball in front with the stick face already touching it. Start with the weight on the right foot, then move it onto the left as the right hand pushes and the left hand pulls back, so the stick carries the ball away. After the ball leaves, the stick stays low and points at the target, and the ball runs along the ground.' },
      mistakes: { zh: '先把球桿抬起再打（變成擊球）；只用手臂推、重心沒有移動；球桿在出球前離開球；把球推得彈起來；隨揮太高。', en: 'Lifting the stick off the ball first (that turns it into a hit); pushing with the arms only, no weight shift; losing contact with the ball too early; making the ball bounce; a high finish.' },
      practice: { zh: '和同伴相距 8–10 公尺互推，目標是兩個標誌盤之間的「門」；每組 15 次，再拉遠到 15 公尺。', en: 'Push to a partner 8–10 m away through a gate of two cones, 15 per set, then move back to 15 m.' },
      use: { zh: '推球是比賽中最常用的短傳，準確又不給對手反應時間。', en: 'The push is the most common short pass in a game: accurate and gives defenders no time to react.' },
      bars: [['準確度', 'Accuracy', 92], ['重心轉移', 'Weight transfer', 88], ['速度', 'Quickness', 85], ['力量', 'Power', 70]] },

    { id: 'hit', n: 4, zh: '擊球', py: 'The Hit', en: 'The Hit',
      type: { zh: '傳球 · 射門', en: 'Passing · shooting' }, muscles: { zh: '腿、核心轉體、肩膀、前臂', en: 'Legs, core rotation, shoulders, forearms' },
      equip: { zh: '球桿、球、護齒', en: 'Stick, ball, mouthguard' }, dose: { zh: '3 組 × 10 次', en: '3 sets × 10 hits' },
      tags: { zh: ['雙手併在頂端', '後擺不過肩'], en: ['Hands together at the top', 'Backswing below the shoulder'] },
      note: { zh: '雙手在頂端 · 球在左腳前 · 頭在球上 · 低收桿', en: 'HANDS TOGETHER · BALL BY LEFT FOOT · HEAD OVER IT' },
      how: { zh: '擊球用來長傳和射門。把右手滑上去，雙手靠在一起握在球桿頂端，左肩對著目標，球在左腳前方。球桿往後舉到大約腰到肩的高度，再讓手臂和身體一起轉動往下揮，頭保持在球的上方，以平面正對目標擊球，讓球貼地出去。隨揮朝向目標，球桿不要高過肩膀。依規則，除了射門，不可故意用擊球把球打離地面。',
        en: 'The hit is for long passes and shots. Slide the right hand up so both hands are together at the top, left shoulder towards the target and the ball just ahead of the left foot. Take the stick back to about waist-to-shoulder height, then swing down with the arms and body turning together, head over the ball, and strike with the flat face square to the target so the ball runs along the ground. Follow through towards the target with the stick no higher than the shoulder. By the rules, you must not deliberately raise the ball with a hit except for a shot at goal.' },
      mistakes: { zh: '後擺或隨揮舉得太高（危險）；球離身體太遠或太近；頭抬起來把球打空；只用手臂、身體不轉；把球打得飛起來。', en: 'A backswing or follow-through that goes too high (dangerous); the ball too far from or too close to the feet; lifting the head and topping or missing the ball; arms only with no body turn; lifting the ball into the air.' },
      practice: { zh: '先不放球，對著鏡子練「後擺—擊球點—隨揮」，確定球桿不過肩；再對著擋板或球門擊靜止的球，每組 10 次。', en: 'Without a ball, rehearse backswing, contact point and finish in front of a mirror, checking the stick never passes the shoulder; then hit a still ball at a board or goal, 10 per set.' },
      use: { zh: '擊球能把球快速傳到場地另一邊，也是罰角球射門常用的方式。', en: 'The hit moves the ball across the field fast and is a common way to shoot, including from penalty corners.' },
      bars: [['力量', 'Power', 92], ['準確度', 'Accuracy', 86], ['轉體', 'Rotation', 88], ['時機', 'Timing', 88]] },

    { id: 'tackle', n: 5, zh: '正面阻截', py: 'Block Tackle', en: 'Block Tackle',
      type: { zh: '防守', en: 'Defence' }, muscles: { zh: '大腿、臀部、核心、手腕', en: 'Thighs, glutes, core, wrists' },
      equip: { zh: '球桿、球、護脛、護齒', en: 'Stick, ball, shin guards, mouthguard' }, dose: { zh: '3 組 × 8 次', en: '3 sets × 8 tackles' },
      tags: { zh: ['耐心等待', '不碰人、不打桿'], en: ['Be patient', 'No body or stick contact'] },
      note: { zh: '站在球門側 · 壓低 · 球桿穩 · 平面迎球', en: 'GOAL-SIDE · STAY LOW · FIRM STICK · FLAT FACE TO THE BALL' },
      how: { zh: '先站在對手和自己球門之間，保持低姿勢、看球不看人，把對手逼向邊線。右手沿球桿往下滑，等對手把球推離球桿的一刻，把球桿低而穩地放到球路上（實際比賽中球桿幾乎平貼地面、橫在對手前方），用平面擋住球。球撞上球桿停下後，立刻把球帶走、站起來。依規則，阻截時不可碰撞對手身體，也不可打、勾或壓對手的球桿。',
        en: 'Get goal-side of the attacker first, stay low, watch the ball rather than the player and push them towards the sideline. Slide the right hand down, and the moment the attacker lets the ball off the stick, put your stick low and firm in the ball\'s path (in a game the stick lies almost flat on the ground across the attacker\'s line) so the flat face blocks the ball. Once the ball runs into the stick, take it away and come back up. By the rules you may not make body contact, and you must not hit, hook or hold the attacker\'s stick.' },
      mistakes: { zh: '撲上去亂伸桿（容易被過）；站直、桿太高讓球從下方溜走；看人不看球；打到對手的球桿或身體（犯規）；搶到球後不立刻帶走。', en: 'Lunging in (easy to beat); standing tall with the stick high so the ball slips under it; watching the player instead of the ball; hitting the attacker\'s stick or body (a foul); not moving the ball away once you win it.' },
      practice: { zh: '同伴以慢速運球迎面而來，你後退保持距離，等他推球過遠時出桿阻截；每組 8 次，逐漸加快速度。', en: 'A partner dribbles towards you at walking pace; back off, keep your distance and block when they push the ball too far — 8 per set, building up the speed.' },
      use: { zh: '阻截是最基本、最安全的搶球方法，讓你在不犯規的情況下拿回球權。', en: 'The block tackle is the basic, safest way to win the ball back without giving away a foul.' },
      bars: [['耐心', 'Patience', 92], ['腿力', 'Leg strength', 86], ['時機', 'Timing', 90], ['步法', 'Footwork', 85]] }
  ];

  w.HOCKEY = { LIST: LIST, makeClip: makeClip, GOAL_X: GOAL_X };
  if (WARN.length && w.console) w.console.warn('field-hockey-data:', WARN.join('; '));
})(window);
