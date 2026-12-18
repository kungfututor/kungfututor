/* Table tennis — 5 lessons: ready position, forehand drive, backhand drive, backhand short serve and side-to-side footwork.
 * Side view of a right-handed player hitting towards +x (the table is on the right; its near edge is the end line). The
 * paddle is drawn from the near hand along the pose key `ra` (absolute angle, same convention as the limbs: 0 = down,
 * 90 = forward, 180 = up); `pl` shortens it when it points towards or away from the viewer (front view).
 * The ball: `bx`/`bh` = position and height in figure units, `bf` = resting on the open far palm, `bat` = on the blade,
 * `bv` = shown. The footwork lesson is seen from behind the player, so the side steps show. Our own wording of widely taught
 * technique; the rules in the guide follow the ITTF Laws of Table Tennis.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function legs(n, f) { return { tu: n[0], tl: n[1], bu: f[0], bl: f[1] }; }
  function arms(n, f) { return { su: n[0], sl: n[1], fu: f[0], fl: f[1] }; }
  function pick(zh, en) { return w.KT && w.KT.pick ? w.KT.pick(zh, en) : en; }

  /* 0.0095 m per unit: table top 0.76 m = 80, length 2.74 m = 288, net 0.1525 m = 16 above the top, width 1.525 m = 160 */
  var TOP = 80, TABLE_X = 225, LEN = 288, NET_X = TABLE_X + LEN / 2, NET_H = 16, WID = 160, BALL_R = 3;
  var STANCE = legs([34, -22], [28, -26]);
  var READY = m({ t: 32, h: -12 }, STANCE, arms([36, 100], [30, 80]), { ra: 100 });

  /* ---------- 1. ready position ---------- */
  function readyClip() {
    return [{ d: 500, p: m(READY, { x: 150, t: 8, h: 0, bv: 0, ftN: 86, ftF: 84 }, legs([6, -4], [4, -6]), arms([10, 60], [10, 50])), c: cap('站在球台後方約一臂距離，先自然站好', 'Stand about an arm\'s length behind the table') },
      { d: 420, p: m(READY, { x: 150, ftN: 68, ftF: 64 }), c: cap('雙腳略寬於肩、屈膝、上身前傾，重心在前腳掌', 'Feet a little wider than the shoulders, knees bent, chest forward, weight on the balls of the feet') },
      { d: 360, p: m(READY, { x: 150, ftN: 68, ftF: 64 }), c: cap('球拍在身前、高於台面，手肘放鬆離開身體', 'Paddle in front of you above the table, elbow relaxed and away from the body') },
      { d: 200, p: m(READY, { x: 150, t: 28, ftN: 40, ftF: 40 }, legs([22, -12], [18, -16])), c: cap('對手擊球時，腳跟微微離地、準備起動', 'As the opponent hits, rise onto the toes, ready to move') },
      { d: 500, p: m(READY, { x: 150, ftN: 68, ftF: 64 }), c: cap('回到低重心的準備姿勢', 'Back down into the low ready position') }];
  }

  /* ---------- 2. forehand drive ---------- */
  function forehandClip() {
    return [{ d: 400, p: m(READY, { x: 150, bx: 400, bh: 112, bv: 1 }), c: cap('準備姿勢，看著來球', 'Ready position, eyes on the ball') },
      { d: 280, p: m({ x: 148, t: 30, h: -12, face: 0.85, ra: -110, bx: 300, bh: TOP + BALL_R, bv: 1 }, legs([30, -28], [30, -22]), arms([-40, 0], [40, 90])), c: cap('腰向右轉，球拍引到右側腰旁，拍面稍向前傾', 'Turn the waist to the right and take the paddle back beside the right hip, face closed a little') },
      { d: 180, p: m({ x: 152, t: 28, h: -10, ra: 95, bat: 1, bv: 1 }, legs([32, -22], [32, -24]), arms([40, 105], [30, 60])), c: cap('球彈起到最高點時，在身體右前方擊球，由下往前上方摩擦', 'Meet the ball at the top of its bounce, in front and to the right, brushing forward and up') },
      { d: 260, p: m({ x: 154, t: 24, h: -8, ra: 155, bx: 420, bh: 112, bv: 1 }, legs([34, -20], [30, -26]), arms([80, 150], [20, 50])), c: cap('隨揮到額頭前方，重心移到左腳', 'Follow through to the front of the forehead; weight moves to the left foot') },
      { d: 500, p: m(READY, { x: 150, bv: 0 }), c: cap('立刻回到準備姿勢', 'Straight back to ready') }];
  }

  /* ---------- 3. backhand drive ---------- */
  function backhandClip() {
    return [{ d: 400, p: m(READY, { x: 150, bx: 400, bh: 112, bv: 1 }), c: cap('準備姿勢，球拍在身體正前方', 'Ready, paddle straight in front of the body') },
      { d: 260, p: m({ x: 150, t: 32, h: -12, ra: -60, bx: 300, bh: TOP + BALL_R, bv: 1 }, STANCE, arms([0, 70], [30, 80])), c: cap('手肘向前，球拍收到腹部前方', 'Elbow forward, bring the paddle back to the front of the stomach') },
      { d: 170, p: m({ x: 151, t: 30, h: -10, ra: 95, bat: 1, bv: 1 }, STANCE, arms([30, 95], [30, 80])), c: cap('以手肘為軸，前臂向前展開，在身體正前方擊球', 'Using the elbow as a hinge, open the forearm forward and hit in front of the body') },
      { d: 260, p: m({ x: 151, t: 30, h: -10, ra: 130, bx: 420, bh: 112, bv: 1 }, STANCE, arms([55, 125], [30, 80])), c: cap('向前上方短促收拍，球拍指向來球方向', 'Short finish forward and up, the paddle pointing where the ball goes') },
      { d: 500, p: m(READY, { x: 150, bv: 0 }), c: cap('回到準備姿勢', 'Back to the ready position') }];
  }

  /* ---------- 4. backhand short serve ---------- */
  function serveClip() {
    var X = 140, SV = m({ x: X, t: 24, h: -14 }, legs([28, -18], [22, -22]));
    return [{ d: 600, p: m(SV, { ra: -60, bf: 1, bv: 1 }, arms([10, 60], [20, 90])), c: cap('球放在攤平、張開的掌心上，靜止不動，在端線後方、台面以上', 'The ball rests on a flat, open palm, held still behind the end line and above the table top') },
      { d: 300, p: m(SV, { ra: -80, bx: 196, bh: 148, bv: 1 }, arms([-10, 40], [30, 110])), c: cap('幾乎垂直向上拋球，至少 16 公分，不能加旋轉', 'Toss the ball almost straight up, at least 16 cm, without spin') },
      { d: 260, p: m(SV, { ra: -80, bx: 198, bh: 118, bv: 1 }, arms([-10, 40], [-20, -10])), c: cap('等球下落；拋球手立刻移開，不能擋住球', 'Let the ball drop; move the tossing arm away at once so it does not hide the ball') },
      { d: 160, p: m(SV, { ra: 95, bat: 1, bv: 1 }, arms([20, 85], [-20, -10])), c: cap('球落下時，在端線後方、身體前方輕切球的底部', 'As it falls, brush under the ball in front of you, still behind the end line') },
      { d: 260, p: m(SV, { ra: 110, bx: 300, bh: TOP + BALL_R, bv: 1 }, arms([30, 95], [-10, 0])), c: cap('短小的隨揮；球先落在自己這一側', 'A short follow-through; the ball bounces first on your own side') },
      { d: 500, p: m(READY, { x: 150, bx: 410, bh: TOP + BALL_R, bv: 1 }), c: cap('球過網後短短落在對方台面，立刻回到準備姿勢', 'It clears the net and lands short on the far side; get straight back to ready') }];
  }

  /* ---------- 5. side-to-side footwork (seen from behind) ---------- */
  var FRONT = { hw: 9, sw: 16, kbN: 1, kbF: -1, lT: 0.85, ftN: 90, ftF: -90, t: 0, h: 0, bv: 0 };
  var FR_ARMS = { su: 15, sl: 100, laN: 0.45, fu: -15, fl: -100, laF: 0.45, ra: 140, pl: 0.6 };
  function feet(n, f) { return { fN: { x: n, y: 72 }, fF: { x: f, y: 72 } }; }
  function footworkClip() {
    return [{ d: 500, p: m(FRONT, FR_ARMS, { x: 196 }, feet(22, -22)), c: cap('（從背後看）準備姿勢站在反手位，雙腳比肩寬', '(Seen from behind) Ready on the backhand side, feet wider than the shoulders') },
      { d: 220, p: m(FRONT, FR_ARMS, { x: 210 }, feet(34, -24)), c: cap('右腳先向右跨一步', 'The right foot steps out to the right first') },
      { d: 220, p: m(FRONT, FR_ARMS, { x: 226 }, feet(20, -20)), c: cap('左腳跟著滑過來，雙腳不交叉', 'The left foot slides after it; the feet never cross') },
      { d: 220, p: m(FRONT, FR_ARMS, { x: 240 }, feet(32, -22)), c: cap('再一步到正手位，保持低重心', 'One more step to the forehand side, staying low') },
      { d: 300, p: m(FRONT, FR_ARMS, { x: 244, su: 70, sl: 150, ra: 160 }, feet(24, -22)), c: cap('站穩後擊球', 'Set your feet, then hit') },
      { d: 220, p: m(FRONT, FR_ARMS, { x: 230 }, feet(24, -34)), c: cap('左腳向左跨，開始回位', 'The left foot steps out to the left to recover') },
      { d: 220, p: m(FRONT, FR_ARMS, { x: 212 }, feet(20, -20)), c: cap('右腳滑過來', 'The right foot slides across') },
      { d: 500, p: m(FRONT, FR_ARMS, { x: 196 }, feet(22, -22)), c: cap('回到反手位的準備姿勢', 'Back to ready on the backhand side') }];
  }

  /* hands (the owner's order: wrist and hand shape must be detailed). The near hand grips the paddle handle, so the hand follows
   * the paddle: wrist bend = paddle angle minus forearm angle, kept inside +-65 degrees. The serve's free hand is a flat, open
   * palm (caption) until the toss is over. The footwork lesson is a view from behind, where a wrist angle in the side-view
   * scheme means nothing, so only the grip shape is set there. */
  function wr(a) { a = ((a % 360) + 540) % 360 - 180; return Math.max(-65, Math.min(65, a)); }
  function hands(id, F) {
    F.forEach(function (f, i) {
      var p = f.p, ra = typeof p.ra === 'number' ? p.ra : 100;
      p.hsN = 'grip'; p.wN = id === 'footwork' ? 0 : wr(ra - p.sl); p.wF = 0; p.hsF = 'relaxed';
      if (id === 'serve' && i <= 2) p.hsF = 'open';
    });
    return F;
  }

  function clips(id) {
    return hands(id, id === 'ready' ? readyClip() : id === 'forehand' ? forehandClip() : id === 'backhand' ? backhandClip() : id === 'serve' ? serveClip() : footworkClip());
  }

  /* paddle: short handle along `ra`, round blade (about 26 cm long in all: 0.0095 m per unit) */
  function paddleSvg(hand, ra, sc, len) {
    var a = ra * D2R, ux = Math.sin(a), uy = Math.cos(a), k = sc * len;
    var butt = { x: hand.x - ux * 3 * k, y: hand.y - uy * 3 * k }, neck = { x: hand.x + ux * 9 * k, y: hand.y + uy * 9 * k };
    var mid = { x: hand.x + ux * 16 * k, y: hand.y + uy * 16 * k }, r = 8 * sc;
    var svg = S.line(butt, neck, '#B07A3E', 3.4) + S.circle(mid, r, '#191D28', '#191D28', 1) + S.circle(mid, r - 1.6, '#D92D20', 'none', 0);
    return { svg: svg, head: mid };
  }

  function makeClip(s, view, level, lang) {
    var F = clips(s.id), scale = 0.74, cx = 210, front = s.id === 'footwork';
    return {
      scale: scale, base: { x: 150, ra: 100, pl: 1, face: 1, lift: 0, bv: 0, bf: 0, bat: 0 }, cx: cx, ground: false, advance: 0, labelAt: [310, 34], still: 0.3, frames: F,
      props: function (J, c) {
        var sc = c.scale, gy = c.gy, back = '', fr = '', hud = '', p = c.pose;
        var sx = function (x) { return cx + (x - cx) * sc; }, sh = function (h) { return gy - h * sc; };
        back += S.line({ x: 0, y: gy }, { x: 420, y: gy }, C.ink, 2.5);                                   // the floor
        if (front) {                                                                                        // the table end-on, beyond the player
          var L = 220 - WID / 2, R = 220 + WID / 2;
          back += S.line({ x: sx(L + 14), y: sh(TOP) }, { x: sx(L + 14), y: gy }, '#5D6475', 2);
          back += S.line({ x: sx(R - 14), y: sh(TOP) }, { x: sx(R - 14), y: gy }, '#5D6475', 2);
          back += S.rect(sx(L - 16), sh(TOP + NET_H), (WID + 32) * sc, NET_H * sc, 'rgba(201,199,192,.22)', '#A9AEB8', 0.8);   // the net
          back += S.line({ x: sx(L - 16), y: sh(TOP + NET_H) }, { x: sx(R + 16), y: sh(TOP + NET_H) }, '#fff', 2);
          back += S.rect(sx(L), sh(TOP), WID * sc, 4, '#1F4E8C', '#14365F', 1);                              // the end of the table top
          back += S.line({ x: sx(220), y: sh(TOP) }, { x: sx(220), y: sh(TOP) + 1 }, '#fff', 1);
          hud += S.text(18, 30, pick('背後視角', 'VIEW FROM BEHIND'), { size: 11, fill: C.jade, family: "'JetBrains Mono','Noto Sans TC',monospace" });
        } else {                                                                                            // the table side-on
          var x0 = sx(TABLE_X), x1 = sx(TABLE_X + LEN);
          back += S.line({ x: sx(TABLE_X + 30), y: sh(TOP) }, { x: sx(TABLE_X + 30), y: gy }, '#5D6475', 2.5);
          back += S.line({ x: sx(TABLE_X + LEN - 30), y: sh(TOP) }, { x: sx(TABLE_X + LEN - 30), y: gy }, '#5D6475', 2.5);
          back += S.rect(x0, sh(TOP), x1 - x0, 4, '#1F4E8C', '#14365F', 1);                                    // the table top
          back += S.line({ x: x0, y: sh(TOP) }, { x: x0 + 2, y: sh(TOP) }, '#fff', 2);                       // the end line
          var nx = sx(NET_X);
          back += S.rect(nx - 1, sh(TOP + NET_H), 2.5, NET_H * sc, '#C9C7C0', '#5D6475', 1);                   // the net, end-on
          back += S.line({ x: nx, y: sh(TOP + NET_H) }, { x: nx, y: sh(TOP + NET_H) - 1 }, '#fff', 3);
        }
        var r = paddleSvg(J.hN, typeof p.ra === 'number' ? p.ra : 100, sc, typeof p.pl === 'number' ? p.pl : 1);
        fr += r.svg;
        if ((p.bv || 0) > 0.5) {
          var bf = Math.max(0, Math.min(1, p.bf || 0)), bt = Math.max(0, Math.min(1, p.bat || 0)), ab = 1 - bf - bt;
          var bx = typeof p.bx === 'number' ? sx(p.bx) : r.head.x, by = typeof p.bh === 'number' ? sh(p.bh) : r.head.y;
          var ball = { x: bx * ab + J.hF.x * bf + r.head.x * bt, y: by * ab + (J.hF.y - BALL_R * sc - 1.5) * bf + r.head.y * bt };
          fr += S.circle(ball, BALL_R * sc + 0.6, '#F5A623', '#9A5B00', 1);
        }
        return { back: back, front: fr, hud: hud };
      }
    };
  }

  /* ---------- the five lessons ---------- */
  var LIST = [
    { id: 'ready', n: 1, zh: '準備姿勢', py: 'Ready Position', en: 'Ready Position',
      type: { zh: '基本站姿', en: 'Stance · basics' }, muscles: { zh: '大腿、小腿、核心', en: 'Thighs, calves, core' },
      equip: { zh: '球拍', en: 'Paddle' }, dose: { zh: '3 組 × 30 秒定格', en: '3 holds × 30 seconds' },
      tags: { zh: ['每一球之前都回到這裡', '重心低、在前腳掌'], en: ['Come back here after every shot', 'Low, on the balls of the feet'] },
      note: { zh: '屈膝 · 前傾 · 球拍在身前 · 腳跟微抬', en: 'KNEES BENT · LEAN IN · PADDLE IN FRONT · HEELS LIGHT' },
      how: { zh: '站在球台後方約一臂距離，雙腳略寬於肩，右手持拍者右腳稍微靠後。膝蓋彎曲、上身前傾，重心放在前腳掌。球拍放在身體正前方、略高於台面，手肘放鬆、離開身體一個拳頭的距離，另一手自然放在身前保持平衡。對手擊球時腳跟微微離地，隨時準備往左右移動。',
        en: 'Stand about an arm\'s length behind the table with the feet a little wider than the shoulders (a right-hander has the right foot slightly back). Bend the knees, lean the chest forward and keep your weight on the balls of the feet. Hold the paddle straight in front of you, a little above the table, with a relaxed elbow about a fist away from the body; the free hand rests in front for balance. As your opponent hits, let the heels go light so you can move either way.' },
      mistakes: { zh: '站得太直、腳跟踩實；離球台太近或太遠；球拍垂到台面以下；手肘夾緊身體。', en: 'Standing upright on the heels; too close to or too far from the table; letting the paddle drop below the table; elbow pinned to the side.' },
      practice: { zh: '對著鏡子擺出準備姿勢定格 30 秒，檢查膝蓋、前傾和球拍高度；3 組。之後每打完一球都回到這個姿勢。', en: 'Hold the ready position for 30 seconds in front of a mirror, checking knees, lean and paddle height — 3 holds. Then return to it after every ball you play.' },
      use: { zh: '桌球來回極快，好的準備姿勢讓你在零點幾秒內就能出手。', en: 'Rallies are very fast; a good ready position lets you react in a fraction of a second.' },
      bars: [['平衡', 'Balance', 90], ['反應', 'Reaction', 88], ['腿力', 'Leg strength', 75], ['專注', 'Focus', 85]] },

    { id: 'forehand', n: 2, zh: '正手攻球', py: 'Forehand Drive', en: 'Forehand Drive',
      type: { zh: '進攻擊球', en: 'Attacking stroke' }, muscles: { zh: '腰部轉動、肩膀、前臂', en: 'Waist rotation, shoulder, forearm' },
      equip: { zh: '球拍、桌球', en: 'Paddle, balls' }, dose: { zh: '3 組 × 30 球', en: '3 sets × 30 balls' },
      tags: { zh: ['最常用的進攻技術', '用腰轉帶動手臂'], en: ['The main attacking shot', 'The waist drives the arm'] },
      note: { zh: '轉腰 · 最高點擊球 · 收到額前', en: 'TURN · HIT AT THE TOP · FINISH AT THE BROW' },
      how: { zh: '從準備姿勢開始，腰向右轉，把球拍引到右側腰旁，拍面稍微向前傾。來球彈起到最高點時，轉腰帶動手臂，在身體右前方擊球，球拍由下往前上方摩擦球，產生上旋。手臂隨揮到額頭前方，重心從右腳移到左腳，然後立刻回到準備姿勢。',
        en: 'From the ready position, turn the waist to the right and take the paddle back beside the right hip with the face closed a little. As the ball reaches the top of its bounce, turn the waist back and let it pull the arm through: meet the ball in front and to the right of the body, brushing it forward and up to make topspin. Follow through to the front of the forehead while the weight shifts from the right foot to the left, then recover to ready.' },
      mistakes: { zh: '只用手臂、不轉腰；引拍太大太慢；擊球點太靠近身體或太晚；收拍到肩膀後面，來不及回位。', en: 'Arm only, no waist turn; a big, slow backswing; contact too close to the body or too late; finishing behind the shoulder so you cannot recover in time.' },
      practice: { zh: '先徒手做影子揮拍 30 次，再請同伴把球送到你的正手位，連續攻斜線；3 組 × 30 球。', en: 'Shadow-swing 30 times without a ball, then have a partner feed to your forehand and drive cross-court — 3 sets of 30.' },
      use: { zh: '正手攻球是得分的主要武器，也是學習弧圈球的基礎。', en: 'The forehand drive is the main point-winner and the base for learning the topspin loop.' },
      bars: [['轉腰', 'Rotation', 92], ['時機', 'Timing', 90], ['控球', 'Control', 85], ['速度', 'Speed', 84]] },

    { id: 'backhand', n: 3, zh: '反手撥球', py: 'Backhand Drive', en: 'Backhand Drive',
      type: { zh: '反手擊球', en: 'Backhand stroke' }, muscles: { zh: '前臂、手腕、肩膀', en: 'Forearm, wrist, shoulder' },
      equip: { zh: '球拍、桌球', en: 'Paddle, balls' }, dose: { zh: '3 組 × 30 球', en: '3 sets × 30 balls' },
      tags: { zh: ['在身體正前方擊球', '以手肘為軸'], en: ['Hit in front of the body', 'The elbow is the hinge'] },
      note: { zh: '手肘向前 · 前臂展開 · 短收拍', en: 'ELBOW FORWARD · OPEN THE FOREARM · SHORT FINISH' },
      how: { zh: '雙腳平行站好，面向球台。手肘向前、離開身體，把球拍收到腹部前方。來球彈起時，以手肘為軸，前臂向前展開，在身體正前方擊球，拍面稍微前傾，向前上方撥出。收拍短促，球拍指向出球方向，然後回到準備姿勢。同樣的動作放慢、拍面稍微打開、切球的底部，就是「反手搓球」（推擋）。',
        en: 'Stand with the feet level, square to the table. Push the elbow forward, away from the body, and bring the paddle back to the front of the stomach. As the ball rises, hinge at the elbow and open the forearm forward to meet the ball straight in front of you, face closed a little, brushing forward and up. Keep the finish short with the paddle pointing where the ball goes, then recover. The same shape played slower, with the face opened a little and brushing under the ball, is the backhand push.' },
      mistakes: { zh: '手肘夾在身側；擊球點在身體側面；整條手臂大揮；手腕亂甩。', en: 'Elbow stuck to the side; contact beside the body instead of in front; swinging the whole arm; a floppy wrist.' },
      practice: { zh: '兩人反手對反手直線對打，先求連續 20 板不失誤；之後加快速度，3 組 × 30 球。', en: 'Backhand-to-backhand rallies down the line: first aim for 20 in a row without a miss, then speed up — 3 sets of 30.' },
      use: { zh: '反手撥球速度快、動作小，是近台相持和接發球的關鍵。', en: 'The backhand drive is fast and compact — the key shot close to the table and when returning serve.' },
      bars: [['手感', 'Touch', 88], ['時機', 'Timing', 90], ['控球', 'Control', 90], ['速度', 'Speed', 80]] },

    { id: 'serve', n: 4, zh: '反手短發球', py: 'Backhand Serve', en: 'Backhand Short Serve',
      type: { zh: '發球', en: 'Serve' }, muscles: { zh: '前臂、手腕、手感', en: 'Forearm, wrist, touch' },
      equip: { zh: '球拍、一盒球', en: 'Paddle, a box of balls' }, dose: { zh: '3 組 × 20 次發球', en: '3 sets × 20 serves' },
      tags: { zh: ['合法拋球至少 16 公分', '球先落在自己這一側'], en: ['Legal toss: at least 16 cm', 'First bounce on your own side'] },
      note: { zh: '掌心攤平 · 拋高 16 公分 · 端線後擊球', en: 'OPEN PALM · TOSS 16 CM+ · HIT BEHIND THE LINE' },
      how: { zh: '面向球台站在反手位。球放在攤平、張開的掌心上，手掌靜止，球在端線後方、台面以上。把球幾乎垂直向上拋至少 16 公分，不能加旋轉；拋球手立刻移開，不要擋住接發球員的視線。球從最高點落下時，在端線後方、身體前方用球拍輕切球的底部。球必須先落在自己這一側，過網後再落在對方台面；發短球時讓第二跳仍落在對方台上。',
        en: 'Stand square to the table on your backhand side. Rest the ball on a flat, open palm held still, behind the end line and above the level of the table. Toss it almost straight up at least 16 cm, without spin, and move the tossing arm away at once so the receiver can see the ball. As it falls from its highest point, brush under it with the paddle in front of your body, still behind the end line. The ball must bounce first on your side, then clear the net and land on the opponent\'s side; for a short serve, keep it low so it would bounce twice on their side.' },
      mistakes: { zh: '球握在手指間或拋得太低（違例）；在台面以下或端線前方擊球；用身體或手臂擋住球；發得太高太長，被對手直接進攻。', en: 'Cupping the ball in the fingers or tossing too low (illegal); hitting below the table or in front of the end line; hiding the ball with the body or arm; serving high and long so the opponent can attack it.' },
      practice: { zh: '先只練拋球：從平掌垂直拋起再接住，10 次；再在對方台面靠網處放一張紙，練習讓第一跳落在自己台面、第二跳落在紙上；3 組 × 20 次。', en: 'Practise the toss alone first — straight up from a flat palm and catch it, 10 times. Then lay a sheet of paper near the net on the far side and aim the second bounce at it — 3 sets of 20.' },
      use: { zh: '發球是你唯一完全掌控的擊球；短發球讓對手難以直接進攻。', en: 'The serve is the one shot you fully control; a short serve stops the opponent attacking straight away.' },
      bars: [['手感', 'Touch', 92], ['旋轉', 'Spin', 85], ['控球', 'Control', 90], ['合法動作', 'Legal action', 95]] },

    { id: 'footwork', n: 5, zh: '左右併步', py: 'Side Shuffle', en: 'Side-to-Side Footwork',
      type: { zh: '步法', en: 'Footwork' }, muscles: { zh: '大腿、臀部、小腿', en: 'Thighs, hips, calves' },
      equip: { zh: '球拍', en: 'Paddle' }, dose: { zh: '3 組 × 30 秒', en: '3 sets × 30 seconds' },
      tags: { zh: ['小步、快、不交叉', '移動中保持低重心'], en: ['Small, quick, no crossing', 'Stay low while you move'] },
      note: { zh: '先動近腳 · 不交叉 · 站穩再打', en: 'NEAR FOOT FIRST · NEVER CROSS · SET, THEN HIT' },
      how: { zh: '從反手位的準備姿勢開始，雙腳比肩寬、屈膝。要往右移動時，右腳先向右跨一小步，左腳隨即滑過來，雙腳始終不交叉，頭部高度保持不變。到正手位後站穩再擊球，然後用同樣的方法：左腳先向左跨、右腳滑跟，回到反手位。',
        en: 'Start in the ready position on the backhand side, feet wider than the shoulders and knees bent. To move right, step the right foot out a little and slide the left foot after it; the feet never cross and the head stays at the same height. Set your feet on the forehand side before you hit, then come back the same way: left foot out to the left, right foot slides after it.' },
      mistakes: { zh: '雙腳交叉或併攏；移動時站起來、頭上下跳；還在移動就出手；步子太大失去平衡。', en: 'Crossing or closing the feet; standing up and bobbing the head as you move; hitting while still moving; steps so big you lose balance.' },
      practice: { zh: '請同伴交替送球到你的反手位和正手位，你用併步移動、每球都站穩再打；3 組 × 30 秒。沒有同伴時，可沿著球台端線做影子步法。', en: 'Have a partner feed alternately to your backhand and forehand; shuffle across and set before every ball — 3 sets of 30 seconds. On your own, shadow the steps along the end of the table.' },
      use: { zh: '好的步法讓你每一球都在最佳位置擊球，是穩定和攻擊力的來源。', en: 'Good footwork puts you in the right place for every ball — it is where consistency and power come from.' },
      bars: [['步法', 'Footwork', 92], ['敏捷', 'Agility', 90], ['腿力', 'Leg strength', 82], ['平衡', 'Balance', 85]] }
  ];

  w.TABLETENNIS = { LIST: LIST, makeClip: makeClip };
})(window);
