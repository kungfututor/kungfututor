/* Football (soccer) — 6 lessons: inside-foot pass, first touch, dribbling, instep shot, heading, goalkeeping.
 * Side view of a right-footed player moving towards +x. The near leg is the right (kicking) leg, the far leg the left.
 * Simplifications: in the inside-foot pass and the first touch the kicking foot is really turned out 90° so the inside of
 * the foot faces the ball; a side camera would see the sole, the stick figure only shows the swing. In the dribble every
 * touch is drawn with the near foot; a real player also uses the other foot and the outside of the foot.
 * The ball (size 5, 22 cm across = 11.6 figure units of radius, 0.0095 m per unit): `bx`/`bh` = position and height of
 * its centre in figure units when free, `bft` = at the near foot (drawn touching the front of the foot), `b2` = between
 * both hands (goalkeeper), `bv` = shown; at the header contact the free position is set on the forehead. A frame that
 * leaves out `bx`/`bh` keeps the last free position (fillBall), so blends into and out of the foot or hands stay smooth. Our own wording of widely taught technique; the rules in the
 * guide follow the IFAB Laws of the Game.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function legs(n, f) { return { tu: n[0], tl: n[1], bu: f[0], bl: f[1] }; }
  function arms(n, f) { return { su: n[0], sl: n[1], fu: f[0], fl: f[1] }; }
  function two(a) { return { su: a[0], sl: a[1], fu: a[0] - 4, fl: a[1] + 4 }; }          // both hands together
  function hold(fr, d) { var last = fr[fr.length - 1]; fr.push({ d: d || 40, p: m(last.p) }); return fr; }  // calm held end, then cut to the start

  var R = 11.6;                                                   // ball radius in figure units
  var GOAL_H = 257;                                               // crossbar 2.44 m above the ground

  /* ---------- 1. inside-foot pass ---------- */
  function passClip() {
    return hold([{ d: 420, p: m({ x: 120, t: 8, h: -16, bx: 204, bh: R, bv: 1 }, legs([4, -4], [-4, -6]), arms([8, 14], [-8, -2])), c: cap('從球的正後方稍微斜著走近，眼睛看球', 'Walk in to the ball from just behind it, eyes on the ball') },
      { d: 300, p: m({ x: 158, t: 6, h: -18, bx: 204, bh: R, bv: 1 }, legs([-24, -80], [12, 8]), arms([-30, -20], [60, 70])), c: cap('支撐腳踏在球旁邊、腳尖指向目標，踢球腳往後擺、腳掌向外轉', 'Plant the standing foot beside the ball, toes pointing at the target; swing the kicking leg back with the foot turned out') },
      { d: 180, p: m({ x: 170, t: 8, h: -18, bft: 1, bv: 1 }, legs([14, 4], [4, 0]), arms([-24, -10], [50, 60])), c: cap('用腳弓（腳內側）推球的中間，腳踝固定', 'Push through the middle of the ball with the inside of the foot, ankle locked') },
      { d: 300, p: m({ x: 174, t: 8, h: -10, bx: 330, bh: R, bv: 1 }, legs([50, 40], [-2, -2]), arms([-10, 0], [40, 50])), c: cap('踢球腳朝目標方向順勢送出，球貼地滾出', 'Follow through towards the target; the ball rolls away along the ground') },
      { d: 700, p: m({ x: 190, t: 6, h: -6, bx: 420, bh: R, bv: 1 }, legs([8, 0], [-8, -10]), arms([8, 14], [-8, -2])), c: cap('踢球腳落地站穩，看著球到達隊友', 'Put the kicking foot down, balanced, and watch the ball reach your team-mate') }]);
  }

  /* ---------- 2. first touch (receiving with the inside of the foot) ---------- */
  function controlClip() {
    return hold([{ d: 420, p: m({ x: 160, t: 10, h: -14, bx: 470, bh: R, bv: 1 }, legs([8, -6], [-8, -12]), arms([10, 20], [-10, 0])), c: cap('雙膝微彎、重心在前腳掌，看著滾過來的球', 'Knees soft, weight on the balls of the feet, eyes on the ball rolling in') },
      { d: 420, p: m({ x: 160, t: 8, h: -18, bx: 290, bh: R, bv: 1 }, legs([26, 14], [2, -4]), arms([-10, 10], [30, 50])), c: cap('移到球的正前方，接球腳稍微抬起、腳掌向外轉', 'Get in line with the ball and lift the receiving foot slightly, turned out') },
      { d: 160, p: m({ x: 160, t: 8, h: -18, bft: 1, bv: 1 }, legs([26, 14], [2, -4]), arms([-10, 10], [30, 50])), c: cap('用腳弓迎接球的中間', 'Meet the middle of the ball with the inside of the foot') },
      { d: 260, p: m({ x: 160, t: 8, h: -16, bft: 1, bv: 1 }, legs([12, 4], [2, -4]), arms([-8, 10], [26, 44])), c: cap('接觸時腳往後收一點，像接雞蛋一樣「緩衝」', 'Give with the foot as the ball arrives, as if catching an egg, to take the pace off') },
      { d: 700, p: m({ x: 160, t: 6, h: -2, bx: 205, bh: R, bv: 1 }, legs([8, -2], [-8, -12]), arms([8, 14], [-8, -2])), c: cap('球停在身前一步之內，抬頭看下一步', 'The ball stops within a step in front of you; head up for the next action') }]);
  }

  /* ---------- 3. dribbling with small touches (travels towards +x) ---------- */
  function dribbleClip() {
    var TOUCH = m({ t: 14, h: -16 }, legs([28, 10], [-4, -6]), arms([-20, 10], [30, 60]));      // near foot pushes the ball (the far foot stays planted)
    var STRIDE = m({ t: 14, h: -12 }, legs([-6, -8], [24, -4]), arms([30, 60], [-20, 10]));     // step onto the far foot; the near foot stays where it landed
    return hold([{ d: 360, p: m({ x: 100, t: 10, h: -14, bx: 150, bh: R, bv: 1 }, legs([4, -4], [-6, -8]), arms([8, 14], [-8, -2])), c: cap('球在腳前，身體微微前傾', 'Ball at your feet, body leaning a little forward') },
      { d: 220, p: m(TOUCH, { x: 102, bft: 1, bv: 1 }), c: cap('用鞋帶或腳背外側輕推球，每一步都碰球', 'A small push with the laces or the outside of the foot — a touch every step') },
      { d: 220, p: m(STRIDE, { x: 140, bx: 212, bh: R, bv: 1 }), c: cap('球只滾出半步到一步，始終在控制範圍內', 'The ball rolls only half a step to a step ahead, always within reach') },
      { d: 220, p: m(TOUCH, { x: 162, bft: 1, bv: 1 }), c: cap('再碰一下，膝蓋彎曲、步伐要小', 'Touch again, knees bent and steps short') },
      { d: 220, p: m(STRIDE, { x: 200, bx: 272, bh: R, bv: 1 }), c: cap('碰球之間抬頭看前方', 'Look up between touches to see what is ahead') },
      { d: 220, p: m(TOUCH, { x: 222, bft: 1, bv: 1 }), c: cap('最後一下輕輕把球停住', 'A last soft touch to slow the ball') },
      { d: 700, p: m({ x: 232, t: 6, h: -4, bx: 286, bh: R, bv: 1 }, legs([6, -2], [-6, -10]), arms([8, 14], [-8, -2])), c: cap('球停在腳前，抬頭', 'The ball stays at your feet; head up') }]);
  }

  /* ---------- 4. instep drive (shooting with the laces) ---------- */
  function shotClip() {
    /* the kicking foot is drawn pointed (toes down): see DETAIL.shot (foot angle per frame) */
    var F = hold([{ d: 360, p: m({ x: 104, t: 12, h: -14, bx: 197, bh: R, bv: 1 }, legs([-24, -60], [26, -4]), arms([24, 60], [-30, -10])), c: cap('斜著助跑，最後一步稍微加大', 'Run in at a slight angle; make the last stride a little longer') },
      { d: 300, p: m({ x: 148, t: 10, h: -18, bx: 197, bh: R, bv: 1 }, legs([-30, -110], [18, 16]), arms([-30, -10], [70, 100])), c: cap('支撐腳踏在球旁邊，踢球腳往後高高擺起，另一手打開保持平衡', 'Plant the standing foot beside the ball; swing the kicking leg back high, the other arm out for balance') },
      { d: 150, p: m({ x: 160, t: 12, h: -18, bft: 1, bv: 1 }, legs([30, 4], [10, 8]), arms([-40, -20], [80, 100])), c: cap('腳尖往下、腳踝鎖緊，用鞋帶部位踢球的中間，膝蓋在球的上方', 'Toes down and ankle locked: strike the middle of the ball with the laces, knee over the ball') },
      { d: 300, p: m({ x: 180, t: 14, h: -12, bx: 450, bh: 120, bv: 1 }, legs([80, 70], [-4, -4]), arms([-30, 10], [40, 70])), c: cap('踢球腳順勢往前上方送出，上身不要後仰', 'Follow through forwards and up — do not lean back') },
      { d: 700, p: m({ x: 214, t: 6, h: -6, bx: 520, bh: 60, bv: 1 }, legs([6, -2], [-14, -30]), arms([8, 14], [-8, -2])), c: cap('踢球腳落地，身體保持平衡', 'Land on the kicking foot, balanced') }]);
    return F;
  }

  /* ---------- 5. heading (adults) ---------- */
  function headerClip() {
    return hold([{ d: 420, p: m({ x: 160, t: 2, h: -30, bx: 470, bh: 230, bv: 1 }, legs([14, -4], [-12, -18]), arms([30, 60], [20, 50])), c: cap('前後腳站穩，眼睛一直看著來球', 'Feet staggered and set, eyes on the ball all the way') },
      { d: 320, p: m({ x: 156, t: -12, h: -18, bx: 300, bh: 200, bv: 1 }, legs([20, -10], [-16, -30]), arms([70, 100], [60, 90])), c: cap('雙腳都在地上，從髖部稍微向後仰，雙臂抬起保持平衡', 'Both feet on the ground, lean back a little from the hips, arms up for balance') },
      { d: 160, p: m({ x: 164, t: 12, h: -6, bx: 200, bh: 164, bv: 1 }, legs([16, -6], [-12, -26]), arms([30, 60], [20, 40])), c: cap('上身向前擺，用前額髮際處撞球，眼睛睜開、下巴收緊、嘴巴閉上', 'Swing the upper body forwards and meet the ball with the forehead at the hairline: eyes open, chin tucked, mouth shut') },
      { d: 300, p: m({ x: 170, t: 16, h: -4, bx: 470, bh: 190, bv: 1 }, legs([16, -6], [-12, -26]), arms([20, 40], [10, 30])), c: cap('頸部固定，讓身體帶著頭把球送出', 'Keep the neck firm and let the body drive the ball on') },
      { d: 700, p: m({ x: 170, t: 4, h: -2, bx: 560, bh: 160, bv: 0 }, legs([8, -2], [-8, -12]), arms([8, 14], [-8, -2])), c: cap('站穩，看球的去向', 'Stand balanced and watch where the ball goes') }]);
  }

  /* ---------- 6. goalkeeper: ready stance and a low scoop save (the goal is behind, on the left) ---------- */
  function keeperClip() {
    var READY = m({ t: 22, h: -20 }, legs([22, -18], [18, -22]), two([40, 80]));
    var SCOOP = m({ x: 199, t: 100, h: -48 }, legs([40, -10], [36, -14]), two([-20, -10]));
    var HUG = m({ x: 216, t: 14, h: -8 }, legs([14, -8], [10, -12]), two([10, 130]));
    return hold([{ d: 500, p: m(READY, { x: 220, bx: 480, bh: R, bv: 1 }), c: cap('準備姿勢：雙腳與肩同寬、屈膝，重心在前腳掌，雙手放在腰前、掌心朝前', 'Ready stance: feet shoulder-width apart, knees bent, weight on the balls of the feet, hands out at waist height, palms forward') },
      { d: 300, p: m(READY, { x: 220, t: 26, bx: 420, bh: R, bv: 1 }, legs([28, -22], [24, -26])), c: cap('對手射門的一刻站定，保持平衡', 'Be set and balanced as the shot is struck') },
      { d: 300, p: m(SCOOP, { bx: 254, bh: R, bv: 1 }), c: cap('低球：雙腳併攏放在球的後方，彎腰屈膝，雙手放低、小指靠攏、掌心對著球', 'Low ball: feet close together behind the line of the ball, bend down with the hands low, little fingers together, palms to the ball') },
      { d: 200, p: m(SCOOP, { b2: 1, bv: 1 }), c: cap('讓球滾進雙手，身體在球後面當第二道牆', 'Let the ball roll into the hands, with the body behind it as a second barrier') },
      { d: 700, p: m(HUG, { b2: 1, bv: 1 }), c: cap('把球撈起抱在胸前', 'Scoop the ball up and hug it to the chest') }]);
  }

  /* frames that leave out bx/bh keep the last free ball position (the first one given, before it) */
  function fillBall(F) {
    var first = null, last = null;
    F.forEach(function (f) { if (!first && typeof f.p.bx === 'number') first = f.p; });
    if (!first) return F;
    last = first;
    F.forEach(function (f) { if (typeof f.p.bx === 'number') last = f.p; else { f.p.bx = last.bx; f.p.bh = last.bh; } });
    return F;
  }

  /* dress(id, F): wrist, hand-shape and foot detail for every move (added 18 Dec 2026). Tables are per frame (index = frame):
   * ft = [near, far] foot turned from flat to the shin (minus = toes pointed, plus = toes pulled up / ankle locked at a right angle or a little more);
   * w = [near, far] wrist bend in degrees from the forearm line; hs = [near, far] hand shape. Every frame gets every key so values roll smoothly. */
  var R_ = ['relaxed', 'relaxed'], O_ = ['open', 'open'], G_ = ['grip', 'grip'], C_ = ['claw', 'claw'];
  var DETAIL = {
    pass: { ft: [[0, 0], [0, 0], [10, 0], [5, 0], [0, 0]], hs: [R_, O_, O_, R_, R_] },
    control: { ft: [[0, 0], [10, 0], [10, 0], [5, 0], [0, 0]], hs: [R_, R_, R_, R_, R_] },
    dribble: { ft: [[0, 0], [-35, 0], [0, -10], [-35, 0], [0, -10], [-35, 0], [0, 0]], hs: [R_, R_, R_, R_, R_, R_, R_] },
    shot: { ft: [[-25, 0], [-30, 0], [-40, 0], [-25, 0], [0, -20]], hs: [R_, ['open', 'open'], ['open', 'open'], R_, R_] },
    header: { ft: [], hs: [R_, O_, O_, R_, R_] },
    goalkeeper: { ft: [], hs: [O_, O_, C_, C_, G_], w: [[20, 20], [20, 20], [40, 40], [40, 40], [0, 0]] }
  };
  function dress(id, F) {
    var T = DETAIL[id] || {}, n = F.length;
    F.forEach(function (fr, i) {
      var p = fr.p, j = i === n - 1 ? i - 1 : i, hs = (T.hs && T.hs[j]) || R_, w = (T.w && T.w[j]) || [0, 0];
      p.hsN = hs[0]; p.hsF = hs[1]; p.wN = w[0]; p.wF = w[1];
      if (T.ft && T.ft.length) { var d = T.ft[j] || [0, 0]; p.ftN = (p.tl || 0) + 90 + d[0]; p.ftF = (p.bl || 0) + 90 + d[1]; }
    });
    return F;
  }
  function clips(id) {
    return dress(id, id === 'pass' ? passClip() : id === 'control' ? controlClip() : id === 'dribble' ? dribbleClip() :
      id === 'shot' ? shotClip() : id === 'header' ? headerClip() : keeperClip());
  }

  /* where a ball resting on the ground touches the front of the near foot / lower shin (screen units) */
  function atFoot(J, gy, r) {
    var cy = gy - r, best = -1e9, segs = [[J.kN, J.aN], [J.aN, J.tN]];
    segs.forEach(function (s) {
      for (var i = 0; i <= 8; i++) {
        var p = S.mid(s[0], s[1], i / 8), dy = cy - p.y;
        if (Math.abs(dy) < r) best = Math.max(best, p.x + Math.sqrt(r * r - dy * dy));
      }
    });
    if (best < -1e8) best = Math.max(J.aN.x, J.tN.x) + r;
    return { x: best, y: cy };
  }

  /* a football goal seen from the side: post (and crossbar end-on) at x, the net running back in direction dir */
  function goalSvg(x, gy, sc, dir) {
    var top = gy - GOAL_H * sc, back = x + dir * 70 * sc, end = x + dir * 190 * sc, out = '';
    out += S.poly([{ x: x, y: top }, { x: back, y: top + 6 * sc }, { x: end, y: gy }], '#9AA0AC', 1.2);
    for (var i = 1; i <= 6; i++) {
      var k = i / 7, a = { x: x, y: top + (gy - top) * k }, b = S.mid({ x: back, y: top + 6 * sc }, { x: end, y: gy }, k);
      out += S.line(a, b, '#C9CCD3', 0.8);
    }
    out += S.line({ x: x, y: gy }, { x: x, y: top }, '#5D6475', 4.6, ' stroke-linecap="butt"');
    out += S.line({ x: x, y: gy - 1 }, { x: x, y: top + 1 }, '#FFFFFF', 2.6, ' stroke-linecap="butt"');
    out += S.line({ x: x - 4, y: gy - 0.2 }, { x: x + 4, y: gy - 0.2 }, '#FFFFFF', 1.6);
    return out;
  }

  function ballSvg(c, r) {
    var out = S.circle(c, r, '#FFFFFF', '#191D28', 1.3);
    out += S.circle(c, r * 0.36, '#191D28');
    [0, 72, 144, 216, 288].forEach(function (a) {
      var u = { x: Math.sin((a + 36) * D2R), y: -Math.cos((a + 36) * D2R) };
      out += S.line({ x: c.x + u.x * r * 0.36, y: c.y + u.y * r * 0.36 }, { x: c.x + u.x * r * 0.92, y: c.y + u.y * r * 0.92 }, '#191D28', 0.9);
    });
    return out;
  }

  function makeClip(s, view, level, lang) {
    var F = fillBall(clips(s.id)), id = s.id, cx = 210;
    var scale = id === 'shot' ? 0.62 : id === 'dribble' ? 0.66 : id === 'header' || id === 'goalkeeper' ? 0.66 : 0.7;
    var base = { x: 150, face: 1, lift: 0, bv: 0, bx: 0, bh: 0, bn: 0, bf: 0, b2: 0, bft: 0, bat: 0 };
    if (id === 'shot') base.ftN = 90;
    return {
      scale: scale, base: base, cx: cx, ground: false, advance: 0, labelAt: [300, 34], still: 0.3, frames: F,
      props: function (J, c) {
        var sc = c.scale, gy = c.gy, back = '', fr = '', p = c.pose, r = R * sc;
        var sx = function (x) { return cx + (x - cx) * sc; }, sh = function (h) { return gy - h * sc; };
        back += S.line({ x: 0, y: gy }, { x: 420, y: gy }, C.ink, 2.5, ' stroke-linecap="butt"');      // the pitch
        if (id === 'shot') back += goalSvg(sx(w.FOOTBALL.GOAL_X), gy, sc, 1);
        if (id === 'goalkeeper') back += goalSvg(sx(w.FOOTBALL.GOAL_X_KEEPER), gy, sc, -1);
        if (id === 'goalkeeper') {                                                                     // goalkeeper gloves
          fr += S.circle(J.hF, 3.4 * sc + 1.4, '#F2C230', '#7A5A0A', 1);
        }
        if ((p.bv || 0) > 0.5) {
          var cl = function (v) { return Math.max(0, Math.min(1, v || 0)); };
          var fb = cl(p.bft), bk = cl(p.b2), ab = Math.max(0, 1 - fb - bk);
          var free = { x: sx(p.bx), y: sh(p.bh) };
          var foot = fb > 0 ? atFoot(J, gy, r) : free;
          var hm = S.mid(J.hN, J.hF), hand = { x: hm.x + r * 0.75, y: hm.y - r * 0.3 };
          var ball = { x: free.x * ab + foot.x * fb + hand.x * bk, y: free.y * ab + foot.y * fb + hand.y * bk };
          fr += ballSvg(ball, r);
        }
        if (id === 'goalkeeper') fr += S.circle(J.hN, 3.4 * sc + 1.4, '#F2C230', '#7A5A0A', 1);
        return { back: back, front: fr, hud: '' };
      }
    };
  }

  /* ---------- the six lessons ---------- */
  var LIST = [
    { id: 'pass', n: 1, zh: '腳弓傳球', py: 'Inside-Foot Pass', en: 'Inside-Foot Pass',
      type: { zh: '傳球 · 基礎', en: 'Passing · basics' }, muscles: { zh: '髖部、大腿內側、支撐腿', en: 'Hips, inner thigh, standing leg' },
      equip: { zh: '足球', en: 'A football' }, dose: { zh: '3 組 × 20 次（左右腳都練）', en: '3 sets × 20 passes (both feet)' },
      tags: { zh: ['最準確的傳球', '球貼地滾'], en: ['The most accurate pass', 'Keeps the ball on the ground'] },
      note: { zh: '支撐腳在球旁 · 腳弓推球 · 腳踝鎖緊 · 朝目標送出', en: 'PLANT BESIDE · INSIDE OF THE FOOT · ANKLE LOCKED · FOLLOW THROUGH' },
      how: { zh: '從球的正後方稍微斜著走近。支撐腳踏在球的旁邊，腳尖指向要傳的目標，膝蓋微彎。踢球腳往後擺，腳掌向外轉 90°，讓腳弓（腳的內側）正對著球。腳踝鎖緊，用腳弓推球的中間，然後順勢朝目標送出。踢球時頭在球的上方，球就會貼地滾。',
        en: 'Walk in from just behind the ball. Plant the standing foot beside it with the toes pointing at your target and the knee a little bent. Swing the kicking leg back and turn the foot out so the inside of the foot faces the ball. Lock the ankle, push through the middle of the ball and follow through towards the target. Keep your head over the ball and it will stay on the ground.' },
      mistakes: { zh: '支撐腳離球太遠或太後面；腳踝放鬆，球亂跑；踢到球的下半部把球挑高；身體後仰；只練慣用腳。', en: 'Planting the standing foot too far away or too far back; a floppy ankle that sends the ball anywhere; striking under the ball so it pops up; leaning back; only ever using your stronger foot.' },
      practice: { zh: '兩人相距 8–10 公尺對傳，先停球再傳，熟練後一腳傳；或對著牆壁傳，左右腳各 20 次。', en: 'Pass with a partner 8–10 m apart — control then pass, and later one-touch; or pass against a wall, 20 with each foot.' },
      use: { zh: '比賽中大部分的傳球都是短傳，腳弓傳球最穩、最準。', en: 'Most passes in a match are short ones, and the inside-foot pass is the safest and most accurate.' },
      bars: [['準確度', 'Accuracy', 92], ['技術', 'Technique', 88], ['平衡', 'Balance', 85], ['力量', 'Power', 60]] },

    { id: 'control', n: 2, zh: '停球（第一腳觸球）', py: 'First Touch', en: 'First Touch (Receiving)',
      type: { zh: '控球 · 基礎', en: 'Ball control · basics' }, muscles: { zh: '髖部、支撐腿、專注', en: 'Hips, standing leg, focus' },
      equip: { zh: '足球、一面牆或隊友', en: 'A football, a wall or a partner' }, dose: { zh: '3 組 × 20 次', en: '3 sets × 20 receptions' },
      tags: { zh: ['好的停球省下一步', '緩衝球速'], en: ['A good touch saves you a step', 'Take the pace off'] },
      note: { zh: '對準來球 · 腳弓迎球 · 往後緩衝 · 抬頭', en: 'GET IN LINE · INSIDE OF THE FOOT · GIVE · HEAD UP' },
      how: { zh: '雙膝微彎、重心在前腳掌，先移到來球的正前方。接球腳稍微抬起、腳掌向外轉，用腳弓迎接球的中間。球碰到腳的一刻把腳往後收一點，像接雞蛋一樣把球速吸收掉，讓球停在身前一步之內。停好球立刻抬頭，決定下一個動作。',
        en: 'With soft knees and your weight on the balls of the feet, move to get in line with the ball. Lift the receiving foot slightly, turned out, and meet the middle of the ball with the inside of the foot. As the ball touches, draw the foot back a little to soak up its speed, like catching an egg, so it stops within a step in front of you. Then get your head up and choose your next action.' },
      mistakes: { zh: '站著等球，腳跟著地；腳僵硬，球彈開；腳抬太高，球從腳下滾過；停球時一直低頭。', en: 'Waiting flat-footed on your heels; a stiff foot so the ball bounces away; lifting the foot too high so the ball runs under it; staring down at the ball after the touch.' },
      practice: { zh: '對著牆壁踢球，球回來時用腳弓停住再踢出，左右腳各 20 次；再練停球時把球帶往左或右側一步。', en: 'Kick against a wall and stop the return with the inside of the foot before passing again, 20 with each foot; then practise taking the touch a step to the left or right.' },
      use: { zh: '停球好，就有時間和空間；停球差，對手就能搶到球。', en: 'A good first touch buys time and space; a poor one gives the ball to the opponent.' },
      bars: [['觸球', 'Touch', 92], ['專注', 'Focus', 88], ['反應', 'Reaction', 85], ['平衡', 'Balance', 82]] },

    { id: 'dribble', n: 3, zh: '帶球（小步觸球）', py: 'Dribbling', en: 'Dribbling with Small Touches',
      type: { zh: '控球 · 移動', en: 'Ball control · moving' }, muscles: { zh: '腳踝、小腿、協調', en: 'Ankles, calves, coordination' },
      equip: { zh: '足球、6–8 個標誌盤', en: 'A football, 6–8 cones' }, dose: { zh: '4 趟 × 20 公尺', en: '4 runs × 20 m' },
      tags: { zh: ['球不離腳', '碰球之間抬頭'], en: ['Keep the ball close', 'Look up between touches'] },
      note: { zh: '小步 · 每步碰球 · 屈膝 · 抬頭', en: 'SHORT STEPS · TOUCH EVERY STEP · KNEES BENT · LOOK UP' },
      how: { zh: '球放在腳前，上身稍微前傾、膝蓋彎曲。用鞋帶或腳背外側輕推球，讓球只滾出半步到一步，幾乎每一步都碰到球。步伐要小、要快，球一直在控制範圍之內。兩次碰球之間抬頭看前方的隊友和對手，最後一下輕輕把球停住。',
        en: 'With the ball at your feet, lean a little forward and keep the knees bent. Push the ball gently with the laces or the outside of the foot so it rolls only half a step to a step ahead, touching it on almost every stride. Keep the steps short and quick so the ball is always within reach. Look up between touches to see team-mates and opponents, and use a soft last touch to slow the ball.' },
      mistakes: { zh: '一下踢太遠，球離開控制；步伐太大；一直盯著球不抬頭；身體太直、膝蓋沒彎。', en: 'Kicking the ball too far ahead and losing it; strides that are too long; staring at the ball the whole time; running upright with straight knees.' },
      practice: { zh: '把 6–8 個標誌盤排成一直線、間隔 1.5 公尺，用右腳、左腳、雙腳輪流繞行；再練「聽口令停球」：同伴喊停時一腳把球停住。', en: 'Set 6–8 cones in a line 1.5 m apart and weave through with the right foot, the left foot, then both; then dribble freely and stop the ball dead whenever a partner shouts "stop".' },
      use: { zh: '帶球讓你在沒有傳球路線時自己推進，或在狹小空間護住球。', en: 'Dribbling lets you carry the ball forward when there is no pass on, and keep it in tight spaces.' },
      bars: [['觸球', 'Touch', 92], ['敏捷', 'Agility', 88], ['視野', 'Vision', 82], ['速度', 'Speed', 80]] },

    { id: 'shot', n: 4, zh: '腳背抽射', py: 'Instep Drive', en: 'Instep Drive (Laces Shot)',
      type: { zh: '射門', en: 'Shooting' }, muscles: { zh: '大腿前側、髖屈肌、核心', en: 'Quadriceps, hip flexors, core' },
      equip: { zh: '足球、球門', en: 'Footballs, a goal' }, dose: { zh: '3 組 × 8 次射門', en: '3 sets × 8 shots' },
      tags: { zh: ['力量最大的踢法', '腳尖朝下'], en: ['The most powerful kick', 'Toes pointed down'] },
      note: { zh: '支撐腳在球旁 · 腳尖朝下 · 鞋帶踢球 · 不要後仰', en: 'PLANT BESIDE · TOES DOWN · STRIKE WITH THE LACES · STAY OVER IT' },
      how: { zh: '斜著助跑，最後一步稍微加大。支撐腳踏在球旁邊，腳尖指向目標，膝蓋微彎；踢球腳往後高高擺起，另一手打開保持平衡。踢球時腳尖往下、腳踝鎖緊，用鞋帶部位踢球的中間，膝蓋在球的上方。踢完腳順勢往前送出，上身保持在球的上方，然後用踢球腳落地。',
        en: 'Run in at a slight angle and make the last stride a little longer. Plant the standing foot beside the ball, toes pointing at the target and knee soft; swing the kicking leg back high, with the opposite arm out for balance. Point the toes down, lock the ankle and strike the middle of the ball with the laces, knee over the ball. Follow through towards the target with your body still over the ball, and land on the kicking foot.' },
      mistakes: { zh: '上身後仰，球飛過球門；用腳尖踢；支撐腳離球太遠；腳踝放鬆；只顧用力不看準。', en: 'Leaning back so the ball flies over the bar; toe-poking; planting the standing foot too far from the ball; a loose ankle; going for power and forgetting to aim.' },
      practice: { zh: '先把球放定，從兩三步助跑射向球門的一角；熟練後改成同伴把球滾給你再射門。每組 8 次，左右腳都練。', en: 'Start with the ball still and a two- or three-step run-up, aiming at one corner of the goal; then shoot from balls a partner rolls to you. Sets of 8, with both feet.' },
      use: { zh: '腳背抽射是禁區外遠射和大力射門最常用的踢法。', en: 'The instep drive is the main way to strike the ball hard, from long range or close in.' },
      bars: [['力量', 'Power', 92], ['技術', 'Technique', 88], ['準確度', 'Accuracy', 82], ['平衡', 'Balance', 85]] },

    { id: 'header', n: 5, zh: '頭球（成人）', py: 'Heading', en: 'Heading (Adults)',
      type: { zh: '頭球', en: 'Heading' }, muscles: { zh: '頸部、核心、背部', en: 'Neck, core, back' },
      equip: { zh: '足球（可先用較軟、較輕的球）', en: 'A football (start with a softer, lighter ball)' }, dose: { zh: '每次練習最多 10 次頭球', en: 'No more than 10 headers in a session' },
      tags: { zh: ['只限成人練習', '用前額，不用頭頂'], en: ['Adults only', 'Forehead, never the top of the head'] },
      note: { zh: '眼睛睜開 · 下巴收緊 · 前額擊球 · 用身體發力', en: 'EYES OPEN · CHIN TUCKED · FOREHEAD · POWER FROM THE BODY' },
      how: { zh: '前後腳站穩，眼睛一直看著來球。球快到時從髖部稍微向後仰，雙臂抬起保持平衡，雙腳都在地上。接著上身向前擺，用前額髮際處去撞球，而不是等球撞你：眼睛睜開、下巴收緊、嘴巴閉上，頸部固定，讓身體帶著頭把球送出。',
        en: 'Stand with the feet staggered and keep watching the ball. As it arrives, lean back a little from the hips with the arms up for balance and both feet on the ground. Then swing the upper body forwards and attack the ball with the forehead at the hairline, rather than letting the ball hit you: eyes open, chin tucked, mouth shut and neck firm, so the body drives the ball on.' },
      mistakes: { zh: '閉眼；用頭頂碰球；只動脖子不動身體；嘴巴張開；手肘向外撞到對手。', en: 'Closing the eyes; letting the ball land on the top of the head; nodding with the neck instead of using the body; an open mouth; flailing elbows that hit an opponent.' },
      practice: { zh: '成人先用較軟的球：自己手拋球、雙腳站定頂回手中，10 次即可；熟練後由同伴下手輕拋。練習量要少，多練技術不多練次數。', en: 'Adults should start with a soft ball: toss it up yourself and head it back into your hands with both feet planted, 10 times at most; later a partner throws gently underarm. Keep the numbers low — practise the technique, not the count.' },
      use: { zh: '頭球用來清除高球、爭奪長傳，也能在角球和傳中時得分。', en: 'Headers clear high balls, win long passes and score from corners and crosses.' },
      bars: [['時機', 'Timing', 90], ['勇氣', 'Courage', 85], ['核心', 'Core', 82], ['頸部穩定', 'Neck control', 80]] },

    { id: 'goalkeeper', n: 6, zh: '守門員：準備姿勢與低球', py: 'Goalkeeping', en: 'Goalkeeping: Low Save',
      type: { zh: '守門', en: 'Goalkeeping' }, muscles: { zh: '大腿、核心、雙手', en: 'Thighs, core, hands' },
      equip: { zh: '足球、守門員手套', en: 'Footballs, goalkeeper gloves' }, dose: { zh: '3 組 × 10 球', en: '3 sets × 10 saves' },
      tags: { zh: ['身體擋在球後面', '小指靠攏接低球'], en: ['Body behind the ball', 'Little fingers together for low balls'] },
      note: { zh: '屈膝 · 前腳掌 · 雙手在前 · 身體在球後', en: 'KNEES BENT · ON YOUR TOES · HANDS READY · BODY BEHIND THE BALL' },
      how: { zh: '準備姿勢：雙腳與肩同寬、屈膝，重心在前腳掌，上身稍微前傾，雙手放在腰前、掌心朝前。對手射門的一刻站定、保持平衡。接貼地的低球時，雙腳併攏放在球的正後方，彎腰屈膝，雙手放低、小指靠攏、掌心對著球，讓球滾進雙手，身體在後面當第二道牆；再把球撈起抱在胸前。',
        en: 'Ready stance: feet shoulder-width apart, knees bent, weight on the balls of the feet, chest slightly forward, hands out at waist height with the palms facing forward. Be set and balanced at the moment the shot is struck. For a ball along the ground, put the feet close together right behind its line, bend down with the hands low, little fingers together and palms to the ball, and let it roll into the hands with your body behind as a second barrier; then scoop it up and hug it to the chest.' },
      mistakes: { zh: '射門時還在移動、腳跟著地；雙腳分太開，球從胯下穿過；用腳去擋可以用手接的球；接到球後沒抱緊。', en: 'Still moving or flat on the heels when the shot is struck; feet too far apart so the ball goes through the legs; using the feet for a ball you could catch; not securing the ball to the chest.' },
      practice: { zh: '同伴在 6–8 公尺外把球踢或滾向你，先練正面低球的撈接，再加左右各一步移動後接球；每組 10 球。', en: 'A partner rolls or passes balls at you from 6–8 m; scoop the ones straight at you first, then take a step left or right before each save — sets of 10.' },
      use: { zh: '守門員是唯一能在自己罰球區內用手的球員；穩定接好每一顆球比華麗的飛撲更重要。', en: 'The goalkeeper is the only player who may handle the ball, inside their own penalty area; catching the routine save every time matters more than spectacular dives.' },
      bars: [['反應', 'Reaction', 90], ['手感', 'Handling', 90], ['站位', 'Positioning', 88], ['勇氣', 'Courage', 82]] }
  ];

  /* goal positions in figure units: the shot lesson's goal (on the right), the goalkeeper lesson's goal (behind, on the left) */
  w.FOOTBALL = { LIST: LIST, makeClip: makeClip, GOAL_X: 470, GOAL_X_KEEPER: 80 };
})(window);
