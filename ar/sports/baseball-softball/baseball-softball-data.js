/* Baseball / Softball — 6 lessons: batting stance and load, the swing, the overhand throw, the baseball pitch,
 * the softball windmill pitch and fielding a ground ball.
 * Side view of a right-handed player hitting or throwing towards +x. For batting this is a simplification: a real
 * batter stands side-on to the pitcher with the chest facing home plate, and the bat meets the ball across the line
 * of the pitch. Here the body is drawn as if it faced the field so that the stride, the hip turn and the bat path
 * read clearly from the side.
 * The bat is drawn from the near hand along the pose key `ra` (absolute angle, same convention as the limbs:
 * 0 = down, 90 = forward, 180 = up); `bk` shortens it while it points towards the viewer during the swing.
 * The ball: `bx`/`bh` = position and height in figure units, `bn` = in the throwing (near) hand, `bg` = in the glove
 * (far hand), `bat` = on the barrel, `bv` = shown. Our own wording of widely taught technique.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function legs(n, f) { return { tu: n[0], tl: n[1], bu: f[0], bl: f[1] }; }
  function arms(n, f) { return { su: n[0], sl: n[1], fu: f[0], fl: f[1] }; }
  function two(a) { return { su: a[0], sl: a[1], fu: a[0] - 4, fl: a[1] + 4 }; }          // both hands on the bat
  function hold(fr, d) { var last = fr[fr.length - 1]; fr.push({ d: d || 60, p: m(last.p) }); return fr; }  // calm held end, then cut to the start

  /* dress(id, F): wrist, hand shape and foot detail for every move (added 18 Dec 2026).
   * Bat moves: both hands grip the bat and each wrist turns the hand to follow the bat in it (bat angle `ra` against the forearm),
   * kept inside the wrist's range. Throws: per-frame wrist [near, far] and foot [near, far] tables below (index = frame).
   * w = degrees the hand bends from the forearm line; ft = how far the foot turns from flat to the shin (minus = toes pointed). */
  function wrapA(a) { while (a > 180) a -= 360; while (a <= -180) a += 360; return a; }
  function clampW(v) { return Math.max(-70, Math.min(80, v)); }
  var DETAIL = {
    stance: { ft: { 2: [0, -20] } },
    swing: {},
    throw: { ft: { 1: [0, -15] }, w: { 2: [40, 0], 3: [-35, 0], 4: [-25, 0] }, hs: { 4: ['relaxed', 'open'] } },
    pitch: { ft: { 1: [0, -25], 2: [0, 10] }, w: { 3: [40, 0], 4: [-35, 0], 5: [-25, 0] }, hs: { 5: ['relaxed', 'open'] } },
    windmill: { ft: { 1: [0, -15] }, w: { 4: [35, 0], 5: [20, 0] }, hs: { 5: ['relaxed', 'open'] } },
    fielding: { ft: { 3: [-20, -20] }, w: { 1: [0, 25], 2: [0, 20], 4: [40, 0], 5: [-35, 0], 6: [-25, 0] }, hs: { 1: ['open', 'open'], 2: ['open', 'open'], 6: ['relaxed', 'open'] } }
  };
  function dress(id, F) {
    var T = DETAIL[id] || {}, bat = id === 'stance' || id === 'swing', anyFt = !!T.ft, n = F.length;
    F.forEach(function (fr, i) {
      var p = fr.p, j = i === n - 1 ? i - 1 : i, w = (T.w && T.w[j]) || [0, 0], d = (T.ft && T.ft[j]) || [0, 0], hs = (T.hs && T.hs[j]) || [];
      if (bat) {
        p.wN = clampW(wrapA(p.ra - p.sl)); p.wF = clampW(wrapA(p.ra - p.fl)); p.hsN = 'grip'; p.hsF = 'grip';
      } else {
        p.wN = w[0]; p.wF = w[1];
        p.hsN = hs[0] || (p.bn > 0.5 ? 'grip' : 'relaxed'); p.hsF = hs[1] || 'open';      // the glove hand stays open to take the ball
      }
      if (anyFt) { p.ftN = (p.tl || 0) + 90 + d[0]; p.ftF = (p.bl || 0) + 90 + d[1]; }
    });
    return F;
  }

  var BAT_L = 88;                                                  // an 84 cm bat at 0.0095 m per unit
  /* batting stance: near leg = back (right) leg, far leg = front (left) leg; hands by the back shoulder, bat up and back */
  var STANCE = m({ x: 150, t: 16, h: -6, ra: -140, bk: 1 }, legs([-4, -32], [30, -2]), two([-30, 170]));
  var LOAD = m(STANCE, { x: 146, t: 14, face: 0.85, ra: -150 }, legs([0, -28], [34, 2]), two([-52, 160]));

  /* ---------- 1. batting stance and load ---------- */
  function stanceClip() {
    return hold([{ d: 600, p: m(STANCE, { bv: 0 }), c: cap('打擊姿勢：雙腳略寬於肩、屈膝，雙手在後肩旁，球棒斜立', 'Stance: feet a little wider than the shoulders, knees soft, hands by the back shoulder, bat angled up') },
      { d: 420, p: m(LOAD), c: cap('蓄力：重心移到後腳，雙手往後一點點', 'Load: shift the weight onto the back leg and ease the hands back a little') },
      { d: 260, p: m(LOAD, { x: 150 }, legs([0, -28], [52, 14])), c: cap('前腳輕輕抬起往前小步跨出', 'Lift the front foot and take a small, soft stride') },
      { d: 800, p: m(LOAD, { x: 156 }, legs([-10, -36], [32, 0])), c: cap('前腳落地，雙手留在後面——準備揮棒或放過這一球', 'Front foot down, hands stay back — ready to swing or let the pitch go') }], 60);
  }

  /* ---------- 2. the swing ---------- */
  function swingClip() {
    return hold([{ d: 400, p: m(STANCE, { bx: 470, bh: 120, bv: 1 }), c: cap('打擊姿勢，眼睛盯著投手的手', 'Stance, eyes on the pitcher\'s hand') },
      { d: 300, p: m(LOAD, { x: 154, bx: 400, bh: 112, bv: 1 }, legs([-10, -36], [32, 0])), c: cap('蓄力並跨步，雙手留在後面', 'Load and stride; the hands stay back') },
      { d: 160, p: m({ x: 160, t: 14, h: -4, face: 0.7, ra: -96, bk: 1, bx: 320, bh: 104, bv: 1 }, legs([-14, -40], [22, 4]), two([-4, 120])), c: cap('後腳轉、髖部先轉；雙手貼近身體往前帶，球棒還在後面', 'Back foot turns, the hips fire first; the hands lead close to the body while the bat lags behind') },
      { d: 110, p: m({ x: 164, t: 12, h: -4, face: 0.6, ra: 10, bk: 0.35, bx: 270, bh: 100, bv: 1 }, legs([-12, -46], [18, 6]), two([30, 96])), c: cap('雙手在球的內側，棒頭甩出來', 'Hands inside the ball; the barrel whips through') },
      { d: 260, p: m({ x: 166, t: 10, h: -4, face: 0.8, ra: 90, bk: 1, bat: 1, bv: 1 }, legs([-10, -50], [14, 8]), two([62, 84])), c: cap('在前腳前方擊球：前腳撐直，頭不動，雙臂伸直', 'Contact out in front of the front foot: front leg firm, head still, arms extending') },
      { d: 700, p: m({ x: 166, t: 6, h: -6, face: 0.8, ra: -100, bk: 1, bx: 470, bh: 190, bv: 1 }, legs([-6, -58], [14, 8]), two([100, -140])), c: cap('完整收棒：球棒繞到前肩上方，後腳腳尖著地', 'Full follow-through: the bat wraps over the front shoulder, back foot up on its toe') }], 60);
  }

  /* ---------- 3. overhand throw ---------- */
  function throwClip() {
    var X = 140;
    return hold([{ d: 500, p: m({ x: X, t: 4, h: 0, bg: 1, bv: 1 }, legs([-8, -10], [12, 6]), arms([22, 128], [30, 120])), c: cap('側身對準目標，球在手套裡、雙手在胸前', 'Side-on to the target, ball in the glove, hands together at the chest') },
      { d: 380, p: m({ x: X + 6, t: 0, h: 0, bn: 1, bv: 1 }, legs([-16, -22], [36, 12]), arms([-100, -92], [90, 92])), c: cap('手套那一側的腳往目標跨出；投球手往後伸，手套指向目標', 'Step at the target with the glove-side foot; the throwing arm swings back, the glove points at the target') },
      { d: 220, p: m({ x: X + 14, t: 6, h: -2, face: 0.8, bn: 1, bv: 1 }, legs([-22, -36], [30, 6]), arms([-94, 176], [70, 120])), c: cap('手臂舉成「L」形：手肘與肩同高，球在上方', 'Arm up in an L: elbow at shoulder height, ball above it'), out: { su: 266 } },
      { d: 160, p: m({ x: X + 22, t: 24, h: -6, bv: 1, bn: 1 }, legs([-34, -54], [26, 0]), arms([150, 116], [20, 140])), c: cap('手肘帶動、在頭的前方出手，手套收回胸前', 'Elbow leads and the ball leaves the hand out in front of the head; the glove tucks to the chest') },
      { d: 700, p: m({ x: X + 26, t: 40, h: -8, bx: 470, bh: 140, bv: 1 }, legs([-52, -70], [28, -4]), arms([24, 26], [10, 130])), c: cap('隨揮：手臂往下收到對側膝蓋外，後腳往前帶', 'Follow through: the arm finishes down past the opposite knee and the back leg comes through') }], 60);
  }

  /* ---------- 4. baseball pitch ---------- */
  var PX = 132;
  function pitchClip() {
    var X = PX;
    return hold([{ d: 500, p: m({ x: X, t: 2, h: 0, bg: 1, bv: 1 }, legs([-4, -6], [8, 4]), arms([22, 128], [30, 120])), c: cap('側身站在投手板上，球藏在手套裡', 'Side-on with the pivot foot on the rubber, ball hidden in the glove') },
      { d: 420, p: m({ x: X, t: -4, h: 0, bg: 1, bv: 1 }, legs([-2, -8], [84, -6]), arms([22, 128], [30, 120])), c: cap('抬腿：前膝抬高，身體保持直立、平衡', 'Leg lift: raise the front knee, stay tall and balanced') },
      { d: 300, p: m({ x: X + 16, t: 4, h: -2, bn: 1, bv: 1 }, legs([-24, -36], [56, 22]), arms([-70, -100], [90, 96])), c: cap('朝本壘跨步，雙手分開：投球手往下往後，手套指向本壘', 'Stride towards home plate and break the hands: throwing hand down and back, glove pointing at the plate') },
      { d: 200, p: m({ x: X + 30, t: 8, h: -2, face: 0.75, bn: 1, bv: 1 }, legs([-36, -48], [40, 8]), arms([-96, 176], [76, 116])), c: cap('前腳落地時手臂已舉起，手肘與肩同高', 'As the front foot lands the arm is up, elbow at shoulder height'), out: { su: 264 } },
      { d: 150, p: m({ x: X + 40, t: 30, h: -6, bn: 1, bv: 1 }, legs([-48, -66], [26, 0]), arms([152, 118], [16, 140])), c: cap('髖、肩依序轉動，在身體前方出手', 'Hips then shoulders turn, and the ball is released out in front') },
      { d: 700, p: m({ x: X + 44, t: 46, h: -8, bx: 480, bh: 130, bv: 1 }, legs([-64, -84], [30, -10]), arms([22, 24], [10, 130])), c: cap('隨揮：手臂收到對側膝外，後腳跟上，準備接球', 'Follow-through: the arm finishes past the opposite knee and the back leg comes round, ready to field') }], 60);
  }

  /* ---------- 5. softball windmill pitch ---------- */
  /* the arm circles forwards: 20 (at the chest) -> 90 (forward) -> 180 (up) -> 270 (behind) -> 360 (down by the hip).
     The angles keep counting up so the tween goes the right way round; the clip cuts back to the start after the hold. */
  function windmillClip() {
    var X = 136;
    return hold([{ d: 500, p: m({ x: X, t: 2, h: 0, bg: 1, bv: 1 }, legs([-4, -6], [8, 4]), arms([22, 128], [30, 120])), c: cap('雙腳踩在投手板上，面向本壘，球在手套裡', 'Feet on the pitching plate, facing home plate, ball in the glove') },
      { d: 260, p: m({ x: X + 4, t: 0, h: 0, bn: 1, bv: 1 }, legs([-8, -14], [40, 20]), arms([96, 96], [90, 92])), c: cap('雙手分開，投球手伸直往前上方畫圈，前腳開始跨出', 'Break the hands; the straight pitching arm starts the circle up in front as the front foot strides') },
      { d: 220, p: m({ x: X + 18, t: -4, h: -2, bn: 1, bv: 1 }, legs([-26, -40], [50, 18]), arms([180, 180], [96, 92])), c: cap('手臂伸直到最高點，跨步加大', 'Straight arm at the top of the circle; the stride lengthens') },
      { d: 180, p: m({ x: X + 30, t: -2, h: -2, face: 0.7, bn: 1, bv: 1 }, legs([-36, -48], [38, 8]), arms([268, 266], [84, 100])), c: cap('前腳落地、髖部打開，手臂繞到身後', 'Front foot lands with the hips open; the arm comes round behind') },
      { d: 160, p: m({ x: X + 40, t: 14, h: -4, face: 0.85, bn: 1, bv: 1 }, legs([-30, -50], [30, 4]), arms([364, 376], [40, 120])), c: cap('手臂沿著身體揮下，在髖部旁邊出手', 'The arm whips down past the body and the ball is released by the hip') },
      { d: 700, p: m({ x: X + 46, t: 22, h: -6, bx: 480, bh: 70, bv: 1 }, legs([-40, -62], [28, 2]), arms([440, 500], [30, 126])), c: cap('隨揮：手臂往上收、手肘彎曲，後腳跟上', 'Follow through: the arm carries up and the elbow folds; the back foot comes forward') }], 60);
  }

  /* ---------- 6. fielding a ground ball ---------- */
  function fieldingClip() {
    var X = 150;
    return hold([{ d: 500, p: m({ x: X, t: 22, h: -8, bx: 440, bh: 5, bv: 1 }, legs([30, -20], [26, -24]), arms([30, 60], [36, 56])), c: cap('準備姿勢：屈膝、重心在前腳掌，雙手在身前', 'Ready: knees bent, weight on the balls of the feet, hands out in front') },
      { d: 340, p: m({ x: X + 4, t: 78, h: -34, bx: 300, bh: 5, bv: 1 }, legs([60, -28], [72, -12]), arms([26, 30], [20, 22])), c: cap('雙腳打開比肩寬、臀部壓低，手套放低在身體前方、掌心朝球', 'Wide base and hips down; the glove goes low out in front, open to the ball') },
      { d: 260, p: m({ x: X + 4, t: 78, h: -34, bg: 1, bv: 1 }, legs([60, -28], [72, -12]), arms([22, 26], [20, 22])), c: cap('眼睛看球進手套，投球手蓋在手套上方', 'Watch the ball into the glove; the throwing hand covers it') },
      { d: 240, p: m({ x: X + 14, t: 16, h: -6, lift: 8, bn: 1, bv: 1 }, legs([22, -8], [-10, -34]), arms([20, 128], [28, 120])), c: cap('雙手帶球到胸前，做一個「墊步跳」：後腳跨到前腳前方，身體側對目標', 'Bring the ball to the chest and crow-hop: the back foot skips ahead of the front foot and the body turns side-on') },
      { d: 220, p: m({ x: X + 24, t: 6, h: -2, face: 0.8, bn: 1, bv: 1 }, legs([-22, -36], [32, 6]), arms([-94, 176], [76, 116])), c: cap('前腳朝目標踏出，手臂舉成「L」形', 'Step at the target with the front foot, arm up in an L') },
      { d: 160, p: m({ x: X + 32, t: 26, h: -6, bn: 1, bv: 1 }, legs([-34, -54], [26, 0]), arms([150, 116], [20, 140])), c: cap('在頭的前方出手', 'Release out in front of the head') },
      { d: 700, p: m({ x: X + 36, t: 40, h: -8, bx: 480, bh: 140, bv: 1 }, legs([-52, -70], [28, -4]), arms([24, 26], [10, 130])), c: cap('隨揮，後腳往前帶', 'Follow through and let the back leg come forward') }], 60);
  }

  function clips(id) {
    return dress(id, id === 'stance' ? stanceClip() : id === 'swing' ? swingClip() : id === 'throw' ? throwClip() : id === 'pitch' ? pitchClip() :
      id === 'windmill' ? windmillClip() : fieldingClip());
  }

  /* bat: a tapered wooden bat drawn from the near hand along `ra` — a small knob behind the hands, a thin handle
     and a thick barrel. `bk` shortens it (foreshortened while it points towards the viewer). */
  function batSvg(hand, ra, bk, sc) {
    var a = ra * D2R, ux = Math.sin(a), uy = Math.cos(a), vx = uy, vy = -ux, L = BAT_L * bk;
    function at(d, wd) { return [{ x: hand.x + (ux * d + vx * wd) * sc, y: hand.y + (uy * d + vy * wd) * sc }, { x: hand.x + (ux * d - vx * wd) * sc, y: hand.y + (uy * d - vy * wd) * sc }]; }
    var stations = [[-6, 1.5], [L * 0.30, 1.5], [L * 0.58, 3.0], [L * 0.97, 3.6]], left = [], right = [];
    stations.forEach(function (s) { var q = at(s[0], s[1]); left.push(q[0]); right.unshift(q[1]); });
    var cap = at(L, 3.0);
    var pts = left.concat([cap[0], cap[1]], right, [left[0]]);
    var knob = { x: hand.x - ux * 7 * sc, y: hand.y - uy * 7 * sc };
    return { svg: S.poly(pts, '#7A4E24', 1.4, '#D2A06A') + S.circle(knob, 2.4 * sc + 0.6, '#7A4E24'),
      sweet: { x: hand.x + ux * L * 0.82 * sc, y: hand.y + uy * L * 0.82 * sc } };
  }
  function gloveSvg(h, sc) {
    var r = 7.5 * sc;
    return S.circle({ x: h.x + 2 * sc, y: h.y }, r, '#5A3418', '#2E1A0B', 1.2) + S.circle({ x: h.x + 3.5 * sc, y: h.y - 1 * sc }, r * 0.45, '#7A4A26');
  }

  function makeClip(s, view, level, lang) {
    var F = clips(s.id), scale = 0.72, cx = 210, soft = s.id === 'windmill';
    var bat = s.id === 'stance' || s.id === 'swing', glove = !bat;
    return {
      scale: scale, base: { x: 150, ra: -140, bk: 1, face: 1, lift: 0, bv: 0, bn: 0, bg: 0, bat: 0, bx: 300, bh: 100 },
      cx: cx, ground: false, advance: 0, labelAt: [300, 34], still: 0.3, frames: F,
      props: function (J, c) {
        var sc = c.scale, gy = c.gy, back = '', fr = '', p = c.pose;
        var sx = function (x) { return cx + (x - cx) * sc; }, sh = function (h) { return gy - h * sc; };
        if (s.id === 'pitch') {
          /* the pitcher's mound: a low dirt rise the figure stands on (softball pitches from a flat circle) */
          var x0 = sx(PX - 110), x1 = sx(PX - 70), x2 = sx(PX + 150), x3 = sx(PX + 240), lo = gy + 8;
          var mound = [{ x: 0, y: lo }, { x: x0, y: lo }, { x: x1, y: gy }, { x: x2, y: gy }, { x: x3, y: lo }, { x: 420, y: lo }];
          back += S.poly([mound[1], mound[2], mound[3], mound[4], mound[1]], 'none', 0, '#EFE4D2');
          back += S.poly(mound, C.ink, 2.5);
          back += S.rect(sx(PX - 14), gy - 1.5, 18 * sc, 3, '#FFFFFF', '#5D6475', 0.8);                   // the rubber / pitching plate
        } else {
          back += S.line({ x: 0, y: gy }, { x: 420, y: gy }, C.ink, 2.5);
          if (s.id === 'windmill') back += S.rect(sx(PX - 14), gy - 1.5, 18 * sc, 3, '#FFFFFF', '#5D6475', 0.8);  // softball: a flat circle, pitching plate only
        }
        if (bat) back += S.rect(sx(196), gy - 2, 45 * sc, 4, '#FFFFFF', '#5D6475', 1);                    // home plate, edge-on
        if (bat) fr += batSvg(J.hN, typeof p.ra === 'number' ? p.ra : -140, Math.max(0.2, p.bk || 1), sc).svg;
        if (glove) fr += gloveSvg(J.hF, sc);
        if ((p.bv || 0) > 0.5) {
          var cl = function (v) { return Math.max(0, Math.min(1, v || 0)); };
          var bn = cl(p.bn), bg = cl(p.bg), bt = cl(p.bat), ab = Math.max(0, 1 - bn - bg - bt);
          var sw = bat ? batSvg(J.hN, p.ra, Math.max(0.2, p.bk || 1), sc).sweet : J.hN;
          var g = { x: J.hF.x + 3 * sc, y: J.hF.y - 2 * sc };
          var ball = { x: sx(p.bx) * ab + J.hN.x * bn + g.x * bg + sw.x * bt, y: sh(p.bh) * ab + (J.hN.y - 2) * bn + g.y * bg + (sw.y - 3) * bt };
          var r = soft ? 4.6 : 3.4;
          fr += S.circle(ball, r, soft ? '#F2E23A' : '#FFFFFF', soft ? '#8C7D12' : '#6B7180', 1.1);
          fr += S.circle({ x: ball.x + r * 0.35, y: ball.y - r * 0.3 }, soft ? 1.3 : 1.0, '#D92D20');
        }
        return { back: back, front: fr, hud: '' };
      }
    };
  }

  /* ---------- the six lessons ---------- */
  var LIST = [
    { id: 'stance', n: 1, zh: '打擊姿勢與蓄力', py: 'Batting Stance', en: 'Batting Stance and Load',
      type: { zh: '打擊 · 基礎', en: 'Batting · basics' }, muscles: { zh: '腿、髖部、平衡', en: 'Legs, hips, balance' },
      equip: { zh: '球棒、打擊頭盔', en: 'Bat, batting helmet' }, dose: { zh: '3 組 × 10 次空揮前的蓄力跨步', en: '3 sets × 10 load-and-stride reps' },
      tags: { zh: ['每一球都從這裡開始', '雙手留在後面'], en: ['Every pitch starts here', 'Hands stay back'] },
      note: { zh: '屈膝 · 雙手在後肩 · 蓄力 · 小步跨出', en: 'KNEES SOFT · HANDS BY THE BACK SHOULDER · LOAD · SMALL STRIDE' },
      how: { zh: '雙腳略寬於肩、平行站好，膝蓋微彎，重心落在前腳掌。雙手輕握球棒、放在後肩旁，球棒斜斜立起，頭轉向投手、雙眼平視。投手出手前，把重心稍微移到後腳、雙手往後一點點（蓄力），接著前腳輕輕抬起、往前小步跨出。前腳落地時雙手仍留在後面，這樣你才能決定要揮棒還是放過。',
        en: 'Stand with the feet a little wider than the shoulders, knees soft and the weight on the balls of the feet. Hold the bat loosely with the hands by the back shoulder and the bat angled up, head turned to the pitcher with both eyes level. As the pitcher gets ready to release, shift a little weight onto the back leg and ease the hands back (the load), then lift the front foot and take a small, soft stride. When the front foot lands the hands are still back, so you can still choose to swing or let the pitch go.' },
      mistakes: { zh: '站得太直、膝蓋鎖死；握棒太緊；跨步太大導致頭部上下晃動；跨步時雙手跟著往前衝。', en: 'Standing tall with locked knees; squeezing the bat too hard; a big stride that makes the head bob; letting the hands drift forward with the stride.' },
      practice: { zh: '對著鏡子做蓄力加跨步，前腳落地後定格 2 秒，檢查頭是否保持不動、雙手是否還在後面；3 組 × 10 次。', en: 'In front of a mirror, load and stride, then freeze for two seconds after the front foot lands: is the head still and are the hands still back? 3 sets of 10.' },
      use: { zh: '穩定的站姿和蓄力讓你看清來球，並為揮棒存好力量。', en: 'A steady stance and load let you see the ball clearly and store power for the swing.' },
      bars: [['平衡', 'Balance', 92], ['節奏', 'Rhythm', 88], ['選球', 'Pitch reading', 85], ['爆發力', 'Power', 70]] },

    { id: 'swing', n: 2, zh: '揮棒', py: 'Swing', en: 'The Swing',
      type: { zh: '打擊', en: 'Batting' }, muscles: { zh: '腿、髖部轉動、核心、前臂', en: 'Legs, hip rotation, core, forearms' },
      equip: { zh: '球棒、打擊頭盔、打擊座或球', en: 'Bat, helmet, batting tee or balls' }, dose: { zh: '3 組 × 15 球（打擊座）', en: '3 sets × 15 swings off a tee' },
      tags: { zh: ['力量從下半身來', '在前方擊球'], en: ['Power comes from the legs and hips', 'Contact out in front'] },
      note: { zh: '跨步 · 轉髖 · 雙手在內側 · 前方擊球 · 完整收棒', en: 'STRIDE · HIPS · HANDS INSIDE · CONTACT IN FRONT · FINISH' },
      how: { zh: '從打擊姿勢蓄力、跨步。前腳落地後，後腳腳掌轉動、髖部先轉，雙手貼近身體往前帶（雙手走在球的內側），球棒暫時留在後面，接著棒頭甩出。在前腳前方擊球：前腳撐直、頭保持不動、雙臂伸直。最後完整收棒，讓球棒繞到前肩上方，後腳以腳尖著地。',
        en: 'From the stance, load and stride. Once the front foot lands, turn the back foot and fire the hips first, bringing the hands forward close to the body (the hands travel inside the ball) while the bat lags behind for a moment, then whip the barrel through. Meet the ball out in front of the front foot with a firm front leg, a still head and the arms extending. Finish the swing fully, the bat wrapping over the front shoulder and the back foot up on its toe.' },
      mistakes: { zh: '只用手臂揮；雙手繞大圈離身體太遠（甩棒）；擊球點太靠後；揮棒時頭跟著抬起、眼睛離開球；收棒停在一半。', en: 'Swinging with the arms only; the hands looping wide away from the body (casting); meeting the ball too deep; the head pulling up off the ball; stopping the swing halfway.' },
      practice: { zh: '先用打擊座：把球放在前腳前方，慢速揮 10 次，再全力揮；之後請同伴從側面下手拋球。3 組 × 15 球。', en: 'Start on a batting tee with the ball set in front of the front foot: ten slow swings, then full ones. Then have a partner toss underhand from the side. 3 sets of 15.' },
      use: { zh: '揮棒把下半身的力量傳到球棒；好的揮棒又快又短，在前方擊中球。', en: 'The swing passes power from the legs and hips into the bat; a good one is short, fast and meets the ball out in front.' },
      bars: [['轉體', 'Rotation', 92], ['時機', 'Timing', 92], ['手眼協調', 'Hand–eye', 90], ['力量', 'Power', 84]] },

    { id: 'throw', n: 3, zh: '肩上傳球', py: 'Overhand Throw', en: 'Overhand Throw',
      type: { zh: '傳球', en: 'Throwing' }, muscles: { zh: '肩膀、核心、腿', en: 'Shoulder, core, legs' },
      equip: { zh: '手套、球', en: 'Glove, ball' }, dose: { zh: '暖身後 3 組 × 10 次傳接球', en: '3 sets × 10 throws after a warm-up' },
      tags: { zh: ['每個守備位置都要用', '踏步對準目標'], en: ['Every position uses it', 'Step to the target'] },
      note: { zh: '側身 · 踏向目標 · 手臂成 L · 前方出手', en: 'SIDE-ON · STEP TO TARGET · ARM IN AN L · RELEASE IN FRONT' },
      how: { zh: '側身對準目標，球在手套裡、雙手在胸前，用食指和中指橫跨縫線握球。手套那一側的腳朝目標跨出，同時雙手分開：投球手往下往後伸，手套指向目標。投球手舉成「L」形——手肘與肩同高、球在上方。髖部和肩膀依序轉向目標，手肘帶動手臂，在頭的前方出手。隨揮時手臂收到對側膝蓋外，後腳往前帶。',
        en: 'Stand side-on to the target with the ball in the glove and the hands at the chest, gripping the ball with the first two fingers across the seams. Step at the target with the glove-side foot as the hands break: the throwing hand swings down and back while the glove points at the target. Bring the throwing arm up into an L — elbow at shoulder height, ball above it. Turn the hips and then the shoulders to the target, let the elbow lead and release the ball out in front of the head. Follow through with the arm finishing past the opposite knee and the back leg coming forward.' },
      mistakes: { zh: '面向正前方、沒有側身；跨錯腳（用投球手那一側的腳）；手肘低於肩膀（推球）；太早或太晚出手；只用手臂。', en: 'Facing square with no side turn; stepping with the wrong foot; the elbow below the shoulder (pushing the ball); letting go too early or too late; throwing with the arm only.' },
      practice: { zh: '從近距離（約 10 公尺）開始傳接，每次都檢查「側身、踏步、L、出手」；之後每 5 次退後幾步。3 組 × 10 次。', en: 'Play catch at about 10 m, checking side-on, step, L and release on every throw; back up a few steps every five throws. 3 sets of 10.' },
      use: { zh: '準確的傳球是守備的基礎，每一個位置都用得到。', en: 'An accurate throw is the base of all defence, and every position needs it.' },
      bars: [['準確', 'Accuracy', 92], ['協調', 'Coordination', 88], ['肩膀活動度', 'Shoulder mobility', 85], ['力量', 'Power', 80]] },

    { id: 'pitch', n: 4, zh: '棒球投球', py: 'Pitching', en: 'Baseball Pitch',
      type: { zh: '投球 · 棒球', en: 'Pitching · baseball' }, muscles: { zh: '腿、髖部、核心、肩膀', en: 'Legs, hips, core, shoulder' },
      equip: { zh: '手套、球、投手丘或平地', en: 'Glove, balls, a mound or flat ground' }, dose: { zh: '暖身後 2 組 × 10 球，注意用球數', en: '2 sets × 10 pitches after a warm-up; count your pitches' },
      tags: { zh: ['從固定式或揮臂式開始', '力量從腿來'], en: ['From the windup or the stretch', 'Power starts in the legs'] },
      note: { zh: '抬腿 · 跨步 · 手臂舉起 · 前方出手 · 隨揮', en: 'LEG LIFT · STRIDE · ARM UP · RELEASE · FOLLOW THROUGH' },
      how: { zh: '側身站在投手板上（固定式），球藏在手套裡。抬起前膝、身體保持直立並平衡在後腳上。接著朝本壘跨步，同時雙手分開：投球手往下往後，手套指向本壘。前腳落地的那一刻，手臂已經舉起、手肘與肩同高。髖部先轉、肩膀跟上，手臂從上方揮下，在身體前方出手。隨揮時手臂收到對側膝外，後腳跟上，讓身體落在可以接球的守備姿勢。',
        en: 'Stand side-on with the pivot foot against the rubber (the stretch) and the ball hidden in the glove. Lift the front knee and stay tall, balanced over the back leg. Then stride towards home plate as the hands break: throwing hand down and back, glove pointing at the plate. When the front foot lands, the arm is already up with the elbow at shoulder height. The hips turn first and the shoulders follow, the arm comes over the top and the ball is released out in front of the body. Follow through with the arm finishing past the opposite knee and the back leg coming round, so you finish ready to field.' },
      mistakes: { zh: '抬腿時身體往本壘倒；跨步方向偏離本壘；前腳落地時手臂還沒舉起（手臂來不及）；只用手臂投；收手太急、沒有隨揮。', en: 'Drifting towards the plate during the leg lift; striding off line; the arm still down when the front foot lands (arm lagging); throwing with the arm only; cutting the follow-through short.' },
      practice: { zh: '先練「抬腿定格」平衡 3 秒；再從膝蓋跪姿只練上半身出手；最後完整投球。年輕投手每次都要記錄用球數並安排休息日。', en: 'Practise holding the leg lift for three seconds; then throw from one knee to drill the upper body alone; then pitch in full. Young pitchers should count every pitch and take rest days.' },
      use: { zh: '投手每一球都主導比賽的節奏；穩定的動作讓控球和球速都更好。', en: 'The pitcher controls the pace of the game with every pitch; a repeatable motion improves both control and speed.' },
      bars: [['協調', 'Coordination', 92], ['控球', 'Control', 90], ['平衡', 'Balance', 88], ['爆發力', 'Power', 86]] },

    { id: 'windmill', n: 5, zh: '壘球風車式投球', py: 'Windmill Pitch', en: 'Softball Windmill Pitch',
      type: { zh: '投球 · 壘球', en: 'Pitching · softball' }, muscles: { zh: '肩膀、腿、核心', en: 'Shoulder, legs, core' },
      equip: { zh: '手套、壘球', en: 'Glove, softballs' }, dose: { zh: '暖身後 2 組 × 10 球', en: '2 sets × 10 pitches after a warm-up' },
      tags: { zh: ['下手投球', '手臂畫一整圈'], en: ['Underhand', 'A full circle of the arm'] },
      note: { zh: '畫圈 · 跨步 · 髖部打開 · 髖旁出手', en: 'FULL CIRCLE · STRIDE · HIPS OPEN · RELEASE BY THE HIP' },
      how: { zh: '雙腳踩在投手板上、面向本壘，球在手套裡。雙手分開，投球手伸直往前、往上畫圈，同時前腳朝本壘大步跨出。手臂經過最高點後繞到身後，前腳落地、髖部打開。手臂沿著身體快速揮下，在髖部旁邊出手，手腕往前甩。隨揮時手臂往上收、手肘彎曲，後腳跟上。',
        en: 'Start with both feet on the pitching plate, facing home plate, ball in the glove. Break the hands and swing the straight pitching arm forwards and up into a circle while the front foot strides out towards the plate. The arm passes the top and comes round behind; the front foot lands with the hips open. Whip the arm down past the body and release the ball beside the hip with a snap of the wrist. Follow through with the arm carrying up and the elbow folding, and let the back foot come forward.' },
      mistakes: { zh: '手臂彎曲、圈畫得不圓；出手點離身體太遠；跨步不朝本壘；手臂經過身體時沒有加速。', en: 'A bent arm and a lopsided circle; releasing too far from the body; striding off line; not speeding up as the arm passes the body.' },
      practice: { zh: '先站著不跨步，只練手臂最後半圈和髖旁出手，距離 6–8 公尺；再加上跨步和完整一圈。2 組 × 10 球。', en: 'Start without a stride, drilling only the last half of the circle and the release by the hip from 6–8 m; then add the stride and the full circle. 2 sets of 10.' },
      use: { zh: '風車式是快速壘球的標準投法，球速快、出手點低。', en: 'The windmill is the standard pitch in fast-pitch softball, fast and released low.' },
      bars: [['協調', 'Coordination', 92], ['肩膀活動度', 'Shoulder mobility', 88], ['時機', 'Timing', 88], ['爆發力', 'Power', 84]] },

    { id: 'fielding', n: 6, zh: '接滾地球', py: 'Ground Ball', en: 'Fielding a Ground Ball',
      type: { zh: '守備', en: 'Fielding' }, muscles: { zh: '腿、髖部、反應', en: 'Legs, hips, reaction' },
      equip: { zh: '手套、球', en: 'Glove, balls' }, dose: { zh: '3 組 × 10 球', en: '3 sets × 10 grounders' },
      tags: { zh: ['手套放低在前方', '接完立刻傳'], en: ['Glove low and out front', 'Field, then throw'] },
      note: { zh: '寬站 · 臀低 · 手套在前 · 墊步跳 · 傳', en: 'WIDE BASE · HIPS DOWN · GLOVE OUT FRONT · CROW-HOP · THROW' },
      how: { zh: '準備姿勢：屈膝、重心在前腳掌、雙手在身前。球打過來時移動到球的正前方，雙腳打開比肩寬、臀部壓低，手套放低在身體前方、掌心朝球。眼睛看球進手套，投球手立刻蓋在上方。雙手把球帶到胸前，做一個「墊步跳」：後腳跨到前腳前方、身體側對目標，前腳踏向目標，手臂舉成 L 形後傳出。',
        en: 'From a ready position — knees bent, weight on the balls of the feet, hands out front — move to get in line with the ball. Set a wide base with the hips down and the glove low out in front, open to the ball. Watch the ball into the glove and cover it straight away with the throwing hand. Bring the ball up to the chest and crow-hop: the back foot skips ahead of the front foot as the body turns side-on, then step at the target, bring the arm up into an L and throw.' },
      mistakes: { zh: '站著用腰彎下去，膝蓋沒彎；手套從上往下蓋、球從下面漏過；接球時眼睛看傳球目標；接完球直立不動再傳。', en: 'Bending at the waist with straight legs; stabbing the glove down from above so the ball goes under it; looking at the target before the ball is caught; standing up flat-footed before throwing.' },
      practice: { zh: '同伴在 10 公尺外滾地球給你，先只練接球姿勢並把球帶到胸前；之後加上墊步跳和傳球。3 組 × 10 球。', en: 'A partner rolls grounders from 10 m; first just field and bring the ball to the chest, then add the crow-hop and throw. 3 sets of 10.' },
      use: { zh: '大部分出局數都來自滾地球；乾淨的接傳球能守住每一個出局。', en: 'Many outs come from ground balls; clean fielding and a quick throw turn them into outs.' },
      bars: [['反應', 'Reaction', 90], ['步法', 'Footwork', 90], ['手套技巧', 'Glove work', 88], ['準確', 'Accuracy', 85]] }
  ];

  w.BASEBALL = { LIST: LIST, makeClip: makeClip };
})(window);
