/* Squash — 5 lessons: the T and split step, forehand drive, backhand drive, lob serve, lunge and drop shot.
 * Side view of a right-handed player hitting towards +x (the front wall is on the right). The racket is drawn from the
 * near hand along the pose key `ra` (absolute angle, same convention as the limbs: 0 = down, 90 = forward, 180 = up).
 * The ball: `bx`/`bh` = position and height in figure units, `bf` = held in the far hand, `bat` = on the strings,
 * `bv` = shown. Our own wording of widely taught technique; the rules in the guide follow the World Squash rules.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function legs(n, f) { return { tu: n[0], tl: n[1], bu: f[0], bl: f[1] }; }
  function arms(n, f) { return { su: n[0], sl: n[1], fu: f[0], fl: f[1] }; }

  /* front wall (0.0095 m per unit): tin 0.48 m, service line 1.78 m, out line 4.57 m (above the picture) */
  /* hands (the owner's order: wrist and hand shape must be detailed). The near hand grips the racket, so the hand follows the
   * handle: wrist bend = racket angle minus forearm angle, kept inside +-65 degrees (a cocked wrist = hand bent back). The
   * free hand is open while it holds the ball (serve) and relaxed otherwise. */
  function wr(a) { a = ((a % 360) + 540) % 360 - 180; return Math.max(-65, Math.min(65, a)); }
  function hands(F) {
    F.forEach(function (f) {
      var p = f.p, ra = typeof p.ra === 'number' ? p.ra : 160;
      p.wN = wr(ra - p.sl); p.hsN = 'grip';
      if (p.bf > 0.5) { p.hsF = 'open'; p.wF = 20; } else { p.hsF = 'relaxed'; p.wF = 0; }
    });
    return F;
  }
  var WALL_X = 470, TIN_H = 50, SERVICE_H = 187, OUT_H = 481;
  var READY = m({ t: 18, h: -8 }, legs([26, -18], [22, -22]), arms([20, 120], [36, 104]), { ra: 160 });

  /* ---------- 1. the T and the split step ---------- */
  function readyClip() {
    return [{ d: 500, p: m(READY, { x: 150, bv: 0 }), c: cap('站在 T 點：雙腳略寬於肩、屈膝，重心在前腳掌，球拍舉起', 'On the T: feet a little wider than the shoulders, knees bent, weight on the balls of the feet, racket up') },
      { d: 220, p: m(READY, { x: 150, t: 8, lift: 10 }, legs([6, -6], [4, -8]), { ftN: 69, ftF: 67 }), c: cap('對手擊球的瞬間做「分腿小跳」', 'Split step: a small hop just as the opponent hits') },
      { d: 200, p: m(READY, { x: 150, t: 20 }, legs([30, -24], [28, -28])), c: cap('雙腳同時落地、膝蓋彎曲，準備往四個角落出發', 'Land on both feet with bent knees, ready for any of the four corners') },
      { d: 220, p: m(READY, { x: 196, t: 22 }, legs([-24, -40], [48, -6]), { ftN: 25, ftF: 96 }), c: cap('看清來球就起步', 'Move off as soon as you read the ball') },
      { d: 500, p: m(READY, { x: 150 }), c: cap('擊球後立刻回到 T 點', 'After every shot, go straight back to the T') }];
  }

  /* ---------- 2. forehand drive ---------- */
  function forehandClip() {
    return [{ d: 400, p: m(READY, { x: 150, bx: 440, bh: 120, bv: 1 }), c: cap('在 T 點準備，看著從前牆反彈的來球', 'Ready on the T, watching the ball come off the front wall') },
      { d: 260, p: m({ x: 150, t: 12, h: -4, ra: -170, bx: 360, bh: 90, bv: 1 }, legs([-10, -30], [24, -6]), arms([0, 150], [80, 70])), c: cap('提早舉拍：手肘彎曲、手腕翹起，拍頭朝上', 'Racket up early: elbow bent, wrist cocked, racket head up') },
      { d: 200, p: m({ x: 156, t: 20, h: -4, ra: -60, bx: 290, bh: 60, bv: 1 }, legs([-6, -36], [34, -10]), arms([-40, 40], [70, 62])), c: cap('前腳踏出，手肘帶動球拍往下揮', 'Step in with the front foot; the elbow leads the racket down') },
      { d: 160, p: m({ x: 168, t: 30, h: -6, ra: 84, bat: 1, bv: 1 }, legs([-14, -56], [50, -8]), arms([10, 50], [50, 40])), c: cap('在前腳旁、膝蓋到腰之間的高度擊球，拍面朝前牆，揮拍短而緊湊', 'Hit in line with the front foot, between knee and waist height, racket face to the front wall — a short, compact swing') },
      { d: 260, p: m({ x: 172, t: 22, h: -6, ra: 170, bx: 462, bh: 80, bv: 1 }, legs([-12, -52], [44, -6]), arms([100, 150], [40, 34])), c: cap('收拍停在身前上方，不要大幅繞過身體；球打在界線上方', 'Finish up in front, not wrapped round the body; the ball hits the wall above the tin') },
      { d: 500, p: m(READY, { x: 152, bv: 0 }), c: cap('回到 T 點', 'Back to the T') }];
  }

  /* ---------- 3. backhand drive ---------- */
  function backhandClip() {
    return [{ d: 400, p: m(READY, { x: 150, bx: 440, bh: 120, bv: 1 }), c: cap('在 T 點準備，看著來球', 'Ready on the T, eyes on the ball') },
      { d: 280, p: m({ x: 150, t: 14, h: -4, face: 0.4, ra: -160, bx: 360, bh: 90, bv: 1 }, legs([24, -6], [-10, -30]), arms([-10, 150], [-40, -20])), c: cap('轉肩到背部朝前牆一側，球拍舉到肩膀上方，手腕翹起', 'Turn the shoulders until your back half faces the front wall; racket up above the shoulder, wrist cocked') },
      { d: 220, p: m({ x: 156, t: 22, h: -4, face: 0.6, ra: -50, bx: 290, bh: 60, bv: 1 }, legs([34, -10], [-6, -36]), arms([10, 40], [-40, -30])), c: cap('前腳（持拍側）踏出，手肘帶動球拍往下', 'Step in with the racket-side foot; the elbow leads the racket down') },
      { d: 160, p: m({ x: 168, t: 30, h: -6, face: 0.8, ra: 86, bat: 1, bv: 1 }, legs([50, -8], [-14, -56]), arms([28, 60], [-50, -40])), c: cap('在前腳前方擊球，手臂伸直，拍面朝前牆', 'Contact in front of the front foot with a straight arm, racket face to the front wall') },
      { d: 260, p: m({ x: 172, t: 22, h: -6, ra: 160, bx: 462, bh: 80, bv: 1 }, legs([38, -4], [-10, -50]), arms([110, 150], [-50, -40])), c: cap('收拍高而短，另一手往後保持平衡', 'A short, high finish; the free arm goes back for balance') },
      { d: 500, p: m(READY, { x: 152, bv: 0 }), c: cap('回到 T 點', 'Back to the T') }];
  }

  /* ---------- 4. lob serve ---------- */
  function serveClip() {
    var X = 150;
    return [{ d: 500, p: m({ x: X, t: 8, h: 0, ra: -70, bf: 1, bv: 1 }, legs([-14, -14], [18, 6]), arms([-30, -10], [60, 80])), c: cap('至少一隻腳完全踩在發球區內，持球手放在身前', 'At least one foot fully inside the service box; hold the ball out in front') },
      { d: 360, p: m({ x: X, t: 14, h: -4, ra: -110, bx: X + 56, bh: 70, bv: 1 }, legs([-10, -26], [26, -8]), arms([-60, -30], [70, 60])), c: cap('把球輕輕放下或小拋，球拍往後低處引', 'Drop or gently toss the ball; take the racket back and low') },
      { d: 200, p: m({ x: X + 6, t: 16, h: -4, ra: 100, bat: 1, bv: 1 }, legs([-8, -34], [30, -6]), arms([14, 70], [40, 30])), c: cap('拍面打開，由下往上把球「抬」起', 'Open the racket face and lift the ball upwards') },
      { d: 300, p: m({ x: X + 10, t: 8, h: -6, ra: 175, bx: 462, bh: 250, bv: 1 }, legs([-10, -30], [26, -4]), arms([150, 175], [30, 24])), c: cap('高高收拍；球打在發球線以上、界外線以下的前牆', 'Finish high; the ball hits the front wall above the service line and below the out line') },
      { d: 500, p: m(READY, { x: X + 20, bv: 0 }), c: cap('立刻走回 T 點', 'Step straight to the T') }];
  }

  /* ---------- 5. lunge to the front corner and drop shot ---------- */
  function lungeClip() {
    return [{ d: 400, p: m(READY, { x: 150, bx: 420, bh: 40, bv: 1 }), c: cap('在 T 點準備，看到短球', 'Ready on the T; the ball is short') },
      { d: 240, p: m(READY, { x: 210, t: 24 }, legs([40, -10], [-30, -60]), { ra: 170, bx: 400, bh: 52, bv: 1 }), c: cap('往前角快步移動，球拍保持舉起', 'Move quickly to the front corner, racket kept up') },
      { d: 260, p: m({ x: 280, t: 34, h: -10, ra: 170, bx: 390, bh: 64, bv: 1 }, legs([84, 4], [-45, -67]), arms([10, 120], [-30, -20])), c: cap('持拍側的腳大步跨出成弓步，前膝在腳踝正上方', 'Lunge with the racket-side foot; front knee over the ankle') },
      { d: 180, p: m({ x: 284, t: 40, h: -10, ra: 110, bat: 1, bv: 1 }, legs([84, 4], [-45, -67]), arms([30, 50], [-40, -30])), c: cap('拍面打開，在前腳前方輕輕把球推出', 'Open racket face; ease the ball away in front of the front foot') },
      { d: 300, p: m({ x: 284, t: 40, h: -10, ra: 112, bx: 464, bh: 58, bv: 1 }, legs([84, 4], [-45, -67]), arms([34, 54], [-40, -30])), c: cap('小球輕輕落在前牆界線上方', 'The drop lands softly just above the tin') },
      { d: 260, p: m(READY, { x: 230, t: 22, bv: 0 }, legs([40, -6], [-20, -40])), c: cap('前腳蹬地推回，再回到 T 點', 'Push back off the front foot, then return to the T') },
      { d: 500, p: m(READY, { x: 230, t: 22, bv: 0 }, legs([40, -6], [-20, -40])) }];
  }

  function clips(id) {
    return hands(id === 'ready' ? readyClip() : id === 'forehand' ? forehandClip() : id === 'backhand' ? backhandClip() : id === 'serve' ? serveClip() : lungeClip());
  }

  /* racket: grip + shaft along `ra`, teardrop head that runs into the shaft (a squash racket is about 72 units long) */
  function racketSvg(hand, ra, sc, o) {
    var a = ra * D2R, ux = Math.sin(a), uy = Math.cos(a), vx = uy, vy = -ux;
    var neck = { x: hand.x + ux * o.neck * sc, y: hand.y + uy * o.neck * sc };
    var mid = { x: hand.x + ux * (o.neck + o.len / 2) * sc, y: hand.y + uy * (o.neck + o.len / 2) * sc };
    var pts = [];
    for (var i = 0; i < 24; i++) {
      var q = i / 24 * Math.PI * 2, A = Math.cos(q) * o.len / 2 * sc;
      var B = Math.sin(q) * o.wid / 2 * sc * Math.pow((1 + Math.cos(q)) / 2, 0.45);     // narrow at the throat, wide at the tip
      pts.push({ x: mid.x + ux * A + vx * B, y: mid.y + uy * A + vy * B });
    }
    pts.push(pts[0]);
    var hit = { x: hand.x + ux * (o.neck + o.len * 0.62) * sc, y: hand.y + uy * (o.neck + o.len * 0.62) * sc };
    var back = { x: hand.x - ux * o.butt * sc, y: hand.y - uy * o.butt * sc };
    return { svg: S.line(back, neck, o.grip, 3) + S.poly(pts, o.frame, 2.2, o.face), head: hit };
  }
  var RACKET = { neck: 34, len: 32, wid: 19, butt: 6, grip: '#2B2F3A', frame: '#2B2F3A', face: 'rgba(217,45,32,.18)' };

  function makeClip(s, view, level, lang) {
    var F = clips(s.id), scale = s.id === 'serve' ? 0.6 : 0.74, cx = 210;
    return {
      scale: scale, base: { x: 150, ra: 160, face: 1, lift: 0, bv: 0, bf: 0, bat: 0 }, cx: cx, ground: false, advance: 0, labelAt: [300, 34], still: 0.3, frames: F,
      props: function (J, c) {
        var sc = c.scale, gy = c.gy, back = '', fr = '', p = c.pose;
        var sx = function (x) { return cx + (x - cx) * sc; }, sh = function (h) { return gy - h * sc; };
        var wx = sx(WALL_X);
        back += S.line({ x: 0, y: gy }, { x: wx, y: gy }, C.ink, 2.5);                                     // the floor
        back += S.rect(wx, 0, 420 - wx + 2, gy + 1.5, '#EEECE6', '#5D6475', 1);                           // the front wall, end-on
        back += S.rect(wx, sh(TIN_H), 420 - wx + 2, gy - sh(TIN_H), '#D92D20', 'none', 0);                // the tin
        back += S.line({ x: wx - 3, y: sh(SERVICE_H) }, { x: 420, y: sh(SERVICE_H) }, '#D92D20', 2);       // service line
        if (sh(OUT_H) > 2) back += S.line({ x: wx - 3, y: sh(OUT_H) }, { x: 420, y: sh(OUT_H) }, '#D92D20', 2); // out line
        var r = racketSvg(J.hN, typeof p.ra === 'number' ? p.ra : 160, sc, RACKET);
        fr += r.svg;
        if ((p.bv || 0) > 0.5) {
          var bf = Math.max(0, Math.min(1, p.bf || 0)), bt = Math.max(0, Math.min(1, p.bat || 0)), ab = 1 - bf - bt;
          var bx = typeof p.bx === 'number' ? sx(p.bx) : r.head.x, by = typeof p.bh === 'number' ? sh(p.bh) : r.head.y;
          var ball = { x: bx * ab + J.hF.x * bf + r.head.x * bt, y: by * ab + (J.hF.y - 3) * bf + r.head.y * bt };
          fr += S.circle(ball, 3.2, '#16181D', '#000', 0.8) + S.circle({ x: ball.x + 0.8, y: ball.y - 0.8 }, 1, '#F5C400', 'none', 0);
        }
        return { back: back, front: fr, hud: '' };
      }
    };
  }

  /* ---------- the five lessons ---------- */
  var LIST = [
    { id: 'ready', n: 1, zh: 'T 點站位與分腿小跳', py: 'The T', en: 'The T and the Split Step',
      type: { zh: '步法 · 基礎', en: 'Footwork · basics' }, muscles: { zh: '小腿、大腿、反應', en: 'Calves, thighs, reaction' },
      equip: { zh: '壁球拍、護目鏡', en: 'Squash racket, eye guards' }, dose: { zh: '3 組 × 10 次分腿小跳', en: '3 sets × 10 split steps' },
      tags: { zh: ['每一球之後回到 T 點', '重心在前腳掌'], en: ['Back to the T after every shot', 'Weight on the balls of the feet'] },
      note: { zh: 'T 點 · 屈膝 · 球拍舉起 · 對手擊球時小跳', en: 'ON THE T · KNEES BENT · RACKET UP · HOP AS THEY HIT' },
      how: { zh: 'T 點是場地中央、發球區短線與中線交會處稍後的位置，從這裡到四個角落的距離最短。雙腳略寬於肩、膝蓋彎曲、上身微前傾，重心在前腳掌，球拍舉在身前。對手擊球的瞬間做一個小小的分腿小跳，落地後看清來球就出發；擊球後馬上回到 T 點。',
        en: 'The T is the middle of the court, just behind where the short line meets the half-court line — the shortest distance to all four corners. Feet a little wider than the shoulders, knees bent, chest leaning slightly forward, weight on the balls of the feet and the racket up in front. Just as your opponent hits, make a small split-step hop, read the ball as you land and go; after your own shot, get straight back to the T.' },
      mistakes: { zh: '擊球後停在原地欣賞；站直、腳跟著地；球拍垂在身旁；小跳太晚。', en: 'Staying where you hit to watch the shot; standing tall on the heels; letting the racket hang down; split-stepping too late.' },
      practice: { zh: '「鬼步」練習：從 T 點衝到同伴指的角落做揮拍動作，再回到 T 點；6 個角落為 1 組，做 3 組。', en: 'Ghosting: from the T, move to the corner a partner points at, shadow a swing, and come back to the T — six corners a set, 3 sets.' },
      use: { zh: '控制 T 點的人通常控制整場比賽，因為對手被迫繞著你跑。', en: 'Whoever controls the T usually controls the rally, because the opponent has to run round them.' },
      bars: [['反應', 'Reaction', 92], ['步法', 'Footwork', 92], ['平衡', 'Balance', 85], ['耐力', 'Endurance', 80]] },

    { id: 'forehand', n: 2, zh: '正手抽擊', py: 'Forehand Drive', en: 'Forehand Drive',
      type: { zh: '抽擊', en: 'Drive' }, muscles: { zh: '前臂、肩膀、腿', en: 'Forearm, shoulder, legs' },
      equip: { zh: '壁球拍、壁球、護目鏡', en: 'Racket, ball, eye guards' }, dose: { zh: '3 組 × 20 球', en: '3 sets × 20 balls' },
      tags: { zh: ['揮拍短而緊湊', '沿邊牆打直線'], en: ['Short, compact swing', 'Straight down the side wall'] },
      note: { zh: '早舉拍 · 翹手腕 · 短揮拍', en: 'RACKET UP EARLY · COCKED WRIST · COMPACT SWING' },
      how: { zh: '一看到球往正手方向，就把球拍舉起：手肘彎曲、手腕翹起，拍頭朝上。前腳往球的方向踏出，手肘帶動球拍往下，在前腳旁、膝蓋到腰之間的高度擊球，拍面朝前牆。壁球場地小，揮拍要短而緊湊：收拍停在身前上方，不要大幅繞過身體，以免打到對手。把球打在界線上方、沿著邊牆回到後場。',
        en: 'As soon as the ball comes to your forehand, get the racket up: elbow bent, wrist cocked, racket head up. Step towards the ball with the front foot, let the elbow lead the racket down and meet the ball in line with the front foot, between knee and waist height, racket face to the front wall. The court is small, so keep the swing short: finish up in front of you, not wrapped round the body, so you never swing into your opponent. Aim above the tin and let the ball travel back along the side wall.' },
      mistakes: { zh: '太晚舉拍；像網球一樣大幅揮拍；手腕鬆垮；擊球點在身後；球打到界線（tin）。', en: 'Getting the racket up late; a big tennis-style swing; a floppy wrist; hitting the ball behind you; hitting the tin.' },
      practice: { zh: '一個人站在邊牆旁連續正手抽擊直線球，讓球貼牆來回；3 組 × 20 球，數數看能連續幾球不斷。', en: 'Solo drill: stand near the side wall and keep hitting forehand drives straight down the wall to yourself — 3 sets of 20; count how many you can keep going in a row.' },
      use: { zh: '沿邊牆的直線抽擊是壁球最基本的球路，把對手壓到後場角落。', en: 'The straight drive down the wall is the basic shot of squash: it pins the opponent in the back corner.' },
      bars: [['時機', 'Timing', 92], ['手腕控制', 'Wrist control', 88], ['準度', 'Accuracy', 90], ['力量', 'Power', 78]] },

    { id: 'backhand', n: 3, zh: '反手抽擊', py: 'Backhand Drive', en: 'Backhand Drive',
      type: { zh: '抽擊', en: 'Drive' }, muscles: { zh: '肩背、前臂、腿', en: 'Upper back, forearm, legs' },
      equip: { zh: '壁球拍、壁球、護目鏡', en: 'Racket, ball, eye guards' }, dose: { zh: '3 組 × 20 球', en: '3 sets × 20 balls' },
      tags: { zh: ['單手反手', '持拍側的腳踏前'], en: ['One-handed', 'Racket-side foot forward'] },
      note: { zh: '轉肩 · 拍舉過肩 · 前腳前方擊球 · 短收拍', en: 'TURN · RACKET OVER THE SHOULDER · HIT IN FRONT · SHORT FINISH' },
      how: { zh: '壁球的反手是單手。來球到反手方向時，轉肩直到背部一半朝向前牆，球拍舉到另一側肩膀上方、手腕翹起。持拍側的腳往前踏，手肘帶動球拍往下，手臂在前腳前方伸直擊球，拍面朝前牆。收拍高而短，另一手往後伸保持平衡。',
        en: 'The squash backhand is one-handed. As the ball comes to your backhand, turn the shoulders until your back half faces the front wall and lift the racket above the opposite shoulder with the wrist cocked. Step in with the racket-side foot, let the elbow lead the racket down and straighten the arm to meet the ball in front of the front foot, racket face to the front wall. Finish short and high, with the free arm reaching back for balance.' },
      mistakes: { zh: '轉肩不夠，只用手臂打；擊球點太靠近身體；手肘夾緊；收拍繞得太大。', en: 'Too little shoulder turn, hitting with the arm only; contact too close to the body; a cramped elbow; a big wrap-round finish.' },
      practice: { zh: '先做慢速影子揮拍 20 次，定格在擊球點檢查手臂伸直；再沿邊牆自己連續反手直線球 3 組 × 20 球。', en: 'Shadow-swing slowly 20 times, freezing at contact to check the straight arm; then hit backhand drives down the wall to yourself, 3 sets of 20.' },
      use: { zh: '很多來球都會落在反手後角，穩定的反手抽擊讓你不怕被壓在那裡。', en: 'Many balls end up in the back-hand back corner; a solid backhand drive means you are not trapped there.' },
      bars: [['轉體', 'Rotation', 88], ['時機', 'Timing', 92], ['準度', 'Accuracy', 88], ['平衡', 'Balance', 85]] },

    { id: 'serve', n: 4, zh: '高吊發球', py: 'Lob Serve', en: 'Lob Serve',
      type: { zh: '發球', en: 'Serve' }, muscles: { zh: '肩膀、手感', en: 'Shoulder, touch' },
      equip: { zh: '壁球拍、壁球、護目鏡', en: 'Racket, ball, eye guards' }, dose: { zh: '每邊 3 組 × 10 次發球', en: '3 sets × 10 serves from each side' },
      tags: { zh: ['一隻腳在發球區內', '球打得高、落在後角'], en: ['One foot in the service box', 'High, into the back corner'] },
      note: { zh: '一腳在發球區 · 放球 · 開拍面 · 往上抬', en: 'FOOT IN THE BOX · DROP · OPEN FACE · LIFT' },
      how: { zh: '至少一隻腳完全踩在發球區內（不能壓線）。持球手把球輕輕放下或小拋，球拍往後低處引。拍面打開，由下往上把球「抬」起，讓球高高打在前牆發球線以上、界外線以下，再沿高弧線落到對面的後場四分之一區，最好碰到邊牆後落在後角。發完立刻走回 T 點。',
        en: 'Have at least one foot fully inside the service box, not touching its line. Drop or gently toss the ball and take the racket back and low. Open the racket face and lift the ball upwards so that it hits the front wall high — above the service line and below the out line — and loops into the opposite back quarter of the court, ideally brushing the side wall and dying in the back corner. Then step straight to the T.' },
      mistakes: { zh: '腳壓到發球區的線（腳誤）；打太用力，球從後牆彈出變成好打的球；球打得太低、落在場中央；發完球站著不動。', en: 'A foot on the service-box line (a foot fault); hitting too hard so the ball bounces out off the back wall; too low, landing mid-court; standing still after serving.' },
      practice: { zh: '在對面後角放一個目標（毛巾），每邊各發 10 球，記錄落在目標附近的次數。', en: 'Put a target (a towel) in the opposite back corner and serve 10 from each side, counting how many land near it.' },
      use: { zh: '高吊發球讓對手在後角很難直接進攻，發球方可以從容回到 T 點。', en: 'A good lob serve leaves the receiver little to attack in the back corner, and gives the server time to take the T.' },
      bars: [['手感', 'Touch', 92], ['準度', 'Accuracy', 92], ['協調', 'Coordination', 85], ['力量控制', 'Pace control', 88]] },

    { id: 'lunge', n: 5, zh: '前角弓步與小球', py: 'Lunge and Drop', en: 'Lunge and Drop Shot',
      type: { zh: '步法 · 前場', en: 'Footwork · front court' }, muscles: { zh: '大腿、臀部、核心', en: 'Thighs, glutes, core' },
      equip: { zh: '壁球拍、壁球、護目鏡', en: 'Racket, ball, eye guards' }, dose: { zh: '3 組 × 10 次（左右各半）', en: '3 sets × 10 (half each side)' },
      tags: { zh: ['弓步要穩', '輕輕推，不要揮'], en: ['A steady lunge', 'Ease it, don\'t swing'] },
      note: { zh: '跨步 · 前膝對腳踝 · 開拍面 · 輕推 · 推回 T 點', en: 'LUNGE · KNEE OVER ANKLE · OPEN FACE · EASE IT · PUSH BACK' },
      how: { zh: '看到短球就從 T 點往前角快步移動，球拍一路舉著。最後一步用持拍側的腳大步跨成弓步，前膝在腳踝正上方，後腿伸展、上身保持挺直。拍面打開，在前腳前方輕輕把球推出，讓球軟軟地落在前牆界線（tin）上方，貼著前牆掉下來。擊球後用前腳蹬地推回 T 點。',
        en: 'When the ball is short, move quickly from the T to the front corner with the racket up all the way. Make the last step a long lunge with the racket-side foot: front knee over the ankle, back leg stretched, chest up. With an open racket face, ease the ball away in front of the front foot so it lands softly just above the tin and drops close to the front wall. Then push off the front foot and get back to the T.' },
      mistakes: { zh: '前膝超過腳尖或往內倒；跨步太短、彎腰去撈球；揮拍太大把小球打長；擊球後留在前場。', en: 'The front knee past the toes or caving in; a short step and reaching down with the back; swinging too big so the drop runs long; staying at the front after the shot.' },
      practice: { zh: '先做不持拍的弓步走 3 組 × 10 步；再請同伴在前場餵短球，每球從 T 點出發做弓步小球再回 T 點。', en: 'Walking lunges without a racket, 3 sets of 10; then a partner feeds short balls and you go from the T, lunge, play the drop and come back to the T each time.' },
      use: { zh: '小球逼對手從後場跑到前角，是壁球最有效的得分球之一。', en: 'The drop shot makes the opponent run from the back to the front corner and is one of the best winning shots in squash.' },
      bars: [['腿力', 'Leg strength', 90], ['平衡', 'Balance', 90], ['手感', 'Touch', 92], ['步法', 'Footwork', 88]] }
  ];

  w.SQUASH = { LIST: LIST, makeClip: makeClip };
})(window);
