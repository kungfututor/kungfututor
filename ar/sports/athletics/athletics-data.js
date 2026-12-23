/* Athletics (track and field) — 9 lessons: crouch start, sprinting, hurdles, race walking, long jump, triple jump,
 * high jump (Fosbury flop), shot put (glide) and javelin.
 * Side view. Running and walking cycles are drawn on the spot with the ground scrolling past (s / advance); the jumps
 * and throws travel across the stage (hip x) with `lift` for the flight. The crouch start uses absolute positions so the
 * hands and feet sit exactly on the track and the blocks. Our own wording of widely taught technique; the rules in the
 * page guide follow World Athletics.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function legs(n, f) { return { tu: n[0], tl: n[1], bu: f[0], bl: f[1] }; }
  function arms(n, f) { return { su: n[0], sl: n[1], fu: f[0], fl: f[1] }; }

  /* ---------- running: one leg's positions through a stride (thigh, shin angles; 0 = down, + = forward) ---------- */
  var TD = [16, 6], MID = [2, -16], OFF = [-28, -40], HEEL = [8, -112], DRIVE = [68, -12];
  var ARM_F = [52, 128], ARM_B = [-42, 38];                 // elbows about 90°: hand to chin height in front, past the hip behind

  /* ---------- 1. crouch start (absolute: hands on the track, feet on the blocks) ---------- */
  var LINE = 262, GA = 210, TRACK = 211;
  function fig(hip, t, fN, fF, extra) { return m({ x: hip.x, y: hip.y, t: t, h: 0, fN: fN, fF: fF, kbN: 1, kbF: 1 }, extra); }
  var FRONT_BLOCK = { x: LINE - 54, y: GA - 4 }, BACK_BLOCK = { x: LINE - 86, y: GA - 6 };
  function startClip() {
    var hands = { hN: { x: LINE - 3, y: TRACK }, hF: { x: LINE - 6, y: TRACK } };
    // on your marks: back knee on the track, shoulders over the hands, hips low
    var marks = fig({ x: 201, y: 165 }, 78, FRONT_BLOCK, BACK_BLOCK, m(hands, { h: 10, ftN: 40, ftF: 40 }));
    // set: hips up a little above the shoulders, front knee about 90°, back knee about 120–135°
    var set = fig({ x: 202, y: 140 }, 103, FRONT_BLOCK, BACK_BLOCK, m(hands, { h: 14, ftN: 48, ftF: 48 }));
    // drive: both legs push, the back leg leaves first and drives forward, the arms punch (front arm opposite the front leg)
    var push = fig({ x: 226, y: 140 }, 66, FRONT_BLOCK, { x: 214, y: 176 }, { h: 6, su: 112, sl: 150, fu: -52, fl: 2, ftN: 40, ftF: 90 });
    // first step: the back foot lands under the hips, the body leans about 45°, the front leg extends behind
    var step1 = fig({ x: 262, y: 128 }, 48, { x: 230, y: 197 }, { x: 266, y: GA }, { h: 4, su: -46, sl: 20, fu: 70, fl: 140, ftN: 50, ftF: 90 });
    var step2 = fig({ x: 300, y: 122 }, 38, { x: 302, y: GA }, { x: 270, y: 196 }, { h: 2, su: 70, sl: 140, fu: -46, fl: 20, ftN: 90, ftF: 50 });
    return [{ d: 900, p: marks, c: cap('就位：後膝著地，雙手在起跑線後，肩膀在手的正上方', 'On your marks: back knee down, hands behind the line, shoulders over the hands') },
      { d: 600, p: set, c: cap('預備：臀部抬到略高於肩，前膝約 90°，後膝約 120–135°，靜止不動', 'Set: hips up just above the shoulders, front knee about 90°, back knee 120–135° — and still') },
      { d: 500, p: set },
      { d: 170, p: push, c: cap('槍響：雙腳猛推起跑器，後腿先向前驅動，手臂有力擺動', 'Gun: push both feet hard against the blocks, the back leg drives through first, arms punch') },
      { d: 200, p: step1, c: cap('第一步落在臀部下方，身體前傾約 45°', 'First step lands under the hips; the body leans about 45°') },
      { d: 200, p: step2, c: cap('之後每一步逐漸抬起上身，步幅漸長', 'Each step after lifts the body a little and lengthens the stride') },
      { d: 600, p: step2 }];
  }

  /* ---------- 2. sprinting at full speed (on the spot, ground scrolling) ---------- */
  function sprintClip() {
    var T = { t: 6, h: -4 };
    return [{ d: 120, p: m(T, legs(TD, HEEL), arms(ARM_B, ARM_F), { s: 0 }), c: cap('腳掌在臀部下方偏前落地，用前腳掌著地', 'The foot lands just ahead of the hips, on the ball of the foot') },
      { d: 110, p: m(T, legs(MID, DRIVE), arms([-8, 70], [10, 90]), { s: 16 }), c: cap('擺動腿腳跟貼近臀部，膝蓋往前上方抬', 'Swing leg: heel tucks under the seat and the knee drives forward and up') },
      { d: 120, p: m(T, legs(OFF, DRIVE), arms(ARM_F, ARM_B), { s: 34, lift: 6 }), c: cap('蹬地腿完全伸展，雙腳短暫騰空', 'The push-off leg extends fully; both feet are briefly off the ground') },
      { d: 120, p: m(T, legs(HEEL, TD), arms(ARM_F, ARM_B), { s: 52 }), c: cap('手臂以肩為軸前後擺動，不要橫過身體', 'Arms swing forward and back from the shoulders, never across the body') },
      { d: 110, p: m(T, legs(DRIVE, MID), arms([10, 90], [-8, 70]), { s: 68 }) },
      { d: 120, p: m(T, legs(DRIVE, OFF), arms(ARM_B, ARM_F), { s: 86, lift: 6 }) }];
  }

  /* ---------- 3. hurdles (travels across the stage) ---------- */
  var HURDLE_X = 236, HURDLE_H = 112;                       // 1.067 m men's 110 m hurdle (0.0095 m per unit)
  function hurdlesClip() {
    var T = { h: -4 };
    return [{ d: 150, p: m(T, { x: 70, t: 10 }, legs(MID, DRIVE), arms(ARM_B, ARM_F)), c: cap('最後一步在欄前約 2 公尺起跨', 'Take off about 2 m before the hurdle') },
      { d: 130, p: m(T, { x: 112, t: 14 }, legs([86, -40], OFF), arms([-40, 40], [96, 96]), { lift: 8 }), c: cap('擺動腿屈膝向前上方帶，對側手臂前伸', 'Lead knee drives up first; the opposite arm reaches forward') },
      { d: 150, p: m(T, { x: 170, t: 34 }, legs([92, 82], [-30, -110]), arms([-36, 30], [100, 104]), { lift: 30 }), c: cap('擺動腿伸直過欄、上身前壓，起跨腿屈膝側開', 'Lead leg extends over the hurdle, chest dips forward, trail leg folds out to the side') },
      { d: 140, p: m(T, { x: 226, t: 26 }, legs([62, 30], [40, -40]), arms([-20, 30], [70, 100]), { lift: 30 }), c: cap('起跨腿膝蓋從側面高拉過欄', 'Trail knee is pulled through high and to the side') },
      { d: 130, p: m(T, { x: 278, t: 14 }, legs([2, 0], [76, -30]), arms(ARM_B, ARM_F), { lift: 4 }), c: cap('擺動腿快速下壓，在臀部下方落地，立刻繼續跑', 'Lead leg snaps down under the hips; run straight on') },
      { d: 150, p: m(T, { x: 330, t: 10 }, legs(OFF, DRIVE), arms(ARM_F, ARM_B)) },
      { d: 500, p: m(T, { x: 352, t: 8 }, legs(MID, [20, -60]), arms([-8, 70], [10, 90])) }];
  }

  /* ---------- 4. race walking (on the spot) ---------- */
  function walkClip() {
    var T = { t: 2, h: 0 }, A1 = [-36, 42], A2 = [40, 120];
    return [{ d: 260, p: m(T, legs([24, 24], [-22, -34]), arms(A1, A2), { s: 0, ftN: 118 }), c: cap('前腳腳跟著地時，前腿膝蓋必須伸直', 'The front leg lands heel first with the knee straight') },
      { d: 260, p: m(T, legs([0, 0], [16, -42]), arms([0, 70], [0, 70]), { s: 20 }), c: cap('前腿一直伸直到身體正上方（垂直）', 'It stays straight until the body passes over it (vertical)') },
      { d: 260, p: m(T, legs([-22, -34], [24, 24]), arms(A2, A1), { s: 40, ftF: 118 }), c: cap('後腳前腳掌離地前，前腳已經著地：永遠有一腳接觸地面', 'The front foot is down before the back toes leave: always in contact') },
      { d: 260, p: m(T, legs([16, -42], [0, 0]), arms([0, 70], [0, 70]), { s: 60 }), c: cap('髖部前後轉動拉長步幅，手臂屈肘 90° 快速擺動', 'Hips rotate to lengthen the stride; arms bent at 90° swing quickly') }];
  }

  /* ---------- 5. long jump (travels into the pit) ---------- */
  var BOARD_X = 150;
  function longjumpClip() {
    return [{ d: 140, p: m({ x: 40, t: 8, h: -4 }, legs(DRIVE, MID), arms(ARM_F, ARM_B)), c: cap('全速助跑，眼睛看前方不看板', 'Full-speed run-up, eyes forward, not on the board') },
      { d: 140, p: m({ x: 92, t: 2, h: 0 }, legs([20, -30], [-24, -30]), arms(ARM_B, ARM_F), { lift: -4 }), c: cap('倒數第二步稍長、重心稍降', 'Penultimate step a little longer and lower') },
      { d: 120, p: m({ x: 140, t: -4, h: 4 }, legs([22, 16], [70, -30]), arms([-40, 30], [110, 120])), c: cap('起跳腳整腳快速踏板，擺動腿膝蓋與對側手臂上抬', 'Plant the take-off foot flat and fast on the board; drive the free knee and the opposite arm up') },
      { d: 160, p: m({ x: 194, t: 0, h: -6 }, legs([-30, -40], [80, -20]), arms([150, 160], [-30, 20]), { lift: 42 }), c: cap('騰空：身體挺直、髖部向前', 'Flight: tall body, hips forward') },
      { d: 170, p: m({ x: 250, t: -6, h: -6 }, legs([-10, -60], [-20, -70]), arms([170, 170], [165, 165]), { lift: 56 }), c: cap('空中「挺身」：雙臂上舉，雙腿在身體下後方', 'Hang in the air: arms high, both legs below and behind') },
      { d: 170, p: m({ x: 304, t: 34, h: -10 }, legs([84, 84], [80, 82]), arms([60, 60], [56, 56]), { lift: 44 }), c: cap('落地前雙腿向前伸、雙臂向前下壓', 'Before landing: legs reach forward, arms sweep down and forward') },
      { d: 160, p: m({ x: 336, t: 50, h: -10 }, legs([70, 0], [66, 2]), arms([20, 30], [16, 26])), c: cap('腳跟先觸沙，順勢屈膝向前倒，不要往後坐', 'Heels touch first; bend the knees and fall forward, never back') },
      { d: 600, p: m({ x: 344, t: 54, h: -10 }, legs([70, 0], [66, 2]), arms([20, 30], [16, 26])) }];
  }

  /* ---------- 6. triple jump: hop, step, jump ---------- */
  function triplejumpClip() {
    return [{ d: 120, p: m({ x: 20, t: 6, h: -4 }, legs([22, 14], [60, -30]), arms([-40, 30], [80, 110])), c: cap('單腳（例如右腳）踏板起跳', 'Take off from one foot (say the right) on the board') },
      { d: 160, p: m({ x: 62, t: 4, h: -4 }, legs([-20, -60], [40, -50]), arms([40, 90], [-30, 40]), { lift: 26 }), c: cap('單足跳：在空中把起跳腿換到前面', 'Hop: cycle the take-off leg through in the air') },
      { d: 110, p: m({ x: 102, t: 4, h: -4 }, legs([20, 12], [-30, -40]), arms([-40, 30], [-40, 30])), c: cap('用同一隻腳落地', 'Land on the same foot') },
      { d: 160, p: m({ x: 150, t: 6, h: -4 }, legs([-40, -40], [82, -6]), arms([90, 110], [80, 100]), { lift: 22 }), c: cap('跨步跳：大腿抬平成大跨步', 'Step: hold a big split, front thigh level') },
      { d: 110, p: m({ x: 196, t: 4, h: -4 }, legs([-20, -50], [20, 12]), arms([-40, 30], [-40, 30])), c: cap('換另一隻腳落地', 'Land on the other foot') },
      { d: 180, p: m({ x: 254, t: -4, h: -6 }, legs([-20, -60], [-10, -60]), arms([165, 165], [160, 160]), { lift: 40 }), c: cap('跳躍：和跳遠一樣，雙臂上舉', 'Jump: as in the long jump, arms high') },
      { d: 160, p: m({ x: 304, t: 34, h: -10 }, legs([84, 84], [80, 82]), arms([60, 60], [56, 56]), { lift: 22 }) },
      { d: 160, p: m({ x: 330, t: 50, h: -10 }, legs([70, 0], [66, 2]), arms([20, 30], [16, 26])), c: cap('雙腳向前落入沙坑', 'Land both feet forward in the sand') },
      { d: 600, p: m({ x: 336, t: 54, h: -10 }, legs([70, 0], [66, 2]), arms([20, 30], [16, 26])) }];
  }

  /* ---------- 7. high jump: the Fosbury flop (the bar seen end-on) ---------- */
  var BAR_X = 214, BAR_H = 190, MAT_H = 58;                // bar 1.80 m (a good club height), landing mat ~ 0.55 m
  function highjumpClip() {
    return [{ d: 140, p: m({ x: 70, t: -8, h: 2 }, legs(MID, DRIVE), arms(ARM_F, ARM_B)), c: cap('弧線助跑最後幾步：身體向弧內傾', 'Last strides of the curved run-up: lean in towards the centre of the curve') },
      { d: 120, p: m({ x: 150, t: -14, h: 4 }, legs([26, 20], [-20, -40]), arms([-40, 20], [-40, 20])), c: cap('遠離橫桿的那隻腳踏地起跳', 'Plant the foot further from the bar') },
      { d: 140, p: m({ x: 168, t: -8, h: 0 }, legs([0, 0], [96, -6]), arms([150, 150], [146, 146]), { lift: 16 }), c: cap('擺動腿屈膝上抬、雙臂上舉，身體轉成背對橫桿', 'Drive the free knee and arms up; the body turns its back to the bar') },
      { d: 170, p: m({ x: 196, t: 40, h: -20 }, legs([-10, -20], [-4, -16]), arms([-10, 10], [-14, 6]), { lift: 70 }), c: cap('頭與肩先過桿', 'Head and shoulders go over first') },
      { d: 170, p: m({ x: 214, t: 108, h: -40 }, legs([-40, -75], [-36, -71]), arms([-30, -20], [-34, -24]), { lift: 126 }), c: cap('背弓：臀部推高、頭與雙腳垂下', 'Arch: hips pushed up, head and feet hang down') },
      { d: 170, p: m({ x: 232, t: 120, h: -20 }, legs([-150, -152], [-146, -148]), arms([-30, -20], [-34, -24]), { lift: 124 }), c: cap('收下巴、雙腿往上踢過桿', 'Tuck the chin and kick the legs up over the bar') },
      { d: 200, p: m({ x: 262, t: 96, h: 10 }, legs([-170, -174], [-166, -170]), arms([-60, -40], [-64, -44]), { lift: MAT_H }), c: cap('用上背落在軟墊上', 'Land on the upper back on the mat') },
      { d: 600, p: m({ x: 266, t: 94, h: 10 }, legs([-176, -180], [-172, -176]), arms([-60, -40], [-64, -44]), { lift: MAT_H }) }];
  }

  /* ---------- 8. shot put: the glide (throws towards +x) ---------- */
  function shotClip() {
    var NECK = [-20, 135];                                  // the shot pressed into the neck, elbow out
    return [{ d: 700, p: m({ x: 150, face: -1, t: 6, h: 0 }, legs([2, 0], [-2, 0]), arms(NECK, [60, 70])), c: cap('背對投擲方向站在圈後，鉛球貼在頸部', 'Stand at the back of the circle facing away from the throw, the shot pressed into the neck') },
      { d: 500, p: m({ x: 150, face: -1, t: 62, h: -20 }, legs([40, -20], [-40, -40]), arms(NECK, [70, 105])), c: cap('上身前傾、支撐腿屈膝，另一腳向後', 'Bend forward over the bent supporting leg, the other leg reaching back') },
      { d: 260, p: m({ x: 176, face: -1, t: 56, h: -16 }, legs([60, -40], [-80, -76]), arms(NECK, [70, 105]), { lift: 6 }), c: cap('滑步：支撐腳低低地向後滑到圈中央', 'Glide: the supporting foot drives low and fast back to the centre') },
      { d: 300, p: m({ x: 196, face: -1, t: 34, h: -10 }, legs([40, -30], [-52, -46]), arms(NECK, [80, 112])), c: cap('發力位置：雙腳著地、髖與肩扭轉、重心在後腳', 'Power position: both feet down, hips and shoulders wound up, weight over the back foot') },
      { d: 160, p: m({ x: 206, face: 0.2, t: 4, h: -10 }, legs([8, 4], [30, 26]), arms([110, 150], [-30, 10])), c: cap('蹬腿、轉髖、挺胸，再把手臂推出', 'Drive the legs, turn the hips, lift the chest — then the arm punches') },
      { d: 160, p: m({ x: 214, face: 1, t: -8, h: -12 }, legs([-6, -2], [26, 22]), arms([142, 142], [-40, -20]), { lift: 4 }), c: cap('約 40° 角推出，手腕最後一撥', 'Push out at about 40°, flicking the wrist last') },
      { d: 600, p: m({ x: 222, face: 1, t: 20, h: -6 }, legs([10, -10], [-30, -40]), arms([110, 120], [20, 40])), c: cap('換腳緩衝，留在圈內，從圈後半離開', 'Switch feet to stop, stay in the circle and leave from the back half') }];
  }

  /* ---------- 9. javelin (throws towards +x) ---------- */
  function javelinClip() {
    var CARRY = [150, 170], BACK = [-82, -80];
    return [{ d: 220, p: m({ x: 40, t: 6, h: -2, ja: 10 }, legs(MID, DRIVE), arms(CARRY, ARM_B)), c: cap('標槍舉在頭旁，槍尖略向下，加速助跑', 'Carry the javelin above the shoulder, tip slightly down, and accelerate') },
      { d: 200, p: m({ x: 96, t: -6, h: 0, ja: 34 }, legs(OFF, DRIVE), arms(BACK, [60, 100])), c: cap('引槍：手臂向後伸直，肩膀側轉', 'Withdrawal: take the arm straight back and turn the shoulders side-on') },
      { d: 180, p: m({ x: 148, t: -18, h: 4, ja: 34 }, legs([40, 20], [-40, -50]), arms(BACK, [80, 90]), { lift: 10 }), c: cap('交叉步：後腳從前面跨過，上身後仰', 'Crossover step: the back leg crosses in front, the body leans back') },
      { d: 150, p: m({ x: 186, t: -24, h: 6, ja: 34 }, legs([-30, -30], [34, 34]), arms(BACK, [90, 80])), c: cap('前腳伸直有力地「制動」', 'Plant the front leg straight and firm — the block') },
      { d: 130, p: m({ x: 204, t: 4, h: 0, ja: 38 }, legs([-30, -60], [30, 30]), arms([172, 178], [-30, -10])), c: cap('髖、胸、肩依序向前，手肘高過肩', 'Hips, chest and shoulder come through in turn; the elbow passes high above the shoulder') },
      { d: 130, p: m({ x: 216, t: 26, h: -4, ja: 38, jo: 1 }, legs([-10, -40], [26, 20]), arms([120, 128], [-40, -20])), c: cap('沿槍身方向直線出手', 'Release straight along the line of the javelin') },
      { d: 600, p: m({ x: 232, t: 30, h: -6, jo: 1 }, legs([40, 0], [-30, -40]), arms([60, 70], [-30, -10])), c: cap('後腳跨前緩衝，不可越過投擲弧線', 'The back leg comes through to stop you — never over the arc') }];
  }

  /* ---------- clips ---------- */
  /* ---------- wrist, hand shape and foot detail (owner's orders 18 Dec 2026) ----------
   * ft rel = the foot against the shin's right angle: negative = toes pointed (on the ball or toes), positive = toes pulled up (heel first).
   * hs = hand shape; flat = the way the fingers point with the palm flat on the track (90 = forward). Sources are the lesson captions;
   * "assumption" marks values the caption does not state. */
  function wClamp(v) { v = ((v + 540) % 360) - 180; return Math.max(-70, Math.min(75, v)); }
  function armAng(p) {                                      // forearm angles of a pose whose hands sit on targets
    var J = w.KTFigure.solve(m({ su: 4, sl: 6, fu: -4, fl: -2, ftN: 90, ftF: 90, kbN: 1, kbF: 1, t: 0 }, p), { groundY: 214, scale: 1, cx: 0 });
    return { sl: Math.atan2(J.hN.x - J.eN.x, J.hN.y - J.eN.y) / D2R, fl: Math.atan2(J.hF.x - J.eF.x, J.hF.y - J.eF.y) / D2R };
  }
  function dtl(F, i, o) {
    var f = F[i]; if (!f || !o) return; var q = {}, a;
    if (o.hs) { q.hsN = o.hs; q.hsF = o.hs; }
    if (o.hsN) q.hsN = o.hsN;
    if (o.hsF) q.hsF = o.hsF;
    if (typeof o.wN === 'number') q.wN = o.wN;
    if (typeof o.wF === 'number') q.wF = o.wF;
    if (o.flat !== undefined) { a = f.p.hN ? armAng(f.p) : { sl: f.p.sl, fl: f.p.fl }; q.wN = wClamp(o.flat - a.sl); q.wF = wClamp(o.flat - a.fl); }
    if (typeof o.fN === 'number' && typeof f.p.tl === 'number') q.ftN = f.p.tl + 90 + o.fN;
    if (typeof o.fF === 'number' && typeof f.p.bl === 'number') q.ftF = f.p.bl + 90 + o.fF;
    f.p = m(f.p, q);
  }
  var DETAIL = {
    start: function (F) {                                   // hands on the track: fingers forward, the hand arched on its fingertips
      [0, 1, 2].forEach(function (i) { dtl(F, i, { hs: 'claw', flat: 90 }); });                 // caption: "hands behind the line" (finger arch: assumption)
      dtl(F, 3, { hs: 'relaxed' }); dtl(F, 4, { hs: 'relaxed' }); dtl(F, 5, { hs: 'relaxed' }); dtl(F, 6, { hs: 'relaxed' }); },
    sprint: function (F) {
      F.forEach(function (f, i) { dtl(F, i, { hs: 'relaxed' }); });                              // relaxed hands, elbows about 90 (caption: arms swing from the shoulders)
      dtl(F, 0, { fN: -25, fF: 15 });                                                            // caption: lands "on the ball of the foot"; the heel tucking under the seat: foot pulled up (assumption)
      dtl(F, 1, { fF: 15 }); dtl(F, 2, { fN: -45, fF: 10 });                                     // caption: "the push-off leg extends fully": toes pointed
      dtl(F, 3, { fN: 15, fF: -25 }); dtl(F, 4, { fN: 10 }); dtl(F, 5, { fF: -45 }); },
    hurdles: function (F) { F.forEach(function (f, i) { dtl(F, i, { hs: 'relaxed' }); }); dtl(F, 2, { fN: 20 }); dtl(F, 3, { fN: 15 }); },   // lead foot toes pulled up over the hurdle (assumption)
    walk: function (F) {
      F.forEach(function (f, i) { dtl(F, i, { hs: 'relaxed' }); });
      dtl(F, 0, { fN: 25, fF: -35 }); dtl(F, 2, { fN: -35, fF: 25 }); dtl(F, 1, { fN: 0, fF: 0 }); dtl(F, 3, { fN: 0, fF: 0 }); },   // (every frame names its foot angles: a missing one kept the last angle and then snapped)
                         // caption: "lands heel first" (toes up); the back foot pushes off on its toes
    longjump: function (F) { dtl(F, 5, { fN: 25, fF: 25 }); dtl(F, 6, { fN: 25, fF: 25 }); dtl(F, 7, { fN: 25, fF: 25 }); },   // caption: "heels touch first" in the sand
    triplejump: function (F) { dtl(F, 6, { fN: 25, fF: 25 }); dtl(F, 7, { fN: 25, fF: 25 }); dtl(F, 8, { fN: 25, fF: 25 }); },
    highjump: function (F) { F.forEach(function (f, i) { dtl(F, i, { hs: 'relaxed' }); }); },
    shot: function (F) {
      [0, 1, 2, 3, 4].forEach(function (i) { dtl(F, i, { hsN: 'claw', wN: 35 }); });             // caption: "the shot pressed into the neck": fingers spread under it, wrist cocked back
      dtl(F, 5, { hsN: 'open', wN: -35 }); dtl(F, 6, { hsN: 'open', wN: -10 });                  // caption: "push out at about 40 degrees, flicking the wrist last"
      [0, 1, 2, 3, 4, 5, 6].forEach(function (i) { dtl(F, i, { hsF: 'open' }); }); },           // free arm balances (assumption)
    javelin: function (F) {
      [0, 1, 2, 3, 4].forEach(function (i) { dtl(F, i, { hsN: 'grip', wN: 0 }); });              // the throwing hand grips the javelin (caption: "carry the javelin above the shoulder")
      dtl(F, 5, { hsN: 'open', wN: -20 }); dtl(F, 6, { hsN: 'relaxed', wN: 0 });                 // release: fingers let go, small wrist flick (assumption)
      F.forEach(function (f, i) { dtl(F, i, { hsF: 'relaxed' }); }); }
  };
  function clips(id) {
    var F = id === 'start' ? startClip() : id === 'sprint' ? sprintClip() : id === 'hurdles' ? hurdlesClip() : id === 'walk' ? walkClip() :
      id === 'longjump' ? longjumpClip() : id === 'triplejump' ? triplejumpClip() : id === 'highjump' ? highjumpClip() :
      id === 'shot' ? shotClip() : javelinClip();
    if (DETAIL[id]) DETAIL[id](F);
    return F;
  }

  function makeClip(s, view, level, lang) {
    var F = clips(s.id), onSpot = s.id === 'sprint' || s.id === 'walk', abs = s.id === 'start';
    var scale = s.id === 'triplejump' ? 0.62 : s.id === 'highjump' ? 0.72 : abs ? 0.85 : 0.78;
    return {
      scale: scale, base: { x: abs ? 200 : onSpot ? 200 : 40 }, cx: abs ? 200 : 210, ticks: onSpot, ground: onSpot ? undefined : false,
      advance: onSpot ? (s.id === 'sprint' ? 104 : 80) : 0, labelAt: [350, 34], still: 0.3, frames: F, freeHands: s.id === 'start',
      props: function (J, c) {
        var sc = c.scale, gy = c.gy, back = '', fr = '', hud = '';
        var cx = abs ? 200 : 210;
        var sx = function (x) { return cx + (x - cx) * sc; }, sh = function (h) { return gy - h * sc; };
        if (!onSpot) back += S.line({ x: 0, y: gy }, { x: 420, y: gy }, C.ink, 2.5);                      // the track / runway
        if (s.id === 'start') {
          back += S.line({ x: sx(LINE), y: gy }, { x: sx(LINE), y: gy - 3 }, '#fff', 6);
          back += S.rect(sx(LINE) - 1, gy - 2, 4, 4, '#fff', C.ink, 1);                                    // the start line
          [FRONT_BLOCK, BACK_BLOCK].forEach(function (b) {                                                  // the block pedals
            back += S.poly([{ x: sx(b.x - 6), y: gy }, { x: sx(b.x + 2), y: sh(GA + 3 - b.y + 12) }, { x: sx(b.x + 6), y: gy }], '#5D6475', 2.5, '#C9C7C0');
          });
        }
        if (s.id === 'hurdles') {
          var hx = sx(HURDLE_X), top = sh(HURDLE_H);
          back += S.line({ x: hx - 3, y: gy }, { x: hx - 3, y: top }, '#5D6475', 3) + S.line({ x: hx - 3, y: gy }, { x: hx + 14, y: gy }, '#5D6475', 3);
          fr += S.rect(hx - 6, top - 3, 6, 9, '#fff', C.ink, 2);
        }
        if (s.id === 'longjump' || s.id === 'triplejump') {
          var bx = s.id === 'longjump' ? BOARD_X : 6, pit = s.id === 'longjump' ? 300 : 286;
          back += S.rect(sx(bx) - 8, gy - 1, 10, 4, '#fff', C.ink, 1.5);                                   // take-off board
          back += S.rect(sx(pit), gy - 2, 420 - sx(pit), 6, '#E8D7A8', '#C9A66B', 1.5);                     // sand pit
        }
        if (s.id === 'highjump') {
          var bxx = sx(BAR_X), bt = sh(BAR_H), mt = sh(MAT_H);
          back += S.rect(sx(BAR_X - 24), mt, 420 - sx(BAR_X - 24), gy - mt, '#7FA6D6', '#3E6AA6', 2);          // landing mat
          back += S.line({ x: bxx, y: gy }, { x: bxx, y: bt - 12 }, '#5D6475', 2, ' opacity=".55"');          // the far upright
          fr += S.circle({ x: bxx, y: bt }, 4, '#FFD24A', C.ink, 2);                                         // the bar, end-on
        }
        if (s.id === 'shot') {
          back += S.rect(sx(150) - 30, gy - 1, 100, 3, '#C9C7C0', '#5D6475', 1);                             // the circle
          back += S.rect(sx(150) + 66, gy - 10, 6, 10, '#fff', C.ink, 1.5);                                  // stop board
          var hand = J.hN, ps = c.pose;
          var shot = ps.face > 0.9 && ps.lift > 2 ? { x: hand.x + 14, y: hand.y - 10 } : { x: hand.x + 1, y: hand.y - 4 };
          fr += S.circle(shot, 6 * sc + 2, '#3A3F4B', C.ink, 1.5);
        }
        if (s.id === 'javelin') {
          var p = c.pose, a = (p.ja || 0) * D2R, L = 150 * sc, h2 = J.hN;
          var tip = { x: h2.x + L * 0.55 * Math.cos(a), y: h2.y - L * 0.55 * Math.sin(a) }, tail = { x: h2.x - L * 0.45 * Math.cos(a), y: h2.y + L * 0.45 * Math.sin(a) };
          if (p.jo) { var dx = 40 * (p.jo || 0); tip = { x: tip.x + dx, y: tip.y - dx * 0.75 }; tail = { x: tail.x + dx, y: tail.y - dx * 0.75 }; }
          fr += S.line(tail, tip, '#8A6D3B', 2.5) + S.line(S.mid(tail, tip, 0.5), S.mid(tail, tip, 0.56), C.ink, 4);
          back += S.line({ x: sx(236), y: gy }, { x: sx(236), y: gy - 2 }, '#fff', 4);                       // the throwing arc
        }
        return { back: back, front: fr, hud: hud };
      }
    };
  }

  /* ---------- the nine lessons ---------- */
  var LIST = [
    { id: 'start', n: 1, zh: '蹲踞式起跑', py: 'Crouch Start', en: 'Crouch Start',
      type: { zh: '短跑 · 起跑', en: 'Sprints · start' }, muscles: { zh: '臀腿爆發力、反應', en: 'Leg and hip power, reaction' },
      equip: { zh: '起跑器、跑道', en: 'Starting blocks, track' }, dose: { zh: '6–10 次 × 10–20 公尺', en: '6–10 starts × 10–20 m' },
      tags: { zh: ['100–400 公尺都用起跑器', '就位、預備、槍響'], en: ['Blocks for every race up to 400 m', 'On your marks, set, go'] },
      note: { zh: '預備時靜止 · 雙腳推 · 低低地衝出', en: 'STILL IN SET · PUSH WITH BOTH FEET · STAY LOW' },
      how: { zh: '就位：雙腳踩在起跑器上，後膝著地，雙手在起跑線後、與肩同寬，肩膀在手的正上方。預備：臀部抬到略高於肩，前膝約 90°、後膝約 120–135°，全身靜止。槍響時雙腳同時猛推起跑器，後腿先向前驅動，手臂有力前後擺，身體前傾約 45° 衝出，之後每一步慢慢抬起上身。',
        en: 'On your marks: feet in the blocks, back knee down, hands behind the line about shoulder-width, shoulders over the hands. Set: lift the hips just above the shoulders — front knee about 90°, back knee 120–135° — and hold completely still. At the gun push hard against both blocks, drive the back leg through first and punch the arms, coming out at about 45°; lift the body a little with each step.' },
      mistakes: { zh: '預備時移動（搶跑）；臀部抬太高或太低；第一步就站直；手臂橫擺；第一步跨太大落在身體前方。', en: 'Moving in the set position (a false start); hips too high or too low; standing up in the first step; arms swinging across the body; over-striding so the first step lands in front of the body.' },
      practice: { zh: '先練站立式起跑，再用起跑器練 10–20 公尺衝刺，每次之間充分休息；請同伴喊口令或拍手。', en: 'Practise standing starts first, then 10–20 m sprints from the blocks with full rest between; have a partner call the commands or clap.' },
      use: { zh: '短跑的前 30 公尺就決定大半成績；好的起跑能少輸零點幾秒。', en: 'The first 30 m decide much of a sprint; a good start saves tenths of a second.' },
      bars: [['爆發力', 'Power', 92], ['反應', 'Reaction', 88], ['身體姿勢', 'Body angle', 85], ['協調', 'Coordination', 80]] },

    { id: 'sprint', n: 2, zh: '全速跑姿', py: 'Sprinting', en: 'Sprinting at Full Speed',
      type: { zh: '短跑 · 途中跑', en: 'Sprints · top speed' }, muscles: { zh: '腿後肌、臀、小腿', en: 'Hamstrings, glutes, calves' },
      equip: { zh: '跑道、釘鞋', en: 'Track, spikes' }, dose: { zh: '4–6 次 × 30–60 公尺', en: '4–6 runs × 30–60 m' },
      tags: { zh: ['高抬膝、前腳掌著地', '手臂前後擺'], en: ['Knees up, land on the ball of the foot', 'Arms forward and back'] },
      note: { zh: '身體挺直 · 抬膝 · 腳在臀下落地', en: 'TALL BODY · KNEES UP · FEET LAND UNDER THE HIPS' },
      how: { zh: '身體挺直、略向前傾，頭部放鬆。腳用前腳掌在臀部下方偏前落地，蹬地時腿完全伸展；擺動腿腳跟貼近臀部，膝蓋往前上方帶到接近水平。手臂屈肘約 90°，以肩為軸前後擺動：前擺到下巴高度，後擺過髖部。肩膀和臉部放鬆。',
        en: 'Run tall with a slight forward lean and a relaxed head. Each foot lands on its ball just ahead of the hips, and the leg extends fully as it pushes off; the swing leg tucks its heel under the seat and drives the knee forward and up towards level. Arms bent about 90° swing from the shoulders — to chin height in front and past the hip behind. Keep the shoulders and face relaxed.' },
      mistakes: { zh: '腳跟先著地或跨步太大（腳落在身體前方煞車）；後仰；手臂橫擺；聳肩咬牙。', en: 'Heel striking or over-striding so the foot lands far in front and brakes; leaning back; arms crossing the body; tense shoulders and jaw.' },
      practice: { zh: '暖身做高抬腿、後踢腿、A 字跳各 2 × 20 公尺；再做 30–60 公尺加速跑，每次走回起點恢復。', en: 'Warm up with high knees, butt kicks and A-skips, 2 × 20 m each; then 30–60 m build-up runs, walking back to recover each time.' },
      use: { zh: '跑得快的姿勢也是最省力、最不易受傷的姿勢，所有運動項目都用得上。', en: 'Fast running form is also the most efficient and least injury-prone — useful in nearly every sport.' },
      bars: [['速度', 'Speed', 95], ['腿後肌', 'Hamstrings', 85], ['協調', 'Coordination', 88], ['放鬆', 'Relaxation', 80]] },

    { id: 'hurdles', n: 3, zh: '跨欄', py: 'Hurdles', en: 'Hurdle Clearance',
      type: { zh: '跨欄 · 過欄', en: 'Hurdles · clearance' }, muscles: { zh: '髖部活動度、速度', en: 'Hip mobility, speed' },
      equip: { zh: '欄架（先用低欄）', en: 'Hurdles (start low)' }, dose: { zh: '4–6 組 × 3–5 欄', en: '4–6 runs over 3–5 hurdles' },
      tags: { zh: ['跨過去，不是跳過去', '男子 110 公尺欄高 1.067 公尺'], en: ['Run over it, don\'t jump it', 'Men\'s 110 m hurdle: 1.067 m'] },
      note: { zh: '膝先帶 · 上身前壓 · 側拉起跨腿', en: 'KNEE FIRST · CHEST DOWN · TRAIL LEG OUT AND THROUGH' },
      how: { zh: '在欄前約 2 公尺起跨。擺動腿先屈膝向前上方帶，再伸直過欄，上身同時前壓，對側手臂前伸。起跨腿屈膝從側面打開，膝蓋高拉過欄後向前。擺動腿快速下壓，在臀部下方落地，立刻繼續跑向下一欄，盡量貼著欄架、減少騰空高度。',
        en: 'Take off about 2 m before the hurdle. The lead leg drives knee-first, then extends over the hurdle while the chest dips forward and the opposite arm reaches ahead. The trail leg folds out to the side and its knee is pulled through high and forward. The lead leg snaps down to land under the hips and you run straight on, skimming the hurdle rather than jumping high.' },
      mistakes: { zh: '起跨點太近；跳得太高；擺動腿伸直直接踢起（失去平衡）；上身後仰；起跨腿從下面拖過。', en: 'Taking off too close; jumping too high; kicking the straight lead leg up from the ground; leaning back; dragging the trail leg underneath.' },
      practice: { zh: '先用很低的欄或標誌桶練「走過欄」：只練起跨腿，再只練擺動腿，3 × 5 欄；之後慢跑過低欄。', en: 'Begin with very low hurdles or cones and walk over them — trail-leg drills, then lead-leg drills, 3 × 5 hurdles — then jog over low hurdles.' },
      use: { zh: '跨欄結合速度與節奏；欄間步數固定（110 公尺欄為 3 步），練的是節奏感。', en: 'Hurdling joins speed and rhythm — a fixed number of strides between hurdles (three in the 110 m) — so it trains rhythm.' },
      bars: [['髖部活動度', 'Hip mobility', 92], ['速度', 'Speed', 88], ['節奏', 'Rhythm', 90], ['勇氣', 'Commitment', 80]] },

    { id: 'walk', n: 4, zh: '競走', py: 'Race Walking', en: 'Race Walking',
      type: { zh: '競走 · 技術', en: 'Race walk · technique' }, muscles: { zh: '小腿、脛前肌、髖部', en: 'Calves, shins, hips' },
      equip: { zh: '跑鞋（平底）', en: 'Flat running shoes' }, dose: { zh: '6–10 × 200 公尺技術走', en: '6–10 × 200 m technique walks' },
      tags: { zh: ['永遠有一腳著地', '前腿伸直到垂直'], en: ['Always one foot on the ground', 'Front leg straight until vertical'] },
      note: { zh: '腳跟著地 · 膝蓋伸直 · 不騰空', en: 'HEEL FIRST · STRAIGHT KNEE · NEVER AIRBORNE' },
      how: { zh: '前腳腳跟先著地，著地瞬間到身體經過它正上方之前，前腿膝蓋必須伸直。後腳的前腳掌離地前，前腳已經著地，所以永遠有一腳接觸地面。髖部前後轉動以拉長步幅，手臂屈肘約 90° 快速擺動，步頻要高。',
        en: 'Land on the heel of the front foot, and keep that knee straight from the moment it touches down until the body passes over it. The front foot is down before the back toes leave, so one foot is always on the ground. Let the hips rotate forward and back to lengthen the stride, swing the arms quickly with the elbows at about 90°, and keep the cadence high.' },
      mistakes: { zh: '著地時膝蓋彎曲；雙腳同時離地（等於在跑）；步幅太大；手臂擺太高。', en: 'A bent knee at landing; both feet off the ground (running); over-long strides; arms swinging too high.' },
      practice: { zh: '先慢走練「腳跟著地、膝蓋伸直」，對著手機錄影從側面檢查；再逐漸加快步頻。', en: 'Walk slowly first, practising heel-first landings with a straight knee, and film yourself side-on to check; then build the cadence.' },
      use: { zh: '奧運競走有兩條規則：不能騰空、前腿要伸直；裁判用肉眼判定。', en: 'Olympic race walking has two rules — no visible loss of contact, and a straightened front leg — judged by eye.' },
      bars: [['技術', 'Technique', 95], ['耐力', 'Endurance', 90], ['髖部活動度', 'Hip mobility', 82], ['步頻', 'Cadence', 85]] },

    { id: 'longjump', n: 5, zh: '跳遠', py: 'Long Jump', en: 'Long Jump',
      type: { zh: '跳躍 · 水平', en: 'Jumps · horizontal' }, muscles: { zh: '速度、單腿爆發力', en: 'Speed, single-leg power' },
      equip: { zh: '助跑道、起跳板、沙坑', en: 'Runway, board, sand pit' }, dose: { zh: '6–8 次短助跑跳', en: '6–8 short-approach jumps' },
      tags: { zh: ['速度轉成距離', '踩線即犯規'], en: ['Turning speed into distance', 'Over the line is a foul'] },
      note: { zh: '全速助跑 · 快速踏板 · 向前落地', en: 'FAST RUN-UP · QUICK PLANT · LAND FORWARD' },
      how: { zh: '全速且穩定地助跑，倒數第二步稍長、重心稍降。起跳腳整腳快速踏在板上，擺動腿膝蓋和對側手臂上抬，身體挺直騰空。在空中保持平衡（例如「挺身式」雙臂上舉），落地前雙腿向前伸、雙臂向前下壓；腳跟先觸沙，屈膝向前倒。',
        en: 'Run up fast and consistently, with the penultimate step a little longer and lower. Plant the take-off foot flat and quickly on the board while the free knee and the opposite arm drive up, and fly with a tall body. Stay balanced in the air (for example the "hang", arms high), then reach the legs forward and sweep the arms down before landing; touch the sand heels first and fall forward.' },
      mistakes: { zh: '踩線；最後幾步減速或碎步；起跳時往後仰；落地後往後坐（從最後的痕跡量起）。', en: 'Stepping over the line; slowing down or shuffling into the board; leaning back at take-off; sitting back on landing (the jump is measured to the nearest mark).' },
      practice: { zh: '先用 4–6 步短助跑練起跳與落地，再逐漸加長；固定助跑起點並記錄步數。', en: 'Start with 4–6-stride approaches to learn the take-off and landing, then lengthen; fix your run-up start and count the strides.' },
      use: { zh: '跳遠把速度轉換成距離；成績從起跳線量到沙坑中最近的痕跡。', en: 'The long jump turns speed into distance, measured from the take-off line to the nearest mark in the sand.' },
      bars: [['速度', 'Speed', 92], ['單腿爆發力', 'Single-leg power', 90], ['踏板準確', 'Board accuracy', 85], ['空中平衡', 'Air balance', 75]] },

    { id: 'triplejump', n: 6, zh: '三級跳遠', py: 'Triple Jump', en: 'Triple Jump',
      type: { zh: '跳躍 · 水平', en: 'Jumps · horizontal' }, muscles: { zh: '單腿力量、節奏', en: 'Single-leg strength, rhythm' },
      equip: { zh: '助跑道、起跳板、沙坑', en: 'Runway, board, sand pit' }, dose: { zh: '6–8 次短助跑', en: '6–8 short-approach jumps' },
      tags: { zh: ['單足跳、跨步跳、跳躍', '左左右或右右左'], en: ['Hop, step and jump', 'Right-right-left or left-left-right'] },
      note: { zh: '同腳落地 · 換腳 · 再跳 · 平均三段', en: 'SAME FOOT · OTHER FOOT · JUMP · EVEN PHASES' },
      how: { zh: '踏板用單腳起跳（例如右腳），單足跳在空中把起跳腿換到前面，並用同一隻腳落地；接著跨步跳，大腿抬平成大跨步，用另一隻腳落地；最後像跳遠一樣起跳，雙腳落入沙坑。三段的距離要平均，不要第一跳就用盡全力。',
        en: 'Take off from one foot on the board (say the right). In the hop, cycle that leg through in the air and land on the same foot; in the step, hold a big split with the front thigh level and land on the other foot; then jump as in the long jump and land both feet in the sand. Keep the three phases even — don\'t spend everything on the hop.' },
      mistakes: { zh: '第一跳太高太遠，後面接不下去；落地時腳在身體前方煞車；用錯腳落地（犯規）。', en: 'A hop that is too high and long, leaving nothing for the rest; landing with the foot far in front and braking; landing on the wrong foot (a foul).' },
      practice: { zh: '先原地做單腳連續跳、交換跨步跳，再從 3–5 步短助跑做完整動作。', en: 'Drill bounding on one leg and alternate-leg bounds first, then full jumps from a 3–5-stride approach.' },
      use: { zh: '三級跳遠訓練節奏與單腿力量，是最講究「連續」的跳躍項目。', en: 'The triple jump builds rhythm and single-leg strength — the jump where flow matters most.' },
      bars: [['單腿力量', 'Single-leg strength', 92], ['節奏', 'Rhythm', 90], ['速度', 'Speed', 85], ['平衡', 'Balance', 82]] },

    { id: 'highjump', n: 7, zh: '跳高（背越式）', py: 'High Jump', en: 'High Jump (Fosbury Flop)',
      type: { zh: '跳躍 · 垂直', en: 'Jumps · vertical' }, muscles: { zh: '單腿彈跳、背部柔軟度', en: 'Single-leg spring, back flexibility' },
      equip: { zh: '跳高架、橫桿、軟墊', en: 'Uprights, bar, landing mat' }, dose: { zh: '6–8 次低高度', en: '6–8 jumps at a low height' },
      tags: { zh: ['弧線助跑、背對橫桿', '單腳起跳'], en: ['Curved run-up, back to the bar', 'Take off from one foot'] },
      note: { zh: '弧線助跑 · 遠腳起跳 · 背弓 · 收下巴', en: 'CURVED RUN · FAR-FOOT TAKE-OFF · ARCH · CHIN IN' },
      how: { zh: '以「J」字形弧線助跑，最後幾步身體向弧內傾。用離橫桿較遠的那隻腳起跳，擺動腿屈膝上抬、雙臂上舉，身體轉成背對橫桿。頭與肩先過桿，臀部推高形成背弓，接著收下巴、把雙腿往上踢過桿，以上背落在軟墊上。',
        en: 'Run in on a J-shaped curve, leaning in towards its centre over the last strides. Take off from the foot further from the bar, driving the free knee and arms up so the body turns its back to the bar. Head and shoulders go over first, the hips push up into an arch, then tuck the chin and kick the legs up over the bar, landing on the upper back on the mat.' },
      mistakes: { zh: '直線助跑；起跳時倒向橫桿；太早拱背；過桿時不收下巴、雙腳碰桿；雙腳起跳（犯規）。', en: 'A straight run-up; falling into the bar at take-off; arching too early; not tucking the chin so the heels clip the bar; taking off from both feet (a foul).' },
      practice: { zh: '先站在軟墊前原地後倒練背弓落地，再 3–5 步短弧線助跑、橫桿用鬆緊帶。', en: 'Start with standing back-flops onto the mat to learn the arch and landing, then 3–5-stride curved approaches with an elastic bar.' },
      use: { zh: '自 1968 年墨西哥奧運福斯貝里使用後，背越式就成為所有頂尖選手的跳法。', en: 'Since Dick Fosbury used it to win at the 1968 Mexico City Olympics, the flop has been the technique of every top jumper.' },
      bars: [['彈跳', 'Spring', 92], ['柔軟度', 'Back flexibility', 85], ['時機', 'Timing', 88], ['空間感', 'Body awareness', 85]] },

    { id: 'shot', n: 8, zh: '推鉛球（滑步式）', py: 'Shot Put', en: 'Shot Put (Glide)',
      type: { zh: '投擲 · 推', en: 'Throws · put' }, muscles: { zh: '腿、髖、胸、三頭肌', en: 'Legs, hips, chest, triceps' },
      equip: { zh: '鉛球（男 7.26 公斤、女 4 公斤）', en: 'Shot (men 7.26 kg, women 4 kg)' }, dose: { zh: '10–15 次投擲', en: '10–15 throws' },
      tags: { zh: ['是「推」不是「丟」', '鉛球貼在頸部'], en: ['A push, not a throw', 'Shot stays at the neck'] },
      note: { zh: '貼頸 · 滑步 · 轉髖 · 手臂最後推', en: 'AT THE NECK · GLIDE · HIPS FIRST · ARM LAST' },
      how: { zh: '背對投擲方向站在圈後，鉛球放在手指根部、貼在頸部，手肘向外。上身前傾、支撐腿屈膝，另一腳向後伸。滑步：支撐腳低低地快速向後滑到圈中央，形成發力位置——雙腳著地、髖與肩扭轉、重心在後腳。接著蹬腿、轉髖、挺胸，最後手臂約 40° 向前上方推出，手腕一撥。',
        en: 'Stand at the back of the circle facing away from the throw, the shot on the base of the fingers and pressed into the neck, elbow out. Bend forward over the bent supporting leg and reach the other leg back. Glide: drive the supporting foot low and fast back to the centre to reach the power position — both feet down, hips and shoulders wound up, weight over the back foot. Then drive the legs, turn the hips and lift the chest, and finally punch the arm out at about 40°, flicking the wrist.' },
      mistakes: { zh: '用手臂丟（鉛球離開頸部太早）；滑步太高跳起；手臂先出、髖還沒轉；出手後走出圈前方（犯規）。', en: 'Throwing with the arm (the shot leaves the neck too early); hopping high in the glide; arm before hips; stepping out of the front of the circle after the release (a foul).' },
      practice: { zh: '先原地練「發力位置推」：用輕鉛球或藥球，10 次；熟練後再加滑步。', en: 'Learn standing throws from the power position first with a light shot or medicine ball, 10 throws; add the glide once that is smooth.' },
      use: { zh: '推鉛球結合腿部爆發力與轉體，是最基本的投擲項目。', en: 'The shot put joins leg power with rotation — the most basic throwing event.' },
      bars: [['爆發力', 'Power', 92], ['力量', 'Strength', 88], ['轉體時機', 'Rotation timing', 85], ['平衡', 'Balance', 80]] },

    { id: 'javelin', n: 9, zh: '擲標槍', py: 'Javelin', en: 'Javelin Throw',
      type: { zh: '投擲 · 助跑', en: 'Throws · run-up' }, muscles: { zh: '全身鏈動、肩膀', en: 'Whole-body chain, shoulder' },
      equip: { zh: '標槍（男 800 公克、女 600 公克）', en: 'Javelin (men 800 g, women 600 g)' }, dose: { zh: '8–12 次投擲', en: '8–12 throws' },
      tags: { zh: ['助跑、交叉步、制動、出手', '手肘高過肩'], en: ['Run, crossover, block, release', 'Elbow high above the shoulder'] },
      note: { zh: '引槍 · 交叉步 · 制動 · 由下而上', en: 'WITHDRAW · CROSSOVER · BLOCK · BOTTOM UP' },
      how: { zh: '把標槍舉在頭旁加速助跑。最後幾步引槍：手臂向後伸直、肩膀側轉；接著做交叉步，後腳從前面跨過、上身後仰。前腳伸直有力地著地制動，髖、胸、肩依序向前，手肘高過肩，沿著槍身方向直線出手。後腳跨前緩衝，不可越過投擲弧線。',
        en: 'Carry the javelin above the shoulder and accelerate. Over the last strides take the arm straight back and turn side-on (the withdrawal), then make the crossover step — back leg across in front, body leaning back. Plant the front leg straight and firm (the block) so the hips, chest and shoulder come through in turn, the elbow passing high above the shoulder, and release straight along the line of the javelin. The back leg comes through to stop you before the arc.' },
      mistakes: { zh: '手肘太低（容易傷肘）；制動腿彎曲失去力量；出手時槍身與用力方向不一致；越過弧線（犯規）。', en: 'A low elbow (a common cause of elbow injury); a soft, bending block leg; throwing across the javelin instead of along it; crossing the arc (a foul).' },
      practice: { zh: '先用網球或輕球練「手肘高」的過肩投；再拿標槍原地投、3 步投、5 步投。', en: 'Learn the high-elbow overhead throw with a tennis ball first, then throw the javelin standing, from 3 strides and from 5 strides.' },
      use: { zh: '標槍是唯一允許助跑的投擲項目，力量從腳一路傳到指尖。', en: 'The javelin is the only throw with a run-up: the power travels from the feet all the way to the fingertips.' },
      bars: [['鏈動', 'Kinetic chain', 92], ['肩膀活動度', 'Shoulder mobility', 85], ['速度', 'Speed', 82], ['制動', 'Block', 88]] }
  ];

  w.ATHLETICS = { LIST: LIST, makeClip: makeClip };
})(window);
