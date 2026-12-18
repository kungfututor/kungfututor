/* Flag football — 5 lessons: receiver stance, a route cut (the hitch), the quarterback throw, the hands catch and the flag pull.
 * Side view of a right-handed player moving towards +x (in the catch lesson the ball comes from the quarterback on the right).
 * Simplifications: in the route lesson the turn back to the quarterback is shown by squeezing the figure through a turn
 * (`face` 1 → -1); a real hitch is run upfield and the receiver turns to the inside. In the flag pull the ball carrier
 * (grey, drawn from its own pose keys) runs straight at the defender; in a game they usually try to run past to one side,
 * and the defender pulls the flag on the near hip.
 * The ball is an oval football (28 cm long, about 17 cm across: 14.7 × 9 figure units of half-axis, 0.0095 m per unit):
 * `bx`/`bh` = centre and height in figure units when free, `ba` = the angle of its long axis (limb convention: 90 = level),
 * `bn` = held in the near hand, `b2` = held between both hands, `bv` = shown (frames that leave out `bx`/`bh` keep the
 * last free position). Flags hang from each player's belt at the hip;
 * `fp` = the ball carrier's flag is in the defender's near hand. Partner keys: `ox` = hip x, `pg` = running stride blend,
 * `ps` = blend to standing, `pv` = shown. Our own wording of widely taught technique; the rules follow IFAF flag football.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, KF = w.KTFigure, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function legs(n, f) { return { tu: n[0], tl: n[1], bu: f[0], bl: f[1] }; }
  function arms(n, f) { return { su: n[0], sl: n[1], fu: f[0], fl: f[1] }; }
  function two(a) { return { su: a[0], sl: a[1], fu: a[0] - 4, fl: a[1] + 4 }; }          // both hands together
  function hold(fr, d) { var last = fr[fr.length - 1]; fr.push({ d: d || 40, p: m(last.p) }); return fr; }  // calm held end, then cut to the start

  var BALL = { rx: 14.7, ry: 9 };
  var STAND = m({ t: 4, h: 0 }, legs([4, -4], [-4, -6]), arms([8, 14], [-8, -2]));
  /* two-point receiver stance: near (right) foot back on the ball of the foot, far foot forward, weight forward */
  var STANCE = m({ t: 30, h: -24 }, legs([-18, -36], [24, 12]), arms([30, 110], [36, 116]));
  var RUN_A = m({ t: 20, h: -8 }, legs([36, -8], [-24, -46]), arms([-40, 10], [50, 110]));   // near leg forward, far arm forward
  var RUN_B = m({ t: 20, h: -8 }, legs([-24, -46], [36, -8]), arms([50, 110], [-40, 10]));

  /* ---------- 1. receiver stance and release ---------- */
  function stanceClip() {
    return hold([{ d: 400, p: m(STAND, { x: 140 }), c: cap('站在開球線後，面向前方', 'Line up just behind the line of scrimmage, facing downfield') },
      { d: 420, p: m(STANCE, { x: 140 }), c: cap('雙腳前後站開約肩寬，前腳在前、後腳用前腳掌點地；屈膝、上身前傾，雙手放在胸前', 'Feet staggered about shoulder-width, front foot forward and the back foot on its ball; knees bent, chest forward, hands up by the chest') },
      { d: 500, p: m(STANCE, { x: 140, h: -26 }), c: cap('重心大多在前腳，身體完全靜止，眼睛看著球', 'Most of the weight on the front foot, completely still, eyes on the ball') },
      { d: 220, p: m(RUN_A, { x: 168, t: 34, h: -18 }), c: cap('開球瞬間前腳蹬地，後腳向前跨出，身體保持低', 'On the snap, push off the front foot and drive the back foot forwards, staying low') },
      { d: 220, p: m(RUN_B, { x: 206, t: 28, h: -12 }), c: cap('雙臂用力前後擺動，步幅逐漸加大', 'Pump the arms hard and let the strides lengthen') },
      { d: 260, p: m(RUN_A, { x: 240, t: 18 }), c: cap('身體慢慢抬高到衝刺姿勢', 'Rise gradually into a full sprint') },
      { d: 700, p: m(STAND, { x: 262, t: 6 }), c: cap('減速站穩（練習時回到開球線再做一次）', 'Slow down and settle (in practice, walk back to the line and go again)') }]);
  }

  /* ---------- 2. route cut: the hitch (run, stop, turn back to the quarterback) ---------- */
  function routeClip() {
    var TURNED = m({ face: -1, t: 16, h: -10 }, legs([16, -14], [12, -18]), arms([60, 130], [56, 134]));
    return hold([{ d: 360, p: m(STANCE, { x: 60 }), c: cap('接球員站姿', 'Receiver stance') },
      { d: 240, p: m(RUN_A, { x: 110, t: 28, h: -14 }), c: cap('全速往前跑，讓防守員以為你要跑深', 'Sprint straight upfield so the defender thinks you are going deep') },
      { d: 240, p: m(RUN_B, { x: 160 }), c: cap('保持速度，不要提早減速', 'Keep the speed — do not slow down early') },
      { d: 220, p: m({ x: 196, t: 12, h: -8 }, legs([34, -6], [-18, -40]), arms([30, 70], [10, 40])), c: cap('最後幾步縮小步幅、降低重心', 'Shorten the last few steps and sink the hips') },
      { d: 200, p: m({ x: 204, t: 8, h: -8 }, legs([28, -18], [-8, -36]), arms([30, 70], [20, 60])), c: cap('前腳用力踩地「煞車」，膝蓋彎曲', 'Plant the front foot hard to brake, knees bent') },
      { d: 300, p: m(TURNED, { x: 202 }), c: cap('轉身面向四分衛，雙手舉起給出目標', 'Turn back to face the quarterback and show the hands as a target') },
      { d: 700, p: m(TURNED, { x: 202, h: -6 }), c: cap('站穩、雙手在胸前準備接球', 'Settle, hands up in front of the chest, ready for the ball') }]);
  }

  /* ---------- 3. quarterback throw (spiral, high elbow) ---------- */
  function throwClip() {
    return hold([{ d: 460, p: m({ x: 140, t: 4, h: -2, b2: 1, ba: 90, bv: 1 }, legs([-8, -10], [14, 6]), arms([22, 128], [30, 120])), c: cap('側身、前肩對準目標；雙手持球在胸前，手指按在縫線上', 'Side-on, front shoulder pointing at the target; ball at the chest in both hands, fingers on the laces') },
      { d: 340, p: m({ x: 146, t: 0, h: -2, face: 0.8, bn: 1, ba: 110, bv: 1 }, legs([-16, -22], [36, 12]), arms([-94, 176], [90, 92])), c: cap('前腳朝目標跨一小步，球拉到耳朵旁，手肘高於肩膀', 'Short step at the target with the front foot; bring the ball up by the ear with the elbow above the shoulder') },
      { d: 160, p: m({ x: 160, t: 20, h: -6, face: 1, bn: 1, ba: 100, bv: 1 }, legs([-26, -46], [30, 6]), arms([150, 116], [24, 140])), c: cap('髖部先轉，手肘帶動，在頭的前上方出手；食指最後離球，讓球旋轉', 'Hips turn first, the elbow leads and the ball leaves high in front of the head; the index finger is last off the ball, spinning it') },
      { d: 300, p: m({ x: 168, t: 30, h: -8, bx: 420, bh: 200, ba: 100, bv: 1 }, legs([-34, -60], [26, 0]), arms([40, 44], [-10, 30])), c: cap('手臂順勢往下收到對側髖部，拇指朝下', 'Follow through down towards the opposite hip, thumb pointing down') },
      { d: 700, p: m({ x: 168, t: 12, h: -4, bx: 560, bh: 180, ba: 100, bv: 0 }, legs([-24, -44], [20, 0]), arms([10, 20], [-6, 0])), c: cap('身體站穩，看著球飛向接球員', 'Settle and watch the ball to the receiver') }]);
  }

  /* ---------- 4. hands catch (thumbs together for a ball above the chest) ---------- */
  function catchClip() {
    return hold([{ d: 420, p: m({ x: 160, t: 8, h: -10, bx: 470, bh: 220, ba: 80, bv: 1 }, legs([10, -6], [-8, -14]), arms([20, 40], [10, 30])), c: cap('看著球從四分衛手中飛出', 'Watch the ball all the way from the quarterback\'s hand') },
      { d: 360, p: m({ x: 160, t: 6, h: -6, bx: 330, bh: 192, ba: 84, bv: 1 }, legs([10, -6], [-8, -14]), two([120, 140])), c: cap('胸部以上的球：雙手伸到身前，拇指和食指靠攏成「菱形」', 'Ball above the chest: reach out in front, thumbs and index fingers together in a diamond') },
      { d: 200, p: m({ x: 160, t: 6, h: -6, b2: 1, ba: 90, bv: 1 }, legs([10, -6], [-8, -14]), two([116, 136])), c: cap('用手指接球，不用胸口；眼睛看球進手', 'Catch with the fingers, not the chest; watch the ball into the hands') },
      { d: 300, p: m({ x: 160, t: 8, h: -8, b2: 1, ba: 90, bv: 1 }, legs([12, -8], [-8, -16]), two([10, 130])), c: cap('雙手順勢收回，把球帶到胸前', 'Give with the hands and bring the ball in to the chest') },
      { d: 700, p: m({ x: 160, t: 8, h: -4, bn: 1, ba: 150, bv: 1 }, legs([12, -8], [-8, -16]), arms([4, 116], [10, 40])), c: cap('把球夾在手臂和胸口之間護好（腰部以下的球改成小指靠攏）', 'Tuck the ball high and tight between arm and chest (for a ball below the waist, put the little fingers together instead)') }]);
  }

  /* ---------- 5. flag pull (the "tackle") ---------- */
  function pullClip() {
    var BREAK = m({ t: 32, h: -22 }, legs([34, -14], [-22, -32]), arms([40, 70], [30, 60]));
    var REACH = m({ x: 166, t: 45, h: -30, ox: 256, pg: 0, ps: 0.4, pv: 1 }, legs([50, -10], [-36, -46]), arms([56, 60], [-20, 10]));
    var DONE = m({ x: 168, t: 6, h: -4, ox: 256, pg: 0, ps: 1, pv: 1, fp: 1 }, legs([8, -2], [-12, -16]), arms([160, 170], [-8, -2]));
    return hold([{ d: 300, p: m(RUN_A, { x: 80, ox: 420, pg: 0, pv: 1 }), c: cap('朝持球員跑過去', 'Run at the ball carrier') },
      { d: 300, p: m(RUN_B, { x: 120, ox: 362, pg: 1, pv: 1 }), c: cap('接近時改成小碎步，控制速度', 'Close in with short, quick steps to control your speed') },
      { d: 300, p: m(BREAK, { x: 150, ox: 312, pg: 0, pv: 1 }), c: cap('「煞車」降低重心：雙腳分開、屈膝、雙手在前', 'Break down: feet apart, knees bent, hips low, hands out in front') },
      { d: 260, p: m(BREAK, { x: 156, ox: 268, pg: 1, pv: 1, h: -20 }), c: cap('眼睛看對方的髖部，不看球也不看假動作', 'Eyes on the carrier\'s hips — not the ball, not the fakes') },
      { d: 200, p: m(REACH), c: cap('伸手抓住髖部的旗子，不要碰到身體或推人', 'Reach for the flag at the hip — no grabbing the body, no pushing') },
      { d: 700, p: DONE, c: cap('扯下旗子並高舉，讓裁判看到：這一球結束', 'Pull it off and hold it up for the official: the play is over') }]);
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
   * w = [near, far] wrist bend in degrees from the forearm line (plus = hand cocked back / fingers up, minus = hand snapped forward / down);
   * ft = [near, far] foot turned from flat to the shin (minus = toes pointed: a back foot or a foot in the air; 0 = flat on the floor);
   * hs = [near, far] hand shape. Every frame gets every key so values roll smoothly between frames. */
  var R_ = ['relaxed', 'relaxed'], O_ = ['open', 'open'], G_ = ['grip', 'grip'], C_ = ['claw', 'claw'];
  var DETAIL = {
    stance: { hs: [R_, O_, O_, R_, R_, R_, R_], w: [], ft: [[0, 0], [0, 0], [0, 0], [0, -25], [-25, 0], [0, -25], [0, 0]] },
    route: { hs: [O_, R_, R_, R_, R_, O_, O_], w: [0, 0, 0, 0, 0, [30, 30], [30, 30]], ft: [[0, 0], [0, -25], [-25, 0], [0, -20], [0, 0], [0, 0], [0, 0]] },
    throw: { hs: [G_, ['grip', 'point'], ['point', 'relaxed'], R_, R_], w: [[0, 0], [35, 0], [-30, 0], [-25, 0], [-10, 0]], ft: [[0, 0], [0, -15], [-25, 0], [-30, 0], [-25, 0]] },
    catch: { hs: [R_, C_, C_, G_, G_], w: [[0, 0], [25, 25], [25, 25], [10, 10], [0, 0]], ft: [] },
    pull: { hs: [R_, R_, O_, O_, ['claw', 'relaxed'], ['grip', 'relaxed']], w: [], ft: [[0, -25], [-25, 0], [0, 0], [0, 0], [0, -20], [0, 0]] }
  };
  function dress(id, F) {
    var T = DETAIL[id] || {}, n = F.length;
    F.forEach(function (fr, i) {
      var p = fr.p, j = i === n - 1 ? i - 1 : i, hs = (T.hs && T.hs[j]) || R_, w = (T.w && T.w[j]) || [0, 0], d = (T.ft && T.ft[j]) || [0, 0];
      p.hsN = hs[0]; p.hsF = hs[1]; p.wN = w[0]; p.wF = w[1];
      p.ftN = (p.tl || 0) + 90 + d[0]; p.ftF = (p.bl || 0) + 90 + d[1];
    });
    return F;
  }
  function clips(id) {
    return dress(id, id === 'stance' ? stanceClip() : id === 'route' ? routeClip() : id === 'throw' ? throwClip() : id === 'catch' ? catchClip() : pullClip());
  }

  /* the oval football, long axis along `ba` */
  function ballSvg(c, ba, sc) {
    var rx = BALL.rx * sc, ry = BALL.ry * sc, rot = 90 - ba, f1 = function (v) { return Math.round(v * 10) / 10; };
    return '<g transform="translate(' + f1(c.x) + ',' + f1(c.y) + ') rotate(' + f1(rot) + ')">' +
      '<ellipse cx="0" cy="0" rx="' + f1(rx) + '" ry="' + f1(ry) + '" fill="#8A4B22" stroke="#3E200C" stroke-width="1.2"/>' +
      '<line x1="' + f1(-rx * 0.32) + '" y1="' + f1(-ry * 0.5) + '" x2="' + f1(rx * 0.32) + '" y2="' + f1(-ry * 0.5) + '" stroke="#FFFFFF" stroke-width="1.1"/>' +
      [-0.2, 0, 0.2].map(function (k) { return '<line x1="' + f1(rx * k) + '" y1="' + f1(-ry * 0.68) + '" x2="' + f1(rx * k) + '" y2="' + f1(-ry * 0.32) + '" stroke="#FFFFFF" stroke-width="0.9"/>'; }).join('') +
      '</g>';
  }
  function flagSvg(top, sc, col) {
    return S.line(top, { x: top.x + 1.5 * sc, y: top.y + 22 * sc }, col, 4 * sc + 1.2, ' stroke-linecap="butt"');
  }

  /* the ball carrier in the flag-pull lesson: a grey figure facing -x, running (blend of two strides) or standing */
  var P_A = m({ t: 12, h: -4 }, legs([30, -20], [-20, -60]), arms([10, 120], [40, 100]));
  var P_B = m({ t: 12, h: -4 }, legs([-20, -60], [30, -20]), arms([10, 120], [-30, 30]));
  var P_S = m({ t: 4, h: 0 }, legs([4, -4], [-4, -6]), arms([10, 120], [-6, 0]));
  function partnerPose(p) {
    var g = Math.max(0, Math.min(1, p.pg || 0)), s = Math.max(0, Math.min(1, p.ps || 0)), q = { x: p.ox, face: -1, lift: 0, s: 0 };
    ['t', 'h', 'su', 'sl', 'fu', 'fl', 'tu', 'tl', 'bu', 'bl'].forEach(function (k) {
      var run = P_A[k] + (P_B[k] - P_A[k]) * g;
      q[k] = run + (P_S[k] - run) * s;
    });
    return q;
  }
  function figSvg(J, sc) {
    var wd = 7.5 * sc, ink = '#5D6475', far = '#B4B8C2', out = '';
    out += S.poly([J.hipF, J.kF, J.aF, J.tF], far, wd) + S.poly([J.shF, J.eF, J.hF], far, wd);
    out += S.poly([J.hipN, J.kN, J.aN, J.tN], ink, wd) + S.poly([J.hip, J.sh], ink, wd) + S.poly([J.shN, J.eN, J.hN], ink, wd);
    out += S.circle(J.head, 11 * sc, '#FFFFFF', ink, Math.max(2.5, 3.6 * sc));
    return out;
  }

  function makeClip(s, view, level, lang) {
    var F = fillBall(clips(s.id)), id = s.id, cx = 210, scale = id === 'pull' ? 0.64 : id === 'route' ? 0.66 : 0.7;
    return {
      scale: scale, base: { x: 150, face: 1, lift: 0, bv: 0, bx: 0, bh: 0, bn: 0, bf: 0, b2: 0, bft: 0, bat: 0, ba: 90, ox: 600, pg: 0, ps: 0, pv: 0, fp: 0 },
      cx: cx, ground: false, advance: 0, labelAt: [300, 34], still: 0.3, frames: F,
      props: function (J, c) {
        var sc = c.scale, gy = c.gy, back = '', fr = '', p = c.pose;
        var sx = function (x) { return cx + (x - cx) * sc; }, sh = function (h) { return gy - h * sc; };
        back += S.line({ x: 0, y: gy }, { x: 420, y: gy }, C.ink, 2.5, ' stroke-linecap="butt"');      // the field
        if (id === 'stance' || id === 'route') {                                                          // line of scrimmage
          var lx = sx(id === 'stance' ? 172 : 92);
          back += S.line({ x: lx - 9, y: gy - 0.2 }, { x: lx + 9, y: gy - 0.2 }, '#FFFFFF', 2);
        }
        back += flagSvg(J.hip, sc, '#2563EB');                                                            // own flag, behind the body
        if (id === 'pull' && (p.pv || 0) > 0.5) {
          var PJ = KF.solve(partnerPose(p), { groundY: gy, scale: sc, cx: cx });
          back += figSvg(PJ, sc);
          back += ballSvg({ x: PJ.hN.x - 2 * sc, y: PJ.hN.y - 3 * sc }, 140, sc);                        // tucked under the carrier's arm
          if ((p.fp || 0) < 0.5) back += flagSvg(PJ.hip, sc, '#D92D20');
          else fr += flagSvg({ x: J.hN.x, y: J.hN.y }, sc, '#D92D20');                                  // the pulled flag, held up
        }
        if ((p.bv || 0) > 0.5) {
          var cl = function (v) { return Math.max(0, Math.min(1, v || 0)); };
          var bn = cl(p.bn), b2 = cl(p.b2), ab = Math.max(0, 1 - bn - b2);
          var free = { x: sx(p.bx), y: sh(p.bh) };
          var hand = { x: J.hN.x, y: J.hN.y - 2 * sc };
          var hm = S.mid(J.hN, J.hF), both = { x: hm.x + 4 * sc, y: hm.y };
          var ball = { x: free.x * ab + hand.x * bn + both.x * b2, y: free.y * ab + hand.y * bn + both.y * b2 };
          fr += ballSvg(ball, typeof p.ba === 'number' ? p.ba : 90, sc);
        }
        return { back: back, front: fr, hud: '' };
      }
    };
  }

  /* ---------- the five lessons ---------- */
  var LIST = [
    { id: 'stance', n: 1, zh: '接球員站姿與起步', py: 'Receiver Stance', en: 'Receiver Stance and Release',
      type: { zh: '進攻 · 基礎', en: 'Offence · basics' }, muscles: { zh: '大腿、小腿、爆發力', en: 'Thighs, calves, explosive power' },
      equip: { zh: '腰旗帶', en: 'A flag belt' }, dose: { zh: '3 組 × 6 次 10 公尺起步', en: '3 sets × 6 starts over 10 m' },
      tags: { zh: ['每一球的起點', '身體靜止再出發'], en: ['Where every play starts', 'Be still, then explode'] },
      note: { zh: '前後腳 · 屈膝 · 重心在前 · 低身起步', en: 'STAGGERED FEET · KNEES BENT · WEIGHT FORWARD · STAY LOW' },
      how: { zh: '站在開球線後，雙腳前後分開約肩寬：前腳在前、腳尖朝前，後腳用前腳掌點地。屈膝、上身前傾，重心大多放在前腳，雙手放在胸前，身體完全靜止，眼睛看著球。開球的瞬間前腳用力蹬地、後腳向前跨出，頭和肩保持低，雙臂用力擺動，前幾步之後才慢慢抬起身體進入衝刺。',
        en: 'Line up just behind the line of scrimmage with the feet staggered about shoulder-width apart: front foot pointing straight ahead, back foot on its ball. Bend the knees, lean the chest forward with most of the weight on the front foot, hands up by the chest, and be completely still with your eyes on the ball. On the snap, push hard off the front foot and drive the back foot forwards, keeping the head and shoulders low and pumping the arms; only rise into a full sprint after the first few strides.' },
      mistakes: { zh: '站得太直；重心放在後腳，起步要先往後晃；開球前身體亂動；第一步跨太大、身體立刻抬起。', en: 'Standing too tall; weight on the back foot, so you rock backwards before you go; moving before the snap; an over-long first step that pops you upright.' },
      practice: { zh: '同伴喊「開球」或拍手，你從站姿起步衝 10 公尺；3 組 × 6 次，每次之間走回起點休息。', en: 'A partner calls "hike" or claps and you burst 10 m from the stance — 3 sets of 6, walking back to rest between.' },
      use: { zh: '起步快一步，就能甩開防守員，給四分衛一個空檔的目標。', en: 'A quick release wins you a step on the defender and gives the quarterback an open target.' },
      bars: [['爆發力', 'Explosiveness', 92], ['反應', 'Reaction', 88], ['平衡', 'Balance', 85], ['速度', 'Speed', 85]] },

    { id: 'route', n: 2, zh: '跑路線：急停轉身', py: 'Route Cut', en: 'Route Cut: the Hitch',
      type: { zh: '進攻 · 跑路線', en: 'Offence · route running' }, muscles: { zh: '大腿、臀部、膝蓋穩定', en: 'Thighs, glutes, knee control' },
      equip: { zh: '腰旗帶、標誌盤', en: 'A flag belt, cones' }, dose: { zh: '3 組 × 6 次', en: '3 sets × 6 routes' },
      tags: { zh: ['煞車要快', '轉身給目標'], en: ['Stop fast', 'Turn and give a target'] },
      note: { zh: '全速 · 縮小步幅 · 降低重心 · 轉身舉手', en: 'FULL SPEED · SHORTEN · SINK THE HIPS · TURN, HANDS UP' },
      how: { zh: '「急停轉身」（hitch）是最簡單的路線之一。從站姿全速往前跑大約 5 碼，讓防守員以為你要跑深。最後幾步縮小步幅、降低重心，前腳用力踩地「煞車」，膝蓋彎曲。接著轉身面向四分衛，雙手舉在胸前給出目標，準備接球。',
        en: 'The hitch is one of the simplest routes. From the stance, sprint straight upfield for about 5 yards so the defender thinks you are going deep. Shorten the last few steps and sink the hips, plant the front foot hard to brake with the knees bent, then turn back to face the quarterback and show both hands in front of the chest as a target.' },
      mistakes: { zh: '跑得太慢，防守員看穿路線；直著身體煞車，停不下來；轉身太慢；轉身後雙手垂在身旁。', en: 'Jogging, so the defender reads the route; braking tall so you cannot stop; turning slowly; hands down by your sides after the turn.' },
      practice: { zh: '在 5 碼處放一個標誌盤，全速跑到標誌盤急停轉身，同伴在轉身的一刻把球丟給你；3 組 × 6 次。', en: 'Put a cone at 5 yards, sprint to it, stop and turn; a partner throws as you come round — 3 sets of 6.' },
      use: { zh: '當防守員退得很深時，急停轉身能穩定拿到短碼數。', en: 'When the defender plays deep, the hitch is a reliable way to gain short yards.' },
      bars: [['急停', 'Stopping', 92], ['平衡', 'Balance', 88], ['速度', 'Speed', 85], ['默契', 'Timing with the QB', 82]] },

    { id: 'throw', n: 3, zh: '四分衛傳球', py: 'QB Throw', en: 'Quarterback Throw',
      type: { zh: '進攻 · 傳球', en: 'Offence · passing' }, muscles: { zh: '髖部轉體、肩膀、手臂', en: 'Hip rotation, shoulder, arm' },
      equip: { zh: '美式足球', en: 'A football' }, dose: { zh: '3 組 × 10 次', en: '3 sets × 10 throws' },
      tags: { zh: ['手肘高於肩', '讓球旋轉'], en: ['Elbow above the shoulder', 'Throw a spiral'] },
      note: { zh: '側身 · 球到耳旁 · 手肘高 · 食指最後離球', en: 'SIDE-ON · BALL BY THE EAR · HIGH ELBOW · INDEX FINGER LAST' },
      how: { zh: '側身站好，前肩對準目標，雙手持球在胸前，手指（無名指和小指）按在縫線上。前腳朝目標跨一小步，同時把球拉到耳朵旁，手肘高於肩膀，另一手指向目標。髖部先轉、肩膀跟上，手肘帶動手臂，在頭的前上方出手；手腕往下壓、食指最後離球，球就會螺旋飛出。手臂順勢收到對側髖部，拇指朝下。',
        en: 'Stand side-on with the front shoulder pointing at the target and the ball in both hands at the chest, the ring and little fingers across the laces. Take a short step at the target with the front foot as you bring the ball up beside the ear, elbow above the shoulder, the other arm pointing at the target. Turn the hips, then the shoulders, let the elbow lead and release the ball high in front of the head; snap the wrist down so the index finger is the last thing to touch the ball and it spins away in a spiral. Follow through towards the opposite hip with the thumb pointing down.' },
      mistakes: { zh: '手肘低於肩膀（像推鉛球）；只用手臂不轉髖；跨步太大或沒跨步；出手點在頭的後面；球握在手掌心。', en: 'An elbow below the shoulder (a shot-put push); arm only, no hip turn; a stride that is too long or missing; releasing behind the head; holding the ball in the palm.' },
      practice: { zh: '先單膝跪地練上半身動作，對同伴丟 10 次；再站起來加上跨步。專注在旋轉，距離慢慢加長。', en: 'Kneel on one knee and throw 10 to a partner to groove the upper body, then stand and add the step. Work on the spiral first and add distance slowly.' },
      use: { zh: '傳球是腰旗美式足球推進的主要方式；四分衛的準度決定整個進攻。', en: 'Passing is the main way a flag football team moves the ball, and the quarterback\'s accuracy drives the whole offence.' },
      bars: [['準確度', 'Accuracy', 92], ['協調', 'Coordination', 90], ['轉體', 'Rotation', 86], ['力量', 'Arm strength', 78]] },

    { id: 'catch', n: 4, zh: '雙手接球', py: 'Hands Catch', en: 'Hands Catch',
      type: { zh: '進攻 · 接球', en: 'Offence · catching' }, muscles: { zh: '手指、手眼協調', en: 'Fingers, hand-eye coordination' },
      equip: { zh: '美式足球', en: 'A football' }, dose: { zh: '3 組 × 15 球', en: '3 sets × 15 catches' },
      tags: { zh: ['用手不用胸', '胸以上拇指靠攏'], en: ['Hands, not chest', 'Thumbs together above the chest'] },
      note: { zh: '看球進手 · 拇指靠攏 · 手指接球 · 夾緊', en: 'WATCH IT IN · THUMBS TOGETHER · FINGERS · TUCK IT' },
      how: { zh: '眼睛從四分衛出手就一直看著球。胸部以上的球：雙手伸到身前，拇指和食指靠攏成一個「菱形」；腰部以下的球：小指靠攏、掌心朝上。用手指把球接住，而不是讓球撞到胸口，眼睛看著球進到手裡。接到後雙手順勢收回，把球夾在手臂和胸口之間護好，再開始跑。',
        en: 'Watch the ball from the moment it leaves the quarterback\'s hand. For a ball above the chest, reach out in front with the thumbs and index fingers together in a diamond; for a ball below the waist, put the little fingers together with the palms up. Catch it in the fingers rather than letting it hit your chest, watching it right into the hands. Then give with the hands, bring the ball in and tuck it high and tight between arm and chest before you run.' },
      mistakes: { zh: '用胸口接球，球彈出去；接球前就轉頭看防守員；雙手太晚伸出；手掌僵硬；接到球沒護好就跑。', en: 'Trapping the ball against the chest so it bounces out; looking at the defender before the catch; reaching too late; stiff hands; running before the ball is secured.' },
      practice: { zh: '同伴在 5 公尺外丟球，你喊出「拇指」或「小指」再接；每組 15 球，高低球混合，慢慢拉遠距離。', en: 'A partner throws from 5 m and you call "thumbs" or "pinkies" before each catch — sets of 15, mixing high and low balls and moving further apart.' },
      use: { zh: '接得穩，四分衛才敢傳；一次掉球就可能失去一次進攻機會。', en: 'Sure hands give the quarterback confidence; one drop can cost your team a down.' },
      bars: [['手眼協調', 'Hand-eye', 92], ['專注', 'Focus', 90], ['手感', 'Soft hands', 88], ['反應', 'Reaction', 82]] },

    { id: 'pull', n: 5, zh: '扯旗（防守）', py: 'Flag Pull', en: 'Flag Pull (the Tackle)',
      type: { zh: '防守', en: 'Defence' }, muscles: { zh: '大腿、臀部、反應', en: 'Thighs, glutes, reaction' },
      equip: { zh: '腰旗帶', en: 'Flag belts' }, dose: { zh: '3 組 × 8 次', en: '3 sets × 8 pulls' },
      tags: { zh: ['扯旗等於擒抱', '沒有身體碰撞'], en: ['A flag pull is the tackle', 'No contact'] },
      note: { zh: '小碎步 · 降低重心 · 看髖部 · 扯旗高舉', en: 'SHORT STEPS · BREAK DOWN · EYES ON THE HIPS · PULL AND SHOW' },
      how: { zh: '腰旗美式足球不擒抱：扯下持球員的旗子，這一球就結束。朝持球員跑過去，接近時改成小碎步控制速度，然後「煞車」：雙腳分開、屈膝、降低重心，雙手放在身前。眼睛看對方的髖部，因為頭和肩膀可以做假動作，髖部不會。對方經過時伸手抓住髖部的旗子用力扯下，不要碰撞或推人，扯下後把旗子高舉讓裁判看到。',
        en: 'There is no tackling in flag football: pull the ball carrier\'s flag and the play is over. Run at the carrier, then close in with short, quick steps to control your speed and break down — feet apart, knees bent, hips low, hands out in front. Watch the carrier\'s hips, because the head and shoulders can fake but the hips cannot. As they come by, reach for the flag at the hip and rip it off without bumping, holding or pushing, then hold it up so the official can see it.' },
      mistakes: { zh: '全速衝過去，被一個假動作晃過；站得太直；看著球或對方的頭；伸手去抓衣服或身體；撲過去而不是站穩。', en: 'Arriving at full speed and being beaten by one fake; standing tall; watching the ball or the head; grabbing the shirt or body; diving instead of staying on your feet.' },
      practice: { zh: '兩人一組在 5 公尺寬的通道內，一人持球往前跑、做一次轉向，另一人煞車後扯旗；3 組 × 8 次，輪流攻守。', en: 'In pairs inside a 5 m wide lane: one runs with the ball and makes one cut, the other breaks down and pulls the flag — 3 sets of 8, swapping roles.' },
      use: { zh: '扯旗是唯一的「擒抱」；能穩定扯旗的防守員能讓對方的短傳只得到很少的碼數。', en: 'The flag pull is the only tackle there is; a defender who pulls flags reliably keeps short passes to short gains.' },
      bars: [['反應', 'Reaction', 92], ['敏捷', 'Agility', 90], ['平衡', 'Balance', 86], ['專注', 'Focus', 84]] }
  ];

  w.FLAGFOOTBALL = { LIST: LIST, makeClip: makeClip };
})(window);
