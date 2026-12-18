/* Roundnet (圓網球, often called by the brand name Spikeball) — 5 lessons: the ready position around the net, the drop serve,
 * the one-hand set, the spike and the defensive dig.
 * Side view of a right-handed player who faces the net, drawn to the right (+x). The net is a round frame on short legs; seen
 * from the side it is a flat ring about shin height. Drawn about 90 cm across with its surface 24 units (≈ cm) above the
 * ground — our own round figures for the drawing, not official measurements. The ball is drawn a little larger than a real
 * roundnet ball so that it can be seen.
 * Poses are relative (the lowest joint stands on the floor, `lift` raises the body for a hop). Each foot is placed by its ankle
 * as a target relative to the hip, so a foot that stays on the floor between two key poses stays exactly where it is (no
 * sliding); a stepping foot gets an in-between pose with that foot in the air.
 * Simplifications: only one player is drawn (the partner and the other team are not); in the side view the ball's path is drawn
 * as straight lines between key frames; the set and the dig are shown with the right hand only.
 * The ball: `bx`/`bh` = free position and height in figure units, `bn` = at the near (right) hand, `bf` = resting on the far
 * (left) palm, `b2` = on the near forearm (dig), `bft` = at the near foot (unused here), `bv` = shown.
 * Our own wording of widely taught technique; the rules in the guide are described in general terms, as we understand them.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }

  /* the net (figure units ≈ cm): centre x, radius, height of the net surface above the ground; ball radius */
  var NET = { c: 330, r: 45, h: 24 }, BALL_R = 6;
  var BASE = { x: 150, face: 1, lift: 0, ftN: 90, ftF: 90, bv: 0, bx: 0, bh: 0, bn: 0, bf: 0, b2: 0, bft: 0 };

  /* one pose: hip x, hip height H above a planted ankle, torso lean t, head tilt hd, arms [su, sl, fu, fl] (absolute angles:
   * 0 down, 90 forward, 180 up), feet [ankle x, ankle height above the floor, foot angle (90 flat; lower = up on the toes)] */
  function Q(x, H, t, hd, A, fN, fF, ex) {
    var p = { x: x, t: t, h: hd, su: A[0], sl: A[1], fu: A[2], fl: A[3],
      fN: { x: fN[0] - x, y: H - (fN[1] || 0) }, ftN: fN[2] === undefined ? 90 : fN[2],
      fF: { x: fF[0] - x, y: H - (fF[1] || 0) }, ftF: fF[2] === undefined ? 90 : fF[2] };
    return ex ? m(p, ex) : p;
  }
  function ball(x, h, ex) { return m({ bv: 1, bx: x, bh: h }, ex || {}); }
  var NOBALL = { bv: 0 };
  function hold(fr, d) { var last = fr[fr.length - 1]; fr.push({ d: d || 20, p: m(last.p) }); return fr; }   // calm held end, then the loop cuts back

  var DOWN = [6, 10, -6, -4], HANDS = [34, 96, 28, 92];          // arms hanging; hands up and ready in front of the chest
  var ON = NET.h + BALL_R;                                       // the ball's centre height when it touches the net surface

  /* ---------- 1. ready position around the net ---------- */
  function readyClip() {
    var stand = Q(190, 86, 4, 0, DOWN, [200, 0], [184, 0], m(NOBALL, { bx: 410, bh: 200 }));
    var set = Q(180, 66, 26, -20, HANDS, [198, 0], [160, 0]);
    return hold([{ d: 700, p: stand, c: cap('站在離網一兩步的地方，面向網', 'Stand a step or two back from the net, facing it') },
      { d: 360, p: Q(190, 84, 16, -10, [22, 70, 18, 66], [200, 0, 62], [184, 0, 62], m(ball(NET.c, ON), { lift: 8 })), e: 'out', c: cap('對方擊球的一瞬間做一個小跳步', 'As the other team hits, make a small hop (a split step)') },
      { d: 240, p: Q(192, 66, 28, -20, HANDS, [210, 0], [172, 0], ball(262, 200)), e: 'in', c: cap('雙腳分開落地：比肩寬、屈膝，重心在前腳掌，雙手舉在身前', 'Land with the feet wider than the shoulders, knees bent, weight on the balls of the feet, hands up in front') },
      { d: 200, p: Q(196, 66, 24, -20, HANDS, [210, 0], [170, 10, 70], ball(212, 248)) },
      { d: 200, p: Q(186, 64, 22, -20, HANDS, [210, 0], [160, 0], ball(188, 252)), c: cap('球往後飛：前腳蹬地，後腳先往後跨', 'The ball goes back: push off the front foot and step back with the back foot') },
      { d: 200, p: Q(166, 66, 6, -14, HANDS, [196, 10, 70], [160, 0], m(NOBALL, { bx: 176, bh: 262 })) },
      { d: 260, p: set, c: cap('前腳跟上，保持低重心，雙腳不要交叉', 'Bring the front foot after it — stay low and never cross your feet') },
      { d: 800, p: set, c: cap('停穩、重心在前；接下來可以移到網的任何一邊', 'Settle with the weight forward — from here you can move to any side of the net') }]);
  }

  /* ---------- 2. the drop serve ---------- */
  function serveClip() {
    var F = [140, 0], N = [174, 0];                                   // right (near) foot back, left (far) foot forward
    return hold([{ d: 700, p: Q(150, 84, 10, -4, [-8, 0, 40, 80], F, N, ball(205, 124, { bf: 1 })), c: cap('站在發球距離外，左腳在前；左手把球托在身前', 'Stand back at the serving distance, left foot forward; hold the ball out in front on the left hand') },
      { d: 420, p: Q(148, 78, 16, -8, [-100, -78, 40, 80], F, N, ball(205, 118, { bf: 1 })), c: cap('擊球手臂往後拉，膝蓋微彎', 'Draw the hitting arm back and bend the knees a little') },
      { d: 260, p: Q(150, 78, 18, -10, [-104, -84, 30, 58], F, N, ball(206, 106)), c: cap('左手放開讓球自然落下 — 不要往上拋', 'Open the left hand and let the ball drop — do not toss it up') },
      { d: 160, p: Q(156, 76, 22, -10, [-40, -14, 22, 40], F, N, ball(208, 90)), e: 'in' },
      { d: 160, p: Q(158, 76, 26, -10, [26, 30, 10, 30], F, N, ball(214, 74)), c: cap('手臂往前揮，用張開的手掌把球往下打向身前的網', 'Swing the arm through and hit the ball with an open hand, down onto the net in front of you') },
      { d: 200, p: Q(162, 76, 24, -12, [96, 104, 8, 26], F, N, ball(NET.c - 6, ON)), e: 'out', c: cap('球打在網面上，彈向對面的接發球者', 'The ball hits the net and bounces up toward the receiver opposite you') },
      { d: 420, p: Q(160, 70, 26, -18, HANDS, F, N, ball(560, 170)), c: cap('發完球馬上準備：回合開始後可以移到網的任何位置', 'Get ready at once — once the rally starts you may move anywhere around the net') },
      { d: 800, p: Q(160, 70, 26, -18, HANDS, F, N, m(NOBALL, { bx: 600, bh: 180 })), c: cap('定住；先求穩定，再求速度', 'Hold it — make it reliable first, then faster') }]);
  }

  /* ---------- 3. the one-hand set ---------- */
  function setClip() {
    var N = [234, 0], F = [204, 0];
    return hold([{ d: 600, p: Q(214, 70, 24, -24, HANDS, N, F, ball(430, 246)), c: cap('看著隊友的第一次觸球，移到球會落下的位置', 'Watch your partner\'s first touch and move to where the ball will come down') },
      { d: 400, p: Q(218, 68, 18, -30, [44, 128, 30, 80], N, F, ball(300, 196)), c: cap('壓低身體，手張開放在球的下方，掌心朝上', 'Get low and put an open hand under the ball, palm up, fingers spread') },
      { d: 220, p: Q(220, 64, 16, -32, [56, 164, 28, 76], N, F, ball(270, 140, { bn: 1 })), e: 'in', c: cap('用手掌和手指乾脆地一「彈」— 不可以接住或推送', 'Meet it with a firm open hand and pop it — never catch, hold or throw it') },
      { d: 240, p: Q(222, 82, 8, -34, [120, 150, 40, 86], N, F, ball(276, 200)), e: 'out', c: cap('腿和手臂一起往上伸，把球送高', 'Legs and arm extend together and send the ball up') },
      { d: 320, p: Q(222, 82, 8, -34, [124, 152, 40, 86], N, F, ball(298, 226)), e: 'out' },
      { d: 700, p: Q(222, 80, 8, -32, [120, 150, 36, 82], N, F, ball(310, 232)), c: cap('把球送到網的上方、稍微靠近網，讓隊友可以往下扣', 'Send it softly so it hangs just above the net, where your partner can hit it down') },
      { d: 500, p: Q(218, 72, 16, -26, HANDS, N, F, m(NOBALL, { bx: 316, bh: 214 })), c: cap('收手、準備，同一個人不能連續觸球兩次', 'Back to ready — the same player may not touch the ball twice in a row') }]);
  }

  /* ---------- 4. the spike ---------- */
  function spikeClip() {
    var N = [214, 0, 60], F = [252, 0];
    return hold([{ d: 600, p: Q(170, 84, 8, -22, DOWN, [160, 0], [184, 0], ball(298, 250)), c: cap('看著隊友舉起的球 — 它停在網的上方', 'Watch the set — the ball hangs above the net') },
      { d: 200, p: Q(182, 84, 8, -24, [10, 20, 30, 50], [186, 10, 70], [184, 0], ball(297, 246)) },
      { d: 220, p: Q(198, 80, 10, -24, [30, 40, 60, 80], [214, 0], [184, 0, 60], ball(296, 240)), c: cap('右腳先往前跨一步', 'Step in with the right foot') },
      { d: 240, p: Q(214, 82, 8, -26, [140, 150, 120, 150], [214, 0, 70], [216, 12, 70], ball(295, 230)) },
      { d: 220, p: Q(236, 82, 4, -28, [180, 300, 150, 158], N, F, ball(294, 218)), c: cap('左腳再往前，擊球手肘高抬到後方，左手指向球', 'Then the left foot; draw the hitting elbow up and back, left hand pointing at the ball') },
      { d: 180, p: Q(244, 82, 14, -22, [150, 152, 60, 52], N, F, ball(290, 200)), c: cap('手臂伸直，在擊球肩前上方用張開的手掌擊球，手腕往下壓', 'Reach up and hit the ball with an open hand in front of the hitting shoulder, snapping the wrist down') },
      { d: 180, p: Q(246, 78, 22, -18, [48, 38, 30, 20], N, F, ball(NET.c + 4, ON)), e: 'out', c: cap('瞄準網的中間、遠離邊框 — 打到邊框就失分', 'Aim for the middle of the net, well away from the rim — a ball that hits the rim is a fault') },
      { d: 300, p: Q(216, 78, 12, -16, [20, 40, 16, 30], [214, 0], [222, 12, 70], ball(520, 160)) },
      { d: 300, p: Q(202, 76, 16, -18, HANDS, [214, 0], [192, 0], m(NOBALL, { bx: 600, bh: 180 })), c: cap('打完往後退一步，讓出空間給對方防守', 'Then step back from the net and give the other team room to play the ball') },
      { d: 800, p: Q(202, 74, 20, -18, HANDS, [214, 0], [192, 0], NOBALL), c: cap('準備下一球', 'Ready for the next ball') }]);
  }

  /* ---------- 5. the defensive dig ---------- */
  function digClip() {
    var low = Q(176, 64, 30, -18, HANDS, [160, 0], [194, 0]), F = [194, 0, 60];
    return hold([{ d: 600, p: m(low, ball(410, 230)), c: cap('離網一兩步，低重心準備，眼睛看著擊球者的手', 'Low and ready a step or two off the net, eyes on the hitter\'s hand') },
      { d: 260, p: m(Q(176, 62, 32, -20, HANDS, [160, 0], [194, 0]), ball(NET.c + 6, ON)), e: 'in', c: cap('球打在網上：判斷它會往哪裡彈', 'The ball hits the net — read where it will come off') },
      { d: 160, p: Q(186, 62, 26, -22, [40, 50, 10, 30], [196, 10, 70], [194, 0], ball(290, 40)) },
      { d: 160, p: Q(204, 52, 42, -26, [16, 28, -10, 20], [232, 0], F, ball(266, 57)), e: 'out', c: cap('後腳跨向球，伸出手在身前低處接球', 'Step toward the ball and reach low in front with an open hand or forearm') },
      { d: 300, p: Q(202, 58, 36, -30, [44, 80, 0, 20], [232, 0], F, ball(264, 190)), e: 'out', c: cap('輕輕往上「彈」，讓球高高地留在自己這邊', 'Pop it up soft and high on your own side') },
      { d: 300, p: Q(196, 60, 32, -32, [50, 90, 10, 30], [232, 0], F, ball(258, 240)), e: 'out', c: cap('球要夠高，給隊友時間舉球', 'High enough to give your partner time to set it') },
      { d: 220, p: Q(186, 62, 24, -26, HANDS, [198, 10, 70], [194, 0], m(NOBALL, { bx: 256, bh: 252 })) },
      { d: 240, p: m(low, NOBALL), c: cap('跨出的腳收回，回到準備姿勢', 'Bring the stepping foot back into the ready position') },
      { d: 800, p: m(low, NOBALL), c: cap('穩住，準備下一次觸球', 'Settle, ready for the next touch') }]);
  }

  /* hands (the owner's order: wrist and hand shape must be detailed). Shapes and wrist bends follow the lesson captions: ready =
   * hands up and open; serve = the ball rests on the open left hand, the right hand hits with an open palm; set = open hand
   * under the ball, palm up (wrist cocked back); spike = open hand, the wrist snaps down after contact; dig = open hand or
   * forearm low, palm up. Indexes are the key frames of each clip. */
  function hands(id, F) {
    F.forEach(function (f) { var p = f.p; p.wN = 0; p.wF = 0; p.hsN = 'relaxed'; p.hsF = 'relaxed';
      if (p.su === 34 && p.sl === 96) { p.hsN = 'open'; p.hsF = 'open'; } });
    function set(i, o) { if (F[i]) for (var k in o) F[i].p[k] = o[k]; }
    if (id === 'serve') {
      for (var i = 0; i <= 5; i++) set(i, { hsN: 'open' });
      for (i = 0; i <= 3; i++) set(i, { hsF: 'open', wF: 20 });
    } else if (id === 'set') {
      for (i = 1; i <= 6; i++) set(i, { hsN: 'open', wN: 30 });
    } else if (id === 'spike') {
      set(4, { hsN: 'open', hsF: 'point' }); set(5, { hsN: 'open', hsF: 'point', wN: -10 }); set(6, { hsN: 'open', wN: -50 }); set(7, { hsN: 'open', wN: -20 });
    } else if (id === 'dig') {
      for (i = 2; i <= 6; i++) set(i, { hsN: 'open', wN: 25 });
    }
    return F;
  }
  var CLIPS = { ready: readyClip, serve: serveClip, set: setClip, spike: spikeClip, dig: digClip };
  var SCALES = { ready: 0.8, serve: 0.8, set: 0.78, spike: 0.78, dig: 0.8 };
  var CX = 240;

  /* where the ball is drawn, in the same coordinates as the solved joints J (screen or figure): a blend of its free position
   * (sx/sh map figure x / height into those coordinates) and the hand or forearm it is touching */
  function unit(a, b) { var dx = b.x - a.x, dy = b.y - a.y, l = Math.sqrt(dx * dx + dy * dy) || 1; return { x: dx / l, y: dy / l }; }
  function cl(v) { return Math.max(0, Math.min(1, v || 0)); }
  function ballPoint(J, p, sx, sh, r) {
    var kn = cl(p.bn), kf = cl(p.bf), kp = cl(p.b2), kt = cl(p.bft), ab = Math.max(0, 1 - kn - kf - kp - kt);
    var free = { x: sx(p.bx), y: sh(p.bh) };
    var uN = unit(J.eN, J.hN), onN = { x: J.hN.x + uN.x * (r + 1), y: J.hN.y + uN.y * (r + 1) };   // at the near hand
    var onF = { x: J.hF.x, y: J.hF.y - r - 1 };                                                       // on the far palm
    var pf = S.mid(J.eN, J.hN, 0.62), nrm = { x: -uN.y, y: uN.x }; if (nrm.y > 0) nrm = { x: -nrm.x, y: -nrm.y };
    var onP = { x: pf.x + nrm.x * (r + 2), y: pf.y + nrm.y * (r + 2) };                              // on the near forearm
    var onT = { x: J.tN.x + 2, y: J.tN.y - r };                                                        // at the near foot
    return { x: free.x * ab + onN.x * kn + onF.x * kf + onP.x * kp + onT.x * kt, y: free.y * ab + onN.y * kn + onF.y * kf + onP.y * kp + onT.y * kt };
  }

  /* the ball: yellow with two dark seams */
  function ballSvg(c, r) {
    return S.circle(c, r, '#F6C324', '#191D28', 1) +
      '<path d="M' + (c.x - r * 0.8).toFixed(1) + ' ' + (c.y - r * 0.3).toFixed(1) + ' Q' + c.x.toFixed(1) + ' ' + (c.y + r * 0.5).toFixed(1) + ' ' + (c.x + r * 0.8).toFixed(1) + ' ' + (c.y - r * 0.3).toFixed(1) + '" fill="none" stroke="#191D28" stroke-width="0.8"/>';
  }

  /* the round net seen from the side: legs, then the ring (a flat ellipse) with the net surface inside it */
  function netSvg(sx, sh, sc) {
    var g = '', y0 = sh(0), yN = sh(NET.h), rx = NET.r * sc, ry = 5 * sc, c = sx(NET.c);
    [-36, -12, 12, 36].forEach(function (d, i) {
      var top = { x: sx(NET.c + d), y: yN + (i === 1 || i === 2 ? -ry * 0.6 : ry * 0.4) }, bot = { x: sx(NET.c + d * 1.12), y: y0 };
      g += S.line(top, bot, i === 1 || i === 2 ? '#8F95A3' : '#2B303D', 2.2 * sc + 0.6);
    });
    g += '<ellipse cx="' + c.toFixed(1) + '" cy="' + yN.toFixed(1) + '" rx="' + rx.toFixed(1) + '" ry="' + ry.toFixed(1) + '" fill="#3B4150" stroke="#191D28" stroke-width="' + (3 * sc + 0.4).toFixed(1) + '"/>';
    g += '<ellipse cx="' + c.toFixed(1) + '" cy="' + (yN + 0.3).toFixed(1) + '" rx="' + (rx - 5 * sc).toFixed(1) + '" ry="' + (ry * 0.62).toFixed(1) + '" fill="none" stroke="#6B7282" stroke-width="0.8" stroke-dasharray="2 2"/>';
    g += S.line({ x: c - rx, y: yN }, { x: c + rx, y: yN }, '#F6C324', 1.2 * sc + 0.4);                  // the yellow rim edge
    return g;
  }

  function makeClip(s, view, level, lang) {
    var sc = SCALES[s.id];
    return {
      scale: sc, base: m(BASE), cx: CX, advance: 0, labelAt: [104, 30], still: 0.3, frames: hands(s.id, CLIPS[s.id]()),
      props: function (J, c) {
        var gy = c.gy, p = c.pose, r = BALL_R * sc;
        var sx = function (x) { return CX + (x - CX) * sc; }, sh = function (h) { return gy - h * sc; };
        var back = netSvg(sx, sh, sc), fr = '';
        if ((p.bv || 0) > 0.5) fr += ballSvg(ballPoint(J, p, sx, sh, r), r);
        return { back: back, front: fr, hud: '' };
      }
    };
  }

  /* ---------- the five lessons ---------- */
  var LIST = [
    { id: 'ready', n: 1, zh: '準備姿勢', py: 'Ready Position', en: 'Ready Position',
      type: { zh: '步法 · 基礎', en: 'Footwork · basics' }, muscles: { zh: '大腿、小腿、反應', en: 'Thighs, calves, reaction' },
      equip: { zh: '圓網球組（球網、球）', en: 'A roundnet set (net and ball)' }, dose: { zh: '3 組 × 10 次「小跳 — 移動 — 停穩」', en: '3 sets × 10 "hop — move — settle"' },
      tags: { zh: ['每一球之前', '沒有固定場地，四面都要顧'], en: ['Before every ball', 'No fixed sides — be ready all round'] },
      note: { zh: '屈膝 · 前腳掌 · 小跳 · 移動 · 停穩', en: 'KNEES BENT · ON YOUR TOES · HOP · MOVE · SETTLE' },
      how: { zh: '站在離網一兩步的地方，面向網。雙腳比肩寬，膝蓋彎曲，上身前傾，重心放在前腳掌，雙手舉在胸前、手肘微彎。對方擊球的一瞬間做一個小跳步（分腿跳），雙腳同時落地，看清球從網上彈出的方向後，用小而快的步子移動：要往後就先跨後腳，前腳再跟上，雙腳不要交叉。圓網球沒有固定的場地邊，球可能往任何方向飛，所以每一球之前都要回到這個姿勢。',
        en: 'Stand a step or two back from the net, facing it. Feet wider than the shoulders, knees bent, chest leaning forward, weight on the balls of the feet, hands up in front of the chest with soft elbows. As the other team hits, make a small hop (a split step) and land on both feet; read which way the ball comes off the net, then move with short, quick steps — to go back, step with the back foot first and bring the front foot after it, never crossing the feet. Roundnet has no fixed sides, so the ball can come off in any direction: get back into this position before every ball.' },
      mistakes: { zh: '站直、腳跟著地；離網太近，球一彈起來就來不及；雙手垂在身旁；移動時雙腳交叉或跳大步。', en: 'Standing tall on the heels; standing so close to the net that a fast ball gets past you; hands down by the sides; crossing the feet or taking big bounding steps.' },
      practice: { zh: '同伴指向前、後、左、右任一方向，你小跳後移動兩步再停穩；3 組 × 10 次。熟練後改成同伴把球打到網上，你判斷方向移動。', en: 'A partner points forward, back, left or right; hop, move two steps that way and settle — 3 sets of 10. Then have a partner hit the ball onto the net while you read it and move.' },
      use: { zh: '圓網球的每一次防守和接發球都從準備姿勢開始；到位越早，越容易把球救起。', en: 'Every dig and serve receive starts from here; the sooner you are in place, the easier the ball is to play.' },
      bars: [['反應', 'Reaction', 94], ['步法', 'Footwork', 90], ['平衡', 'Balance', 86], ['專注', 'Focus', 84]] },

    { id: 'serve', n: 2, zh: '落球發球', py: 'Drop Serve', en: 'The Drop Serve',
      type: { zh: '發球', en: 'Serve' }, muscles: { zh: '肩膀、手臂、核心', en: 'Shoulder, arm, core' },
      equip: { zh: '圓網球組', en: 'A roundnet set' }, dose: { zh: '3 組 × 10 次發球', en: '3 sets × 10 serves' },
      tags: { zh: ['每一分從發球開始', '先穩，再快'], en: ['Every rally starts here', 'Reliable first, then fast'] },
      note: { zh: '托球 · 拉臂 · 放球 · 往下打 · 準備', en: 'HOLD · ARM BACK · DROP · HIT DOWN · READY' },
      how: { zh: '站在離網一段距離的發球位置（距離依你們採用的規則而定），面向對面的接發球者，左腳在前，左手把球托在身前腰的高度。擊球手臂往後拉，膝蓋微彎。左手放開讓球自然落下，不要往上拋；手臂往前揮，在身前大約膝蓋到腰的高度，用張開的手掌把球往下打到網上，讓它彈向接發球者。發完球立刻回到準備姿勢 — 回合一開始，雙方都可以移到網的任何位置。',
        en: 'Stand back at the serving position (the distance depends on the rules you play), facing the receiver across the net, left foot forward, with the ball held on the left hand in front at about waist height. Draw the hitting arm back and bend the knees a little. Open the left hand and let the ball drop — do not toss it up — then swing the arm through and, with an open hand, hit the ball down onto the net in front of you at about knee to waist height, so it bounces up toward the receiver. Get straight back into the ready position: once the rally starts, everyone may move anywhere around the net.' },
      mistakes: { zh: '把球往上拋得忽高忽低；打得太用力而打到邊框；球打在網的近邊，彈不起來；發完球站著不動。', en: 'Tossing the ball up to a different height every time; hitting so hard that the ball catches the rim; landing the ball on the near edge of the net so it dies; standing still after the serve.' },
      practice: { zh: '先只練「放球 — 擊球」，目標是讓球落在網中間；10 次中有 8 次成功後，再加快速度或改變方向；3 組 × 10 次。', en: 'Practise only drop-and-hit, aiming for the middle of the net; once 8 of 10 land there, add speed or change the direction — 3 sets of 10.' },
      use: { zh: '發球是唯一完全由自己控制的技術；穩定、彈向接發球者的發球，讓你的隊伍每一分都有好的開始。', en: 'The serve is the one skill you fully control; a steady serve that bounces toward the receiver gives your team a good start to every rally.' },
      bars: [['穩定', 'Consistency', 92], ['準確度', 'Accuracy', 90], ['協調', 'Coordination', 86], ['時機', 'Timing', 84]] },

    { id: 'set', n: 3, zh: '單手托球', py: 'One-Hand Set', en: 'The One-Hand Set',
      type: { zh: '傳球', en: 'Setting' }, muscles: { zh: '手掌、手腕、腿', en: 'Hand, wrist, legs' },
      equip: { zh: '圓網球組', en: 'A roundnet set' }, dose: { zh: '3 組 × 20 球', en: '3 sets × 20 balls' },
      tags: { zh: ['通常是第二次觸球', '彈，不是接'], en: ['Usually the second touch', 'A pop, not a catch'] },
      note: { zh: '到球下 · 手張開 · 一彈 · 送到網上方', en: 'UNDER THE BALL · OPEN HAND · POP · ABOVE THE NET' },
      how: { zh: '托球通常是隊伍的第二次觸球：把隊友救起的球送到網的上方，讓隊友可以往下扣。看著隊友的第一次觸球，及早移到球會落下的位置，壓低身體，手張開放在球的下方，掌心朝上、手指張開。球落到手上時用手掌和手指乾脆地往上一「彈」，同時腿和手臂一起伸直，把球送到網的上方、稍微靠近網的地方，高度要讓隊友有時間到位。不可以接住、托住或推送球。',
        en: 'The set is usually your team\'s second touch: you send the ball your partner dug up to a spot above the net where they can hit it down. Watch your partner\'s first touch and get early to where the ball will come down; get low and put an open hand under the ball, palm up, fingers spread. As the ball arrives, pop it up with a quick, firm touch of the palm and fingers while the legs and arm extend together, sending it to hang just above the net and a little toward it, high enough for your partner to get there. Never catch, hold or push the ball.' },
      mistakes: { zh: '把球接住再丟出去（持球）；托得太低，隊友來不及；托得離網太遠，隊友只能往旁邊打；只用手臂不用腿。', en: 'Catching the ball and throwing it (a carry); setting so low that your partner has no time; setting too far from the net so your partner cannot hit down; using only the arm and not the legs.' },
      practice: { zh: '先自己對空中連續單手輕彈 20 次，球保持在頭頂以上；再由同伴拋球，你把球托到網的上方；3 組 × 20 球。', en: 'Pop the ball up to yourself 20 times in a row with one hand, keeping it above your head; then have a partner toss and set the ball above the net — 3 sets of 20.' },
      use: { zh: '好的托球讓隊友可以往下扣出漂亮的一擊；托不好，就只能勉強把球推回網上。', en: 'A good set lets your partner hit down hard; a poor one leaves them just pushing the ball back onto the net.' },
      bars: [['手感', 'Touch', 92], ['準確度', 'Accuracy', 90], ['步法', 'Footwork', 86], ['判斷', 'Reading the ball', 84]] },

    { id: 'spike', n: 4, zh: '扣球', py: 'Spike', en: 'The Spike (Hit)',
      type: { zh: '進攻', en: 'Attack' }, muscles: { zh: '肩膀、核心、腿', en: 'Shoulder, core, legs' },
      equip: { zh: '圓網球組', en: 'A roundnet set' }, dose: { zh: '3 組 × 10 次扣球', en: '3 sets × 10 hits' },
      tags: { zh: ['通常是第三次觸球', '打中間，不打邊框'], en: ['Usually the third touch', 'Hit the middle, not the rim'] },
      note: { zh: '跨步 · 拉弓 · 伸直 · 壓腕 · 打中間 · 退開', en: 'STEP · DRAW · REACH · SNAP · MIDDLE · BACK OFF' },
      how: { zh: '扣球通常是第三次觸球：把隊友托起的球往下打到網上，讓它彈得又快又遠，對方難以救起。看著球，用一兩步靠近，讓球落在擊球肩的前上方。擊球手肘高抬到後方「拉弓」，左手指向球；接著手臂伸直，用張開的手掌在擊球肩前上方擊球，手腕往下壓。瞄準網的中間、遠離邊框 — 打到邊框就失分。打完往後退開，讓出空間給對方防守。',
        en: 'The spike is usually the third touch: you hit the ball your partner set down onto the net so it comes off fast and far, hard for the other team to reach. Watch the ball and take a step or two in so it will drop in front of and above your hitting shoulder. Draw the hitting elbow up and back like a bow, left hand pointing at the ball; then reach up and hit it with an open hand in front of the hitting shoulder, snapping the wrist down. Aim for the middle of the net, well away from the rim — a ball that hits the rim is a fault. After the hit, step back from the net to give the other team room to play.' },
      mistakes: { zh: '打得太用力而失去準頭，打到邊框；在頭後方擊球；站得離網太近，身體碰到網；打完站在原地擋住對方。', en: 'Hitting so hard you lose control and catch the rim; hitting the ball behind your head; standing so close that your body touches the net; staying put after the hit and getting in the defenders\' way.' },
      practice: { zh: '先自己拋球、站著往下打到網中間 10 次；再由同伴托球，你用一兩步靠近後扣球；最後才加快速度；3 組 × 10 次。', en: 'Toss to yourself and hit down into the middle of the net 10 times from a standstill; then hit from a partner\'s set with a step or two in; only then add speed — 3 sets of 10.' },
      use: { zh: '扣球是得分的主要方式；打在網中間的穩定扣球，比偶爾一記重扣更能贏球。', en: 'The spike is the main way to win a rally; a steady hit into the middle of the net wins more points than the occasional big one.' },
      bars: [['準確度', 'Accuracy', 92], ['時機', 'Timing', 90], ['爆發力', 'Power', 86], ['協調', 'Coordination', 86]] },

    { id: 'dig', n: 5, zh: '防守救球', py: 'Defensive Dig', en: 'The Defensive Dig',
      type: { zh: '防守', en: 'Defence' }, muscles: { zh: '腿、核心、反應', en: 'Legs, core, reaction' },
      equip: { zh: '圓網球組', en: 'A roundnet set' }, dose: { zh: '3 組 × 10 球', en: '3 sets × 10 balls' },
      tags: { zh: ['通常是第一次觸球', '把球救高'], en: ['Usually the first touch', 'Pop it up high'] },
      note: { zh: '低重心 · 看手 · 跨步 · 身前接 · 往上彈', en: 'STAY LOW · WATCH THE HAND · STEP · IN FRONT · POP UP' },
      how: { zh: '對方擊球時，你在離網一兩步的地方以低重心準備，眼睛看著擊球者的手，而不只是球。球打到網上的一瞬間判斷它往哪裡彈，往球的方向跨出一步，在身前低處用張開的手或前臂接球。不要用力揮擊，而是輕輕往上「彈」，讓球高高地留在自己這一邊，給隊友時間托球。接著把跨出的腳收回，回到準備姿勢。',
        en: 'When the other team hits, be low and ready a step or two off the net, watching the hitter\'s hand rather than only the ball. The moment the ball hits the net, read where it is going, step toward it and play it low in front of you with an open hand or forearm. Do not swing at it — pop it up softly and high on your own side, so your partner has time to set it. Then bring the stepping foot back into the ready position.' },
      mistakes: { zh: '站直等球；離網太近，球一彈就過去了；用力揮擊把球打飛；只伸手不跨步，失去平衡。', en: 'Standing tall and waiting; standing so close to the net that the ball is past you before you move; swinging hard and knocking the ball away; reaching with the arm without stepping, and losing balance.' },
      practice: { zh: '同伴站在網的另一邊，先輕輕把球打到網上，你練習判斷方向並把球救高；熟練後同伴再加快速度、改變方向；3 組 × 10 球。', en: 'A partner on the other side of the net hits gently onto it while you read the ball and pop it up high; then they speed up and change direction — 3 sets of 10.' },
      use: { zh: '圓網球的回合常常很快就結束；能把對方的扣球救起來，你的隊伍才有機會反擊。', en: 'Roundnet rallies are often over quickly; digging the other team\'s hit is what gives your team the chance to hit back.' },
      bars: [['反應', 'Reaction', 94], ['步法', 'Footwork', 88], ['平衡', 'Balance', 86], ['手感', 'Touch', 84]] }
  ];

  w.ROUNDNET = { LIST: LIST, makeClip: makeClip, NET: NET, BALL_R: BALL_R, CX: CX, SCALES: SCALES, ballPoint: ballPoint };
})(window);
