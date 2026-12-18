/* Rugby Sevens — 5 lessons: the spin (lateral) pass, catching with hands up as a target, the sidestep, a safe tackle on
 * a tackle bag, and grounding the ball for a try.
 * Side view of a right-handed player running towards +x (the opponents' try line is on the right). Simplifications:
 * a pass and a catch really travel sideways and backwards; a side camera only sees the backwards part, so the ball is
 * drawn flying to the left (behind the passer). The sidestep is a sideways move, so it is shown by the plant, the drive
 * and a body turn (`face` squeezes the figure). The tackle lesson has ONE figure only, hitting a tackle bag (a padded
 * cylinder), never a person.
 * The ball: `bx`/`bh` = free position and height in figure units, `b2` = held in both hands, the grounded ball in the try is a free ball on the
 * floor under the hands, `bv` = shown. `bag` = tilt of the tackle bag in degrees (0 = upright, 90 = lying down).
 * 0.0095 m per figure unit. Our own wording of widely taught technique; the rules in the guide follow World Rugby's
 * Laws, including the sevens variations.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function arms(n, f) { return { su: n[0], sl: n[1], fu: f[0], fl: f[1] }; }
  function ik(h, dx) {
    var d = Math.min(87.6, Math.sqrt(dx * dx + h * h)), a0 = Math.atan2(dx, h) / D2R, c = Math.acos(d / 88) / D2R;
    return [a0 + c, a0 - c];                                                                    // knee always forward
  }
  /* legs with both feet on the floor: hip height h above the ankles, near (right) and far (left) ankle dx from the hip */
  function L(h, dn, df) { var n = ik(h, dn), f = ik(h, df); return { tu: n[0], tl: n[1], bu: f[0], bl: f[1] }; }
  function hold(fr, d) { var last = fr[fr.length - 1]; fr.push({ d: d || 40, p: m(last.p) }); return fr; }   // calm held end, then cut

  var RX = 14.5, RY = 9.5;                                         // the ball: about 28 cm long and 19 cm across
  var CARRY = arms([20, 100], [24, 104]);                          // ball in two hands in front of the chest
  var BAG_X = 340, BAG_W = 36, BAG_H = 120;                        // tackle bag: about 1.15 m tall, 35 cm across
  var TRY_X = 280, CONE_X = 300;

  /* ---------- 1. the spin (lateral) pass ---------- */
  function passClip() {
    var BACK = arms([-40, -30], [-36, -26]);
    return hold([{ d: 400, p: m({ x: 140, t: 12, h: -6, b2: 1, bv: 1 }, L(80, 24, -18), CARRY), c: cap('雙手持球在胸前，抬頭看支援隊友的位置', 'Ball in two hands in front of the chest, head up to find your support') },
      { d: 260, p: m({ x: 176, t: 12, h: -6, face: 0.8, b2: 1, bv: 1 }, L(80, -16, 24), arms([-10, 60], [0, 70])), c: cap('轉頭看接球的隊友（在你後方側邊），把球帶到遠離他那一側的髖部', 'Turn the head to the receiver (behind you and to the side); swing the ball to the hip away from them') },
      { d: 160, p: m({ x: 206, t: 10, h: -6, face: 0.55, bx: 172, bh: 94, bv: 1 }, L(80, 22, -16), BACK), c: cap('雙手橫掃出球，上面的手翻腕讓球旋轉', 'Sweep the hands across and let go, the top hand rolling over the ball to spin it') },
      { d: 300, p: m({ x: 228, t: 10, h: -6, face: 0.6, bx: 40, bh: 110, bv: 1 }, L(80, -14, 22), BACK), c: cap('球往後飛：從側面看它飛向左邊、在你身後——傳球絕不能往前', 'The ball goes backwards: from the side it flies to the left, behind you — a pass must never go forwards') },
      { d: 700, p: m({ x: 240, t: 6, h: -4, face: 0.8, bv: 0 }, L(84, 6, -4), arms([-40, -34], [-36, -30])), c: cap('手指指向接球者收勢，然後跟上支援', 'Finish with the fingers pointing at the receiver, then run on in support') }], 40);
  }

  /* ---------- 2. catching: hands up as a target ---------- */
  function catchClip() {
    var TARGET = arms([40, 150], [36, 146]);
    return hold([{ d: 400, p: m({ x: 140, t: 10, h: -6, bx: 20, bh: 150, bv: 1 }, L(80, 24, -18), arms([-10, 40], [20, 80])), c: cap('跑向球，轉頭看著傳球的隊友', 'Run onto the pass, head and eyes turned to the passer') },
      { d: 300, p: m({ x: 176, t: 8, h: -6, face: 0.7, bx: 110, bh: 150, bv: 1 }, L(80, -16, 24), TARGET), c: cap('及早舉手做「目標」：雙手在胸前、手指張開朝上，掌心對著球', 'Show a target early: hands up at chest height, fingers spread and pointing up, palms towards the ball') },
      { d: 200, p: m({ x: 200, t: 8, h: -8, face: 0.7, b2: 1, bv: 1 }, L(80, 22, -16), TARGET), c: cap('用雙手在身前接球，不要用胸口抱；眼睛看球進手', 'Catch it in the hands out in front, not against the chest; watch it into the hands') },
      { d: 260, p: m({ x: 222, t: 10, h: -6, b2: 1, bv: 1 }, L(80, -14, 22), CARRY), c: cap('把球收到雙手持在身前，準備傳或跑', 'Bring it into two hands in front, ready to pass or run') },
      { d: 700, p: m({ x: 236, t: 6, h: -4, b2: 1, bv: 1 }, L(84, 6, -4), CARRY), c: cap('雙手持球，抬頭找下一個選擇', 'Ball in two hands, head up for the next option') }], 40);
  }

  /* ---------- 3. the sidestep (off the right foot, going left) ---------- */
  function sidestepClip() {
    return hold([{ d: 360, p: m({ x: 120, t: 12, h: -6, b2: 1, bv: 1 }, L(80, 24, -18), CARRY), c: cap('雙手持球直直衝向防守者', 'Run straight at the defender, ball in two hands') },
      { d: 260, p: m({ x: 156, t: 16, h: -8, b2: 1, bv: 1 }, L(72, -18, 22), CARRY), c: cap('接近時步子變小、重心放低', 'Shorten the steps and lower the hips as you get close') },
      { d: 220, p: m({ x: 186, t: 18, h: -8, face: 0.8, b2: 1, bv: 1 }, L(64, 30, -22), CARRY), c: cap('右腳用力踩在略偏右的位置，膝蓋在腳尖上方', 'Plant the right foot hard, a little out to the right, knee bent over the toes') },
      { d: 200, p: m({ x: 206, t: 14, h: -6, face: 0.45, b2: 1, bv: 1 }, L(70, -8, 30), CARRY), c: cap('右腳蹬地，左腳往左跨出；頭和肩膀先轉向新方向', 'Drive off the right foot and step across to the left; head and shoulders lead the new way') },
      { d: 260, p: m({ x: 236, t: 16, h: -6, face: 0.7, b2: 1, bv: 1 }, L(78, 26, -20), CARRY), c: cap('加速從防守者身旁衝過', 'Accelerate away past the defender') },
      { d: 700, p: m({ x: 252, t: 6, h: -4, b2: 1, bv: 1 }, L(84, 6, -4), CARRY), c: cap('雙手持球，抬頭找支援', 'Ball in two hands, head up for support') }], 40);
  }

  /* ---------- 4. a safe tackle, on a tackle bag (one figure only) ---------- */
  function tackleClip() {
    return hold([{ d: 400, p: m({ x: 206, t: 26, h: -12, bag: 0 }, L(72, 16, 4), arms([40, 110], [44, 114])), c: cap('小而快的步子接近：重心低、身體平衡，眼睛看著目標的髖部（袋子中段）', 'Close in with short, quick steps: low and balanced, eyes on the target\'s hips (the middle of the bag)') },
      { d: 300, p: m({ x: 240, t: 44, h: -30, bag: 0 }, L(60, 30, -14), arms([60, 90], [56, 86])), c: cap('沉髖、背打平、抬頭；前腳（右腳）踏近目標', 'Sink the hips, back flat, head up; step in close with the lead (right) foot') },
      { d: 220, p: m({ x: 274, t: 56, h: -36, bag: 0 }, L(56, 34, -18), arms([84, 96], [80, 92])), c: cap('接觸：右肩撞在髖部高度，頭在目標的側邊——「臉頰貼臉頰」，絕不能把頭放在前面', 'Contact: right shoulder in at hip height, head to the side — cheek to cheek, never in front') },
      { d: 260, p: m({ x: 276, t: 56, h: -36, bag: 0 }, L(56, 34, -18), arms([92, 150], [88, 146])), c: cap('「鋼鐵之環」：雙臂緊緊環抱、雙手扣住', 'Ring of steel: wrap both arms tight round and lock the hands') },
      { d: 300, p: m({ x: 306, t: 56, h: -36, bag: 20 }, L(56, 34, -30), arms([92, 150], [88, 146])), c: cap('用短而有力的步子往前推，頭始終在側邊', 'Drive with short, strong leg steps, head kept to the side') },
      { d: 700, p: m({ x: 300, t: 6, h: -4, bag: 90 }, L(84, 6, -4), arms([10, 30], [-6, 16])), c: cap('鬆手並迅速站起來（比賽中必須放開被擒抱的人）', 'Let go and get straight back on your feet (in a game you must release the tackled player)') }], 40);
  }

  /* ---------- 5. scoring a try: grounding the ball ---------- */
  function tryClip() {
    var DOWN = m({ x: 248, t: 66, h: -44, b2: 0, bx: 319, bh: RY, bv: 1 }, L(46, 26, 14), arms([14, 22], [10, 18]));
    return hold([{ d: 360, p: m({ x: 150, t: 12, h: -6, b2: 1, bv: 1 }, L(80, 24, -18), CARRY), c: cap('雙手持球衝向達陣線', 'Carry the ball in two hands towards the try line') },
      { d: 300, p: m({ x: 200, t: 14, h: -8, b2: 1, bv: 1 }, L(80, -16, 24), CARRY), c: cap('把球抱牢，衝過達陣線', 'Keep it secure and get over the line') },
      { d: 260, p: m({ x: 236, t: 40, h: -24, b2: 1, bv: 1 }, L(62, 30, -2), arms([24, 60], [20, 56])), c: cap('身體放低，球仍在雙手中', 'Go down low with the ball still in both hands') },
      { d: 220, p: DOWN, c: cap('在達陣線上或線後，用雙手把球往下壓在地上', 'Press the ball down onto the ground on or over the line, hands on top') },
      { d: 700, p: m(DOWN), c: cap('保持向下壓，直到裁判判定達陣', 'Keep the downward pressure until the referee awards the try') }], 40);
  }

  /* hands (the owner's order: wrist and hand shape must be detailed), set from the captions. A hand holding the ball (b2) is a
   * 'claw' (fingers spread round the ball). Pass: the top hand rolls over the ball (wrist curled), the finish points the
   * fingers at the receiver. Catch: target hands open, fingers up (wrist back). Tackle: arms open at contact, hands locked
   * in the ring of steel, open again on release. Try: flat hands pressing the ball down (wrist back). Indexes = key frames. */
  function hands(id, F) {
    function set(a, b, o) { for (var i = a; i <= b; i++) if (F[i]) for (var k in o) F[i].p[k] = o[k]; }
    F.forEach(function (f) { var p = f.p; p.wN = 0; p.wF = 0; p.hsN = 'relaxed'; p.hsF = 'relaxed';
      if (p.b2 > 0.5) { p.hsN = 'claw'; p.hsF = 'claw'; } });
    if (id === 'pass') { set(2, 3, { hsN: 'open', hsF: 'open', wN: -30, wF: -10 }); set(4, 9, { hsN: 'blade', hsF: 'blade' }); }
    else if (id === 'catch') { set(0, 0, { hsN: 'open', hsF: 'open' }); set(1, 1, { hsN: 'open', hsF: 'open', wN: 30, wF: 30 }); set(2, 2, { wN: 20, wF: 20 }); }
    else if (id === 'tackle') { set(2, 2, { hsN: 'open', hsF: 'open' }); set(3, 4, { hsN: 'grip', hsF: 'grip' }); set(5, 9, { hsN: 'open', hsF: 'open' }); }
    else if (id === 'try') { set(3, 9, { hsN: 'open', hsF: 'open', wN: 55, wF: 55 }); }
    return F;
  }

  function clips(id) {
    return hands(id, id === 'pass' ? passClip() : id === 'catch' ? catchClip() : id === 'sidestep' ? sidestepClip() : id === 'tackle' ? tackleClip() : tryClip());
  }

  function ballSvg(c, rx, ry, ang) {
    var tr = ' transform="rotate(' + ang.toFixed(1) + ' ' + c.x.toFixed(1) + ' ' + c.y.toFixed(1) + ')"';
    return '<ellipse cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" rx="' + rx.toFixed(1) + '" ry="' + ry.toFixed(1) + '" fill="#F6F3EA" stroke="#5A3A1A" stroke-width="1.2"' + tr + '/>' +
      '<line x1="' + (c.x - rx * 0.5).toFixed(1) + '" y1="' + c.y.toFixed(1) + '" x2="' + (c.x + rx * 0.5).toFixed(1) + '" y2="' + c.y.toFixed(1) + '" stroke="#C0262D" stroke-width="1.3"' + tr + '/>';
  }

  /* the tackle bag: a padded cylinder drawn side-on, tipping over its far bottom edge */
  function bagSvg(sx, gy, sc, tilt) {
    var a = tilt * D2R, px = sx(BAG_X + BAG_W / 2), out = '';
    var at = function (x, h) { return { x: px + (x * Math.cos(a) + h * Math.sin(a)) * sc, y: gy - (-x * Math.sin(a) + h * Math.cos(a)) * sc }; };
    var body = [at(-BAG_W, 0), at(0, 0), at(0, BAG_H), at(-BAG_W, BAG_H)]; body.push(body[0]);
    out += S.poly(body, '#1E3F7A', 1.6, '#2F64B8');
    [0.3, 0.62].forEach(function (k) { out += S.line(at(-BAG_W, BAG_H * k), at(0, BAG_H * k), '#F2C230', 2.2, ' stroke-linecap="butt"'); });   // padded bands
    out += S.line(at(-BAG_W * 0.75, BAG_H * 0.05), at(-BAG_W * 0.75, BAG_H * 0.95), 'rgba(255,255,255,.35)', 2);                         // highlight: round
    return out;
  }

  function makeClip(s, view, level, lang) {
    var F = clips(s.id), cx = 210, scale = 0.6;
    return {
      scale: scale, base: { x: 150, face: 1, lift: 0, bv: 0, bx: 0, bh: 0, bn: 0, bf: 0, b2: 0, bft: 0, bat: 0, bag: 0 }, cx: cx, ground: false, advance: 0,
      labelAt: [300, 34], still: 0.3, frames: F,
      props: function (J, c) {
        var sc = c.scale, gy = c.gy, back = '', fr = '', p = c.pose;
        var sx = function (x) { return cx + (x - cx) * sc; }, sh = function (h) { return gy - h * sc; };
        back += S.line({ x: 0, y: gy }, { x: 420, y: gy }, '#2E7D32', 2.5, ' stroke-linecap="butt"');   // the grass
        if (s.id === 'try') {
          back += S.line({ x: sx(TRY_X), y: gy - 0.2 }, { x: sx(TRY_X) + 1, y: gy - 0.2 }, '#fff', 5);       // the try line
          back += S.text(sx(TRY_X) + 30, gy + 14, 'IN-GOAL', { size: 8, fill: '#5D6475', anchor: 'middle', ls: '0.08em' });
        }
        if (s.id === 'sidestep') {                                                                        // a cone marks the defender
          var cxp = sx(CONE_X), ch = 20 * sc;
          back += S.poly([{ x: cxp - 7 * sc, y: gy }, { x: cxp, y: gy - ch * 1.6 }, { x: cxp + 7 * sc, y: gy }, { x: cxp - 7 * sc, y: gy }], '#B4470F', 1, '#F07A2B');
        }
        if (s.id === 'tackle') back += bagSvg(sx, gy, sc, p.bag || 0);
        if ((p.bv || 0) > 0.5) {
          var k2 = Math.max(0, Math.min(1, p.b2 || 0)), ab = Math.max(0, 1 - k2);
          var hm = S.mid(J.hN, J.hF);
          var dx = J.hN.x - J.eN.x, dy = J.hN.y - J.eN.y, l = Math.sqrt(dx * dx + dy * dy) || 1;
          var held = { x: hm.x + dx / l * 3, y: hm.y + dy / l * 3 };
          var free = { x: sx(p.bx), y: sh(p.bh) };
          var b = { x: free.x * ab + held.x * k2, y: free.y * ab + held.y * k2 };
          fr += ballSvg(b, RX * sc, RY * sc, 0);
        }
        return { back: back, front: fr, hud: '' };
      }
    };
  }

  /* ---------- the five lessons ---------- */
  var LIST = [
    { id: 'pass', n: 1, zh: '旋轉傳球', py: 'Spin Pass', en: 'Spin (Lateral) Pass',
      type: { zh: '傳球', en: 'Passing' }, muscles: { zh: '核心轉體、手臂、手腕', en: 'Core rotation, arms, wrists' },
      equip: { zh: '橄欖球', en: 'Rugby ball' }, dose: { zh: '左右各 3 組 × 10 次', en: '3 sets × 10 passes each way' },
      tags: { zh: ['只能往後傳', '旋轉讓球飛得穩'], en: ['Backwards only', 'Spin keeps it steady'] },
      note: { zh: '看接球者 · 帶到髖部 · 橫掃 · 翻腕旋轉 · 手指指向目標', en: 'LOOK · TO THE HIP · SWEEP · SPIN · POINT AT THE TARGET' },
      how: { zh: '雙手持球在胸前直線跑，抬頭找到接球的隊友——他一定在你的後方側邊。往左傳時，先把球帶到右髖旁，接著雙手橫掃過身體出球，上面的手翻腕讓球沿長軸旋轉，飛得又穩又遠。從側面看，球是往後（畫面的左邊）飛的：橄欖球規則規定球只能往後傳，不能往前。出手後手指指向接球者，然後跟上支援。',
        en: 'Run straight with the ball in two hands in front of the chest and look up to find the receiver — always behind you and to the side. To pass left, take the ball to the right hip, then sweep both hands across the body and let go, the top hand rolling over the ball so it spins along its long axis and flies flat and far. From the side, the ball travels backwards (to the left of the picture): the Laws allow a pass only backwards, never forwards. Finish with the fingers pointing at the receiver, then run on in support.' },
      mistakes: { zh: '傳球前不看接球者；只用手臂不轉身；球傳到接球者身後太遠或太高；往前傳（犯規）；傳完就停下來。', en: 'Passing without looking; using only the arms and no body turn; throwing too far behind or above the receiver; passing forwards (an infringement); stopping once the ball has gone.' },
      practice: { zh: '兩人相距 4–5 公尺邊慢跑邊傳，左右兩邊都練；熟練後加長距離、加快速度；左右各 3 組 × 10 次。', en: 'Two players 4–5 m apart pass while jogging, both directions; then lengthen the pass and raise the speed — 3 sets of 10 each way.' },
      use: { zh: '七人制場地和十五人制一樣大，但只有 7 人，快速準確的長傳能把球送到空檔。', en: 'Sevens is played on a full-size pitch with only seven players a side, so fast, accurate long passes move the ball into space.' },
      bars: [['準確度', 'Accuracy', 92], ['轉體', 'Rotation', 86], ['協調', 'Coordination', 88], ['視野', 'Vision', 85]] },

    { id: 'catch', n: 2, zh: '舉手接球', py: 'Catching', en: 'Catch: Hands Up',
      type: { zh: '接球', en: 'Catching' }, muscles: { zh: '手眼協調、手指', en: 'Hand-eye, fingers' },
      equip: { zh: '橄欖球', en: 'Rugby ball' }, dose: { zh: '3 組 × 15 次', en: '3 sets × 15 catches' },
      tags: { zh: ['給傳球者一個目標', '用手接，不用胸口'], en: ['Give the passer a target', 'Hands, not chest'] },
      note: { zh: '及早舉手 · 手指朝上 · 身前接球 · 看球進手', en: 'HANDS UP EARLY · FINGERS UP · CATCH IN FRONT · WATCH IT IN' },
      how: { zh: '跑向傳球的路線，轉頭看著傳球者。及早把雙手舉到胸前，手指張開朝上、掌心對著球，給傳球者一個清楚的「目標」。用雙手在身前接球，不要讓球撞到胸口；眼睛一直看到球進手。接住後立刻把球收到雙手持在身前，準備再傳或往前跑。',
        en: 'Run onto the line of the pass with the head turned to the passer. Get the hands up early at chest height, fingers spread and pointing up, palms towards the ball, so the passer has a clear target. Catch it in the hands out in front of you rather than trapping it against the chest, and watch it all the way in. Then bring it straight into two hands in front, ready to pass again or run.' },
      mistakes: { zh: '手太晚舉起；用胸口抱球；手指指向球（容易戳傷）；接球時停下來；眼睛太早離開球。', en: 'Getting the hands up late; trapping the ball against the chest; fingers pointing at the ball (a jarred finger); stopping to catch; taking the eyes off it too soon.' },
      practice: { zh: '同伴從你後方側邊傳球，你邊跑邊舉手接；再加上接到後立刻傳給下一個人；3 組 × 15 次。', en: 'A partner passes from behind and to the side while you run and catch with hands up; then add catching and passing straight on to a third player — 3 sets of 15.' },
      use: { zh: '接得穩才能傳得快；掉球往前會被判「拋前」（knock-on），把球權交給對手。', en: 'A clean catch makes a quick pass possible; dropping the ball forwards is a knock-on and hands possession to the other team.' },
      bars: [['手眼協調', 'Hand-eye', 92], ['專注', 'Focus', 88], ['手感', 'Soft hands', 88], ['步法', 'Footwork', 80]] },

    { id: 'sidestep', n: 3, zh: '側步閃躲', py: 'Sidestep', en: 'Sidestep',
      type: { zh: '持球進攻', en: 'Running with the ball' }, muscles: { zh: '大腿、臀部、腳踝', en: 'Thighs, glutes, ankles' },
      equip: { zh: '橄欖球、角錐', en: 'Rugby ball, cones' }, dose: { zh: '左右各 3 組 × 6 次', en: '3 sets × 6 each way' },
      tags: { zh: ['一步改變方向', '頭和肩先轉'], en: ['Change direction in one step', 'Head and shoulders lead'] },
      note: { zh: '直衝 · 放低 · 右腳踩 · 蹬向左 · 加速', en: 'RUN STRAIGHT · GET LOW · PLANT RIGHT · DRIVE LEFT · ACCELERATE' },
      how: { zh: '雙手持球直直衝向防守者，讓他以為你要直走。接近時步子變小、重心放低。往左閃時，右腳用力踩在略偏右的位置，膝蓋彎曲在腳尖上方，然後用右腳蹬地，左腳往左跨出，頭和肩膀先轉向新方向，再加速從防守者身旁衝過。兩邊都要練：往右閃就用左腳踩。',
        en: 'Run straight at the defender with the ball in two hands, so they think you are going straight on. As you get close, shorten the steps and lower the hips. To go left, plant the right foot hard a little out to the right with the knee bent over the toes, then drive off it and step across to the left, head and shoulders leading the new way, and accelerate past the defender. Practise both sides: to go right, plant the left foot.' },
      mistakes: { zh: '離防守者太遠就閃（他有時間調整）；太近才閃（直接被抱住）；步子太大、重心太高而滑倒；閃完後減速。', en: 'Stepping too early, so the defender can adjust; too late, so you run into the tackle; long strides and high hips that make you slip; slowing down after the step.' },
      practice: { zh: '在 10 公尺外放一個角錐當防守者，直衝到角錐前 1–2 公尺時側步閃過，左右各 3 組 × 6 次；之後換成真人慢速練習。', en: 'Put a cone 10 m away as the defender; run at it and sidestep 1–2 m before it — 3 sets of 6 each way; then try it against a walking defender.' },
      use: { zh: '七人制的空間很大，一個好的側步就可能直接突破防線達陣。', en: 'Sevens has so much space that one good sidestep can break the line and score.' },
      bars: [['敏捷', 'Agility', 92], ['爆發力', 'Power', 88], ['平衡', 'Balance', 86], ['時機', 'Timing', 85]] },

    { id: 'tackle', n: 4, zh: '安全擒抱', py: 'Safe Tackle', en: 'Safe Tackle (Bag)',
      type: { zh: '防守', en: 'Defence' }, muscles: { zh: '腿、核心、肩膀、頸部', en: 'Legs, core, shoulders, neck' },
      equip: { zh: '擒抱袋、護齒', en: 'Tackle bag, mouthguard' }, dose: { zh: '3 組 × 6 次（先慢後快）', en: '3 sets × 6 (slow, then faster)' },
      tags: { zh: ['安全第一', '頭在側邊'], en: ['Safety first', 'Head to the side'] },
      note: { zh: '小步接近 · 沉髖 · 臉頰貼臉頰 · 鋼鐵之環 · 推進', en: 'SHORT STEPS · SINK · CHEEK TO CHEEK · RING OF STEEL · DRIVE' },
      how: { zh: '先在擒抱袋上練，不要一開始就擒抱真人。用小而快的步子接近，重心低、身體平衡，眼睛看著目標的髖部。沉髖（用腿蹲低，不是彎腰）、背打平、抬頭，前腳踏近目標。接觸時肩膀撞在髖部高度，頭放在目標的側邊——「臉頰貼臉頰」，眼睛張開，絕不能把頭放在目標前面。雙臂緊緊環抱、雙手扣住（「鋼鐵之環」），再用短而有力的步子往前推。比賽中擒抱必須低於肩膀線，倒地後要放開被擒抱的人並迅速站起來。',
        en: 'Learn it on a tackle bag before you tackle a person. Close in with short, quick steps, low and balanced, eyes on the target\'s hips. Sink the hips (bend the legs, not the waist), keep the back flat and the head up, and step in close with the lead foot. Make contact with the shoulder at hip height and the head to the side of the target — cheek to cheek, eyes open — never with the head in front. Wrap both arms tight and lock the hands (the "ring of steel"), then drive with short, strong leg steps. In a game the tackle must be below the line of the shoulders, and once on the ground you must release the tackled player and get back to your feet.' },
      mistakes: { zh: '頭放在目標前面（最危險）；彎腰低頭、眼睛看地上；手臂只撞不抱；離太遠就撲出去；擒抱太高碰到頸部或頭部（犯規）。', en: 'Putting the head in front of the target (the most dangerous mistake); bending at the waist with the head down, looking at the floor; hitting with the shoulder but not wrapping; diving in from too far away; tackling high around the neck or head (illegal).' },
      practice: { zh: '先跪姿對擒抱袋練「頭在側邊、雙臂環抱」，再蹲姿、再走步，最後慢跑接近；每一次都先說出「臉頰貼臉頰」；3 組 × 6 次。一定要有教練在場指導。', en: 'Start on your knees against a bag practising "head to the side, arms wrap", then from a crouch, then walking in, then jogging; say "cheek to cheek" before each one — 3 sets of 6. Always learn with a qualified coach present.' },
      use: { zh: '七人制每名球員都要防守大片空間，一個安全、確實的擒抱就能阻止對方達陣。', en: 'In sevens every player defends a lot of space, and one safe, sure tackle can stop a try.' },
      bars: [['技術', 'Technique', 92], ['勇氣', 'Courage', 88], ['腿部力量', 'Leg drive', 86], ['時機', 'Timing', 85]] },

    { id: 'try', n: 5, zh: '觸地得分', py: 'Scoring a Try', en: 'Scoring a Try',
      type: { zh: '得分', en: 'Scoring' }, muscles: { zh: '大腿、核心、手臂', en: 'Thighs, core, arms' },
      equip: { zh: '橄欖球', en: 'Rugby ball' }, dose: { zh: '3 組 × 6 次', en: '3 sets × 6' },
      tags: { zh: ['向下壓球', '線上或線後都算'], en: ['Downward pressure', 'On or over the line'] },
      note: { zh: '抱牢球 · 過線 · 放低 · 雙手下壓', en: 'HOLD IT TIGHT · OVER THE LINE · GO LOW · PRESS DOWN' },
      how: { zh: '雙手把球抱牢，衝過達陣線。身體放低，在達陣線上或線後（對方的得分區）用雙手把球往下壓在地上，球必須在你的控制下觸地。保持向下壓，直到裁判判定達陣。只是把球丟在地上或讓它從手中滑落都不算。',
        en: 'Hold the ball tight and get over the try line. Go down low and press the ball onto the ground on the line or beyond it (in the opponents\' in-goal) with both hands, keeping it under control as it touches down. Keep the pressure on until the referee awards the try. Dropping the ball or letting it slip out does not count.' },
      mistakes: { zh: '還沒過線就放下球；單手鬆鬆地拿球而被打掉；把球丟在地上而不是壓住；太早慶祝。', en: 'Putting the ball down short of the line; carrying it loosely in one hand so it gets knocked out; dropping it instead of pressing it down; celebrating too early.' },
      practice: { zh: '在達陣線前 5 公尺起跑，衝過線後蹲低、雙手壓球，並說「壓住」；之後加上同伴拿擊打墊從旁邊輕推；3 組 × 6 次。', en: 'Start 5 m out, run over the line, get low and press the ball down with both hands, saying "press"; then add a partner nudging you with a hit shield — 3 sets of 6.' },
      use: { zh: '達陣得 5 分，是橄欖球最主要的得分方式；七人制的附加踢是落地踢，成功再得 2 分。', en: 'A try is worth 5 points and is the main way to score; in sevens the conversion is a drop kick worth 2 more.' },
      bars: [['控球', 'Ball security', 92], ['平衡', 'Balance', 86], ['速度', 'Speed', 88], ['專注', 'Focus', 84]] }
  ];

  w.RUGBY = { LIST: LIST, makeClip: makeClip, GOAL_X: TRY_X, BAG_X: BAG_X };   // GOAL_X = the try line in the try lesson
})(window);
