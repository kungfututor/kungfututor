/* Gymnastics floor basics — 10 foundations of artistic gymnastics: hollow hold, candlestick,
 * forward roll, backward roll, handstand, bridge, straight jump, tuck jump, L-sit and pike stretch.
 * Side view, absolute positions (hip x/y + hand/foot targets) so hands, feet, back and head sit exactly
 * on the mat. Our own wording of widely taught gymnastics fundamentals.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  var sin = function (a) { return Math.sin(a * D2R); }, cos = function (a) { return Math.cos(a * D2R); };

  // body (lesson units ≈ cm): torso 58 (hip → shoulders), thigh 44, shin 44, upper arm 30, forearm 28, head radius 11.
  // The mat top is y 214 (KTFigure groundY): a wrist or ankle on it sits at GA, a hip or shoulder lying on it at LY,
  // a head resting on it has its centre at HY. Head tilt h: lying on the back, + lifts the head; upside down (torso
  // angle 180), +90 lays the head flat on the far side (the candlestick, the rolls).
  var GA = 211, LY = 209, HY = 203, X = 190;
  function P(o) { return m({ h: 0, kbN: 1, kbF: 1, ftN: 90, ftF: 90 }, o); }
  // two-joint chain from a to b with lengths L1, L2: the middle joint on the side `side` (+1 = to the left of a→b)
  function mid(a, b, L1, L2, side) {
    var dx = b.x - a.x, dy = b.y - a.y, D = Math.hypot(dx, dy), d = Math.max(Math.abs(L1 - L2) + 0.01, Math.min(L1 + L2 - 0.01, D));
    var k = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - k * k)), ux = dx / D, uy = dy / D;
    return { x: a.x + ux * k - uy * h * side, y: a.y + uy * k + ux * h * side };
  }
  function A(a, b) { return Math.atan2(b.x - a.x, b.y - a.y) / D2R; }      // the figure's limb angles: 0 = down, 90 = +x, 180 = up
  function sh(hip, t) { return { x: hip.x + 58 * sin(t), y: hip.y - 58 * cos(t) }; }
  function hipFrom(s, t) { return { x: s.x - 58 * sin(t), y: s.y + 58 * cos(t) }; }
  function armsTo(s, hand, side, hand2) {                   // both arms reaching hand (and hand2 for the far arm); side 'up' = elbow above
    var pick = function (a, b) { if (side !== 'up' && side !== 'down') return mid(a, b, 30, 28, side); var e1 = mid(a, b, 30, 28, 1), e2 = mid(a, b, 30, 28, -1); return (e1.y < e2.y) === (side === 'up') ? e1 : e2; };
    var e = pick(s, hand), h2 = hand2 || { x: hand.x - 2, y: hand.y }, e2 = pick(s, h2);
    return { su: A(s, e), sl: A(e, hand), fu: A(s, e2), fl: A(e2, h2) };
  }

  // standing, feet together under the hips; arms by angle (su/sl near, fu/fl far)
  function stand(x, arms, extra) { return P(m({ x: x, y: GA - 87.9, t: 0, fN: { x: x + 2, y: GA }, fF: { x: x - 2, y: GA } }, arms || { su: 4, sl: 6, fu: -4, fl: -2 }, extra)); }
  var UP = { su: 178, sl: 178, fu: 176, fl: 176 };          // arms straight up beside the ears
  var FWD = { su: 90, sl: 90, fu: 88, fl: 88 };

  /* ---------- hollow hold (on the back, head to the left) ---------- */
  function hollow(k) {             // k: 0 lying flat → 1 hollow: lower back down, shoulders and legs lifted
    var hip = { x: X + 10, y: LY }, t = -90 + 22 * k, legA = 90 - 24 * k;
    var ft = { x: hip.x + 88 * sin(legA), y: hip.y - 88 * cos(legA) };
    var armA = 97 + (180 - t - 97) * k;                             // arms by the sides, hands just off the mat (97) at rest, swung up over the head to the body line (180 - t) in the hold
    return P({ x: hip.x, y: hip.y, t: t, h: 20 - 10 * k, su: armA, sl: armA, fu: armA - 1, fl: armA - 1,
      fN: ft, fF: { x: ft.x - 1, y: ft.y + 1 }, ftN: 178 - 24 * k, ftF: 178 - 24 * k });
  }
  /* ---------- candlestick ---------- */
  function sitLong(arms) {         // sitting, legs straight forward along the mat
    var hip = { x: X - 20, y: LY };
    return P(m({ x: hip.x, y: hip.y, t: 0, fN: { x: hip.x + 87, y: GA }, fF: { x: hip.x + 85, y: GA }, ftN: 170, ftF: 170 }, arms || FWD));
  }
  function lieLegsUp() {           // on the back, legs straight up, arms on the mat beside the body
    var hip = { x: X - 20, y: LY }, s = sh(hip, -90);
    return P(m({ x: hip.x, y: hip.y, t: -90, h: 20, fN: { x: hip.x + 2, y: hip.y - 88 }, fF: { x: hip.x, y: hip.y - 88 }, ftN: 180, ftF: 180 },
      armsTo(s, { x: s.x + 52, y: GA - 8 }, -1)));
  }
  function candleUp() {            // hips stacked over the shoulders, legs straight up, hands on the lower back
    var s = { x: X - 78, y: LY }, t = -145, hip = hipFrom(s, t);
    return P(m({ x: hip.x, y: hip.y, t: t, h: 55, fN: { x: hip.x + 2, y: hip.y - 88 }, fF: { x: hip.x, y: hip.y - 88 }, ftN: 180, ftF: 180 },
      armsTo(s, { x: hip.x + 6, y: hip.y + 14 }, 1)));
  }

  /* ---------- rolls ---------- */
  // the tuck: knees folded to the chest and heels to the seat, hands on the shins — built from the shoulders s and the torso
  // angle t (0 = upright; 180 = upside down). The thigh points between the torso line and the chest.
  function tuck(s, t, h) {
    var hip = hipFrom(s, t), thighA = 120 - t, shinA = thighA - 135;
    var knee = { x: hip.x + 44 * sin(thighA), y: hip.y + 44 * cos(thighA) }, ank = { x: knee.x + 44 * sin(shinA), y: knee.y + 44 * cos(shinA) };   // (limb angles: y grows with cos — 0 points down)
    var hand = { x: (knee.x * 0.6 + ank.x * 0.4), y: (knee.y * 0.6 + ank.y * 0.4) };
    return P(m({ x: hip.x, y: hip.y, t: t, h: h || 0, tu: thighA, tl: shinA, bu: thighA - 2, bl: shinA - 2, ftN: shinA + 90, ftF: shinA + 90 },
      armsTo(s, hand, 'up')));
  }
  // backward roll, half-way over: the hips are above the head, the hands are planted on the mat beside the ears (behind the head, never in front of it)
  function rollMid(t, up, h) {
    t = t || -236; up = typeof up === 'number' ? up : 22;
    var s = { x: X - 50 + (t + 152) * 12 / 84 * 1, y: LY - up }, q = tuck(s, t, h || 40);
    return m(q, armsTo(s, { x: s.x - 22, y: GA }, 'up'));
  }
  // squat with the hands on the mat in front of the feet
  function squatHands(fx, handX, t, depth) {
    var hip = { x: fx - 18, y: GA - (depth || 46) }, s = sh(hip, t), knee = mid(hip, { x: fx, y: GA }, 44, 44, -1);
    return P(m({ x: hip.x, y: hip.y, t: t, h: 20, tu: A(hip, knee), tl: A(knee, { x: fx, y: GA }), bu: A(hip, knee) - 1, bl: A(knee, { x: fx, y: GA }) - 1, ftN: 90, ftF: 90 },
      armsTo(s, { x: handX, y: GA }, -1)));
  }
  function squatArms(fx, t, arms, depth) {
    var hip = { x: fx - 14, y: GA - (depth || 46) }, knee = mid(hip, { x: fx, y: GA }, 44, 44, -1);
    return P(m({ x: hip.x, y: hip.y, t: t, h: 0, tu: A(hip, knee), tl: A(knee, { x: fx, y: GA }), bu: A(hip, knee) - 1, bl: A(knee, { x: fx, y: GA }) - 1, ftN: 90, ftF: 90 }, arms || FWD));
  }

  /* ---------- handstand ---------- */
  var HS = 250;                    // where the hands go down
  function handstand(split) {      // split 0 = legs together straight up; > 0 = the legs apart (degrees from vertical)
    var s = { x: HS + 1, y: GA - 58 }, hip = { x: s.x - 1, y: s.y - 58 };
    var aN = 180 + split, aF = 180 - split;
    return P({ x: hip.x, y: hip.y, t: 180, h: 0, su: 0, sl: 0, fu: 1, fl: 1,
      fN: { x: hip.x + 88 * sin(aN), y: hip.y + 88 * cos(aN) }, fF: { x: hip.x + 88 * sin(aF), y: hip.y + 88 * cos(aF) }, ftN: aN, ftF: aF });
  }
  function lunge(fx) {             // lunge with arms up: front (near) knee bent over the foot, back leg straight
    var front = { x: fx + 40, y: GA }, back = { x: fx - 52, y: GA }, hip = { x: fx + 2, y: GA - 72 };
    return P(m({ x: hip.x, y: hip.y, t: 12, fN: front, fF: back, ftF: 90 }, UP));
  }

  function tipOver() {             // hands down, front foot still on the mat, back leg kicking up behind
    var ft = { x: HS - 70, y: GA }, hip = { x: HS - 44, y: GA - 82 }, t = 125, s = sh(hip, t);
    return P(m({ x: hip.x, y: hip.y, t: t, h: 0, fN: ft, fF: { x: hip.x - 84, y: hip.y - 25 }, ftN: 90, ftF: -105 }, armsTo(s, { x: HS, y: GA }, 1)));
  }

  function kickUp(t, aN, aF) {      // on the hands, both legs straight at their own angles (the back leg leads over the top)
    var s = { x: HS + 2, y: GA - 57 }, hip = hipFrom(s, t);
    return P(m({ x: hip.x, y: hip.y, t: t, h: 0, fN: { x: hip.x + 87 * sin(aN), y: hip.y + 87 * cos(aN) }, fF: { x: hip.x + 87 * sin(aF), y: hip.y + 87 * cos(aF) }, ftN: aN, ftF: aF },
      armsTo(s, { x: HS, y: GA }, 1)));
  }

  /* ---------- bridge (head to the left) ---------- */
  function bridgeLie() {           // lying, knees bent, feet flat near the seat, hands by the ears
    var hip = { x: X, y: LY }, s = sh(hip, -90), ft = { x: X + 66, y: GA }, knee = mid(hip, ft, 44, 44, -1);
    return P(m({ x: hip.x, y: hip.y, t: -90, h: 20, tu: A(hip, knee), tl: A(knee, ft), bu: A(hip, knee) - 1, bl: A(knee, ft) - 1, ftN: 90, ftF: 90 },
      armsTo(s, { x: s.x - 10, y: GA - 3 }, 1)));
  }
  function bridgeTop() {           // hips high, arms straight, shoulders over the hands
    var ft = { x: X + 40, y: GA }, hip = { x: X + 2, y: GA - 70 }, hand = { x: X - 56, y: GA };
    var sGoal = { x: hand.x, y: GA - 57 }, t = Math.atan2(sGoal.x - hip.x, -(sGoal.y - hip.y)) / D2R, s = sh(hip, t);
    var knee = mid(hip, ft, 44, 44, -1);
    return P(m({ x: hip.x, y: hip.y, t: t, h: 40, tu: A(hip, knee), tl: A(knee, ft), bu: A(hip, knee) - 1, bl: A(knee, ft) - 1, ftN: 90, ftF: 90 },
      armsTo(s, hand, -1)));
  }

  function bridgeMid(side) {       // half-way up: shoulders and hips half lifted, the hands have not moved
    var ft = { x: X + 52, y: GA }, hip = { x: X + 1, y: GA - 42 }, hand = { x: X - 58, y: GA };
    var s = { x: hip.x - 57, y: hip.y - 14 }, t = Math.atan2(s.x - hip.x, -(s.y - hip.y)) / D2R;
    var knee = mid(hip, ft, 44, 44, -1);
    return P(m({ x: hip.x, y: hip.y, t: t, h: 30, tu: A(hip, knee), tl: A(knee, ft), bu: A(hip, knee) - 1, bl: A(knee, ft) - 1, ftN: 90, ftF: 90 },
      armsTo(s, hand, side)));
  }

  // the tuck jump at the top: knees pulled up to the chest, both hands reaching to the knees (forearm folded the right way)
  function tuckAir() {
    var hip = { x: X, y: GA - 87.9 - 50 }, t = 6, s = sh(hip, t), fN = { x: X + 10, y: hip.y + 26 }, fF = { x: X + 8, y: hip.y + 27 };
    var knee = mid(hip, fN, 44, 44, -1);
    return P(m({ x: hip.x, y: hip.y, t: t, fN: fN, fF: fF, kbN: 1, kbF: 1, ftN: 20, ftF: 20 }, armsTo(s, { x: knee.x - 4, y: knee.y - 4 }, 1)));
  }
  /* ---------- L-sit on parallettes, pike ---------- */
  var PAR = 26;                    // parallette bar height: the hands hold it beside the hips
  function lsit(k) {               // k: 0 sitting between the parallettes → 1 pushed up, legs straight and level
    var hand = { x: X - 16, y: GA - PAR }, sTop = { x: hand.x + 2, y: hand.y - 57.5 };
    var hip = k < 0.5 ? { x: X - 18, y: LY } : hipFrom(sTop, 0), s = sh(hip, 0);
    var ft = k < 0.5 ? { x: hip.x + 87, y: GA - 1 } : { x: hip.x + 87.9, y: hip.y - 2 };
    return P(m({ x: hip.x, y: hip.y, t: 0, fN: ft, fF: { x: ft.x - 2, y: ft.y + 1 }, ftN: 168, ftF: 168 }, armsTo(s, hand, 1)));
  }
  function pike(k) {               // k: 0 sitting tall, arms up → 1 folded forward over straight legs, hands to the toes
    var hip = { x: X - 20, y: LY }, t = 4 + 46 * k, s = sh(hip, t), toe = { x: hip.x + 92, y: GA - 6 };
    var reach = { x: s.x + (toe.x - s.x) * 0.95, y: s.y + (toe.y - s.y) * 0.95 };
    var arms = k > 0.01 ? armsTo(s, reach, 'down') : UP;
    return P(m({ x: hip.x, y: hip.y, t: t, h: 12 * k, fN: { x: hip.x + 87, y: GA }, fF: { x: hip.x + 86.5, y: GA }, ftN: 175, ftF: 175 }, arms));
  }

  var CLIPS = {
    hollow: [
      { d: 700, p: hollow(0), c: cap('仰躺，手臂放在身體兩側', 'Lie on your back, arms by your sides') },
      { d: 900, p: hollow(1), c: cap('手臂舉到耳旁，下背壓地，肩膀和腿一起抬離地面', 'Bring the arms up beside the ears, press the lower back into the mat and lift shoulders and legs together') },
      { d: 1000, p: hollow(1), c: cap('保持「香蕉」形狀，正常呼吸', 'Hold the "banana" shape and keep breathing') },
      { d: 900, p: m(hollow(0), { su: 110, sl: 110, fu: 109, fl: 109 }), c: cap('慢慢放下，手臂回到身體兩側', 'Lower slowly, arms back down by your sides') }
    ],
    candle: [
      { d: 700, p: sitLong(UP), c: cap('坐姿，腿伸直，手臂上舉', 'Sit with straight legs, arms up') },
      { d: 600, p: lieLegsUp(), c: cap('往後滾，腿往上舉', 'Roll back and lift the legs') },
      { d: 900, p: candleUp(), c: cap('髖部疊在肩膀上方，腿伸直指向天花板，手扶下背', 'Stack the hips over the shoulders, legs straight up, hands on the lower back') },
      { d: 600, p: lieLegsUp() },
      { d: 600, p: sitLong(UP), c: cap('慢慢滾回坐姿', 'Roll slowly back to sitting') }
    ],
    froll: [
      { d: 600, p: stand(X - 60, UP), c: cap('站直，手臂上舉', 'Stand tall, arms up') },
      { d: 500, p: squatHands(X - 60, X - 18, 50), c: cap('蹲下，雙手放在腳前的墊子上', 'Squat and put both hands on the mat in front of your feet') },
      { d: 190, p: tuck({ x: X - 26, y: LY - 16 }, 140, 55), c: cap('腿推地，髖部抬高，下巴收', 'Push with the legs to raise the hips; chin in') },
      { d: 190, p: tuck({ x: X - 20, y: LY - 8 }, 178, 55) },
      { d: 450, p: tuck({ x: X - 14, y: LY }, 215, 55), c: cap('下巴收到胸口，後腦不碰地，用肩膀往前滾', 'Tuck the chin to the chest — the back of the head stays off the mat — and roll over the shoulders') },
      { d: 450, p: tuck({ x: X - 10, y: LY }, 260, 32), c: cap('身體縮成球，背部圓弧一節一節滾過', 'Stay round like a ball; the back rolls over one bit at a time') },
      { d: 450, p: squatArms(X + 60, 390, null, 46), c: cap('雙手前伸，順勢蹲站起來', 'Reach the arms forward and come up to a squat') },
      { d: 600, p: stand(X + 60, UP, { t: 360 }), c: cap('站起來，手臂上舉結束', 'Stand up and finish with arms up') },
      { d: 400, p: stand(X + 60, { su: 4, sl: 6, fu: -2, fl: 0 }, { t: 360 }), c: cap('走回開始的位置', 'Walk back to the start') },
      { d: 200, p: P({ x: 240, y: GA - 86.5, t: 360, fN: { x: 232, y: GA - 14 }, fF: { x: 248, y: GA }, su: 4, sl: 6, fu: -4, fl: -2 }) },
      { d: 180, p: P({ x: 230, y: GA - 85, t: 360, fN: { x: 212, y: GA }, fF: { x: 248, y: GA }, su: 4, sl: 6, fu: -4, fl: -2 }) },
      { d: 200, p: P({ x: 220, y: GA - 86.5, t: 360, fN: { x: 212, y: GA }, fF: { x: 228, y: GA - 14 }, su: 4, sl: 6, fu: -4, fl: -2 }) },
      { d: 180, p: stand(210, null, { t: 360 }) },
      { d: 200, p: P({ x: 200, y: GA - 86.5, t: 360, fN: { x: 192, y: GA - 14 }, fF: { x: 208, y: GA }, su: 4, sl: 6, fu: -4, fl: -2 }) },
      { d: 180, p: P({ x: 190, y: GA - 85, t: 360, fN: { x: 172, y: GA }, fF: { x: 208, y: GA }, su: 4, sl: 6, fu: -4, fl: -2 }) },
      { d: 200, p: P({ x: 180, y: GA - 86.5, t: 360, fN: { x: 172, y: GA }, fF: { x: 188, y: GA - 14 }, su: 4, sl: 6, fu: -4, fl: -2 }) },
      { d: 180, p: stand(170, null, { t: 360 }) },
      { d: 200, p: P({ x: 160, y: GA - 86.5, t: 360, fN: { x: 152, y: GA - 14 }, fF: { x: 168, y: GA }, su: 4, sl: 6, fu: -4, fl: -2 }) },
      { d: 180, p: P({ x: 150, y: GA - 85, t: 360, fN: { x: 132, y: GA }, fF: { x: 168, y: GA }, su: 4, sl: 6, fu: -4, fl: -2 }) },
      { d: 200, p: P({ x: 140, y: GA - 86.5, t: 360, fN: { x: 132, y: GA }, fF: { x: 148, y: GA - 14 }, su: 4, sl: 6, fu: -4, fl: -2 }) },
      { d: 180, p: stand(130, null, { t: 360 }) },
      { d: 400, p: stand(X - 60, UP, { t: 360 }) },
      { d: 1, p: stand(X - 60, UP, { t: 360 }) }
    ],
    broll: [
      { d: 600, p: squatArms(X + 40, 20), c: cap('背對墊子蹲下，手臂前伸', 'Squat with your back to the mat, arms forward') },
      { d: 450, p: tuck({ x: X - 30, y: LY }, -100, 32), c: cap('坐下往後滾，雙手翻到耳朵旁，手掌朝後', 'Sit back and roll; turn the hands back by the ears, palms down') },
      { d: 225, p: tuck({ x: X - 50, y: LY }, -152, 55), c: cap('雙手推地，讓頭從旁邊通過', 'Push the mat with both hands so the head comes through') },
      { d: 110, p: rollMid(-192, 8, 40) },
      { d: 115, p: rollMid(-214, 16, 40) },
      { d: 110, p: rollMid() },
      { d: 450, p: squatHands(X - 82, X - 60, 40 - 360), c: cap('腳落在頭後方，蹲著落地', 'The feet land behind your head; land in a squat') },
      { d: 600, p: stand(X - 82, UP, { t: -360 }), c: cap('站起來，手臂上舉結束', 'Stand up and finish with arms up') },
      { d: 400, p: stand(X - 82, null, { t: -360 }), c: cap('走回開始的位置', 'Walk back to the start') },
      { d: 200, p: P({ x: 119.333, y: GA - 86.5, t: -360, fN: { x: 132.667, y: GA - 14 }, fF: { x: 106, y: GA }, su: 4, sl: 6, fu: -4, fl: -2 }) },
      { d: 180, p: P({ x: 130.667, y: GA - 85, t: -360, fN: { x: 155.333, y: GA }, fF: { x: 106, y: GA }, su: 4, sl: 6, fu: -4, fl: -2 }) },
      { d: 200, p: P({ x: 142, y: GA - 86.5, t: -360, fN: { x: 155.333, y: GA }, fF: { x: 128.667, y: GA - 14 }, su: 4, sl: 6, fu: -4, fl: -2 }) },
      { d: 180, p: stand(153.333, null, { t: -360 }) },
      { d: 200, p: P({ x: 164.667, y: GA - 86.5, t: -360, fN: { x: 178, y: GA - 14 }, fF: { x: 151.333, y: GA }, su: 4, sl: 6, fu: -4, fl: -2 }) },
      { d: 180, p: P({ x: 176, y: GA - 85, t: -360, fN: { x: 200.667, y: GA }, fF: { x: 151.333, y: GA }, su: 4, sl: 6, fu: -4, fl: -2 }) },
      { d: 200, p: P({ x: 187.333, y: GA - 86.5, t: -360, fN: { x: 200.667, y: GA }, fF: { x: 174, y: GA - 14 }, su: 4, sl: 6, fu: -4, fl: -2 }) },
      { d: 180, p: stand(198.667, null, { t: -360 }) },
      { d: 200, p: P({ x: 210, y: GA - 86.5, t: -360, fN: { x: 223.333, y: GA - 14 }, fF: { x: 196.667, y: GA }, su: 4, sl: 6, fu: -4, fl: -2 }) },
      { d: 180, p: P({ x: 221.333, y: GA - 85, t: -360, fN: { x: 246, y: GA }, fF: { x: 196.667, y: GA }, su: 4, sl: 6, fu: -4, fl: -2 }) },
      { d: 200, p: P({ x: 232.667, y: GA - 86.5, t: -360, fN: { x: 246, y: GA }, fF: { x: 219.333, y: GA - 14 }, su: 4, sl: 6, fu: -4, fl: -2 }) },
      { d: 180, p: stand(244, null, { t: -360 }) },
      { d: 400, p: squatArms(X + 40, 20 - 360) },
      { d: 1, p: squatArms(X + 40, 20 - 360) }
    ],
    handstand: [
      { d: 600, p: stand(HS - 110, UP), c: cap('站直，手臂上舉夾住耳朵', 'Stand tall, arms up by the ears') },
      { d: 500, p: lunge(HS - 110), c: cap('前腳踏出成弓步，身體與手臂成一直線', 'Step into a lunge, body and arms in one line'), out: { ftF: 450 } },
      { d: 300, p: tipOver() },
      { d: 200, p: kickUp(150, 300, 215) },
      { d: 200, p: kickUp(168, 272, 165) },
      { d: 450, p: handstand(70), c: cap('雙手放地，後腳往上踢，前腳跟上', 'Hands down, kick the back leg up and the front leg follows') },
      { d: 1100, p: handstand(0), c: cap('手臂伸直、身體收緊成一直線，眼睛看手', 'Arms straight, body tight in one line, eyes on the hands') },
      { d: 450, p: handstand(70) },
      { d: 200, p: kickUp(168, 272, 165) },
      { d: 200, p: kickUp(150, 300, 215) },
      { d: 460, p: tipOver(), out: { ftF: -80 } },
      { d: 600, p: lunge(HS - 110), c: cap('一腳一腳落回弓步', 'Step down one leg at a time into the lunge') }
    ],
    bridge: [
      { d: 700, p: bridgeLie(), c: cap('仰躺，膝蓋彎曲，雙手放在耳朵旁、手指朝肩膀', 'Lie on your back, knees bent, hands by the ears with fingers towards the shoulders') },
      { d: 400, p: bridgeMid(1), c: cap('手腳同時推地，把髖部推高，手臂伸直', 'Push through hands and feet, lift the hips high, straighten the arms') },
      { d: 800, p: bridgeTop(), c: cap('肩膀推到手的上方，保持呼吸', 'Push the shoulders over the hands and keep breathing') },
      { d: 450, p: bridgeTop() },
      { d: 450, p: bridgeMid(1), c: cap('收下巴，慢慢把背放回地上', 'Tuck the chin and lower the back slowly') },
      { d: 700, p: bridgeLie() }
    ],
    jump: [
      { d: 600, p: stand(X, UP), c: cap('站直，手臂上舉', 'Stand tall, arms up') },
      { d: 350, p: squatArms(X, 26, { su: -40, sl: -40, fu: -42, fl: -42 }, 70), c: cap('膝蓋彎曲，手臂往後擺', 'Bend the knees and swing the arms back') },
      { d: 260, p: stand(X, UP, { y: GA - 87.9 - 40, fN: { x: X + 2, y: GA - 40 }, fF: { x: X - 2, y: GA - 40 }, ftN: 20, ftF: 20 }), e: 'out', c: cap('手臂往上擺，全身伸直跳起，腳尖繃直', 'Swing the arms up and jump with the whole body straight, toes pointed') },
      { d: 260, p: stand(X, UP) },
      { d: 600, p: squatArms(X, 18, { su: 85, sl: 85, fu: 83, fl: 83 }, 72), c: cap('落地時膝蓋彎曲吸收衝擊，手臂前伸', 'Land with soft knees to absorb it, arms forward') },
      { d: 600, p: stand(X, UP), c: cap('站直結束（體操的「落地站穩」）', 'Stand up still — the gymnast’s "stick"') }
    ],
    tuck: [
      { d: 600, p: stand(X, UP), c: cap('站直，手臂上舉', 'Stand tall, arms up') },
      { d: 350, p: squatArms(X, 26, { su: -40, sl: -40, fu: -42, fl: -42 }, 70), c: cap('彎膝，手臂往後擺', 'Bend the knees, arms swing back') },
      { d: 220, p: stand(X, UP, { y: GA - 87.9 - 44, fN: { x: X + 2, y: GA - 44 }, fF: { x: X - 2, y: GA - 44 }, ftN: 20, ftF: 20 }), e: 'out' },
      { d: 260, p: tuckAir(), c: cap('在空中把膝蓋拉到胸前，手碰膝蓋', 'In the air, pull the knees to the chest and touch them') },
      { d: 240, p: stand(X, UP, { y: GA - 87.9 - 30, fN: { x: X + 2, y: GA - 30 }, fF: { x: X - 2, y: GA - 30 }, ftN: 20, ftF: 20 }) },
      { d: 600, p: squatArms(X, 18, { su: 85, sl: 85, fu: 83, fl: 83 }, 72), c: cap('腳先伸直，再彎膝落地', 'Straighten the legs again, then land on soft knees') },
      { d: 600, p: stand(X, UP) }
    ],
    lsit: [
      { d: 700, p: lsit(0), c: cap('坐姿，腿伸直併攏，雙手放在髖部旁', 'Sit with straight legs together, hands flat beside the hips') },
      { d: 600, p: lsit(1), c: cap('手臂伸直推地，把髖部和腿抬離地面', 'Straighten the arms, push the mat away and lift hips and legs') },
      { d: 1100, p: lsit(1), c: cap('肩膀下壓、腿伸直，保持幾秒', 'Shoulders down, legs straight — hold for a few seconds') },
      { d: 600, p: lsit(0) }
    ],
    pike: [
      { d: 350, p: pike(0), c: cap('坐直，腿伸直併攏，手臂上舉', 'Sit tall, legs straight together, arms up') },
      { d: 350, p: pike(0.5) },
      { d: 900, p: pike(1), c: cap('從髖部往前折，胸口貼近大腿，手往腳尖伸', 'Fold forward from the hips, chest towards the thighs, hands reaching for the toes') },
      { d: 650, p: pike(1), c: cap('膝蓋保持伸直，慢慢呼吸放鬆 20–30 秒', 'Keep the knees straight and breathe slowly for 20–30 seconds') },
      { d: 650, p: pike(0.5) },
      { d: 700, p: pike(0) }
    ]
  };

  /* ---------- wrist, hand shape and foot detail (owner's orders 18 Dec 2026) ----------
   * hs 'blade' = fingers together and straight (gymnastics hands, arms overhead or by the sides); 'open' = fingers spread, the
   * palm pressing the mat or bar; 'grip' = hand closed round something (the shins in a tuck). flat = the direction the fingers
   * point when the palm is flat on the mat or bar (90 = forward, +x); the wrist then bends by whatever is needed from the
   * forearm's own angle (a vertical forearm on the mat gives about 75 degrees of wrist extension, the human limit is about 80). */
  function wClamp(v) { v = ((v + 540) % 360) - 180; return Math.max(-70, Math.min(75, v)); }
  function dtl(id, i, o) {
    var f = CLIPS[id][i]; if (!f || !o) return; var q = {}, k;
    if (o.hs) { q.hsN = o.hs; q.hsF = o.hs; }
    if (o.flat !== undefined) { q.wN = wClamp(o.flat - f.p.sl); q.wF = wClamp(o.flat - f.p.fl); }
    if (typeof o.ftAdd === 'number') { q.ftN = f.p.ftN + o.ftAdd; q.ftF = f.p.ftF + o.ftAdd; }
    for (k in q) f.p = m(f.p, q);
  }
  function dtlAll(id, o) { CLIPS[id].forEach(function (f, i) { dtl(id, i, o); }); }
  var PALM = { hs: 'open', flat: 90 };
  dtlAll('hollow', { hs: 'blade' });                         // caption: arms straight beside the ears, body in one line (assumption: hands in line with the arms, wrist 0)
  dtlAll('candle', { hs: 'blade' }); dtl('candle', 1, PALM); dtl('candle', 3, PALM);       // legs-up frames: hands flat on the mat beside the body
  [0, 6, 7].forEach(function (i) { dtl('froll', i, { hs: 'blade' }); });          // arms up or reaching forward: fingers together
  dtl('froll', 1, PALM);                                     // caption: "put both hands on the mat in front of your feet"
  [2, 3, 4, 5].forEach(function (i) { dtl('froll', i, { hs: 'grip', ftAdd: -20 }); });   // the tuck: hands hold the shins; toes relaxed-pointed (assumption)
  [0, 7, CLIPS.broll.length - 2, CLIPS.broll.length - 1].forEach(function (i) { dtl('broll', i, { hs: 'blade' }); });
  [1, 2].forEach(function (i) { dtl('broll', i, { hs: 'grip', ftAdd: -20 }); });
  [3, 4, 5].forEach(function (i) { dtl('broll', i, m(PALM, { ftAdd: -20 })); });          // caption: "turn the hands back by the ears, palms down" and push the mat
  dtl('broll', 6, PALM);
  dtlAll('handstand', { hs: 'blade' });
  [2, 3, 4, 5, 6, 7, 8, 9, 10].forEach(function (i) { dtl('handstand', i, PALM); });      // hands down: fingers forward, palm flat, wrist bent back (Pocket Anatomy: the wrist is a hinge)
  dtlAll('bridge', PALM);                                    // caption: "hands by the ears with fingers towards the shoulders": palms flat on the mat
  dtlAll('jump', { hs: 'blade' });                           // caption: swing the arms, whole body straight, toes pointed (feet already pointed in the air)
  dtlAll('tuck', { hs: 'blade' }); dtl('tuck', 3, { hs: 'open' });                          // caption: "pull the knees to the chest and touch them"
  dtlAll('lsit', PALM);                                      // caption: "hands flat beside the hips", pushing the bar away
  dtlAll('pike', { hs: 'blade' });                           // caption: arms up, then hands reaching for the toes

  // every pose gives its feet as positions: a frame with leg angles next to one with foot positions would be blended with the
  // other frame's feet from the very start (the crouch before a jump floated at the height of the jump)
  Object.keys(CLIPS).forEach(function (id) { CLIPS[id].forEach(function (f) {
    var p = f.p; if (typeof p.tu !== 'number') return;
    [['fN', 'tu', 'tl', 'kbN'], ['fF', 'bu', 'bl', 'kbF']].forEach(function (L) {
      var u = p[L[1]], l = p[L[2]], d = (((u - l) % 360) + 540) % 360 - 180;
      p[L[0]] = { x: p.x + 44 * (sin(u) + sin(l)), y: p.y + 44 * (cos(u) + cos(l)) };
      p[L[3]] = d >= 0 ? 1 : -1; delete p[L[1]]; delete p[L[2]];
    });
  }); });
  // every angle turns the short way from one frame to the next (a roll's full turn then shows up only in the 1 ms closing
  // frame, where the pose is the same either way)
  var ANG = ['t', 'h', 'su', 'sl', 'fu', 'fl', 'tu', 'tl', 'bu', 'bl', 'ftN', 'ftF'];
  var ARM = { su: 1, sl: 1, fu: 1, fl: 1 };
  Object.keys(CLIPS).forEach(function (id) {
    var F = CLIPS[id];
    for (var i = 1; i < F.length; i++) ANG.forEach(function (k) {
      var a = F[i - 1].p[k], b = F[i].p[k];
      if (typeof a !== 'number' || typeof b !== 'number') return;
      // an arm between overhead (about 180) and down by the side (about 0) always travels through the front, never round
      // the back of the shoulder (that way the arm would bend 200+ degrees back, which no shoulder can do)
      if (ARM[k] && id !== 'broll' && id !== 'froll' && a >= -100 && a <= 195 && b >= -100 && b <= 195) return;
      while (b - a > 180) b -= 360;
      while (b - a < -180) b += 360;
      F[i].p[k] = b;
    });
  });

  // The body must stay on top of the mat between the key poses too: rolling over, a straight blend carries the head and the
  // shoulders through it. Where that happens the stretch is cut into eighths and the hips raised by what would go in.
  var NUM = function (a, b, k) { var o = {}, q; for (q in a) o[q] = a[q]; for (q in b) {
    if (o[q] === undefined) o[q] = b[q];
    else if (typeof b[q] === 'number') o[q] = a[q] + (b[q] - a[q]) * k;
    else if (b[q] && typeof b[q].x === 'number') o[q] = { x: a[q].x + (b[q].x - a[q].x) * k, y: a[q].y + (b[q].y - a[q].y) * k };
  } return o; };
  function sunk(p) { var J = w.KTFigure.solve(m({}, p), { groundY: 214, scale: 1, cx: X }), d = J.head.y + 11 - 214, n; for (n in J) if (n !== 'head') d = Math.max(d, J[n].y - GA); return d; }
  var GROUND = { froll: 1, broll: 1, candle: 1, handstand: 1 };       // moves that never leave the mat
  function shift(p, dy) { return m(p, { y: p.y + dy, fN: { x: p.fN.x, y: p.fN.y + dy }, fF: { x: p.fF.x, y: p.fF.y + dy } }); }
  function settle(p) { var d = sunk(p); return d < -1 ? shift(p, -d) : raise(p); }
  function straight(id, p) {           // the candlestick: the legs stay straight all the way up and down
    if (id !== 'candle') return p;
    var leg = function (f) { var dx = f.x - p.x, dy = f.y - p.y, d = Math.hypot(dx, dy) || 1, up = Math.max(0, Math.min(1, (-dy - 10) / 30)), k = 1 + (87.9 / d - 1) * up; return { x: p.x + dx * k, y: p.y + dy * k }; };   // (eased in as they leave the mat)
    return m(p, { fN: leg(p.fN), fF: leg(p.fF) });
  }
  function raise(p) { for (var i = 0, d; i < 6 && (d = sunk(p)) > 0.3; i++) p = m(p, { y: p.y - d }); return p; }
  Object.keys(CLIPS).forEach(function (id) {
    var F = CLIPS[id], out = [], N = 8;
    if (!GROUND[id]) return;
    F.forEach(function (f) { f.p = raise(f.p); });
    F.forEach(function (f, i) {
      var b = F[(i + 1) % F.length].p, worst = 0, k;
      if (f.d > 20) for (k = 1; k < N; k++) worst = Math.max(worst, Math.abs(sunk(NUM(f.p, b, k / N))));
      if (worst < 1) { out.push(f); return; }
      var ease = function (t) { return t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t); };
      for (k = 0; k < N; k++) out.push({ d: f.d / N, e: 'lin', c: k ? undefined : f.c, p: k ? straight(id, settle(NUM(f.p, b, ease(k / N)))) : f.p });
    });
    CLIPS[id] = out;
  });

  function makeClip(s, view, level, lang) {
    var F = CLIPS[s.id], pace = level < 1 ? 1.5 : 1;
    return {
      scale: 0.85, base: { x: X, y: 124 }, cx: X, ticks: false, labelAt: [350, 34], still: 0.45, trail: null, steps: s.id === 'bridge' ? false : undefined,      // (in the bridge hands and feet stay on the mat)
      frames: F.map(function (f) { return { d: Math.round(f.d * pace), p: f.p, e: f.e, c: f.c, out: f.out }; }),
      props: function (J, c) {
        var sx = function (x) { return X + (x - X) * c.scale; };
        var back = S.rect(sx(40), c.gy - 4, sx(390) - sx(40), 4, '#9FC9B6');      // the mat
        if (s.id === 'lsit') {                                    // parallettes: a short bar on two low legs, beside the hips
          var bx = sx(X - 16), by = c.gy - 3 - PAR * c.scale;
          back += S.line({ x: bx - 14 * c.scale, y: by }, { x: bx + 14 * c.scale, y: by }, '#5D6475', 4) +
            S.line({ x: bx - 12 * c.scale, y: by }, { x: bx - 16 * c.scale, y: c.gy - 3 }, '#5D6475', 3) + S.line({ x: bx + 12 * c.scale, y: by }, { x: bx + 16 * c.scale, y: c.gy - 3 }, '#5D6475', 3);
        }
        return { back: back, front: '', hud: '' };
      }
    };
  }

  function T(zh, en) { return { zh: zh, en: en }; }
  var LIST = [
    { id: 'hollow', n: 1, zh: '空心撐', py: 'Hollow Body Hold', en: 'Hollow Body Hold', type: T('核心', 'Core shape'), level: T('入門', 'Beginner'),
      tags: T(['體操最重要的身體形狀', '下背貼地'], ['The most important shape in gymnastics', 'Lower back pressed down']),
      ability: T('核心張力', 'Core tension'),
      note: T('下背貼地 · 肩腿抬起 · 手臂在耳旁', 'LOWER BACK DOWN · SHOULDERS AND LEGS UP · ARMS BY THE EARS'),
      how: T('仰躺，手臂伸直放在耳朵兩旁。收緊腹部，把下背壓向地面，同時把肩膀和伸直的腿抬離地面，身體像一根微彎的香蕉。腳尖繃直、腿併攏，正常呼吸。下背一離開地面就把腿抬高一點。',
        'Lie on your back with straight arms beside your ears. Tighten the stomach, press the lower back into the mat, and lift the shoulders and the straight legs off the floor so the body makes a gentle banana shape. Point the toes, keep the legs together and keep breathing. If the lower back lifts, raise the legs a little higher.'),
      mistakes: T('下背拱起離地；憋氣；手臂掉到身體前面；腿分開或膝蓋彎曲。', 'The lower back arching off the mat; holding the breath; arms falling in front of the body; legs apart or knees bent.'),
      practice: T('3 組 × 20 秒，熟練後延長到 30–60 秒；太難就把膝蓋彎起來或手放在身體兩側。', '3 × 20 seconds, building to 30–60 seconds; to make it easier, bend the knees or keep the arms by your sides.'),
      use: T('空心撐是倒立、滾翻、跳躍和單槓擺動的基礎：身體收緊才能控制每一個動作。', 'The hollow shape is the base of handstands, rolls, jumps and bar swings — a tight body is a controllable body.'),
      bars: [['核心', 'Core', 95], ['身體張力', 'Body tension', 90], ['呼吸控制', 'Breathing', 75], ['柔軟度', 'Flexibility', 50]] },
    { id: 'candle', n: 2, zh: '燭台式', py: 'Candlestick', en: 'Candlestick', type: T('翻滾', 'Rolling'), level: T('入門', 'Beginner'),
      tags: T(['滾翻與倒立的準備', '髖部疊在肩膀上'], ['Prepares rolls and inversions', 'Hips stacked over the shoulders']),
      ability: T('倒立感與核心', 'Inversion and core'),
      note: T('往後滾 · 腿伸直向上 · 手扶下背', 'ROLL BACK · LEGS STRAIGHT UP · HANDS ON THE BACK'),
      how: T('坐在墊子上，腿伸直。往後滾到肩膀上，同時把腿往上舉，直到髖部疊在肩膀正上方、腿伸直指向天花板，雙手扶住下背幫忙支撐。保持幾秒，再慢慢滾回坐姿。重量在肩膀，不要壓到脖子。',
        'Sit on the mat with straight legs. Roll back onto your shoulders while lifting the legs until the hips stack above the shoulders and the straight legs point at the ceiling, hands supporting the lower back. Hold a few seconds, then roll slowly back to sitting. The weight sits on the shoulders, never on the neck.'),
      mistakes: T('重量壓在脖子上；髖部沒有抬起（腿往臉的方向倒）；膝蓋彎曲；滾回來太快。', 'Weight on the neck; hips not lifted so the legs fall over the face; bent knees; rolling back down too fast.'),
      practice: T('3 組 × 5 次，每次停 5 秒；熟練後試著不用手扶、直接滾起來站立。', '3 × 5, holding each for 5 seconds; later try it without the hands, rolling straight up to stand.'),
      use: T('燭台式讓身體習慣倒過來，也是前滾、後滾和起身動作的基礎。', 'The candlestick gets you used to being upside down and leads into rolls and roll-to-stand skills.'),
      bars: [['核心', 'Core', 85], ['倒立感', 'Inversion', 85], ['肩膀', 'Shoulders', 70], ['平衡', 'Balance', 75]] },
    { id: 'froll', n: 3, zh: '前滾翻', py: 'Forward Roll', en: 'Forward Roll', type: T('翻滾', 'Rolling'), level: T('入門', 'Beginner'),
      tags: T(['第一個翻滾動作', '下巴收、身體圓'], ['The first rolling skill', 'Chin tucked, body round']),
      ability: T('身體控制', 'Body control'),
      note: T('手放地 · 收下巴 · 肩膀滾 · 身體圓', 'HANDS DOWN · CHIN TUCKED · ROLL ON THE SHOULDERS · STAY ROUND'),
      how: T('站在墊子一端，蹲下，雙手放在腳前與肩同寬。下巴收到胸口，腿推地把髖部抬高，讓肩膀和上背先著地（後腦不碰地）。身體縮成球，沿著圓背滾過去，雙手前伸、順勢蹲站起來，最後站直手臂上舉。',
        'From one end of the mat, squat and put both hands down in front of the feet, shoulder-width apart. Tuck the chin to the chest and push with the legs to lift the hips so the shoulders and upper back touch down first — the back of the head stays off the mat. Stay in a tight ball, roll along the rounded back, reach the arms forward to come up to a squat, and stand tall with arms up.'),
      mistakes: T('頭頂著地（危險）；沒收下巴；身體打開（滾到背就停住）；用手撐著站起來。', 'Landing on the top of the head (dangerous); not tucking the chin; opening up so you stop on your back; pushing off the floor with the hands to stand.'),
      practice: T('先在斜坡墊上往下滾，熟練後在平墊上連續滾 3 次。', 'Start rolling down an incline mat; once comfortable, do 3 in a row on a flat mat.'),
      use: T('前滾翻教你安全地翻轉身體，跌倒時也能保護自己。', 'The forward roll teaches you to turn over safely — useful for falling safely too.'),
      bars: [['身體控制', 'Body control', 90], ['核心', 'Core', 80], ['空間感', 'Air awareness', 82], ['柔軟度', 'Flexibility', 60]] },
    { id: 'broll', n: 4, zh: '後滾翻', py: 'Backward Roll', en: 'Backward Roll', type: T('翻滾', 'Rolling'), level: T('入門', 'Beginner'),
      tags: T(['往後翻滾', '雙手推地讓頭通過'], ['Rolling backwards', 'Hands push so the head can pass']),
      ability: T('推地與身體控制', 'Push and control'),
      note: T('身體圓 · 手在耳旁 · 推地 · 腳落頭後', 'STAY ROUND · HANDS BY THE EARS · PUSH · FEET LAND BEHIND'),
      how: T('背對墊子蹲下，手臂前伸。坐下往後滾，同時把雙手翻到耳朵旁、手掌朝下、手指朝肩膀。滾到肩膀時雙手用力推地，讓頭從中間通過，腳落在頭的後方，蹲著落地再站起來。整個過程身體保持縮成球。',
        'Squat with your back to the mat, arms forward. Sit back and roll, turning the hands back beside the ears, palms down and fingers towards the shoulders. As you reach the shoulders, push hard through both hands so the head can pass between them; the feet land behind your head in a squat, then stand up. Stay in a tight ball the whole way.'),
      mistakes: T('手沒有推地，重量壓在脖子上（危險）；身體打開；頭往旁邊歪。', 'Not pushing with the hands so the weight lands on the neck (dangerous); opening up; twisting the head to one side.'),
      practice: T('先在斜坡墊上往下滾，教練幫忙抬髖；熟練後才在平墊上練。', 'Start rolling down an incline mat with a coach lifting the hips; move to a flat mat only once it is easy.'),
      use: T('後滾翻訓練雙手推地和倒轉的控制，是後手翻等動作的基礎。', 'The backward roll trains the hand push and backwards turning control behind skills like the back walkover.'),
      bars: [['推地', 'Push', 85], ['身體控制', 'Body control', 88], ['空間感', 'Air awareness', 85], ['核心', 'Core', 80]] },
    { id: 'handstand', n: 5, zh: '倒立', py: 'Handstand', en: 'Handstand', type: T('平衡', 'Balance'), level: T('初級', 'Novice'),
      tags: T(['體操最基本的平衡', '一直線'], ['The basic gymnastics balance', 'One straight line']),
      ability: T('肩膀力量與平衡', 'Shoulder strength and balance'),
      note: T('弓步 · 手放地 · 踢腿 · 一直線', 'LUNGE · HANDS DOWN · KICK UP · ONE LINE'),
      how: T('站直手臂上舉，前腳踏出成弓步，身體和手臂保持一直線往前倒，雙手與肩同寬放在地上。後腳往上踢，前腳跟上併攏。手臂伸直、肩膀推地，收緊腹部和臀部，讓手、肩、髖、腳成一直線，眼睛看雙手之間。下來時一腳一腳落回弓步。',
        'Stand tall with arms up, step into a lunge and tip forward keeping body and arms in one line, placing the hands shoulder-width apart. Kick the back leg up and bring the front leg to meet it. Keep the arms straight and push the floor away, squeeze the stomach and seat so hands, shoulders, hips and feet stack in one line, and look between the hands. Come down one leg at a time into the lunge.'),
      mistakes: T('手臂彎曲；拱背（香蕉倒立）；頭往後仰太多；踢太大力翻過去。', 'Bent arms; an arched "banana" back; the head thrown far back; kicking so hard you fall over.'),
      practice: T('先面牆或背牆倒立 3 × 20 秒，再練踢起倒立；倒過頭時學會轉身走下來。', 'Start with 3 × 20-second wall handstands, then kick-ups; learn to cartwheel out if you over-balance.'),
      use: T('倒立出現在地板、雙槓、平衡木和吊環，是體操最重要的技術之一。', 'The handstand appears on floor, bars, beam and rings — one of the most important skills in gymnastics.'),
      bars: [['肩膀力量', 'Shoulder strength', 90], ['平衡', 'Balance', 92], ['身體張力', 'Body tension', 88], ['勇氣', 'Confidence', 75]] },
    { id: 'bridge', n: 6, zh: '橋', py: 'Bridge', en: 'Bridge', type: T('柔軟度', 'Flexibility'), level: T('入門', 'Beginner'),
      tags: T(['肩膀與背部柔軟度', '手腳推地'], ['Shoulder and back flexibility', 'Push through hands and feet']),
      ability: T('柔軟度', 'Flexibility'),
      note: T('手指朝肩 · 推高髖部 · 手臂伸直', 'FINGERS TO THE SHOULDERS · HIPS HIGH · ARMS STRAIGHT'),
      how: T('仰躺，膝蓋彎曲、腳平放靠近臀部。雙手放在耳朵旁，手指朝向肩膀。手腳同時推地，把髖部推高，接著把手臂伸直，讓頭離開地面。肩膀盡量推到手的上方。下來時收下巴，慢慢把背放回地上。',
        'Lie on your back with the knees bent and feet flat near the seat. Place the hands beside the ears, fingers pointing to the shoulders. Push through hands and feet to lift the hips, then straighten the arms so the head leaves the floor. Push the shoulders over the hands. To come down, tuck the chin and lower the back slowly.'),
      mistakes: T('手肘向外打開；用頭頂撐著；腳離太遠；沒熱身就硬推。', 'Elbows flaring out; resting on the top of the head; feet too far away; forcing it without warming up.'),
      practice: T('3 組 × 10 秒，先做肩膀與背部伸展；不夠柔軟時先做臀橋。', '3 × 10 seconds after a shoulder and back stretch; if you are not flexible enough yet, start with glute bridges.'),
      use: T('橋是後軟翻、後手翻等向後動作的柔軟度基礎。', 'The bridge builds the flexibility for backwards skills like walkovers and back handsprings.'),
      bars: [['柔軟度', 'Flexibility', 95], ['肩膀', 'Shoulders', 85], ['腿力', 'Leg drive', 70], ['核心', 'Core', 65]] },
    { id: 'jump', n: 7, zh: '直跳與落地', py: 'Straight Jump & Landing', en: 'Straight Jump & Landing', type: T('跳躍', 'Jumping'), level: T('入門', 'Beginner'),
      tags: T(['安全落地是第一課', '落地站穩'], ['Safe landing comes first', 'Stick the landing']),
      ability: T('爆發力與落地', 'Power and landing'),
      note: T('手臂上擺 · 全身伸直 · 軟膝落地', 'ARMS SWING UP · BODY STRAIGHT · SOFT KNEES'),
      how: T('站直手臂上舉，彎膝同時手臂往後擺，接著手臂用力往上擺、腿蹬直跳起。空中全身伸直、腳尖繃直。落地時先用前腳掌著地，膝蓋彎曲吸收衝擊、膝蓋對準腳尖，手臂前伸保持平衡，最後站直不動。',
        'Stand tall with arms up, bend the knees while the arms swing back, then swing the arms up hard and drive the legs straight to jump. In the air the whole body is straight with pointed toes. Land on the balls of the feet first, bend the knees to absorb the impact with knees over the toes, reach the arms forward for balance, and finish standing still.'),
      mistakes: T('直膝落地（傷膝）；落地時膝蓋往內倒；空中身體彎曲；落地後還在晃。', 'Landing with straight legs (hurts the knees); knees collapsing inwards on landing; a bent body in the air; still wobbling after landing.'),
      practice: T('3 組 × 8 次，重點是每次落地都站穩不動 2 秒。', '3 × 8, holding every landing perfectly still for 2 seconds.'),
      use: T('每一個體操動作都以落地結束，「站穩」是裁判看的重點。', 'Every gymnastics skill ends with a landing, and sticking it is what the judges look for.'),
      bars: [['爆發力', 'Power', 85], ['落地控制', 'Landing control', 92], ['身體張力', 'Body tension', 82], ['平衡', 'Balance', 85]] },
    { id: 'tuck', n: 8, zh: '團身跳', py: 'Tuck Jump', en: 'Tuck Jump', type: T('跳躍', 'Jumping'), level: T('入門', 'Beginner'),
      tags: T(['空中團身', '翻騰動作的基礎'], ['Tucking in the air', 'The base of saltos']),
      ability: T('爆發力與核心', 'Power and core'),
      note: T('跳高 · 膝到胸 · 伸直再落地', 'JUMP HIGH · KNEES TO CHEST · OPEN BEFORE LANDING'),
      how: T('和直跳一樣起跳，到最高點時快速把膝蓋拉到胸前，手碰膝蓋。接著腿伸直、全身打開，再用軟膝落地站穩。',
        'Take off like a straight jump; at the top, snap the knees up to the chest and touch them with the hands. Then open out straight again and land on soft knees, standing still.'),
      mistakes: T('還沒跳高就收腿；落地時腿還縮著；落地站不穩。', 'Tucking before you have jumped high; landing still tucked; an unsteady landing.'),
      practice: T('3 組 × 6 次，先確定每次都在落地前把腿伸直。', '3 × 6, making sure the legs open before every landing.'),
      use: T('團身跳練的空中團身，就是之後前空翻、後空翻的團身姿勢。', 'The tuck you practise here is the same tuck used later in front and back saltos.'),
      bars: [['爆發力', 'Power', 90], ['核心', 'Core', 85], ['空間感', 'Air awareness', 85], ['落地控制', 'Landing control', 85]] },
    { id: 'lsit', n: 9, zh: 'L 字撐', py: 'L-Sit', en: 'L-Sit', type: T('力量', 'Strength'), level: T('初級', 'Novice'),
      tags: T(['手臂撐起全身', '腿伸直不碰地'], ['Arms hold the whole body up', 'Straight legs off the floor']),
      ability: T('核心與肩膀力量', 'Core and shoulder strength'),
      note: T('手臂伸直 · 肩膀下壓 · 腿伸直抬起', 'ARMS STRAIGHT · SHOULDERS DOWN · LEGS STRAIGHT AND UP'),
      how: T('坐在地上，腿伸直併攏，雙手平放在髖部兩旁。手臂伸直用力推地，肩膀往下壓遠離耳朵，把臀部和腿一起抬離地面，腿保持伸直、腳尖繃直。保持幾秒再慢慢坐下。',
        'Sit with straight legs together and the hands flat beside the hips. Push the floor away with straight arms, press the shoulders down away from the ears, and lift the seat and legs off the floor together, keeping the legs straight and the toes pointed. Hold a few seconds, then lower slowly.'),
      mistakes: T('聳肩；手肘彎曲；膝蓋彎曲；腿抬不起來就用力甩。', 'Shrugging; bent elbows; bent knees; swinging the legs up when they will not lift.'),
      practice: T('先做「撐起臀部、腳跟留在地上」3 × 10 秒，再練單腳抬起，最後雙腳。', 'Start with 3 × 10 seconds of lifting just the seat with the heels down, then one leg up, then both.'),
      use: T('L 字撐出現在雙槓、吊環和地板，也是很好的核心訓練。', 'The L-sit appears on parallel bars, rings and floor, and is excellent core training.'),
      bars: [['核心', 'Core', 92], ['肩膀力量', 'Shoulder strength', 88], ['大腿後側柔軟度', 'Hamstring flexibility', 70], ['手腕', 'Wrists', 65]] },
    { id: 'pike', n: 10, zh: '屈體前彎', py: 'Pike Stretch', en: 'Pike Stretch', type: T('柔軟度', 'Flexibility'), level: T('入門', 'Beginner'),
      tags: T(['大腿後側柔軟度', '從髖部往前折'], ['Hamstring flexibility', 'Fold from the hips']),
      ability: T('柔軟度', 'Flexibility'),
      note: T('坐直 · 從髖折 · 膝伸直 · 慢呼吸', 'SIT TALL · FOLD FROM THE HIPS · KNEES STRAIGHT · SLOW BREATHS'),
      how: T('坐直，腿伸直併攏、腳尖繃直，手臂上舉。從髖部往前折，胸口往大腿靠近，手往腳尖伸。膝蓋保持伸直，背部盡量拉長不要拱起。慢慢呼吸，停 20–30 秒，不要彈震。',
        'Sit tall with straight legs together, toes pointed and arms up. Fold forward from the hips, bringing the chest towards the thighs and reaching for the toes. Keep the knees straight and the back long rather than rounded. Breathe slowly and hold for 20–30 seconds without bouncing.'),
      mistakes: T('膝蓋彎曲；只彎上背；彈震硬壓；憋氣。', 'Bending the knees; rounding only the upper back; bouncing to force it; holding the breath.'),
      practice: T('每次練習結束後做 2–3 組，每組 20–30 秒。', '2–3 holds of 20–30 seconds at the end of each session.'),
      use: T('屈體姿勢出現在跳躍、空翻和雙槓動作中，好的柔軟度也能減少受傷。', 'The pike shape appears in jumps, saltos and bar skills, and good flexibility helps prevent injury.'),
      bars: [['柔軟度', 'Flexibility', 95], ['姿勢', 'Posture', 75], ['呼吸控制', 'Breathing', 72], ['耐心', 'Patience', 70]] }
  ];

  w.GYMNASTICS = { LIST: LIST, makeClip: makeClip };
})(window);
