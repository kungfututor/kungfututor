/* Cricket — 6 lessons: batting stance and grip, forward defence, front-foot drive, pull shot, pace bowling, high catch.
 * Side view of a right-handed player. In the batting lessons the ball comes from the bowler on the right (+x) and the
 * batter is drawn facing +x in profile. That is a simplification: a real batter stands side-on, front shoulder pointing
 * down the pitch, so a camera at the side would see the chest; the stick figure shows the same stride and bat path.
 * In the bowling lesson the bowler runs in towards +x. The bat is drawn from the near (bottom) hand along the pose key
 * `ra` (absolute angle, same convention as the limbs: 0 = down, 90 = forward, 180 = up), with both hands on the handle.
 * The ball: `bx`/`bh` = position and height in figure units, `bn` = held in the near hand, `bat` = on the bat face,
 * `bv` = shown. 0.0095 m per figure unit. Our own wording of widely taught technique; the rules in the guide follow
 * the MCC Laws of Cricket.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function legs(n, f) { return { tu: n[0], tl: n[1], bu: f[0], bl: f[1] }; }
  function arms(n, f) { return { su: n[0], sl: n[1], fu: f[0], fl: f[1] }; }
  function two(a) { return { su: a[0], sl: a[1], fu: a[0] - 4, fl: a[1] + 4 }; }          // both hands on the bat handle

  /* the batter's end: stumps 71.1 cm high (75 units), popping crease 1.22 m (128 units) in front of them */
  var STUMP_X = 50, CREASE_X = STUMP_X + 128, STUMP_H = 75;
  /* the bat: handle 32 cm (34 units), blade 56 cm (59 units) and about 11 cm wide; the bottom hand sits 14 units below the top */
  var BAT = { top: 14, handle: 20, blade: 59, wid: 11 };

  /* batting stance: side-on, feet about shoulder-width apart, knees soft, bat grounded by the back toe */
  var STANCE = m({ x: 160, t: 28, h: -18, ra: -12 }, legs([-10, -28], [30, 4]), two([2, 14]));
  /* the bat picked up as the bowler runs in (hands by the back hip, toe of the bat up behind) */
  var LIFT = m({ x: 160, t: 22, h: -16, ra: -125 }, legs([-10, -28], [30, 4]), two([-24, 70]));

  /* ---------- 1. batting stance and grip ---------- */
  function stanceClip() {
    return [{ d: 500, p: m(STANCE, { bv: 0 }), c: cap('握拍：雙手靠攏握在握把上方，兩手虎口的「V」字對準拍背', 'Grip: hands together near the top of the handle, the V of each thumb and finger lined up down the back of the bat') },
      { d: 500, p: m(STANCE, { bv: 0 }), c: cap('站姿：側身，雙腳與肩同寬分站在打擊線兩側，膝蓋放鬆微彎', 'Stance: side-on, feet about shoulder-width apart either side of the crease, knees soft') },
      { d: 420, p: m(STANCE, { bv: 0, h: -22 }), c: cap('頭部保持水平不動，雙眼直視投手', 'Head still and level, both eyes looking straight at the bowler') },
      { d: 420, p: m(LIFT, { bx: 440, bh: 160, bv: 1 }), c: cap('投手助跑時把球拍向後提起，拍頭朝向後方', 'As the bowler runs in, pick the bat up behind you, toe of the bat pointing back') },
      { d: 420, p: m(LIFT, { bx: 380, bh: 150, bv: 1 }), c: cap('出手的一刻保持靜止、重心平均分配在雙腳', 'Be still at the moment of release, weight even on both feet') },
      { d: 500, p: m(STANCE, { bv: 0 }), c: cap('放回球拍，準備下一球', 'Ground the bat again, ready for the next ball') }];
  }

  /* ---------- 2. front-foot forward defence ---------- */
  function defenceClip() {
    return [{ d: 400, p: m(LIFT, { bx: 440, bh: 150, bv: 1 }), c: cap('提拍，看著球從投手手中出來', 'Bat up, watch the ball out of the bowler\'s hand') },
      { d: 260, p: m({ x: 172, t: 30, h: -22, ra: -120, bx: 330, bh: 70, bv: 1 }, legs([-20, -34], [44, 4]), two([-10, 70])), c: cap('頭和前肩先帶向來球，前腳朝球落地的方向跨出', 'Lead with the head and front shoulder; stride the front foot towards the pitch of the ball') },
      { d: 220, p: m({ x: 186, t: 44, h: -24, ra: -14, bx: 290, bh: 6, bv: 1 }, legs([-30, -40], [52, 2]), two([30, 50])), c: cap('前膝彎曲，頭在球的正上方', 'Bend the front knee and get the head right over the ball') },
      { d: 300, p: m({ x: 186, t: 44, h: -24, ra: -12, bat: 1, bv: 1 }, legs([-30, -40], [52, 2]), two([30, 52])), c: cap('球拍緊貼前腳護墊，拍面朝下、雙手放鬆，讓球「死」在腳前', 'Bat right beside the front pad, angled down, soft hands — the ball dies at your feet') },
      { d: 600, p: m({ x: 186, t: 44, h: -24, ra: -12, bx: 280, bh: 4, bv: 1 }, legs([-30, -40], [52, 2]), two([30, 52])), c: cap('姿勢定住，球停在腳前不遠處', 'Hold the shape; the ball drops just in front of you') },
      { d: 500, p: m(STANCE, { bv: 0 }), c: cap('收回前腳，回到站姿', 'Bring the front foot back to the stance') }];
  }

  /* ---------- 3. front-foot drive ---------- */
  function driveClip() {
    return [{ d: 400, p: m(LIFT, { bx: 440, bh: 150, bv: 1 }), c: cap('提拍，看到一顆偏滿的來球', 'Bat up; the ball is pitched up (full)') },
      { d: 260, p: m({ x: 176, t: 28, h: -22, ra: -135, bx: 340, bh: 80, bv: 1 }, legs([-22, -36], [46, 4]), two([-40, 100])), c: cap('前腳大步踏向球，前手肘抬高', 'Big stride to the ball with the front foot; front elbow high') },
      { d: 200, p: m({ x: 190, t: 34, h: -24, ra: -60, bx: 290, bh: 10, bv: 1 }, legs([-30, -42], [54, 2]), two([10, 30])), c: cap('球拍沿直線往下揮，頭在前膝上方', 'Swing the bat down straight, head over the front knee') },
      { d: 160, p: m({ x: 192, t: 38, h: -24, ra: 2, bat: 1, bv: 1 }, legs([-30, -42], [54, 2]), two([26, 50])), c: cap('在前腳旁擊球，整個拍面朝向來球方向', 'Hit the ball beside the front pad with the full face of the bat') },
      { d: 300, p: m({ x: 194, t: 24, h: -16, ra: -150, bx: 420, bh: 16, bv: 1 }, legs([-30, -42], [54, 2]), two([150, 160])), c: cap('順勢高高收拍，球拍停在肩膀上方', 'Follow through high; the bat finishes up over the shoulder') },
      { d: 600, p: m({ x: 194, t: 24, h: -16, ra: -150, bv: 0 }, legs([-30, -42], [54, 2]), two([150, 160])), c: cap('定住收拍姿勢，看著球沿地面滾出', 'Hold the finish and watch the ball run away along the ground') },
      { d: 500, p: m(STANCE, { bv: 0 }), c: cap('回到站姿', 'Back to the stance') }];
  }

  /* ---------- 4. the pull shot ---------- */
  function pullClip() {
    return [{ d: 400, p: m(LIFT, { bx: 440, bh: 150, bv: 1 }), c: cap('提拍，看到一顆短球', 'Bat up; the ball is short') },
      { d: 260, p: m({ x: 146, t: 12, h: -16, ra: -170, bx: 380, bh: 10, bv: 1 }, legs([12, -16], [36, 2]), two([-4, 140])), c: cap('後腳往後、往內踏，球拍舉高', 'Step back and across with the back foot, bat up high') },
      { d: 220, p: m({ x: 140, t: 10, h: -14, ra: -165, bx: 300, bh: 120, bv: 1 }, legs([16, -18], [34, -2]), two([-4, 140])), c: cap('重心在後腳，眼睛看著彈起的球', 'Weight on the back foot, eyes on the rising ball') },
      { d: 160, p: m({ x: 140, t: 10, h: -12, face: 0.7, ra: 100, bat: 1, bv: 1 }, legs([16, -18], [34, -2]), two([70, 90])), c: cap('雙臂伸直，在身前、腰到胸的高度擊球，同時轉動臀部', 'Arms out straight, meet the ball in front between waist and chest height while the hips turn') },
      { d: 260, p: m({ x: 140, t: 8, h: -12, face: 0.35, ra: -105, bx: 340, bh: 6, bv: 1 }, legs([16, -18], [34, -2]), two([30, 140])), c: cap('擊球時手腕翻轉壓下拍面，讓球貼地；收拍繞到肩後', 'Roll the wrists over at contact to keep the ball down; the bat wraps round the shoulder') },
      { d: 600, p: m({ x: 140, t: 8, h: -12, face: 0.35, ra: -105, bv: 0 }, legs([16, -18], [34, -2]), two([30, 140])), c: cap('定住平衡的收拍姿勢', 'Hold a balanced finish') },
      { d: 500, p: m(STANCE, { bv: 0 }), c: cap('回到站姿', 'Back to the stance') }];
  }

  /* ---------- 5. pace bowling action (runs towards +x) ---------- */
  var BX = 40;                                                                              // where the run-up frames start
  function bowlingClip() {
    /* The bowling arm turns one way all through (its angle only goes down), so a tween never swings it backwards. */
    var FC = CREASE_X - 40;                                                                 // front foot lands with its heel behind the popping crease
    var FT = m({ x: FC + 20, t: 40, h: -20, face: 1, lift: 0, bn: 0, bx: 470, bh: 60, bv: 1 }, legs([20, -60], [30, -14]), arms([-390, -370], [-40, -30]));   // bowling arm keeps turning the same way: past the top (-180) and down
    return [{ d: 360, p: m({ x: BX, t: 14, h: -6, bn: 1, bv: 1 }, legs([40, -10], [-30, -70]), arms([20, 110], [-40, 70])), c: cap('有節奏地加速助跑，球握在胸前', 'A smooth, building run-up, ball held near the chest') },
      { d: 300, p: m({ x: BX + 40, t: 6, h: -4, lift: 26, bn: 1, bv: 1 }, legs([60, -40], [-10, -60]), arms([20, 150], [150, 170])), c: cap('起跳「躍步」：前臂上舉，身體騰空', 'The bound: a gather jump, front arm reaching up') },
      { d: 260, p: m({ x: BX + 72, t: 4, h: -4, face: 0.75, bn: 1, bv: 1 }, legs([-8, -12], [64, 6]), arms([-40, -70], [160, 170])), c: cap('後腳落地：身體側對打者（或正對），前臂高舉指向目標', 'Back-foot contact: body side-on (or front-on) to the batter, front arm high, aiming at the target') },
      { d: 200, p: m({ x: FC + 4, t: 0, h: -4, face: 1, bn: 1, bv: 1 }, legs([-34, -40], [23, 21]), arms([-120, -116], [90, 80])), c: cap('前腳落地並撐直，前臂開始往下拉', 'Front foot lands and braces; the front arm starts to pull down') },
      { d: 160, p: m({ x: FC + 6, t: 18, h: -6, face: 1, bn: 1, bv: 1 }, legs([-40, -66], [23, 21]), arms([-182, -182], [-10, -20])), c: cap('手臂伸直從頭頂上方出手，手肘伸展不得超過 15°', 'Release over the top with a straight arm — the elbow may straighten by no more than 15°') },
      { d: 300, p: FT, c: cap('手臂順勢往下揮過身體，後腳跟上，跑離球道中央', 'Follow through: the arm sweeps down across the body, the back leg comes through, and you run off the middle of the pitch') },
      { d: 700, p: m(FT, { bv: 0 }), c: cap('收勢定住', 'Hold the finish') },
      { d: 20, p: m(FT, { bv: 0 }) }];                                                   // a near cut back to the run-up
  }

  /* ---------- 6. the high catch ---------- */
  function catchClip() {
    var X = 160, GIVE = m({ x: X, t: 14, h: -8, bn: 1, bv: 1 }, legs([30, -18], [34, -14]), arms([10, 120], [6, 124]));
    return [{ d: 500, p: m({ x: X - 40, t: 6, h: -40, bx: 210, bh: 294, bv: 1 }, legs([6, -4], [-4, -10]), arms([14, 10], [-10, -4])), c: cap('看到高飛球，立刻判斷落點', 'Spot the high ball and read where it will come down') },
      { d: 360, p: m({ x: X - 10, t: 10, h: -36, bx: 202, bh: 256, bv: 1 }, legs([40, -10], [-30, -60]), arms([30, 80], [-40, 60])), c: cap('跑到球下方，及早就位', 'Run to get under the ball early') },
      { d: 300, p: m({ x: X, t: 0, h: -34, bx: 192, bh: 226, bv: 1 }, legs([14, -8], [18, -4]), arms([150, 170], [146, 172])), c: cap('站穩、頭部不動，雙手舉在臉前上方，手指朝上，拇指靠在一起', 'Stop, keep the head still; hands up in front of the face, fingers pointing up, thumbs together') },
      { d: 180, p: m({ x: X, t: 0, h: -30, bn: 1, bv: 1 }, legs([16, -10], [20, -6]), arms([150, 170], [146, 172])), c: cap('用雙手掌心接住球', 'Take the ball in both palms') },
      { d: 300, p: GIVE, c: cap('接球時雙手順勢往下、往胸前收，膝蓋彎曲以「緩衝」', 'Give with the hands: let them ride back towards the chest as the knees bend, to cushion the ball') },
      { d: 700, p: m(GIVE, { t: 6 }, legs([10, -6], [14, -4]), arms([14, 130], [10, 134])), c: cap('把球抱穩在胸前', 'Hug the ball safe against the chest') },
      { d: 20, p: m(GIVE, { t: 6 }, legs([10, -6], [14, -4]), arms([14, 130], [10, 134])) }];       // a near cut back to the start
  }

  /* dress(id, F): wrist, hand-shape and foot detail for every move (added 18 Dec 2026).
   * Batting moves: both hands grip the handle, each wrist turns the hand to follow the bat in it (bat angle `ra` against the forearm, kept inside the
   * wrist's range). Bowling and catching: per-frame tables, index = frame. w = [near, far] wrist bend in degrees from the forearm line;
   * ft = [near, far] foot turned from flat to the shin (minus = toes pointed, plus = toes pulled up); hs = [near, far] hand shape. */
  function wrapA(a) { while (a > 180) a -= 360; while (a <= -180) a += 360; return a; }
  function clampW(v) { return Math.max(-70, Math.min(80, v)); }
  var DETAIL = {
    bowling: {
      hs: [['grip', 'relaxed'], ['grip', 'open'], ['grip', 'point'], ['grip', 'relaxed'], ['grip', 'relaxed'], ['open', 'relaxed'], ['relaxed', 'relaxed'], ['relaxed', 'relaxed']],
      w: [[0, 0], [0, 0], [0, 0], [0, 0], [-30, 0], [-25, 0], [-20, 0], [-20, 0]],
      ft: [[0, -25], [-20, -20], [0, 10], [-30, 0], [-30, 0], [-30, 0], [-30, 0], [-30, 0]] },
    catching: {
      hs: [['relaxed', 'relaxed'], ['relaxed', 'relaxed'], ['open', 'open'], ['claw', 'claw'], ['grip', 'grip'], ['grip', 'grip'], ['grip', 'grip']],
      w: [[0, 0], [0, 0], [0, 0], [15, 15], [15, 15], [0, 0], [0, 0]],
      ft: [[0, 0], [0, -20], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]] }
  };
  function dress(id, F) {
    var T = DETAIL[id] || {}, bat = !T.hs, n = F.length;
    F.forEach(function (fr, i) {
      var p = fr.p, j = i === n - 1 ? i - 1 : i;
      if (bat) { p.wN = clampW(wrapA(p.ra - p.sl)); p.wF = clampW(wrapA(p.ra - p.fl)); p.hsN = 'grip'; p.hsF = 'grip'; return; }
      var hs = T.hs[j] || [], w = T.w[j] || [0, 0], d = T.ft[j] || [0, 0];
      p.hsN = hs[0] || 'relaxed'; p.hsF = hs[1] || 'relaxed'; p.wN = w[0]; p.wF = w[1];
      p.ftN = (p.tl || 0) + 90 + d[0]; p.ftF = (p.bl || 0) + 90 + d[1];
    });
    return F;
  }
  function clips(id) {
    return dress(id, id === 'stance' ? stanceClip() : id === 'defence' ? defenceClip() : id === 'drive' ? driveClip() :
      id === 'pull' ? pullClip() : id === 'bowling' ? bowlingClip() : catchClip());
  }

  /* bat: handle from the top hand down past the bottom (near) hand, then a flat blade along `ra` */
  function batSvg(hand, ra, sc) {
    var a = ra * D2R, ux = Math.sin(a), uy = Math.cos(a), vx = uy, vy = -ux;
    var at = function (d, o) { return { x: hand.x + (ux * d + vx * o) * sc, y: hand.y + (uy * d + vy * o) * sc }; };
    var h = BAT.wid / 2, s0 = BAT.handle, s1 = BAT.handle + BAT.blade;
    var blade = [at(s0, -h * 0.7), at(s0 + 4, -h), at(s1, -h), at(s1, h), at(s0 + 4, h), at(s0, h * 0.7)];
    blade.push(blade[0]);
    var svg = S.line(at(-BAT.top, 0), at(s0, 0), '#2B2F3A', 3.2) + S.poly(blade, '#8A6A3A', 1.6, '#E8D3A0');
    var fs = vx > 0 || (Math.abs(vx) < 0.15 && vy < 0) ? 1 : -1;                         // the face that looks towards the bowler (+x)
    return { svg: svg, spot: at(s0 + BAT.blade * 0.6, fs * (h + 4.6)) };
  }

  function stumpsSvg(x, gy, sc) {
    var top = gy - STUMP_H * sc, out = '';
    [-2.2, 0, 2.2].forEach(function (o) { out += S.line({ x: x + o, y: gy }, { x: x + o, y: top }, '#B08850', 1.8, ' stroke-linecap="butt"'); });
    out += S.line({ x: x - 3.6, y: top - 1.2 }, { x: x + 3.6, y: top - 1.2 }, '#8A6A3A', 1.6);         // the bails
    return out;
  }

  function makeClip(s, view, level, lang) {
    var F = clips(s.id), bowl = s.id === 'bowling', field = s.id === 'catching';
    var scale = bowl ? 0.62 : field ? 0.66 : 0.68, cx = 210;
    return {
      scale: scale, base: { x: 160, ra: -4, face: 1, lift: 0, bv: 0, bn: 0, bat: 0, bx: 400, bh: 100 }, cx: cx, ground: false, advance: 0,
      labelAt: [300, 34], still: 0.3, frames: F,
      props: function (J, c) {
        var sc = c.scale, gy = c.gy, back = '', fr = '', p = c.pose;
        var sx = function (x) { return cx + (x - cx) * sc; }, sh = function (h) { return gy - h * sc; };
        back += S.line({ x: 0, y: gy }, { x: 420, y: gy }, C.ink, 2.5, ' stroke-linecap="butt"');      // the ground
        if (!field) {
          back += S.line({ x: sx(CREASE_X), y: gy - 0.2 }, { x: sx(CREASE_X) + 1, y: gy - 0.2 }, '#fff', 5);   // the popping crease
          back += S.line({ x: sx(STUMP_X) - 6, y: gy - 0.2 }, { x: sx(STUMP_X) + 6, y: gy - 0.2 }, '#fff', 1.6);
          back += stumpsSvg(sx(STUMP_X), gy, sc);
        }
        var spot = null;
        if (!bowl && !field) {
          var b = batSvg(J.hN, typeof p.ra === 'number' ? p.ra : -4, sc);
          fr += b.svg; spot = b.spot;
        }
        if ((p.bv || 0) > 0.5) {
          var bn = Math.max(0, Math.min(1, p.bn || 0)), bt = spot ? Math.max(0, Math.min(1, p.bat || 0)) : 0, ab = 1 - bn - bt;
          var hand = field ? S.mid(J.hN, J.hF) : J.hN;
          var held = { x: hand.x + (field ? 0 : 2), y: hand.y - (field ? 6 : 2) };
          var free = { x: sx(p.bx), y: sh(p.bh) };
          var ball = { x: free.x * ab + held.x * bn + (spot ? spot.x : 0) * bt, y: free.y * ab + held.y * bn + (spot ? spot.y : 0) * bt };
          fr += S.circle(ball, 3.6, '#C0262D', '#6E1015', 1.2);
        }
        return { back: back, front: fr, hud: '' };
      }
    };
  }

  /* ---------- the six lessons ---------- */
  var LIST = [
    { id: 'stance', n: 1, zh: '打擊站姿與握拍', py: 'Batting Stance', en: 'Batting Stance and Grip',
      type: { zh: '打擊 · 基礎', en: 'Batting · basics' }, muscles: { zh: '大腿、核心、專注', en: 'Thighs, core, focus' },
      equip: { zh: '板球拍、護具', en: 'Bat, protective gear' }, dose: { zh: '3 組 × 10 次提拍', en: '3 sets × 10 pick-ups' },
      tags: { zh: ['每一球的起點', '頭部不動'], en: ['Where every ball starts', 'Still head'] },
      note: { zh: '雙手靠攏 · 側身 · 頭部水平 · 雙眼看投手', en: 'HANDS TOGETHER · SIDE-ON · HEAD LEVEL · EYES ON THE BOWLER' },
      how: { zh: '雙手靠攏握在握把上半部，上手（右打者是左手）控制方向，下手只是輕輕扶著；兩手虎口的「V」字都對準拍背。側身站好，雙腳與肩同寬，膝蓋放鬆微彎，球拍輕放在後腳腳尖後面。頭保持水平、雙眼直視投手。投手助跑時把球拍往後提起，出手那一刻身體保持靜止、重心平均。',
        en: 'Hold the handle near the top with the hands close together: the top hand (the left for a right-hander) does the steering and the bottom hand only lightly supports, with the V of each thumb and finger running down the back of the bat. Stand side-on, feet about shoulder-width apart, knees soft, bat resting just behind the back toe. Keep the head level with both eyes on the bowler. As the bowler runs in, pick the bat up behind you and be still and balanced at the moment of release.' },
      mistakes: { zh: '下手握太緊；雙手分開太遠；頭歪向一側；站得太開或太直；投手出手時身體還在動。', en: 'Gripping hard with the bottom hand; hands too far apart; the head tilted to one side; a stance too wide or too upright; still moving as the ball is released.' },
      practice: { zh: '對著鏡子做 10 次「站好 — 提拍 — 定住」，檢查頭部是否水平；再請同伴下手拋球，你只做提拍和定住。', en: 'In front of a mirror, do 10 rounds of "set — pick up — freeze" and check the head is level; then have a partner throw underarm while you only pick up and freeze.' },
      use: { zh: '每一種擊球都從站姿開始；站得穩、看得清，才能及早判斷來球。', en: 'Every shot starts from the stance; a balanced, still set-up lets you read the ball early.' },
      bars: [['平衡', 'Balance', 92], ['專注', 'Focus', 90], ['握拍', 'Grip', 85], ['時機', 'Timing', 75]] },

    { id: 'defence', n: 2, zh: '前腳防守', py: 'Forward Defence', en: 'Front-Foot Forward Defence',
      type: { zh: '打擊 · 防守', en: 'Batting · defence' }, muscles: { zh: '前腿、核心、雙手控制', en: 'Front leg, core, hand control' },
      equip: { zh: '板球拍、球、護具', en: 'Bat, ball, protective gear' }, dose: { zh: '3 組 × 12 球', en: '3 sets × 12 balls' },
      tags: { zh: ['保護三柱門', '球拍貼著護墊'], en: ['Protects the stumps', 'Bat beside the pad'] },
      note: { zh: '頭帶前 · 跨步 · 頭在球上 · 雙手放鬆', en: 'HEAD LEADS · STRIDE · HEAD OVER THE BALL · SOFT HANDS' },
      how: { zh: '對付好長度、打向三柱門的球。頭和前肩先帶向來球，前腳朝球落地的位置跨出，前膝彎曲，頭在球的正上方。球拍沿直線放下，緊貼在前腳護墊旁邊，拍面朝下；雙手放鬆，讓球碰到球拍後就停在腳前。',
        en: 'Use it against a good-length ball heading for the stumps. Lead with the head and front shoulder, stride the front foot towards where the ball pitches, bend the front knee and get your head right over the ball. Bring the bat down straight, right beside the front pad and angled down, with soft hands so the ball drops dead in front of you.' },
      mistakes: { zh: '球拍和護墊之間留空隙；頭落在球的外側；雙手握太緊把球彈遠；只伸手不跨步。', en: 'A gap between bat and pad; the head falling outside the line of the ball; hard hands that push the ball away; reaching with the arms instead of stepping.' },
      practice: { zh: '同伴在 8–10 公尺外下手拋好長度的球，你做前腳防守，目標是讓球停在兩公尺內；3 組 × 12 球。', en: 'A partner throws good-length balls underarm from 8–10 m and you defend, trying to stop each one within two metres — 3 sets of 12.' },
      use: { zh: '防守能保住三柱門，讓你在困難的球下存活，等待得分機會。', en: 'A sound defence keeps your wicket safe through the hard spells so you are still there when the scoring balls come.' },
      bars: [['技術', 'Technique', 92], ['專注', 'Focus', 90], ['平衡', 'Balance', 88], ['手感', 'Soft hands', 86]] },

    { id: 'drive', n: 3, zh: '前腳抽擊', py: 'Front-Foot Drive', en: 'Front-Foot Drive',
      type: { zh: '打擊 · 進攻', en: 'Batting · attack' }, muscles: { zh: '腿、核心、前臂', en: 'Legs, core, forearms' },
      equip: { zh: '板球拍、球、護具', en: 'Bat, ball, protective gear' }, dose: { zh: '3 組 × 12 球', en: '3 sets × 12 balls' },
      tags: { zh: ['打滿球', '貼地出球'], en: ['For a full ball', 'Along the ground'] },
      note: { zh: '跨步 · 前肘抬高 · 整個拍面 · 高收拍', en: 'STRIDE · HIGH ELBOW · FULL FACE · HIGH FINISH' },
      how: { zh: '對付偏滿（落點靠近打者）的球。前腳大步跨向球，頭在前膝上方，前手肘抬高，讓球拍沿直線往下揮。在前腳護墊旁擊球，整個拍面朝向要送出的方向，再順勢把球拍高高收到肩膀上方。',
        en: 'Play it to a full ball (one that pitches close to you). Take a big stride to the ball with the front foot, head over the front knee and the front elbow high, so the bat swings down straight. Meet the ball beside the front pad with the full face of the bat pointing where you want it to go, and let the bat follow through high over the shoulder.' },
      mistakes: { zh: '前手肘下垂，球拍斜揮；頭往後仰把球打高；跨步不夠，伸手去碰球；太早收拍。', en: 'A dropped front elbow that sends the bat across the line; the head falling back so the ball goes in the air; too short a stride, reaching for the ball; cutting the swing short.' },
      practice: { zh: '把球放在球座上（或同伴下手拋滿球），練習把球直直打回投手方向的兩個標誌之間；3 組 × 12 球。', en: 'Hit balls off a tee (or partner throws, pitched up) straight back between two markers past the bowler — 3 sets of 12.' },
      use: { zh: '抽擊是貼地得分最安全的方式之一，T20 中能穩定把好球打過內野。', en: 'The drive is one of the safest ways to score along the ground; in T20 it reliably beats the inner ring.' },
      bars: [['技術', 'Technique', 92], ['時機', 'Timing', 92], ['平衡', 'Balance', 86], ['力量', 'Power', 80]] },

    { id: 'pull', n: 4, zh: '拉擊', py: 'Pull Shot', en: 'The Pull Shot',
      type: { zh: '打擊 · 進攻', en: 'Batting · attack' }, muscles: { zh: '臀部轉體、核心、手腕', en: 'Hip rotation, core, wrists' },
      equip: { zh: '板球拍、球、頭盔與護具', en: 'Bat, ball, helmet and protective gear' }, dose: { zh: '3 組 × 10 球', en: '3 sets × 10 balls' },
      tags: { zh: ['打短球', '必戴頭盔'], en: ['For a short ball', 'Always wear a helmet'] },
      note: { zh: '後腳退 · 球拍高 · 轉臀 · 翻腕', en: 'BACK FOOT · BAT HIGH · HIPS TURN · ROLL THE WRISTS' },
      how: { zh: '對付短（彈到腰或胸高）的球。後腳往後、往內踏，重心放在後腳，球拍舉高。看著彈起的球，雙臂伸直在身體前方、腰到胸的高度擊球，同時轉動臀部，把球拉向打者身後的半邊場地。擊球時手腕翻轉壓下拍面，讓球貼地出去，最後保持平衡收拍。',
        en: 'Play it to a short ball that bounces up to waist or chest height. Step back and across with the back foot, weight on it, bat high. Watch the ball up, then meet it in front of the body between waist and chest height with the arms extended while the hips turn, sending it to the leg side. Roll the wrists over at contact so the ball stays down, and finish balanced.' },
      mistakes: { zh: '眼睛離開球或轉頭閉眼；擊球點在身體旁邊；手腕不翻轉把球打高；重心後倒；沒戴頭盔。', en: 'Taking the eyes off the ball or turning the head away; meeting it beside the body; not rolling the wrists so it goes up in the air; falling backwards; batting without a helmet.' },
      practice: { zh: '戴好頭盔，同伴用網球在 10 公尺外往地上丟出彈到腰高的球，你練習後退、轉臀、貼地拉出；3 組 × 10 球。', en: 'With a helmet on, a partner bounces tennis balls from 10 m so they rise to waist height; step back, turn and pull them along the ground — 3 sets of 10.' },
      use: { zh: '拉擊讓你懲罰太短的球，在 T20 中常是得分最多的擊球之一。', en: 'The pull punishes the short ball and is one of the biggest run-scoring shots in T20.' },
      bars: [['轉體', 'Rotation', 92], ['反應', 'Reaction', 90], ['時機', 'Timing', 88], ['勇氣', 'Courage', 85]] },

    { id: 'bowling', n: 5, zh: '快速投球動作', py: 'Pace Bowling', en: 'Pace Bowling Action',
      type: { zh: '投球', en: 'Bowling' }, muscles: { zh: '腿、核心、背部、肩膀', en: 'Legs, core, back, shoulder' },
      equip: { zh: '板球、三柱門', en: 'Ball, stumps' }, dose: { zh: '每組 6 球（一個 over），2–3 組', en: '2–3 sets of 6 balls (one over each)' },
      tags: { zh: ['手臂伸直出手', '前腳不能踩過打擊線'], en: ['Straight arm at release', 'Front foot behind the crease'] },
      note: { zh: '躍步 · 前臂下拉 · 頭頂出手 · 隨揮', en: 'BOUND · FRONT ARM DOWN · OVER THE TOP · FOLLOW THROUGH' },
      how: { zh: '有節奏地逐步加速助跑，接著做一個「躍步」起跳，前臂高舉。後腳落地時身體側對（或正對）打者，但肩膀和臀部要一致，不要扭在中間。前腳落地撐直，腳跟落在打擊線後方；前臂用力往下拉到身側，投球手臂伸直從頭頂上方揮過出手。依規則，手肘從手臂舉到肩高到出手之間，伸直的角度不得超過 15°。出手後手臂順勢往下揮過身體，後腳跟上，並跑離球道中央。',
        en: 'Build up a smooth, rhythmic run-up, then bound into the crease with the front arm reaching up. At back-foot contact be side-on or front-on to the batter, with hips and shoulders lined up rather than twisted between the two. Plant the front foot with the heel behind the popping crease and brace it; pull the front arm hard down to your side as the bowling arm comes over the top, straight. By the Laws, the elbow may straighten by no more than 15° between the arm reaching shoulder height and the release. Follow through with the arm sweeping down across the body, the back leg coming through, and run off the middle of the pitch.' },
      mistakes: { zh: '助跑太快到最後失控；肩膀和臀部扭在一起（混合動作），容易傷腰；前臂沒有往下拉；手肘彎曲「丟球」；前腳踩過打擊線（No-ball）；隨揮跑進球道中央。', en: 'A run-up so fast you lose control at the end; hips and shoulders twisted against each other (a mixed action), which strains the lower back; a lazy front arm; a bent, throwing elbow; overstepping the crease (a no-ball); following through down the middle of the pitch.' },
      practice: { zh: '先從站立位置練「後腳落地 — 前腳落地 — 出手」，再加三步助跑，最後完整助跑；每組 6 球，對準三柱門前的一塊目標區。', en: 'Practise "back foot — front foot — release" from a standing start, then from three steps, then the full run-up; bowl sets of 6 at a target area in front of the stumps.' },
      use: { zh: '好的動作能讓你又快又準，而且保護背部和肩膀，投得更久。', en: 'A sound action gives you pace and accuracy and protects your back and shoulder so you can bowl for years.' },
      bars: [['協調', 'Coordination', 92], ['節奏', 'Rhythm', 90], ['爆發力', 'Power', 88], ['準確度', 'Accuracy', 85]] },

    { id: 'catching', n: 6, zh: '高球接殺', py: 'High Catch', en: 'Taking a High Catch',
      type: { zh: '守備', en: 'Fielding' }, muscles: { zh: '手眼協調、步法、手指', en: 'Hand-eye, footwork, fingers' },
      equip: { zh: '板球（可先用軟球）', en: 'Ball (start with a soft one)' }, dose: { zh: '3 組 × 10 球', en: '3 sets × 10 catches' },
      tags: { zh: ['接殺能讓打者出局', '手指朝上、緩衝'], en: ['A catch takes a wicket', 'Fingers up, give'] },
      note: { zh: '判斷落點 · 及早就位 · 手指朝上 · 順勢緩衝', en: 'READ IT · GET UNDER EARLY · FINGERS UP · GIVE' },
      how: { zh: '看到高飛球先判斷落點，快速跑到球的下方並及早停下，頭部保持不動。雙手舉在臉前上方，手指朝上、拇指靠在一起，形成一個「窩」。球進手的一刻，雙手順勢往下、往胸前收，同時屈膝，把球的衝力緩衝掉，最後把球抱穩在胸前。',
        en: 'Read the high ball early, run to get under it and arrive in time to stand still with the head steady. Bring the hands up in front of and above the face, fingers pointing up and thumbs together to make a cup. As the ball lands in the palms, let the hands ride back and down towards the chest while the knees bend to soak up the speed, then hug the ball safe.' },
      mistakes: { zh: '跑到球下太晚；邊跑邊接；手指指向球（容易戳傷）；雙手僵硬讓球彈出；眼睛離開球。', en: 'Arriving under the ball late; catching on the run when you could be still; fingers pointing at the ball (a jarred finger); stiff hands that let it bounce out; taking the eyes off it.' },
      practice: { zh: '同伴把軟球往高處拋，你先原地接 10 次，再加上移動 3–5 步後接球；熟練後改用硬球。', en: 'A partner throws a soft ball high; take 10 standing still, then 10 after moving 3–5 steps; switch to a hard ball once you are confident.' },
      use: { zh: '「接殺贏比賽」——T20 中一次掉球可能就輸掉整場。', en: 'Catches win matches — in T20 a single drop can cost the game.' },
      bars: [['手眼協調', 'Hand-eye', 92], ['判斷', 'Reading the ball', 90], ['步法', 'Footwork', 85], ['手感', 'Soft hands', 86]] }
  ];

  w.CRICKET = { LIST: LIST, makeClip: makeClip };
})(window);
