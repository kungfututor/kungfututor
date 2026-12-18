/* Pickleball (匹克球) — 5 lessons: the ready position at the kitchen line, the underhand serve, the third-shot drop, the dink
 * and the punch volley.
 * Side view of a right-handed player hitting towards +x (the net is on the right). Poses are absolute, like parkour: hip x / y,
 * torso lean t, head tilt h, arm angles su/sl (near, paddle arm) and fu/fl (far arm), and each foot by its ankle on the floor,
 * so a planted foot stays exactly where it is while the body moves over it (no sliding feet).
 * The paddle is drawn from the near hand along the pose key `ra` (absolute angle, same convention as the limbs: 0 = down,
 * 90 = forward, 180 = up). The ball: `bx`/`bh` = position and height in figure units, `bf` = held in the far hand, `bat` = on
 * the paddle face, `bv` = shown. In the key frames where the ball is in the hand or on the paddle, bx/bh are filled in with
 * that point (see snapBall), so the ball never jumps when it leaves the hand or the paddle.
 * Scale: 0.0095 m per unit (as tennis and table tennis). Floor line y 214; a flat foot's ankle sits at 211 (GA).
 * Court as we read the USA Pickleball rulebook: net 0.864 m at the centre (91 units), the non-volley zone ("kitchen") reaches
 * 2.13 m (224 units) from the net on each side. Our own wording of widely taught technique.
 */
(function (w) {
  'use strict';
  var KF = w.KTFigure, S = KF.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function pick(zh, en) { return w.KT && w.KT.pick ? w.KT.pick(zh, en) : en; }
  var sin = function (a) { return Math.sin(a * D2R); }, cos = function (a) { return Math.cos(a * D2R); };

  var FLOOR = 214, GA = 211, BALL_R = 4;                 // ball 74 mm across
  var KX = 160, NET_X = KX + 224, NET_H = 91;            // kitchen-line lessons: the kitchen line, the net (centre height)
  var BASE_X = 200;                                      // serve and third-shot drop: the baseline

  /* a foot by its toe point on the floor and its angle (90 = flat; lower = up on the toes), or lifted by its ankle */
  function toe(x, ft) { ft = typeof ft === 'number' ? ft : 90; return { ank: { x: x - 10 * sin(ft), y: GA - 10 * cos(ft) }, ft: ft }; }
  function air(x, y, ft) { return { ank: { x: x, y: y }, ft: ft }; }
  /* one pose: hip (x, y), torso lean t, head tilt h, arms { su, sl, fu, fl }, paddle angle ra, near foot, far foot, extra keys */
  function Q(x, y, t, h, arms, ra, fN, fF, extra) {
    return m({ x: x, y: y, t: t, h: h, su: arms[0], sl: arms[1], fu: arms[2], fl: arms[3], ra: ra,
      fN: fN.ank, ftN: fN.ft, kbN: 1, fF: fF.ank, ftF: fF.ft, kbF: 1 }, extra || {});
  }

  /* the paddle: handle along `ra` from the hand, a rounded oblong face (about 41 cm long and 20 cm wide in all) */
  var PAD = { butt: 5, neck: 8, len: 28, half: 10, cut: 3 };
  function paddleGeo(hand, ra, sc) {
    var a = ra * D2R, ux = Math.sin(a), uy = Math.cos(a), vx = uy, vy = -ux;
    var at = function (u, v) { return { x: hand.x + (ux * u + vx * v) * sc, y: hand.y + (uy * u + vy * v) * sc }; };
    var u0 = PAD.neck, u1 = PAD.neck + PAD.len, hw = PAD.half, c = PAD.cut;
    var face = [at(u0, -hw + c), at(u0 + c, -hw), at(u1 - c * 1.6, -hw), at(u1, -hw + c * 1.6), at(u1, hw - c * 1.6), at(u1 - c * 1.6, hw),
      at(u0 + c, hw), at(u0, hw - c), at(u0, -hw + c)];
    return { butt: at(-PAD.butt, 0), neck: at(u0, 0), tip: at(u1, 0), head: at(u0 + PAD.len / 2, 0), face: face };
  }
  function paddleSvg(hand, ra, sc) {
    var g = paddleGeo(hand, ra, sc);
    return { svg: S.line(g.butt, g.neck, '#2B2F3A', 3.4) + S.poly(g.face, '#191D28', 2, '#2F7FC1'), head: g.head };
  }

  /* ---------- the poses ---------- */
  // 1. ready position at the kitchen line: toes just behind the line (the far, left foot a little ahead)
  var R_N = toe(KX - 14), R_F = toe(KX - 8);
  var PADDLE_UP = [40, 118, 32, 108];
  var READY = Q(KX - 30, 131, 24, -12, PADDLE_UP, 150, R_N, R_F);
  function readyClip() {
    var stand = Q(KX - 22, 124, 4, 0, [10, 30, -6, 10], 70, R_N, R_F);
    return [{ d: 600, p: stand, c: cap('走到廚房線前停下：腳尖在線後，不踩線', 'Walk up to the kitchen line and stop with your toes just behind it — never on it') },
      { d: 500, p: Q(KX - 30, 131, 24, -12, [24, 70, 20, 64], 110, R_N, R_F), c: cap('雙腳與肩同寬、屈膝、上身略前傾，重心在前腳掌', 'Feet shoulder-width apart, knees bent, chest a little forward, weight on the balls of the feet') },
      { d: 420, p: READY, c: cap('球拍舉在胸前、拍面朝網，另一手在前保持平衡', 'Paddle up in front of the chest, face to the net; the free hand in front for balance') },
      { d: 200, p: Q(KX - 25, 122, 18, -10, PADDLE_UP, 150, air(KX - 23, 203, 70), air(KX - 17, 203, 70)), e: 'out', c: cap('對手擊球的瞬間做一個小小的分腿小跳', 'A small split-step hop just as the opponent hits') },
      { d: 220, p: Q(KX - 31, 135, 26, -12, PADDLE_UP, 150, R_N, R_F), e: 'in', c: cap('雙腳同時用前腳掌落地、膝蓋彎曲，往哪邊都能出發', 'Land on the balls of both feet with bent knees, ready to go either way') },
      { d: 700, p: READY, c: cap('回到準備姿勢：球拍一直舉在前面', 'Back to ready — the paddle stays up in front') }];
  }

  // 2. the underhand serve, behind the baseline (left foot forward, right foot back)
  var S_N = toe(140), S_F = toe(BASE_X - 8), S_NT = toe(140, 48);
  function serveClip() {
    var set = Q(152, 130, 8, -4, [4, 24, 40, 60], 40, S_N, S_F, { bf: 1, bv: 1 });
    return [{ d: 600, p: set, c: cap('站在底線後，前腳指向發球目標；拿球的手放在身前腰的高度', 'Stand behind the baseline, front foot pointing at your target; hold the ball in front at waist height') },
      { d: 420, p: Q(146, 131, 10, -6, [-42, -28, 40, 60], -20, S_N, S_F, { bf: 1, bv: 1 }), c: cap('球拍像鐘擺一樣往後擺，重心在後腳', 'Swing the paddle back like a pendulum, weight on the back foot') },
      { d: 260, p: Q(154, 131, 10, -6, [-6, 8, 36, 60], 18, S_N, S_F, { bf: 0, bv: 1, fall: 1 }), c: cap('放開球，球拍由低往高向前擺，重心移到前腳', 'Let go of the ball and swing forward, low to high, moving the weight to the front foot') },
      { d: 200, p: Q(162, 131, 12, -6, [26, 40, 20, 40], 56, S_N, S_F, { bat: 1, bv: 1 }), c: cap('在腰部以下、身體前方擊球，拍頭低於手腕', 'Contact in front of you and below the waist, the paddle head below the wrist') },
      { d: 420, p: Q(167, 128, 14, -8, [104, 136, -4, 20], 160, S_NT, S_F, { bv: 1, bx: 520, bh: 210 }), c: cap('往目標方向向上隨揮；球斜對角飛過廚房，落到對方發球區深處', 'Follow through up towards the target; the ball goes diagonally over the kitchen, deep into the service court') },
      { d: 700, p: Q(156, 132, 16, -10, [36, 112, 30, 104], 145, S_N, S_F, { bv: 0, bx: 520, bh: 210 }), c: cap('留在底線附近準備：對方的回球必須先落地（兩跳規則）', 'Stay back, ready: the return must bounce before you may hit it (the two-bounce rule)') }];
  }

  // 3. the third-shot drop, near the baseline (left foot forward)
  var D_N = toe(146), D_F = toe(196), D_NT = toe(146, 50);
  function dropClip() {
    var ready = Q(160, 135, 22, -12, [34, 100, 30, 96], 140, D_N, D_F, { bv: 1, bx: 440, bh: 150 });
    return [{ d: 500, p: ready, c: cap('站在底線附近準備，看著對方的回球飛來', 'Ready near the baseline, watching the return come') },
      { d: 360, p: Q(158, 142, 26, -14, [-42, -22, 40, 70], -20, D_N, D_F, { bv: 1, bx: 262, bh: BALL_R }), c: cap('讓回球先落地（兩跳規則）；屈膝壓低，只做很短的引拍', 'Let the return bounce (the two-bounce rule); bend the knees to get low and take only a short backswing') },
      { d: 220, p: Q(164, 142, 24, -14, [14, 40, 40, 64], 62, D_N, D_F, { bat: 1, bv: 1 }), c: cap('在身體前方擊球，拍面打開，手腕固定，用肩膀輕輕往上送', 'Meet the ball out in front with an open paddle face and a firm wrist; lift gently from the shoulder') },
      { d: 440, p: Q(170, 136, 20, -14, [70, 92, 30, 60], 118, D_NT, D_F, { bv: 1, bx: 470, bh: 250 }), c: cap('收拍朝向目標；球以柔和的高弧線飛行，在己方這邊就到最高點', 'Finish towards the target; the ball flies in a soft, high arc that peaks on your side of the net') },
      { d: 700, p: Q(170, 136, 22, -12, [38, 112, 30, 100], 145, D_NT, D_F, { bv: 0, bx: 470, bh: 250 }), c: cap('球落進對方廚房；你立刻跟著往前移動到廚房線', 'It drops into the opponents\' kitchen; follow your shot forward to the kitchen line') }];
  }

  // 4. the dink at the kitchen line (a wide, low stance; the ball bounces in our kitchen and is lifted into theirs)
  var K_N = toe(KX - 22), K_F = toe(KX - 6);
  function dinkClip() {
    var ready = Q(KX - 28, 134, 22, -12, [34, 110, 30, 100], 140, K_N, K_F, { bv: 1, bx: 330, bh: 120 });
    return [{ d: 500, p: ready, c: cap('廚房線後的準備姿勢，對方吊來一個短球', 'Ready behind the kitchen line; the opponent sends a soft ball short') },
      { d: 340, p: Q(KX - 31, 140, 26, -16, [14, 30, 30, 70], 36, K_N, K_F, { bv: 1, bx: 206, bh: BALL_R }), c: cap('彎膝蓋、不要彎腰，球拍低低地放在身前、在球的下方', 'Bend the knees, not the back; paddle low and out in front, below the ball') },
      { d: 220, p: Q(KX - 28, 140, 26, -16, [36, 52, 30, 70], 70, K_N, K_F, { bat: 1, bv: 1 }), c: cap('球落地彈起後，拍面略開、手腕固定，由肩膀輕輕往前上方推', 'After the bounce, open the face a little, keep the wrist firm and push gently forward and up from the shoulder') },
      { d: 420, p: Q(KX - 26, 138, 24, -14, [58, 74, 30, 70], 104, K_N, K_F, { bv: 1, bx: NET_X, bh: NET_H + 16 }), c: cap('球低低地越過球網', 'The ball clears the net low') },
      { d: 300, p: Q(KX - 26, 136, 22, -12, [40, 104, 30, 96], 136, K_N, K_F, { bv: 1, bx: NET_X + 58, bh: BALL_R }), c: cap('落在對方廚房裡，對方只能往上擊球', 'It lands in the opponents\' kitchen, so they have to hit up') },
      { d: 600, p: m(ready, { bv: 0, bx: NET_X + 58, bh: BALL_R }), c: cap('立刻回到準備姿勢', 'Straight back to ready') }];
  }

  // 5. the punch volley at the kitchen line: feet stay behind the line
  var V_N = toe(KX - 16), V_F = toe(KX - 6);
  function volleyClip() {
    var ready = Q(KX - 26, 132, 20, -12, PADDLE_UP, 150, V_N, V_F, { bv: 1, bx: 340, bh: 150 });
    return [{ d: 450, p: ready, c: cap('腳尖在廚房線後，球拍舉在身前', 'Toes behind the kitchen line, paddle up in front') },
      { d: 220, p: Q(KX - 28, 132, 18, -12, [14, 120, 34, 100], 166, V_N, V_F, { bv: 1, bx: 262, bh: 138 }), c: cap('來球在胸口高度：只做很小的引拍，拍頭高於手腕', 'A ball at chest height: only a tiny take-back, paddle head above the wrist') },
      { d: 150, p: Q(KX - 21, 131, 22, -12, [60, 88, 30, 92], 140, V_N, V_F, { bat: 1, bv: 1 }), c: cap('在身體前方「推」擊，手腕固定，不要大揮拍', 'Punch the ball in front of the body with a firm wrist — no big swing') },
      { d: 280, p: Q(KX - 20, 131, 22, -12, [66, 84, 30, 92], 136, V_N, V_F, { bv: 1, bx: NET_X, bh: NET_H + 12 }), c: cap('收拍很短；腳留在線後，不能因衝力踩進廚房', 'A short finish; the feet stay behind the line — momentum must not carry you into the kitchen') },
      { d: 260, p: Q(KX - 24, 132, 20, -12, [50, 110, 32, 100], 146, V_N, V_F, { bv: 1, bx: NET_X + 110, bh: 40 }), c: cap('球往下壓向對方腳下', 'The ball goes down towards the opponents\' feet') },
      { d: 600, p: m(ready, { bv: 0, bx: NET_X + 110, bh: 40 }), c: cap('回到準備姿勢，球拍舉高', 'Back to ready, paddle up') }];
  }

  var CLIPS = { ready: readyClip, serve: serveClip, drop: dropClip, dink: dinkClip, volley: volleyClip };

  /* the ball in the hand or on the paddle: fill in bx/bh with that point (world units), so the free ball and the held ball
   * are the same point in those key frames; a released ball (`fall`) starts just under the far hand */
  function snapBall(F) {
    F.forEach(function (f) {
      var p = f.p, J, g;
      if (!(p.bf > 0.5 || p.bat > 0.5 || p.fall)) return;
      J = KF.solve(m(BASEPOSE, p), { groundY: FLOOR, scale: 1, cx: 0 });
      if (p.bat > 0.5) { g = paddleGeo(J.hN, p.ra, 1); p.bx = g.head.x; p.bh = FLOOR - g.head.y; }
      else if (p.fall) { p.bx = PREV_HAND.x; p.bh = FLOOR - (PREV_HAND.y - BALL_R - 1.5) - 10; }   // dropped 10 below the palm
      else { p.bx = J.hF.x; p.bh = FLOOR - (J.hF.y - BALL_R - 1.5); }
      if (p.bf > 0.5) PREV_HAND = { x: J.hF.x, y: J.hF.y };
      delete p.fall;
    });
    // every frame names the ball's position (a frame with no ball at all keeps the base default)
    F.forEach(function (f) { if (typeof f.p.bx !== 'number') { f.p.bx = 0; f.p.bh = 0; } });
    return F;
  }
  /* hands (the owner's order: wrist and hand shape must be detailed). The paddle hand grips the handle, so the hand follows the
   * paddle: wrist bend = paddle angle minus forearm angle, kept inside +-65 degrees. The ball hand is open while it holds the ball. */
  function wr(a) { a = ((a % 360) + 540) % 360 - 180; return Math.max(-65, Math.min(65, a)); }
  function hands(F) {
    F.forEach(function (f) {
      var p = f.p; p.wN = wr(p.ra - p.sl); p.hsN = 'grip';
      if (p.bf > 0.5) { p.hsF = 'open'; p.wF = 20; } else { p.hsF = 'relaxed'; p.wF = 0; }
    });
    return F;
  }
  var PREV_HAND = { x: 0, y: 0 };
  var BASEPOSE = { x: 150, y: 128, t: 0, h: 0, su: 8, sl: 14, fu: -8, fl: -2, ra: 150, ftN: 90, ftF: 90, kbN: 1, kbF: 1,
    fN: { x: 140, y: GA }, fF: { x: 146, y: GA }, face: 1, lift: 0, bv: 0, bf: 0, bat: 0, bx: 0, bh: 0 };
  var CACHE = {};
  function frames(id) { return CACHE[id] || (CACHE[id] = hands(snapBall((CLIPS[id] || volleyClip)()))); }

  function makeClip(s, view, level, lang) {
    var F = frames(s.id).map(function (f) { return { d: f.d, e: f.e, c: f.c, p: m(f.p) }; });
    var scale = 0.74, cx = 210, kitchen = s.id === 'ready' || s.id === 'dink' || s.id === 'volley';
    return {
      scale: scale, base: m(BASEPOSE), cx: cx, ground: false, ticks: false, advance: 0, labelAt: [250, 34], still: 0.3, frames: F,
      props: function (J, c) {
        var sc = c.scale, gy = c.gy, back = '', fr = '', hud = '', p = c.pose;
        var sx = function (x) { return cx + (x - cx) * sc; }, sh = function (h) { return gy - h * sc; };
        var mono = "'JetBrains Mono','Noto Sans TC',monospace";
        if (kitchen) {                                                                                        // the kitchen on both sides of the net
          var k0 = sx(KX), nx = sx(NET_X), k1 = Math.min(420, sx(NET_X + 224));
          back += S.rect(k0, gy, nx - k0, 7, 'rgba(5,150,105,.18)', 'none', 0);
          back += S.rect(nx, gy, k1 - nx, 7, 'rgba(5,150,105,.10)', 'none', 0);
          back += S.line({ x: 0, y: gy }, { x: 420, y: gy }, C.ink, 2.5);                                    // the court
          back += S.line({ x: k0, y: gy - 1 }, { x: k0, y: gy + 7 }, '#fff', 3);                              // the kitchen line
          back += S.line({ x: k0, y: gy + 1 }, { x: k0, y: gy + 7 }, C.jade, 1.4);
          hud += S.text((k0 + nx) / 2, gy + 20, pick('廚房（非截擊區）', 'KITCHEN · NON-VOLLEY ZONE'), { size: 9.5, fill: C.jade, anchor: 'middle', family: mono });
          back += S.rect(nx - 1.2, sh(NET_H), 3, gy - sh(NET_H), '#C9C7C0', '#5D6475', 1);                     // the net, end-on
          back += S.line({ x: nx, y: sh(NET_H) }, { x: nx + 0.6, y: sh(NET_H) }, '#fff', 4);
        } else {
          back += S.line({ x: 0, y: gy }, { x: 420, y: gy }, C.ink, 2.5);
          var bx0 = sx(BASE_X);
          back += S.line({ x: bx0, y: gy }, { x: bx0 + 0.5, y: gy }, '#fff', 5);                             // the baseline
          hud += S.text(bx0, gy + 18, pick('底線', 'BASELINE'), { size: 9.5, fill: C.jade, anchor: 'middle', family: mono });
        }
        var r = paddleSvg(J.hN, typeof p.ra === 'number' ? p.ra : 150, sc);
        fr += r.svg;
        if ((p.bv || 0) > 0.5) {
          var bf = Math.max(0, Math.min(1, p.bf || 0)), bt = Math.max(0, Math.min(1, p.bat || 0)), ab = Math.max(0, 1 - bf - bt);
          var bx = sx(p.bx), by = sh(p.bh);
          var ball = { x: bx * ab + J.hF.x * bf + r.head.x * bt, y: by * ab + (J.hF.y - BALL_R * sc - 1.5) * bf + r.head.y * bt };
          var br = BALL_R * sc + 0.6;
          fr += S.circle(ball, br, '#E9F03A', '#7A7F12', 1.2);
          fr += S.circle({ x: ball.x - br * 0.35, y: ball.y - br * 0.2 }, 0.6, '#7A7F12') + S.circle({ x: ball.x + br * 0.3, y: ball.y + br * 0.3 }, 0.6, '#7A7F12');   // the holes
        }
        return { back: back, front: fr, hud: hud };
      }
    };
  }

  /* ---------- the five lessons ---------- */
  var LIST = [
    { id: 'ready', n: 1, zh: '廚房線準備姿勢', py: 'Ready Position', en: 'Ready Position at the Kitchen Line',
      type: { zh: '站位 · 基礎', en: 'Stance · basics' }, muscles: { zh: '大腿、小腿、反應', en: 'Thighs, calves, reaction' },
      equip: { zh: '匹克球拍', en: 'Pickleball paddle' }, dose: { zh: '3 組 × 10 次分腿小跳', en: '3 sets × 10 split steps' },
      tags: { zh: ['球拍舉在身前', '腳尖在廚房線後'], en: ['Paddle up in front', 'Toes behind the kitchen line'] },
      note: { zh: '屈膝 · 球拍在前 · 對手擊球時小跳', en: 'KNEES BENT · PADDLE UP · HOP AS THEY HIT' },
      how: { zh: '走到廚房線（非截擊區的邊線）前停下，腳尖在線後，不要踩線。雙腳與肩同寬、膝蓋彎曲、上身略前傾，重心放在前腳掌。球拍舉在胸前、拍面朝網，另一手放在前面保持平衡。對手擊球的那一刻做一個小小的分腿小跳，雙腳同時落地、膝蓋彎曲，往左往右都能立刻出發。',
        en: 'Walk up to the kitchen line (the edge of the non-volley zone) and stop with your toes just behind it, not on it. Feet shoulder-width apart, knees bent, chest leaning a little forward and the weight on the balls of the feet. Hold the paddle up in front of the chest with the face to the net and the free hand in front for balance. Just as the opponent hits, make a small split-step hop and land on both feet with bent knees, ready to move either way.' },
      mistakes: { zh: '站直、腳跟著地；球拍垂到膝蓋旁邊；站在線上或廚房裡；分腿小跳跳太高或太晚。', en: 'Standing tall on the heels; letting the paddle hang down by the knees; standing on the line or inside the kitchen; split-stepping too high or too late.' },
      practice: { zh: '站在廚房線後對著鏡子擺出準備姿勢定格 30 秒；再請同伴喊「打」，你做分腿小跳，然後用球拍在左、右和胸前各點一下想像的球；3 組 × 10 次。', en: 'Hold the ready position behind the kitchen line in front of a mirror for 30 seconds. Then have a partner call "hit": split-step and touch the paddle to an imaginary ball on your left, your right and at your chest — 3 sets of 10.' },
      use: { zh: '雙打裡很多來回都在兩邊廚房線之間進行；球拍先舉在身前，大部分快球來的位置你已經準備好了。', en: 'In doubles a lot of the play happens with both sides at the kitchen line; with the paddle already up in front, you are ready where most fast balls arrive.' },
      bars: [['反應', 'Reaction', 92], ['平衡', 'Balance', 88], ['步法', 'Footwork', 82], ['專注', 'Focus', 85]] },

    { id: 'serve', n: 2, zh: '下手發球', py: 'Underhand Serve', en: 'The Underhand Serve',
      type: { zh: '發球', en: 'Serve' }, muscles: { zh: '肩膀、核心、手感', en: 'Shoulder, core, touch' },
      equip: { zh: '球拍、一籃球', en: 'Paddle, a bucket of balls' }, dose: { zh: '3 組 × 10 次發球', en: '3 sets × 10 serves' },
      tags: { zh: ['腰部以下擊球', '每次發球只有一次機會'], en: ['Contact below the waist', 'One attempt per serve'] },
      note: { zh: '鐘擺引拍 · 腰下擊球 · 由下往上', en: 'PENDULUM · BELOW THE WAIST · LOW TO HIGH' },
      how: { zh: '站在底線後，至少一隻腳踩在底線後方的地面上，前腳指向發球目標。拿球的手把球放在身前腰的高度。球拍像鐘擺一樣往後擺，重心在後腳；接著放開球，球拍由低往高向前擺，重心移到前腳。在腰部以下、身體前方擊球，擊球時拍頭低於手腕，然後往目標方向向上隨揮。球要斜對角發進對面的發球區，而且要越過廚房；發完球留在底線附近，因為對方的回球必須先落地你才能打。',
        en: 'Stand behind the baseline with at least one foot on the ground behind it, front foot pointing at your target. Hold the ball in front of you at waist height. Swing the paddle back like a pendulum with the weight on the back foot, then let go of the ball and swing forward, low to high, moving the weight to the front foot. Meet the ball in front of you below the waist, with the paddle head below the wrist, and follow through up towards the target. The serve goes diagonally into the opposite service court and must clear the kitchen. Then stay back: the return has to bounce before you may hit it.' },
      mistakes: { zh: '在腰部以上擊球，或擊球時拍頭高於手腕（違例）；擊球時踩到底線；把球拋得很高再去追；發球太短落進廚房；發完球馬上往前衝。', en: 'Contact above the waist, or the paddle head above the wrist at contact (a fault); touching the baseline as you hit; tossing the ball high and chasing it; serving short into the kitchen; rushing forward straight after the serve.' },
      practice: { zh: '先不用球，慢慢做 10 次鐘擺揮拍，每次都收向目標；再對著對角發球區後半部的大目標區發球，3 組 × 10 次。先求深、求穩，再求力量。', en: 'First swing 10 slow pendulums without a ball, each finishing towards the target. Then serve at a big target zone in the back half of the diagonal service court — 3 sets of 10. Aim deep and steady before you aim hard.' },
      use: { zh: '每一分都從發球開始；又深又穩的發球讓接發球的一方留在後場，你的一方就有更多時間。', en: 'Every point starts with the serve; a deep, steady serve keeps the receiver back and gives your side more time.' },
      bars: [['穩定', 'Consistency', 92], ['合法動作', 'Legal action', 95], ['手感', 'Touch', 85], ['協調', 'Coordination', 84]] },

    { id: 'drop', n: 3, zh: '第三拍放小球', py: 'Third-Shot Drop', en: 'The Third-Shot Drop',
      type: { zh: '過渡擊球', en: 'Transition shot' }, muscles: { zh: '腿、肩膀、手感', en: 'Legs, shoulder, touch' },
      equip: { zh: '球拍、球', en: 'Paddle, balls' }, dose: { zh: '3 組 × 15 球', en: '3 sets × 15 balls' },
      tags: { zh: ['發球方的第三拍', '讓球落進對方廚房'], en: ['The serving side\'s third shot', 'Drop it into their kitchen'] },
      note: { zh: '屈膝 · 短引拍 · 柔和高弧線', en: 'GET LOW · SHORT BACKSWING · SOFT ARC' },
      how: { zh: '第一拍是發球，第二拍是接發球。因為兩跳規則，發球方必須讓接發球先落地，所以打第三拍時通常還在底線附近。第三拍放小球是一記輕柔的球，以弧線越過球網、落進對方的廚房，讓你有時間往前移動。讓球先落地，屈膝壓低，只做很短的引拍，在身體前方擊球，拍面打開。手腕固定，用肩膀輕輕往上送，讓球在己方這一邊就到達最高點，再輕輕落下；然後跟著球往前移動到廚房線。',
        en: 'Shot one is the serve and shot two is the return. Because of the two-bounce rule the serving side must let the return bounce, so they are usually still near the baseline for shot three. The third-shot drop is a soft shot that arcs over the net and falls into the opponents\' kitchen, buying you time to move up. Let the ball bounce, bend the knees to get low, take only a short backswing and meet the ball out in front with an open paddle face. Keep the wrist firm and lift gently from the shoulder so the ball peaks on your side of the net and drops softly, then follow your shot forward to the kitchen line.' },
      mistakes: { zh: '揮得太用力，球又高又深，被對方殺球；用手腕挑球；站直不屈膝；打完站在原地欣賞，不往前移動。', en: 'Swinging hard so the ball floats high and deep and gets smashed; flicking it with the wrist; standing tall instead of bending the knees; admiring the shot instead of moving forward.' },
      practice: { zh: '先站在廚房線把球輕輕放進對面廚房；每連續成功 5 球就往後退幾步，直到退到底線。3 組 × 15 球。', en: 'Start at the kitchen line, dropping soft balls into the other kitchen; after every 5 good ones in a row, take a few steps back until you reach the baseline — 3 sets of 15.' },
      use: { zh: '它把後場的被動局面變成網前的平手對峙，是雙打最重要的擊球之一。', en: 'It turns a defensive spot at the back into an even rally at the net — one of the key shots in doubles.' },
      bars: [['手感', 'Touch', 94], ['控球', 'Control', 92], ['耐心', 'Patience', 85], ['步法', 'Footwork', 80]] },

    { id: 'dink', n: 4, zh: '廚房線吊小球', py: 'Dink', en: 'The Dink',
      type: { zh: '網前軟球', en: 'Soft net play' }, muscles: { zh: '大腿、肩膀、手感', en: 'Thighs, shoulder, touch' },
      equip: { zh: '球拍、球', en: 'Paddle, balls' }, dose: { zh: '3 組 × 2 分鐘對吊', en: '3 rounds × 2-minute dink rallies' },
      tags: { zh: ['輕輕吊進對方廚房', '彎膝蓋，不彎腰'], en: ['Softly into their kitchen', 'Bend the knees, not the back'] },
      note: { zh: '屈膝 · 拍面略開 · 低低過網', en: 'KNEES BENT · OPEN FACE · LOW OVER THE NET' },
      how: { zh: '在廚房線後的準備姿勢中，當對方的軟球落進你的廚房時，彎膝蓋（不是彎腰）把身體放低，球拍放在身前、在球的下方。讓球先落地——只要球已經落地，你可以踩進廚房去打——再用肩膀帶動，短而輕地往前上方推，拍面略開、手腕固定。球要低低地越過球網，落在對方的廚房裡，讓對方只能往上擊球。打完立刻回到準備姿勢。',
        en: 'From the ready position behind the kitchen line, when the opponent\'s soft ball drops into your kitchen, bend the knees (not the back) to get low and keep the paddle out in front, below the ball. Let it bounce — once a ball has bounced you may step into the kitchen to play it — then push it with a short, gentle lift from the shoulder, the face a little open and the wrist firm. The ball should clear the net low and land in the opponents\' kitchen, so they have to hit up. Recover to ready straight away.' },
      mistakes: { zh: '彎腰而不是屈膝；用手腕甩球；吊得太高，被對方直接進攻；一打完就往後退離廚房線。', en: 'Bending at the waist instead of the knees; flicking from the wrist; dinking so high that the opponent can attack it; backing away from the kitchen line after each shot.' },
      practice: { zh: '兩人隔著兩邊廚房對吊，先打直線再打斜線，數一數連續落進廚房的球數；3 回合 × 2 分鐘。', en: 'Dink with a partner across the two kitchens, straight ahead first and then cross-court, counting how many in a row land in the kitchen — 3 rounds of 2 minutes.' },
      use: { zh: '吊小球把球壓低，逼對方往上擊球；在廚房線前比耐心，常常是先打出高球的一方失分。', en: 'The dink keeps the ball low and makes the opponent hit up; at the kitchen line it is a contest of patience, and the side that pops a ball up first often loses the point.' },
      bars: [['手感', 'Touch', 95], ['控球', 'Control', 92], ['耐心', 'Patience', 90], ['平衡', 'Balance', 82]] },

    { id: 'volley', n: 5, zh: '推擊截擊', py: 'Volley', en: 'The Punch Volley',
      type: { zh: '網前', en: 'Net play' }, muscles: { zh: '手腕穩定、肩膀、反應', en: 'Firm wrist, shoulder, reaction' },
      equip: { zh: '球拍、球', en: 'Paddle, balls' }, dose: { zh: '3 組 × 15 球', en: '3 sets × 15 balls' },
      tags: { zh: ['球落地前直接擊球', '腳不能踩進廚房'], en: ['Hit before the bounce', 'Feet stay out of the kitchen'] },
      note: { zh: '球拍舉高 · 前方推擊 · 腳在線後', en: 'PADDLE UP · PUNCH · FEET BEHIND THE LINE' },
      how: { zh: '截擊就是在球落地前直接把球打回去。腳尖在廚房線後擺好準備姿勢，球拍舉在身前。來球在胸口高度時，只做很小的引拍，然後在身體前方把球「推」出去，手腕固定、收拍很短，瞄準對方腳下或空檔。站在廚房裡或踩到廚房線時不能截擊；截擊後如果衝力把你帶進廚房，也算失誤——所以要保持平衡，打完回到準備姿勢。',
        en: 'A volley is hitting the ball out of the air before it bounces. Get into the ready position with your toes behind the kitchen line and the paddle up in front. When a ball comes at chest height, take only a tiny take-back, then punch it to meet it in front of the body with a firm wrist and a short finish, aiming at the opponents\' feet or an open space. You may not volley while standing in the kitchen or touching its line, and if your momentum carries you into the kitchen after a volley, that is a fault too — so keep your balance and recover to ready.' },
      mistakes: { zh: '像網球正手一樣大揮拍；手腕鬆軟；在身體旁邊或後面擊球；身體前傾太多而踩進廚房；去打本來會出界的球。', en: 'A big swing like a tennis forehand; a loose wrist; contact beside or behind the body; leaning so far that you step into the kitchen; volleying balls that were going out.' },
      practice: { zh: '同伴站在對面廚房線餵球，你雙腳站穩在線後，把球擋回、推回；3 組 × 15 球。之後再練兩人在廚房線快速對截。', en: 'A partner feeds from the other kitchen line while you block and punch the ball back with your feet planted behind the line — 3 sets of 15. Then try quick volley exchanges at the line.' },
      use: { zh: '截擊縮短對手的反應時間；在廚房線前，對方的進攻球大多要靠它擋回去。', en: 'The volley takes time away from the opponents; at the kitchen line it is how you answer most attacking balls.' },
      bars: [['反應', 'Reaction', 94], ['手腕穩定', 'Firm wrist', 88], ['平衡', 'Balance', 86], ['手感', 'Touch', 84]] }
  ];

  w.PICKLEBALL = { LIST: LIST, makeClip: makeClip, frames: frames, paddleGeo: paddleGeo, KX: KX, NET_X: NET_X, NET_H: NET_H, BASE_X: BASE_X, FLOOR: FLOOR, GA: GA, BALL_R: BALL_R };
})(window);
