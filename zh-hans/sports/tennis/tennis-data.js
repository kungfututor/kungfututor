/* Tennis — 5 lessons: ready position and split step, forehand, two-handed backhand, serve and volley.
 * Side view of a right-handed player hitting towards +x (the net is on the right). The racket is drawn from the near
 * hand along the pose key `ra` (absolute angle, same convention as the limbs: 0 = down, 90 = forward, 180 = up).
 * The ball: `bx`/`bh` = position and height in figure units, `bf` = held in the far hand, `bat` = on the strings,
 * `bv` = shown. Our own wording of widely taught technique; the rules in the guide follow the ITF Rules of Tennis.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function legs(n, f) { return { tu: n[0], tl: n[1], bu: f[0], bl: f[1] }; }
  function arms(n, f) { return { su: n[0], sl: n[1], fu: f[0], fl: f[1] }; }
  function two(a) { return { su: a[0], sl: a[1], fu: a[0] - 4, fl: a[1] + 4, g2: 1 }; }          // both hands on the racket

  /* hands (the owner's order: the wrist and the hand shape must be detailed). The near hand grips the racket, so the hand
   * follows the racket handle: wrist bend = racket angle minus forearm angle (kept inside +-65 degrees, a human wrist). A
   * frame with g2 = 1 has the free hand on the racket as well (two-handed grip). */
  function wr(a) { while (a > 180) a -= 360; while (a < -180) a += 360; return Math.max(-65, Math.min(65, a)); }
  function hands(F) {
    F.forEach(function (f) {
      var p = f.p, ra = typeof p.ra === 'number' ? p.ra : 120;
      p.wN = wr(ra - p.sl); p.hsN = 'grip';
      if (p.g2) { p.wF = wr(ra - p.fl); p.hsF = 'grip'; } else { p.wF = p.wF || 0; p.hsF = p.hsF || 'relaxed'; }
      delete p.g2;
    });
    return F;
  }
  var NET_X = 470, NET_H = 96;                                    // centre of the net 0.914 m (0.0095 m per unit)
  var READY = m({ t: 18, h: -8 }, legs([24, -16], [20, -20]), arms([30, 96], [36, 104]), { ra: 120, g2: 1 });   // free hand on the racket throat

  /* ---------- 1. ready position and split step ---------- */
  function readyClip() {
    return [{ d: 500, p: m(READY, { x: 150, bv: 0 }), c: cap('準備姿勢：雙腳略寬於肩、屈膝，重心在前腳掌，球拍舉在身前', 'Ready: feet a little wider than the shoulders, knees bent, weight on the balls of the feet, racket up in front') },
      { d: 220, p: m(READY, { x: 150, t: 8, lift: 10 }, legs([6, -6], [4, -8]), { ftN: 69, ftF: 67 }), c: cap('對手擊球的瞬間做「分腿小跳」', 'Split step: a small hop just as the opponent hits') },
      { d: 200, p: m(READY, { x: 150, t: 20 }, legs([30, -22], [26, -26])), c: cap('雙腳同時落地、膝蓋彎曲，準備往任何方向出發', 'Land on both feet with bent knees, ready to go any way') },
      { d: 220, p: m(READY, { x: 196, t: 22 }, legs([-24, -40], [48, -6]), { ftN: 25, ftF: 96 }), c: cap('看到來球方向就立刻起步', 'Move off as soon as you read the ball') },
      { d: 500, p: m(READY, { x: 196 }) }];
  }

  /* ---------- 2. forehand ---------- */
  function forehandClip() {
    return [{ d: 400, p: m(READY, { x: 150, bx: 440, bh: 150, bv: 1 }), c: cap('準備姿勢，看著來球', 'Ready position, eyes on the ball') },
      { d: 260, p: m({ x: 150, t: 10, h: -4, ra: -150, bx: 380, bh: 150, bv: 1, hsF: 'point' }, legs([-10, -30], [24, -6]), arms([-60, -100], [90, 90])), c: cap('轉肩引拍：球拍往後，另一手指向來球', 'Turn and take the racket back; the free hand points at the ball') },
      { d: 220, p: m({ x: 154, t: 14, h: -4, ra: -30, bx: 290, bh: 96, bv: 1 }, legs([-6, -34], [26, -10]), arms([-40, -60], [80, 70])), c: cap('拍頭降到球的高度以下', 'Drop the racket head below the ball') },
      { d: 160, p: m({ x: 166, t: 12, h: -6, ra: 90, bat: 1, bv: 1 }, legs([-4, -40], [22, -4]), arms([30, 80], [60, 55])), c: cap('在前腳前方擊球，由低往高刷，拍面朝前', 'Hit in front of the front foot, low to high, racket face to the net') },
      { d: 260, p: m({ x: 172, t: 10, h: -6, ra: 240, bx: 560, bh: 170, bv: 1 }, legs([-14, -56], [20, -2]), arms([150, 220], [20, 60])), c: cap('隨揮到另一側肩膀上方', 'Follow through over the other shoulder') },
      { d: 500, p: m(READY, { x: 158, bv: 0 }), c: cap('回到準備姿勢', 'Back to the ready position') }];
  }

  /* ---------- 3. two-handed backhand ---------- */
  function backhandClip() {
    return [{ d: 400, p: m(READY, { x: 150, bx: 440, bh: 150, bv: 1 }), c: cap('準備姿勢，雙手握拍', 'Ready position, both hands on the racket') },
      { d: 280, p: m({ x: 150, t: 10, h: -4, face: 0.4, ra: -150, bx: 380, bh: 150, bv: 1 }, legs([-10, -30], [24, -6]), two([-50, -90])), c: cap('轉肩到背對網，雙手一起引拍', 'Turn the shoulders until your back half faces the net; both hands take the racket back') },
      { d: 220, p: m({ x: 154, t: 14, h: -4, face: 0.6, ra: -24, bx: 290, bh: 96, bv: 1 }, legs([-6, -34], [26, -10]), two([-30, -50])), c: cap('拍頭降低，前腳向前踏', 'Drop the racket head and step in with the front foot') },
      { d: 160, p: m({ x: 166, t: 12, h: -6, ra: 92, bat: 1, bv: 1 }, legs([-4, -40], [22, -4]), two([40, 70])), c: cap('在身體前方擊球，雙臂一起推送', 'Contact in front of the body, both arms driving through') },
      { d: 260, p: m({ x: 172, t: 8, h: -6, ra: 240, bx: 560, bh: 170, bv: 1 }, legs([-14, -56], [20, -2]), two([150, 210])), c: cap('高高收拍到肩膀上方', 'Finish high over the shoulder') },
      { d: 500, p: m(READY, { x: 158, bv: 0 }), c: cap('回到準備姿勢', 'Back to the ready position') }];
  }

  /* ---------- 4. serve ---------- */
  function serveClip() {
    var X = 150;
    return [{ d: 500, p: m({ x: X, t: 4, h: 0, ra: 110, bf: 1, bv: 1 }, legs([-12, -12], [16, 6]), arms([40, 80], [40, 80]), { hsF: 'open', wF: 25 }), c: cap('側身站在底線後，前腳斜對網柱', 'Stand side-on behind the baseline, front foot pointing at the net post') },
      { d: 360, p: m({ x: X, t: -6, h: -10, ra: -60, bx: X + 26, bh: 290, bv: 1 }, legs([20, -20], [24, -12]), arms([-30, -30], [172, 176]), { hsF: 'open', wF: 20 }), c: cap('拋球手伸直往上拋，球在前方略偏右', 'Toss with a straight arm, the ball a little in front and to the right') },
      { d: 300, p: m({ x: X, t: -10, h: -14, ra: -170, bx: X + 26, bh: 320, bv: 1 }, legs([30, -24], [30, -20]), arms([-95, -190], [170, 170]), { hsF: 'open', wF: 10 }), c: cap('「獎盃姿勢」：屈膝、手肘在肩高、拍頭朝上', 'Trophy position: knees bent, elbow at shoulder height, racket head up') },
      { d: 0.001, p: m({ x: X + 6, t: -2, h: -10, ra: -30, bx: X + 26, bh: 304, bv: 1, lift: 10, ftN: 61, ftF: 65 }, legs([4, -4], [6, 0]), arms([-190, -40], [60, 55])) },   // the arm comes up behind the head (same pose as 170 / 320, renumbered so it does not swing round the front)
      { d: 160, p: m({ x: X + 6, t: -2, h: -10, ra: -30, bx: X + 26, bh: 304, bv: 1, lift: 10, ftN: 61, ftF: 65 }, legs([4, -4], [6, 0]), arms([170, 320], [60, 55])), c: cap('蹬地向上，拍頭在背後下垂', 'Drive up with the legs; the racket drops behind the back') },
      { d: 140, p: m({ x: X + 14, t: 8, h: -6, ra: 172, bat: 1, bv: 1, lift: 18, ftN: 45, ftF: 25 }, legs([2, -10], [-10, -40]), arms([170, 174], [40, 45])), c: cap('手臂完全伸直，在最高點擊球', 'Reach up with a straight arm and hit at full height') },
      { d: 360, p: m({ x: X + 36, t: 34, h: -6, ra: -40, bx: 520, bh: 180, bv: 1 }, legs([-30, -56], [20, 10]), arms([30, 30], [-20, 0])), c: cap('前腳落地進場，球拍收到身體另一側', 'Land on the front foot inside the court; the racket finishes across the body') },
      { d: 500, p: m({ x: X + 36, t: 34, h: -6, ra: -40, bv: 0 }, legs([-30, -56], [20, 10]), arms([30, 30], [-20, 0])) }];
  }

  /* ---------- 5. forehand volley at the net ---------- */
  function volleyClip() {
    var X = 300;
    return [{ d: 400, p: m(READY, { x: X, bx: 600, bh: 150, bv: 1 }), c: cap('網前準備，球拍舉高在身前', 'At the net: ready, racket high in front') },
      { d: 220, p: m({ x: X, t: 14, h: -6, face: 0.7, ra: 160, bx: 520, bh: 145, bv: 1 }, legs([24, -16], [20, -20]), arms([0, 120], [60, 100])), c: cap('轉肩，小幅引拍：拍頭高於手腕', 'Turn the shoulders with a short take-back; racket head above the wrist') },
      { d: 160, p: m({ x: X + 20, t: 16, h: -8, ra: 124, bat: 1, bv: 1 }, legs([-14, -24], [34, 0]), arms([40, 96], [70, 60])), c: cap('對側腳向前踏，同時在身前「推」擊，不要揮', 'Step in with the opposite foot and punch the ball in front — no swing') },
      { d: 260, p: m({ x: X + 24, t: 14, h: -8, ra: 126, bx: 600, bh: 120, bv: 1 }, legs([-14, -24], [34, 0]), arms([44, 96], [64, 70])), c: cap('拍面穩住，短促收拍', 'Hold the racket face firm; keep the finish short') },
      { d: 500, p: m(READY, { x: X + 20, bv: 0 }), c: cap('立刻回到準備姿勢', 'Straight back to ready') }];
  }

  function clips(id) {
    return hands(id === 'ready' ? readyClip() : id === 'forehand' ? forehandClip() : id === 'backhand' ? backhandClip() : id === 'serve' ? serveClip() : volleyClip());
  }

  /* racket: grip + throat along `ra`, oval head (a tennis racket is about 72 units long) */
  function racketSvg(hand, ra, sc, o) {
    var a = ra * D2R, ux = Math.sin(a), uy = Math.cos(a), vx = uy, vy = -ux;
    var neck = { x: hand.x + ux * o.neck * sc, y: hand.y + uy * o.neck * sc };
    var mid = { x: hand.x + ux * (o.neck + o.len / 2) * sc, y: hand.y + uy * (o.neck + o.len / 2) * sc };
    var pts = [];
    for (var i = 0; i < 20; i++) {
      var q = i / 20 * Math.PI * 2, A = Math.cos(q) * o.len / 2 * sc, B = Math.sin(q) * o.wid / 2 * sc;
      pts.push({ x: mid.x + ux * A + vx * B, y: mid.y + uy * A + vy * B });
    }
    pts.push(pts[0]);
    var back = { x: hand.x - ux * o.butt * sc, y: hand.y - uy * o.butt * sc };
    return { svg: S.line(back, neck, o.grip, 3.2) + S.poly(pts, o.frame, 2.4, o.face), head: mid };
  }
  var RACKET = { neck: 30, len: 36, wid: 14, butt: 8, grip: '#2B2F3A', frame: '#2B2F3A', face: 'rgba(217,45,32,.18)' };

  function makeClip(s, view, level, lang) {
    var F = clips(s.id), scale = s.id === 'serve' ? 0.6 : 0.74, cx = 210;
    return {
      scale: scale, base: { x: 150, ra: 120, face: 1, lift: 0, bv: 0, bf: 0, bat: 0 }, cx: cx, ground: false, advance: 0, labelAt: [300, 34], still: 0.3, frames: F,
      props: function (J, c) {
        var sc = c.scale, gy = c.gy, back = '', fr = '', p = c.pose;
        var sx = function (x) { return cx + (x - cx) * sc; }, sh = function (h) { return gy - h * sc; };
        back += S.line({ x: 0, y: gy }, { x: 420, y: gy }, C.ink, 2.5);                                     // the court
        if (s.id === 'serve') back += S.line({ x: sx(166), y: gy }, { x: sx(166), y: gy - 1 }, '#fff', 5); // the baseline
        var nx = sx(NET_X);
        if (nx < 430) {
          back += S.rect(nx - 1, sh(NET_H), 3, gy - sh(NET_H), '#C9C7C0', '#5D6475', 1);                  // the net, end-on
          back += S.line({ x: nx, y: sh(NET_H) }, { x: nx, y: sh(NET_H) - 1 }, '#fff', 4);
        }
        var r = racketSvg(J.hN, typeof p.ra === 'number' ? p.ra : 120, sc, RACKET);
        fr += r.svg;
        if ((p.bv || 0) > 0.5) {
          var bf = Math.max(0, Math.min(1, p.bf || 0)), bt = Math.max(0, Math.min(1, p.bat || 0)), ab = 1 - bf - bt;
          var bx = typeof p.bx === 'number' ? sx(p.bx) : r.head.x, by = typeof p.bh === 'number' ? sh(p.bh) : r.head.y;
          var ball = { x: bx * ab + J.hF.x * bf + r.head.x * bt, y: by * ab + (J.hF.y - 3) * bf + r.head.y * bt };
          fr += S.circle(ball, 4, '#D7E84A', '#6E7A1E', 1.2);
        }
        return { back: back, front: fr, hud: '' };
      }
    };
  }

  /* ---------- the five lessons ---------- */
  var LIST = [
    { id: 'ready', n: 1, zh: '準備姿勢與分腿小跳', py: 'Ready Position', en: 'Ready Position and Split Step',
      type: { zh: '步法 · 基礎', en: 'Footwork · basics' }, muscles: { zh: '小腿、大腿、反應', en: 'Calves, thighs, reaction' },
      equip: { zh: '網球拍', en: 'Tennis racket' }, dose: { zh: '3 組 × 10 次分腿小跳', en: '3 sets × 10 split steps' },
      tags: { zh: ['每一球之前都做', '重心在前腳掌'], en: ['Before every shot', 'Weight on the balls of the feet'] },
      note: { zh: '屈膝 · 前腳掌 · 對手擊球時小跳', en: 'KNEES BENT · ON YOUR TOES · HOP AS THEY HIT' },
      how: { zh: '雙腳略寬於肩、膝蓋微彎、上身略前傾，重心放在前腳掌，球拍舉在身前、另一手扶著拍頸。對手擊球的那一刻做一個小小的「分腿小跳」，雙腳同時落地、膝蓋彎曲，看清來球方向後立刻起步。',
        en: 'Feet a little wider than the shoulders, knees slightly bent, chest leaning a little forward, weight on the balls of the feet, racket up in front with the free hand on its throat. Just as your opponent hits, make a small split-step hop, land on both feet with bent knees, read the ball and move off at once.' },
      mistakes: { zh: '站直、腳跟著地；分腿小跳太早或太晚；跳太高；球拍垂在身旁。', en: 'Standing tall on the heels; split-stepping too early or too late; hopping too high; letting the racket hang by your side.' },
      practice: { zh: '請同伴喊「打」或拍手，你立刻做分腿小跳再向左、右或前衝 2 步；3 組 × 10 次。', en: 'Have a partner call "hit" or clap; split step and sprint two steps left, right or forward — 3 sets of 10.' },
      use: { zh: '頂尖選手每一球之前都會做分腿小跳；它決定你能多快到球。', en: 'Top players split-step before every single shot; it decides how quickly you reach the ball.' },
      bars: [['反應', 'Reaction', 92], ['步法', 'Footwork', 90], ['平衡', 'Balance', 85], ['爆發力', 'Power', 70]] },

    { id: 'forehand', n: 2, zh: '正手擊球', py: 'Forehand', en: 'Forehand',
      type: { zh: '底線抽球', en: 'Groundstroke' }, muscles: { zh: '腿、核心轉體、肩膀', en: 'Legs, core rotation, shoulder' },
      equip: { zh: '網球拍、網球', en: 'Racket, balls' }, dose: { zh: '3 組 × 20 球', en: '3 sets × 20 balls' },
      tags: { zh: ['最常用的擊球', '由低往高刷出上旋'], en: ['The most-used shot', 'Low to high for topspin'] },
      note: { zh: '轉肩 · 降拍頭 · 前方擊球 · 收到肩上', en: 'TURN · DROP · HIT IN FRONT · FINISH HIGH' },
      how: { zh: '看到來球往正手方向，先轉肩把球拍往後引，另一手伸出指向來球。拍頭降到球的高度以下，前腳踏穩，用腿和身體的轉動帶動手臂，在前腳前方擊球，拍面朝前、由低往高刷。隨揮到另一側肩膀上方，再立刻回到準備姿勢。',
        en: 'As soon as the ball comes to your forehand, turn the shoulders and take the racket back, pointing the free hand at the ball. Drop the racket head below the ball, plant the front foot and let the legs and body rotation pull the arm through: meet the ball in front of the front foot with the racket face to the net, brushing low to high. Follow through over the other shoulder and recover to ready.' },
      mistakes: { zh: '只用手臂揮拍；太晚引拍；擊球點在身體旁邊或後面；收拍停在身前；擊球時眼睛離開球。', en: 'Swinging with the arm only; taking the racket back late; meeting the ball beside or behind the body; stopping the swing in front of you; looking away at contact.' },
      practice: { zh: '先徒手做影子揮拍 20 次，再請同伴在發球線附近餵球，打向對面場地中央；3 組 × 20 球。', en: 'Shadow-swing 20 times without a ball, then have a partner feed from the service line and hit to the middle of the far court — 3 sets of 20.' },
      use: { zh: '正手是大多數球員最強、最常用的武器。', en: 'For most players the forehand is the strongest and most-used weapon.' },
      bars: [['轉體', 'Rotation', 92], ['時機', 'Timing', 90], ['控球', 'Control', 85], ['力量', 'Power', 82]] },

    { id: 'backhand', n: 3, zh: '雙手反手', py: 'Backhand', en: 'Two-Handed Backhand',
      type: { zh: '底線抽球', en: 'Groundstroke' }, muscles: { zh: '雙臂、核心轉體、腿', en: 'Both arms, core rotation, legs' },
      equip: { zh: '網球拍、網球', en: 'Racket, balls' }, dose: { zh: '3 組 × 20 球', en: '3 sets × 20 balls' },
      tags: { zh: ['雙手握拍更穩', '初學者容易上手'], en: ['Two hands give stability', 'Easier for beginners'] },
      note: { zh: '轉肩 · 雙手引拍 · 前方擊球 · 高收拍', en: 'SHOULDER TURN · BOTH HANDS BACK · IN FRONT · HIGH FINISH' },
      how: { zh: '雙手握拍（右手在下、左手在上）。來球到反手方向時，轉肩直到背部一半朝網，雙手一起把球拍引到身後。拍頭降低，前腳向前踏，雙臂一起推送，在身體前方擊球，最後高高收拍到肩膀上方。',
        en: 'Hold the racket with both hands (for a right-hander, right hand at the bottom, left above). When the ball comes to your backhand, turn the shoulders until your back half faces the net and take the racket back with both hands together. Drop the racket head, step in with the front foot and drive both arms through to meet the ball in front of the body, finishing high over the shoulder.' },
      mistakes: { zh: '轉肩不夠；只用右手；擊球點太靠近身體；收拍停在身前。', en: 'Too little shoulder turn; letting the bottom hand do all the work; contact too close to the body; stopping the finish in front.' },
      practice: { zh: '先只用左手（非慣用手）握拍做慢速揮拍，感受它主導；再雙手餵球練習 3 組 × 20 球。', en: 'Swing slowly holding the racket with only the top (non-dominant) hand to feel it lead, then two hands on fed balls — 3 sets of 20.' },
      use: { zh: '雙手反手穩定、好控制，回高球和快球都更容易。', en: 'The two-handed backhand is stable and controllable, and handles high and fast balls more easily.' },
      bars: [['轉體', 'Rotation', 90], ['雙臂協調', 'Two-arm coordination', 88], ['時機', 'Timing', 88], ['控球', 'Control', 86]] },

    { id: 'serve', n: 4, zh: '發球', py: 'Serve', en: 'Serve',
      type: { zh: '發球', en: 'Serve' }, muscles: { zh: '腿、核心、肩膀', en: 'Legs, core, shoulder' },
      equip: { zh: '網球拍、一籃球', en: 'Racket, a basket of balls' }, dose: { zh: '3 組 × 10 次發球', en: '3 sets × 10 serves' },
      tags: { zh: ['每一分都從發球開始', '兩次機會'], en: ['Every point starts here', 'Two attempts'] },
      note: { zh: '拋球 · 獎盃姿勢 · 蹬地 · 最高點擊球', en: 'TOSS · TROPHY · DRIVE UP · HIT AT FULL REACH' },
      how: { zh: '側身站在底線後、中線一側，前腳斜對網柱。拋球手伸直把球往上拋，球在身體前方略偏右；同時屈膝，進入「獎盃姿勢」——手肘在肩高、拍頭朝上。蹬地向上，拍頭在背後下垂，接著手臂完全伸直，在最高點擊球。前腳落地進場，球拍收到身體另一側。',
        en: 'Stand side-on behind the baseline beside the centre mark, front foot pointing at the net post. Toss with a straight arm so the ball goes up a little in front and to the right, while bending the knees into the trophy position — elbow at shoulder height, racket head up. Drive up with the legs as the racket drops behind the back, then reach up with a straight arm and hit at full height. Land on the front foot inside the court and let the racket finish across the body.' },
      mistakes: { zh: '拋球不穩（太低、太後或太偏）；不屈膝只靠手臂；擊球時手臂彎曲；腳踩到底線（腳誤）。', en: 'An inconsistent toss (too low, too far back or to the side); using only the arm and no legs; a bent arm at contact; touching the baseline before you hit (a foot fault).' },
      practice: { zh: '先只練拋球：讓球落在前腳前方的拍子上，10 次；再練獎盃姿勢定格；最後從發球線往前一步開始完整發球。', en: 'Practise the toss alone first — let it fall onto a racket laid in front of your front foot, 10 times; then hold the trophy position; then serve in full, starting a step inside the baseline.' },
      use: { zh: '發球是唯一完全由自己掌控的擊球；好的發球讓你在每個發球局先佔優勢。', en: 'The serve is the one shot you control completely; a good one gives you the upper hand in every service game.' },
      bars: [['協調', 'Coordination', 92], ['爆發力', 'Power', 88], ['拋球穩定', 'Toss consistency', 90], ['肩膀活動度', 'Shoulder mobility', 85]] },

    { id: 'volley', n: 5, zh: '正手截擊', py: 'Volley', en: 'Forehand Volley',
      type: { zh: '網前', en: 'Net play' }, muscles: { zh: '手腕穩定、步法、反應', en: 'Firm wrist, footwork, reaction' },
      equip: { zh: '網球拍、網球', en: 'Racket, balls' }, dose: { zh: '3 組 × 15 球', en: '3 sets × 15 balls' },
      tags: { zh: ['球落地前直接擊球', '推，不是揮'], en: ['Hit before the bounce', 'Punch, don\'t swing'] },
      note: { zh: '拍頭高 · 小引拍 · 對側腳踏前 · 推擊', en: 'HEAD UP · SHORT TAKE-BACK · STEP ACROSS · PUNCH' },
      how: { zh: '在網前約兩三步的位置準備，球拍舉高在身前。來球時轉肩、小幅引拍，拍頭保持高於手腕。對側腳向前踏，同時在身體前方把球「推」出去，拍面穩住、收拍很短，然後立刻回到準備姿勢。',
        en: 'Stand two or three steps from the net with the racket high in front. As the ball comes, turn the shoulders with only a short take-back, keeping the racket head above the wrist. Step in with the opposite foot and punch the ball in front of the body with a firm racket face and a short finish, then get straight back to ready.' },
      mistakes: { zh: '像底線抽球一樣大揮拍；拍頭下垂；站著等球、腳不動；擊球點在身後。', en: 'Swinging big like a groundstroke; letting the racket head drop; waiting flat-footed; contact behind the body.' },
      practice: { zh: '同伴站在發球線下手拋球，你只用接球再「接住」的感覺擋回去；之後換成對打截擊 3 組 × 15 球。', en: 'A partner tosses underarm from the service line and you just "catch" the ball on the strings and block it back; then volley rallies, 3 sets of 15.' },
      use: { zh: '截擊能縮短對手的反應時間，是雙打最重要的技術。', en: 'The volley takes time away from the opponent and is the key shot in doubles.' },
      bars: [['反應', 'Reaction', 92], ['手腕穩定', 'Firm wrist', 88], ['步法', 'Footwork', 85], ['手感', 'Touch', 85]] }
  ];

  w.TENNIS = { LIST: LIST, makeClip: makeClip, NET_X: NET_X };
})(window);
