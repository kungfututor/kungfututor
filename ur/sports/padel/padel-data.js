/* Padel (板式網球) — 5 lessons: ready position and split step, forehand, backhand, the bandeja (padel's sliced overhead)
 * and the underarm serve.
 * Side view of a right-handed player hitting towards +x (the net is on the right, the back glass on the left). The
 * paddle is drawn from the near (right) hand along the pose key `ra` (absolute angle, same convention as the limbs:
 * 0 = down, 90 = forward, 180 = up). The ball: `bx`/`bh` = position and height in figure units (0.0095 m per unit),
 * `bf` = held in the far hand, `bat` = on the paddle face, `bv` = shown — exactly as on the tennis page. `rb` = 1 draws the paddle behind the figure (on the far side of the
 * body, as in the backhand take-back).
 *
 * Feet: every frame places both feet with targets (fN / fF), written here as WORLD x positions and turned into the
 * hip-relative targets the figure engine expects. A foot that keeps the same world x in two frames therefore stays
 * planted while the hips move (no sliding); a step lifts the foot (`up`) in a frame of its own. The figure is still
 * placed on the floor by its lowest joint, as on every other page.
 * Simplification of the side view: the one-handed backhand turns the shoulders away from the net; drawn with a
 * slight squeeze of the figure (`face`), the feet corrected so they stay where they stand.
 *
 * Our own wording of widely taught padel technique; the rules in the guide follow the FIP (International Padel
 * Federation) Rules of Padel as we understand them.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function arms(n, f) { return { su: n[0], sl: n[1], fu: f[0], fl: f[1] }; }

  /* court (0.0095 m per unit): net 0.88 m at the centre; back wall 3 m of glass with 1 m of mesh above it; the service
   * line 6.95 m from the net, i.e. about 3 m in front of the back wall */
  var NET_H = 93, GLASS_H = 316, MESH_H = 421, SERVICE_TO_WALL = 316;

  /* one pose: hips at world x with the ankles `hy` below the hips; torso lean t, head tilt h; arms [su, sl], [fu, fl];
   * a foot = [world x of its ankle when flat, foot angle (90 flat, lower = up on the toes), lifted by (units, 0 = on the
   * floor)]. The toes stay at x + 10 whatever the foot angle, so raising the heel pivots on the ball of the foot instead
   * of sliding it. `face` (in extra) squeezes the figure about the hips; the targets are divided by it so the feet stay put. */
  function foot(f, x, hy, fc) { return { x: (f[0] + 10 - x) / fc - 10 * Math.sin(f[1] * D2R), y: hy - (f[2] || 0) }; }
  function Q(x, hy, t, h, a, fN, fF, extra) {
    var fc = extra && typeof extra.face === 'number' ? extra.face : 1;
    return m({ x: x, t: t, h: h, face: 1, lift: 0, kbN: 1, kbF: 1,
      fN: foot(fN, x, hy, fc), ftN: fN[1], fF: foot(fF, x, hy, fc), ftF: fF[1] }, a, extra || {});
  }
  /* angles are tweened as plain numbers, so a full swing (back, down, through, up) ends 360 higher than it started; this
   * last, instant frame renumbers them (same angles) so the loop starts the next swing without a spin */
  function wrap(p, k) { return { d: 0.001, p: m(p, k) }; }
  /* hands (the owner's order: wrist and hand shape must be detailed). The near hand grips the paddle, so the hand follows the
   * handle: wrist bend = paddle angle minus forearm angle, kept inside +-65 degrees. A frame with g2 = 1 has the free hand on
   * the paddle as well. */
  function wr(a) { a = ((a % 360) + 540) % 360 - 180; return Math.max(-65, Math.min(65, a)); }
  function hands(F) {
    F.forEach(function (f) {
      var p = f.p, ra = typeof p.ra === 'number' ? p.ra : 150;
      p.wN = wr(ra - p.sl); p.hsN = 'grip';
      if (p.g2) { p.wF = wr(ra - p.fl); p.hsF = 'grip'; } else { p.wF = p.wF || 0; p.hsF = p.hsF || 'relaxed'; }
      delete p.g2;
    });
    return F;
  }
  var READY_ARMS = m(arms([30, 100], [36, 104]), { g2: 1 });                 // paddle up in front of the chest, free hand on its throat
  function ready(x, nx, fx, extra) { return Q(x, 80, 16, -8, READY_ARMS, [nx, 90], [fx, 90], m({ ra: 150 }, extra || {})); }

  /* ---------- 1. ready position and split step (at the net) ---------- */
  var NET_READY = 470;                                          // lesson 1: the net about 2.2 m in front of the player
  function readyClip() {
    var X = 240, R0 = ready(X, 244, 236, { bv: 0, bx: 300, bh: 100 });
    return [{ d: 500, p: R0, c: cap('網前準備：雙腳與肩同寬、屈膝，重心在前腳掌，球拍舉在胸前', 'Ready at the net: feet shoulder-width apart, knees bent, weight on the balls of the feet, paddle up in front of the chest') },
      { d: 220, p: Q(X, 86, 8, -8, READY_ARMS, [244, 55], [236, 55], { ra: 150, lift: 9, bv: 0, bx: 300, bh: 100 }), c: cap('對手擊球的瞬間做「分腿小跳」', 'Split step: a small hop just as the opponent hits') },
      { d: 200, p: Q(X, 76, 20, -8, READY_ARMS, [244, 90], [236, 90], { ra: 150, bv: 0, bx: 300, bh: 100 }), c: cap('雙腳同時落地、膝蓋彎曲，準備往任何方向出發', 'Land on both feet with bent knees, ready to go any way') },
      { d: 200, p: Q(X + 8, 78, 18, -8, READY_ARMS, [244, 60], [266, 90, 12], { ra: 150, bv: 0, bx: 300, bh: 100 }) },
      { d: 260, p: Q(X + 28, 78, 18, -8, READY_ARMS, [244, 62], [288, 90], { ra: 150, bv: 0, bx: 300, bh: 100 }), c: cap('看清來球就朝球的方向踏出第一步', 'Read the ball and take the first step towards it') },
      { d: 240, p: Q(X + 8, 80, 14, -8, READY_ARMS, [244, 80], [258, 90, 10], { ra: 150, bv: 0, bx: 300, bh: 100 }), c: cap('擊球後收回腳步，球拍一直保持在身前', 'After the shot, step back in; the paddle stays up in front the whole time') },
      { d: 500, p: R0 }];
  }

  /* ---------- 2. forehand (back of the court, the back glass behind) ---------- */
  function forehandClip() {
    var R0 = ready(150, 152, 146, { bx: 440, bh: 140, bv: 1 });
    return [{ d: 400, p: R0, c: cap('準備姿勢，看著來球', 'Ready position, eyes on the ball') },
      { d: 260, p: Q(152, 80, 10, -4, arms([-45, -100], [80, 88]), [152, 90], [172, 75, 10], { hsF: 'point', ra: 210, bx: 380, bh: 90, bv: 1 }), c: cap('轉肩、短引拍，拍頭朝上；另一手指向來球，左腳往前踏', 'Turn the shoulders with a short take-back, paddle head up; the free hand points at the ball as the front foot steps in') },
      { d: 220, p: Q(162, 78, 14, -4, arms([-30, -42], [70, 60]), [152, 90], [190, 90], { hsF: 'point', ra: 290, bx: 300, bh: 4, bv: 1 }), c: cap('球落地彈起時，拍頭降到球的高度', 'As the ball bounces, lower the paddle head to the height of the ball') },
      { d: 160, p: Q(172, 79, 12, -6, arms([35, 70], [60, 52]), [152, 55], [190, 90], { ra: 455, bat: 1, bx: 246, bh: 104, bv: 1 }), c: cap('在前腳前方、腰的高度擊球，拍面朝前，揮拍短而穩', 'Meet the ball in front of the front foot at waist height, paddle face to the net — a short, firm swing') },
      { d: 260, p: Q(176, 81, 8, -6, arms([110, 150], [30, 60]), [152, 45], [190, 90], { ra: 530, bx: 560, bh: 150, bv: 1 }), c: cap('朝目標方向收拍，停在身前、肩膀高度', 'Follow through towards the target and finish in front, at shoulder height') },
      { d: 260, p: Q(155, 82, 14, -8, READY_ARMS, [152, 90], [166, 75, 10], { ra: 510, bx: 560, bh: 150, bv: 0 }), c: cap('收回前腳，回到準備姿勢', 'Bring the front foot back and recover to ready') },
      { d: 500, p: m(R0, { ra: 510, bv: 0 }) }, wrap(R0, { ra: 510, bv: 0 })];
  }

  /* ---------- 3. one-handed backhand (slice) ---------- */
  function backhandClip() {
    var R0 = ready(150, 152, 146, { bx: 440, bh: 140, bv: 1 });
    return [{ d: 400, p: R0, c: cap('準備姿勢，看著來球', 'Ready position, eyes on the ball') },
      { d: 280, p: Q(150, 80, 10, -4, m(arms([-20, 120], [-24, 124]), { g2: 1 }), [168, 75, 10], [146, 90], { face: 0.8, rb: 1, ra: 235, bx: 380, bh: 90, bv: 1 }), c: cap('轉肩背對網一側，另一手扶著拍頸一起引拍，拍頭朝上', 'Turn the shoulders away from the net; the free hand on the throat takes the paddle back with you, head up') },
      { d: 220, p: Q(160, 78, 14, -4, m(arms([-30, 100], [-34, 104]), { g2: 1 }), [186, 90], [146, 90], { face: 0.85, rb: 1, ra: 250, bx: 300, bh: 4, bv: 1 }), c: cap('持拍側的腳（右腳）往前踏，拍頭保持高於來球', 'Step in with the racket-side (right) foot, paddle head kept above the ball') },
      { d: 160, p: Q(170, 79, 12, -6, arms([60, 80], [-60, -40]), [186, 90], [146, 55], { ra: 460, bat: 1, bx: 244, bh: 100, bv: 1 }), c: cap('在前腳前方擊球，手臂伸直，由上往下切，另一手往後保持平衡', 'Contact in front of the front foot with a straight arm, cutting slightly down through the ball; the free arm goes back for balance') },
      { d: 260, p: Q(174, 80, 10, -6, arms([110, 120], [-70, -50]), [186, 90], [146, 45], { ra: 500, bx: 560, bh: 150, bv: 1 }), c: cap('朝目標延伸收拍，雙肩保持側身', 'Extend towards the target and keep the shoulders side-on') },
      { d: 260, p: Q(152, 82, 14, -8, READY_ARMS, [166, 75, 10], [146, 90], { ra: 510, bx: 560, bh: 150, bv: 0 }), c: cap('收回右腳，回到準備姿勢', 'Bring the right foot back and recover to ready') },
      { d: 500, p: m(R0, { ra: 510, bv: 0 }) }, wrap(R0, { ra: 510, bv: 0 })];
  }

  /* ---------- 4. the bandeja (sliced overhead from mid-court) ---------- */
  var NET_BANDEJA = 540;                                        // lesson 4: the net about 3.9 m in front
  function bandejaClip() {
    var R0 = ready(150, 152, 146, { bx: 470, bh: 300, bv: 1 });
    var TRAY = m(arms([270, 170], [140, 140]), { hsF: 'point' });                    // elbow at shoulder height (270 = straight back), paddle up behind the head; free hand points at the ball
    // the upper arm goes 30 → 150 → 270 → 140: the paddle is lifted up over the head to the tray and swung back over it, never across the face
    return [{ d: 320, p: R0, c: cap('對手挑高球越過頭頂', 'The opponents lob the ball over your head') },
      { d: 200, p: Q(148, 80, 4, -12, arms([150, 175], [120, 130]), [138, 75, 8], [146, 90], { ra: 175, bx: 435, bh: 315, bv: 1 }) },
      { d: 220, p: Q(146, 80, 2, -14, TRAY, [124, 75, 10], [146, 90], { ra: 190, bx: 400, bh: 320, bv: 1 }), c: cap('側身、右腳往後退，球拍立刻舉起：手肘在肩高、拍面朝上像端托盤', 'Turn side-on and step back with the right foot; the paddle goes up at once — elbow at shoulder height, face open like a tray') },
      { d: 260, p: Q(136, 80, -4, -16, TRAY, [118, 90], [146, 90], { ra: 200, bx: 300, bh: 290, bv: 1 }), c: cap('雙腳站穩，另一手指著球，讓球落到頭部前上方', 'Set the feet, point the free hand at the ball and let it drop to just above and in front of the head') },
      { d: 180, p: Q(146, 82, 6, -10, arms([140, 150], [20, 10]), [118, 50], [146, 90], { ra: 150, bat: 1, bx: 200, bh: 230, bv: 1 }), c: cap('重心移到前腳，在頭部前方、略偏右側擊球，拍面稍開，由上往前切', 'Shift the weight forward and hit in front of the head, a little to the right side, with a slightly open face, slicing forward') },
      { d: 300, p: Q(150, 80, 12, -6, arms([70, 60], [-40, -30]), [118, 40], [146, 90], { ra: 70, bx: 540, bh: 112, bv: 1 }), c: cap('收拍朝向目標、停在身前；球低低越過網，不是殺球', 'Finish in front, pointing at the target; the ball goes low over the net — it is not a smash') },
      { d: 260, p: Q(150, 82, 14, -8, READY_ARMS, [122, 40, 16], [146, 90], { ra: 150, bx: 540, bh: 112, bv: 0 }), c: cap('立刻往前回到網前位置', 'Move straight back up towards the net') },
      { d: 500, p: m(R0, { bv: 0 }) }];
  }

  /* ---------- 5. the underarm serve ---------- */
  var SERVICE_X = 186;                                          // lesson 5: the service line just in front of the front foot
  function serveClip() {
    var N = [132, 90], F = [168, 90];
    var S0 = Q(150, 82, 6, 0, arms([20, 70], [50, 70]), N, F, { hsF: 'open', wF: 25, ra: 110, bf: 1, bv: 1, bx: 180, bh: 100 });
    return [{ d: 500, p: S0, c: cap('側身站在發球線後，前腳不可踩線，持球手放在身前', 'Stand side-on behind the service line — the front foot must not touch it — with the ball held out in front') },
      { d: 360, p: Q(146, 80, 10, 4, arms([-50, -40], [60, 80]), N, F, { ra: -80, bx: 182, bh: 4, bv: 1 }), c: cap('讓球在前腳旁、發球線後落地彈起，同時球拍往後低引', 'Let the ball bounce beside the front foot, behind the service line, as the paddle goes back and low') },
      { d: 220, p: Q(150, 77, 14, 4, arms([-10, 0], [60, 70]), N, F, { ra: -10, bx: 186, bh: 50, bv: 1 }), c: cap('球彈起時屈膝，球拍由後往前、由低往高揮', 'As the ball rises, bend the knees and swing the paddle forward from low to high') },
      { d: 160, p: Q(156, 74, 16, 4, arms([15, 45], [50, 60]), [132, 60], F, { ra: 80, bat: 1, bx: 196, bh: 80, bv: 1 }), c: cap('在腰部以下擊球，擊球時至少一腳著地，斜對角發進對方發球區', 'Hit the ball at or below waist height with at least one foot on the ground, diagonally into the opponents\' service box') },
      { d: 300, p: Q(160, 80, 8, 0, arms([100, 120], [30, 40]), [132, 40], F, { ra: 140, bx: 520, bh: 130, bv: 1 }), c: cap('朝目標方向收拍，然後上前到網前', 'Follow through towards the target, then move up to the net') },
      { d: 500, p: Q(160, 80, 8, 0, arms([100, 120], [30, 40]), [132, 40], F, { ra: 140, bx: 520, bh: 130, bv: 0 }) }];
  }

  function clips(id) {
    return hands(id === 'ready' ? readyClip() : id === 'forehand' ? forehandClip() : id === 'backhand' ? backhandClip() : id === 'bandeja' ? bandejaClip() : serveClip());
  }

  /* paddle: short handle along `ra`, a solid round head with holes (no strings). FIP limits: length 45.5 cm, width 26 cm —
   * drawn here 46 units (≈ 44 cm) long and 26 units (≈ 25 cm) wide */
  function paddleSvg(hand, ra, sc, o) {
    var a = ra * D2R, ux = Math.sin(a), uy = Math.cos(a), vx = uy, vy = -ux;
    var at = function (al, ac) { return { x: hand.x + (ux * al + vx * ac) * sc, y: hand.y + (uy * al + vy * ac) * sc }; };
    var neck = at(o.neck, 0), c = o.neck + o.len / 2, pts = [];
    for (var i = 0; i < 24; i++) {
      var q = i / 24 * Math.PI * 2, A = Math.cos(q) * o.len / 2;
      var B = Math.sin(q) * o.wid / 2 * (Math.cos(q) < 0 ? 1 - 0.18 * Math.pow(-Math.cos(q), 3) : 1);   // a touch narrower at the throat
      pts.push(at(c + A, B));
    }
    pts.push(pts[0]);
    var back = at(-o.butt, 0), holes = '';
    [[-6, -5], [-6, 5], [0, 0], [6, -5], [6, 5], [0, -9], [0, 9]].forEach(function (h) { holes += S.circle(at(c + h[0], h[1]), 1.1 * Math.max(0.6, sc), '#FFFFFF', 'none', 0); });
    return { svg: S.line(back, neck, o.grip, 3.2) + S.poly(pts, o.frame, 2.2, o.face) + holes, head: at(c, 0), tip: at(o.neck + o.len, 0), butt: back };
  }
  var PADDLE = { neck: 12, len: 28, wid: 26, butt: 6, grip: '#2B2F3A', frame: '#2B2F3A', face: '#7FB7A4' };

  var SETUP = {                                                 // per lesson: scale, centre, net x (or none), back-glass x (or none), service line x
    ready: { scale: 0.74, cx: 210, net: NET_READY },
    forehand: { scale: 0.74, cx: 210, wall: -30 },
    backhand: { scale: 0.74, cx: 210, wall: -30 },
    bandeja: { scale: 0.6, cx: 210, net: NET_BANDEJA },
    serve: { scale: 0.55, cx: 200, wall: SERVICE_X - SERVICE_TO_WALL, line: SERVICE_X }
  };

  function makeClip(s, view, level, lang) {
    var F = clips(s.id), U = SETUP[s.id] || SETUP.forehand, scale = U.scale, cx = U.cx;
    return {
      scale: scale, cx: cx, ground: false, advance: 0, labelAt: [300, 34], still: 0.3, frames: F,
      base: { x: 150, t: 0, h: 0, ra: 150, rb: 0, face: 1, lift: 0, bv: 0, bf: 0, bat: 0, bx: 300, bh: 100,
        fN: { x: 4, y: 80 }, fF: { x: -4, y: 80 }, ftN: 90, ftF: 90, kbN: 1, kbF: 1 },
      props: function (J, c) {
        var sc = c.scale, gy = c.gy, back = '', fr = '', p = c.pose;
        var sx = function (x) { return cx + (x - cx) * sc; }, sh = function (h) { return gy - h * sc; };
        var x0 = 0, x1 = 420;
        if (typeof U.wall === 'number') {                        // the back wall: glass up to 3 m, metal mesh above
          var wx = sx(U.wall);
          if (wx > 0) {
            var gt = Math.max(0, sh(GLASS_H)), mt = Math.max(0, sh(MESH_H));
            back += S.rect(0, gt, wx, gy - gt, 'rgba(150,196,226,.28)', 'none', 0);
            back += S.line({ x: wx, y: gt }, { x: wx, y: gy }, '#5D88A8', 2.5);
            if (gt > 0) {
              back += S.line({ x: 0, y: gt }, { x: wx, y: gt }, '#5D6475', 1.5);
              for (var mx = wx; mx > -40; mx -= 9) back += S.line({ x: mx, y: gt }, { x: mx - (gt - mt), y: mt }, '#B9BCC4', 1) + S.line({ x: mx - (gt - mt), y: gt }, { x: mx, y: mt }, '#B9BCC4', 1);
              back += S.line({ x: wx, y: mt }, { x: wx, y: gt }, '#5D6475', 1.5);
            }
            x0 = wx;
          }
        }
        back += S.line({ x: x0, y: gy }, { x: x1, y: gy }, C.ink, 2.5);                                    // the court (artificial grass)
        if (typeof U.line === 'number') back += S.line({ x: sx(U.line), y: gy }, { x: sx(U.line) + 6, y: gy }, '#fff', 3);  // the service line
        if (typeof U.net === 'number') {
          var nx = sx(U.net);
          if (nx < 430) {
            back += S.rect(nx - 1, sh(NET_H), 3, gy - sh(NET_H), '#C9C7C0', '#5D6475', 1);                  // the net, end-on
            back += S.line({ x: nx, y: sh(NET_H) }, { x: nx, y: sh(NET_H) - 1 }, '#fff', 4);
          }
        }
        var r = paddleSvg(J.hN, typeof p.ra === 'number' ? p.ra : 150, sc, PADDLE);
        if ((p.rb || 0) > 0.5) back += r.svg; else fr += r.svg;                                           // rb: on the far side of the body
        if ((p.bv || 0) > 0.5) {
          var bf = Math.max(0, Math.min(1, p.bf || 0)), bt = Math.max(0, Math.min(1, p.bat || 0)), ab = 1 - bf - bt;
          var bx = typeof p.bx === 'number' ? sx(p.bx) : r.head.x, by = typeof p.bh === 'number' ? sh(p.bh) : r.head.y;
          var ball = { x: bx * ab + J.hF.x * bf + r.head.x * bt, y: by * ab + (J.hF.y - 3) * bf + r.head.y * bt };
          fr += S.circle(ball, 3.8, '#E3EE4F', '#6E7A1E', 1.2);
        }
        return { back: back, front: fr, hud: '' };
      }
    };
  }

  /* ---------- the five lessons ---------- */
  var LIST = [
    { id: 'ready', n: 1, zh: '準備姿勢與分腿小跳', py: 'Ready Position', en: 'Ready Position and Split Step',
      type: { zh: '步法 · 基礎', en: 'Footwork · basics' }, muscles: { zh: '小腿、大腿、反應', en: 'Calves, thighs, reaction' },
      equip: { zh: '板式網球拍', en: 'Padel racket' }, dose: { zh: '3 組 × 10 次分腿小跳', en: '3 sets × 10 split steps' },
      tags: { zh: ['每一球之前都做', '球拍舉在胸前'], en: ['Before every shot', 'Paddle up at chest height'] },
      note: { zh: '屈膝 · 前腳掌 · 拍舉胸前 · 對手擊球時小跳', en: 'KNEES BENT · ON YOUR TOES · PADDLE UP · HOP AS THEY HIT' },
      how: { zh: '板式網球幾乎都是雙打，大部分的分數在網前決定。站在離網約兩公尺處，雙腳與肩同寬、膝蓋彎曲、上身微前傾，重心放在前腳掌；球拍舉在胸前，另一手輕扶拍頸。對手擊球的那一刻做一個小小的分腿小跳，雙腳同時落地，看清來球方向後立刻踏出第一步，擊球後馬上收回。',
        en: 'Padel is almost always doubles, and most points are decided at the net. Stand about two metres from the net, feet shoulder-width apart, knees bent, chest leaning a little forward and weight on the balls of the feet; hold the paddle up in front of the chest with the free hand lightly on its throat. Just as an opponent hits, make a small split-step hop, land on both feet, read the ball and take the first step at once — then step back in after the shot.' },
      mistakes: { zh: '站直、腳跟著地；球拍垂到腰部以下；小跳太早或太晚；跳得太高；和隊友站得太遠，中間留下空檔。', en: 'Standing tall on the heels; letting the paddle drop below the waist; split-stepping too early or too late; hopping too high; standing too far from your partner and leaving a gap in the middle.' },
      practice: { zh: '請同伴喊「打」或拍手，你立刻做分腿小跳再往左、右或前踏一步；3 組 × 10 次。之後和隊友並排練習，一起左右移動、保持同樣距離。', en: 'Have a partner call "hit" or clap; split step and take one quick step left, right or forward — 3 sets of 10. Then practise side by side with your doubles partner, moving left and right together at the same distance.' },
      use: { zh: '好的準備姿勢讓你在網前來得及截擊；兩位隊友一起移動，對手就很難找到空檔。', en: 'A good ready position gives you time to volley at the net; when both partners move together, the opponents find no gaps.' },
      bars: [['反應', 'Reaction', 92], ['步法', 'Footwork', 90], ['平衡', 'Balance', 85], ['團隊默契', 'Teamwork', 82]] },

    { id: 'forehand', n: 2, zh: '正手擊球', py: 'Forehand', en: 'Forehand',
      type: { zh: '落地擊球', en: 'Groundstroke' }, muscles: { zh: '腿、核心轉體、肩膀', en: 'Legs, core rotation, shoulder' },
      equip: { zh: '板式網球拍、球', en: 'Padel racket, balls' }, dose: { zh: '3 組 × 20 球', en: '3 sets × 20 balls' },
      tags: { zh: ['引拍短', '控制比力量重要'], en: ['Short take-back', 'Control before power'] },
      note: { zh: '轉肩 · 短引拍 · 前方擊球 · 朝目標收拍', en: 'TURN · SHORT BACKSWING · HIT IN FRONT · FINISH TO THE TARGET' },
      how: { zh: '看到來球往正手方向，先轉肩做短引拍，拍頭朝上，另一手指向來球，左腳往前踏。球落地彈起時，把拍頭降到球的高度，在前腳前方、大約腰的高度擊球，拍面朝前。揮拍要比網球短而穩，朝目標方向收拍、停在身前，然後收回前腳回到準備姿勢。球如果先打到後方玻璃牆再彈出來，一樣可以等它彈回身前再打。',
        en: 'As the ball comes to your forehand, turn the shoulders with a short take-back, paddle head up, point the free hand at the ball and step in with the left foot. As the ball bounces, lower the paddle head to its height and meet it in front of the front foot at about waist height, paddle face to the net. The swing is shorter and firmer than in tennis: follow through towards the target, finish in front of you, then bring the front foot back and recover. If the ball first comes off the back glass, you can still wait for it to come back out in front of you and play it the same way.' },
      mistakes: { zh: '像網球一樣大幅引拍；擊球點在身體旁邊或後面；只用手臂；擊球太用力，讓球打到對手的後牆再彈回好打的位置；擊球時眼睛離開球。', en: 'A big tennis-style backswing; meeting the ball beside or behind the body; swinging with the arm only; hitting so hard that the ball bounces off the opponents\' back glass into an easy ball; looking away at contact.' },
      practice: { zh: '先徒手做影子揮拍 20 次，再請同伴從網的另一邊下手餵球，打向對面場地中央；3 組 × 20 球。熟悉後讓同伴把球餵到你身後，練習等球從玻璃牆彈出來再打。', en: 'Shadow-swing 20 times, then have a partner feed underarm from the other side of the net and hit to the middle of the far court — 3 sets of 20. Once that is steady, have the ball fed past you so you practise letting it come off the back glass first.' },
      use: { zh: '正手是從後場把球穩穩送回、等待機會上網的基本擊球。', en: 'The forehand is the basic shot for sending the ball back safely from the back of the court while you wait for the chance to move up to the net.' },
      bars: [['控球', 'Control', 92], ['時機', 'Timing', 90], ['轉體', 'Rotation', 85], ['力量', 'Power', 70]] },

    { id: 'backhand', n: 3, zh: '單手反手', py: 'Backhand', en: 'One-Handed Backhand',
      type: { zh: '落地擊球', en: 'Groundstroke' }, muscles: { zh: '肩背、前臂、腿', en: 'Upper back, forearm, legs' },
      equip: { zh: '板式網球拍、球', en: 'Padel racket, balls' }, dose: { zh: '3 組 × 20 球', en: '3 sets × 20 balls' },
      tags: { zh: ['多數人用單手', '輕微下旋切球'], en: ['Most players use one hand', 'A slight slice'] },
      note: { zh: '轉肩 · 雙手引拍 · 右腳踏前 · 前方擊球 · 往後伸手平衡', en: 'TURN · BOTH HANDS BACK · RIGHT FOOT IN · HIT IN FRONT · FREE ARM BACK' },
      how: { zh: '板式網球的反手多數用單手（也有人用雙手）。來球到反手方向時，轉肩背對網一側，另一手扶著拍頸一起把球拍引到另一側肩膀前，拍頭朝上。持拍側的腳（右腳）往前踏，拍頭保持高於來球，在前腳前方、手臂伸直時擊球，由上往下輕輕切過球的後方。另一手往後伸保持平衡，朝目標延伸收拍，再收回右腳回到準備姿勢。',
        en: 'Most padel players hit the backhand one-handed (some use two hands). As the ball comes to your backhand, turn the shoulders away from the net and take the paddle back towards the opposite shoulder with the free hand on its throat, paddle head up. Step in with the racket-side (right) foot, keep the paddle head above the ball and meet it in front of the front foot with a straight arm, cutting slightly down through the back of the ball. Let the free arm go back for balance, extend towards the target, then bring the right foot back and recover.' },
      mistakes: { zh: '轉肩不夠，只用手臂打；擊球點太靠近身體；手腕鬆垮；拍頭垂得比手腕低；收拍繞過身體太大。', en: 'Too little shoulder turn, hitting with the arm only; contact too close to the body; a floppy wrist; letting the paddle head drop below the wrist; a big wrap-round finish.' },
      practice: { zh: '先做慢速影子揮拍 20 次，定格在擊球點檢查手臂伸直、拍頭高於手腕；再請同伴下手餵球，打向對面場地中央 3 組 × 20 球。', en: 'Shadow-swing slowly 20 times, freezing at contact to check the straight arm and the paddle head above the wrist; then have a partner feed underarm and hit to the middle of the far court — 3 sets of 20.' },
      use: { zh: '雙打中很多球會打向反手和兩人中間；穩定的切削反手讓球低低過網，對手難以進攻。', en: 'In doubles many balls are aimed at your backhand and the middle; a steady sliced backhand keeps the ball low over the net, where the opponents cannot attack it.' },
      bars: [['轉體', 'Rotation', 88], ['時機', 'Timing', 90], ['手腕穩定', 'Firm wrist', 88], ['平衡', 'Balance', 85]] },

    { id: 'bandeja', n: 4, zh: '托盤高壓（Bandeja）', py: 'Bandeja', en: 'The Bandeja',
      type: { zh: '高壓 · 網前', en: 'Overhead · net play' }, muscles: { zh: '肩膀、核心、步法', en: 'Shoulder, core, footwork' },
      equip: { zh: '板式網球拍、球', en: 'Padel racket, balls' }, dose: { zh: '3 組 × 10 球', en: '3 sets × 10 balls' },
      tags: { zh: ['板式網球特有', '控制，不是殺球'], en: ['A padel speciality', 'Control, not a smash'] },
      note: { zh: '側身 · 拍面像托盤 · 頭前方擊球 · 切 · 回網前', en: 'SIDE-ON · FACE LIKE A TRAY · IN FRONT OF THE HEAD · SLICE · BACK TO THE NET' },
      how: { zh: 'Bandeja 是西班牙文「托盤」的意思。對手挑高球越過你的頭時，不要急著扣殺：側身、右腳往後退，球拍立刻舉起，手肘大約在肩膀高度、拍面朝上，像端著托盤。另一手指著球，讓球落到頭部前上方、略偏右側。重心移到前腳，拍面稍微打開，由上往前切過球，讓球帶著下旋低低越過網。收拍朝向目標、停在身前，然後立刻往前回到網前。',
        en: '"Bandeja" is Spanish for "tray". When the opponents lob the ball over your head, do not rush to smash it: turn side-on, step back with the right foot and get the paddle up at once — elbow at about shoulder height, face open towards the sky as if carrying a tray. Point the free hand at the ball and let it drop to just above and in front of the head, a little to the right. Shift the weight forward and, with a slightly open face, slice forward through the ball so it goes low over the net with backspin. Finish in front, pointing at the target, and move straight back up to the net.' },
      mistakes: { zh: '想要扣殺，結果球打到對手後牆彈回變成好打的球；太晚舉拍；正面對網而不是側身；擊球點在頭的後方；打完留在原地，讓出網前位置。', en: 'Trying to smash it, so the ball comes off the opponents\' back glass as an easy ball; getting the paddle up late; facing the net square-on instead of side-on; hitting the ball behind the head; staying back after the shot and giving up the net.' },
      practice: { zh: '先不用球，做「側身、退步、舉拍、揮拍、往前回網」的影子動作 10 次；再請同伴從對面挑中等高度的高球，你在發球線附近做 Bandeja，目標是讓球落在對方後場、不要彈得太高；3 組 × 10 球。', en: 'Without a ball, shadow the whole pattern — turn, step back, paddle up, swing, move forward — 10 times. Then a partner lobs medium-high balls from the far side and you play bandejas from around the service line, aiming deep but without a high bounce — 3 sets of 10.' },
      use: { zh: 'Bandeja 讓你在被挑高球時仍能保住網前位置，是雙打中最重要的戰術擊球之一。', en: 'The bandeja lets you keep your place at the net when you are lobbed, which makes it one of the most important tactical shots in doubles.' },
      bars: [['控球', 'Control', 92], ['步法', 'Footwork', 90], ['肩膀活動度', 'Shoulder mobility', 85], ['時機', 'Timing', 88]] },

    { id: 'serve', n: 5, zh: '下手發球', py: 'Serve', en: 'Underarm Serve',
      type: { zh: '發球', en: 'Serve' }, muscles: { zh: '手感、腿、核心', en: 'Touch, legs, core' },
      equip: { zh: '板式網球拍、一籃球', en: 'Padel racket, a basket of balls' }, dose: { zh: '每邊 3 組 × 10 次發球', en: '3 sets × 10 serves from each side' },
      tags: { zh: ['腰部以下擊球', '先讓球落地彈起'], en: ['At or below the waist', 'Bounce the ball first'] },
      note: { zh: '側身 · 發球線後放球彈地 · 屈膝 · 腰部以下擊球', en: 'SIDE-ON · BOUNCE BEHIND THE LINE · BEND · HIT BELOW THE WAIST' },
      how: { zh: '側身站在發球線後、自己那半邊，前腳不可踩到發球線。持球手把球放下，讓球在前腳旁、發球線後落地彈起，同時球拍往後低引。球彈起時屈膝，球拍由後往前、由低往高揮，在腰部以下擊球，擊球時至少一腳著地。把球斜對角發進對方的發球區，球必須先落在那個發球區內。發完球上前到網前。',
        en: 'Stand side-on behind the service line, on your half of the court, without touching the line with the front foot. Drop the ball so it bounces beside the front foot, behind the service line, as you take the paddle back and low. As the ball rises, bend the knees and swing forward from low to high, hitting the ball at or below waist height with at least one foot on the ground. Send it diagonally into the opponents\' service box, where it must bounce first. Then move up to the net.' },
      mistakes: { zh: '擊球點高過腰部（違例）；腳踩到發球線（腳誤）；打太用力，球從後面玻璃牆彈出變成好打的球；發完球留在後場不上網。', en: 'Hitting the ball above the waist (a fault); touching the service line (a foot fault); hitting too hard so the ball comes off the back glass as an easy ball; staying at the back after serving instead of moving up.' },
      practice: { zh: '先只練放球：讓球在前腳旁彈起到膝蓋高度，10 次；再在對面發球區後角放一條毛巾當目標，每邊各發 10 球，記錄落在目標附近的次數。', en: 'Practise the drop alone first — bounce the ball beside your front foot to knee height, 10 times. Then put a towel as a target in the back corner of the far service box and serve 10 from each side, counting how many land near it.' },
      use: { zh: '板式網球的發球不求速度，而是穩定、落點深，讓你有時間和隊友一起佔住網前。', en: 'The padel serve is about consistency and depth, not speed: it gives you and your partner time to take the net together.' },
      bars: [['穩定性', 'Consistency', 92], ['準度', 'Accuracy', 90], ['手感', 'Touch', 88], ['協調', 'Coordination', 82]] }
  ];

  w.PADEL = { LIST: LIST, makeClip: makeClip, NET_H: NET_H };
})(window);
