/* Volleyball — 6 lessons: ready position, forearm pass (dig), overhead set, spike, block and serve.
 * Side view of a right-handed player facing the net, which is drawn end-on at the right edge (+x). The net is the
 * men's height, 2.43 m (256 units at 0.0095 m per unit); each lesson is scaled down so the net and a jump both fit.
 * Simplifications: in the side view the two hands of the platform and of the set overlap; the spike approach is drawn
 * straight at the net (real hitters usually come in at an angle from outside the court); the block shows one jump with
 * no side shuffle along the net; the serve is drawn closer to the net than the 9 m baseline really is.
 * The ball: `bx`/`bh` = free position and height in figure units, `b2` = between both hands (drawn on the forearm platform in
 * the dig lesson, just above the hands in the set), `bn` = at the hitting (near) hand, `bf` = resting on the far (left) palm, `bv` = shown.
 * Our own wording of widely taught technique; the rules in the guide follow the FIVB rules.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function arms(n, f) { return { su: n[0], sl: n[1], fu: f[0], fl: f[1] }; }
  function both(a, b) { return { su: a, sl: b, fu: a - 3, fl: b - 3 }; }                     // both arms together
  /* legs with both feet on the floor: hip height h above the ankles, near (right) and far (left) ankle dx from the hip */
  function ik(h, dx) {
    var d = Math.min(87.6, Math.sqrt(dx * dx + h * h)), a0 = Math.atan2(dx, h) / D2R, c = Math.acos(d / 88) / D2R;
    return [a0 + c, a0 - c];                                                                    // knee always forward
  }
  function L(h, dn, df) { var n = ik(h, dn), f = ik(h, df); return { tu: n[0], tl: n[1], bu: f[0], bl: f[1] }; }
  function hold(fr, d) { var last = fr[fr.length - 1]; fr.push({ d: d || 40, p: m(last.p) }); return fr; }   // calm held end, then cut

  var NET_SX = 384, NET_H = 256, BALL_R = 11;                     // net drawn at this screen x; ball 21 cm across
  var READY = m({ x: 150, t: 30, h: -14 }, L(70, 12, 4), arms([34, 84], [38, 88]));

  /* ---------- 1. ready position ---------- */
  function readyClip() {
    return hold([{ d: 500, p: m(READY, { bv: 0 }), c: cap('準備姿勢：雙腳比肩寬、屈膝，重心在前腳掌，雙手放鬆舉在身前', 'Ready: feet wider than the shoulders, knees bent, weight on the balls of the feet, arms relaxed in front') },
      { d: 220, p: m(READY, { t: 22, lift: 8 }, L(80, 8, 2)), c: cap('對方擊球的一瞬間做一個小跳步', 'A small hop just as the opponent hits the ball') },
      { d: 220, p: m(READY, { t: 34 }, L(62, 16, 6)), c: cap('雙腳同時落地，身體壓低，準備往任何方向移動', 'Land on both feet, low and ready to move any way') },
      { d: 260, p: m(READY, { x: 166, t: 32 }, L(66, 34, -16)), c: cap('右腳先跨出，用小而快的步子移向來球', 'Step off with the right foot; quick, short steps to the ball') },
      { d: 260, p: m(READY, { x: 182, t: 30 }, L(66, 14, 6)), c: cap('左腳跟上，在球到之前停穩', 'The left foot follows; stop and settle before the ball arrives') },
      { d: 700, p: m(READY, { x: 182, t: 30 }, L(66, 14, 6), both(52, 52)), c: cap('穩住，雙臂已準備好接球', 'Hold it — arms already set to play the ball') }], 40);
  }

  /* ---------- 2. forearm pass (dig) ---------- */
  function digClip() {
    var P = m({ x: 162, t: 34, h: -16 }, L(62, 16, 4));
    return hold([{ d: 400, p: m(READY, { bx: 470, bh: 160, bv: 1 }), c: cap('準備姿勢，眼睛盯著來球', 'Ready position, eyes on the ball') },
      { d: 300, p: m(P, { bx: 330, bh: 110, bv: 1 }, both(48, 48)), c: cap('移到球的後方；雙手相扣、拇指並排朝下，手臂伸直成平台', 'Get behind the ball; one hand wrapped in the other, thumbs side by side pointing down, arms straight — a flat platform') },
      { d: 200, p: m(P, { x: 166, b2: 1, bv: 1 }, both(56, 56)), c: cap('在膝前用手腕上方的前臂接球，平台朝向目標', 'Meet the ball on the forearms just above the wrists, out in front of the knees, platform angled at the target') },
      { d: 260, p: m(P, { x: 170, t: 26, bx: 330, bh: 250, bv: 1 }, L(76, 12, 0), both(62, 62)), c: cap('用腿輕輕往上推送，手臂不要揮', 'Lift gently with the legs — the arms do not swing') },
      { d: 700, p: m(P, { x: 170, t: 26, bv: 0 }, L(76, 12, 0), both(62, 62)), c: cap('平台保持指向目標，定住', 'Hold the platform pointing at the target') }], 40);
  }

  /* ---------- 3. overhead set ---------- */
  function setClip() {
    var X = 150;
    return hold([{ d: 500, p: m({ x: X, t: 6, h: -20, bx: 230, bh: 300, bv: 1 }, L(80, 10, 2), arms([20, 70], [24, 74])), c: cap('及早移到球的下方，面向要傳的方向', 'Get under the ball early and face where you want to set it') },
      { d: 300, p: m({ x: X, t: 4, h: -24, bx: 186, bh: 250, bv: 1 }, L(72, 10, 2), arms([140, 172], [136, 170])), c: cap('雙手舉到額頭上方，拇指和食指圍成一個三角形「窗口」', 'Hands up above the forehead, thumbs and index fingers making a triangle "window"') },
      { d: 220, p: m({ x: X, t: 4, h: -24, b2: 1, bv: 1 }, L(64, 10, 2), arms([128, 178], [124, 176])), c: cap('用手指接球（不是掌心），手肘和膝蓋同時彎曲', 'Take the ball on the fingers and thumbs, not the palms; elbows and knees bend together') },
      { d: 260, p: m({ x: X + 4, t: 2, h: -20, bx: 290, bh: 300, bv: 1 }, L(84, 8, 2), arms([164, 172], [160, 170])), c: cap('腿和手臂一起伸直，把球推向目標', 'Arms and legs extend together, pushing the ball to the target') },
      { d: 700, p: m({ x: X + 4, t: 2, h: -16, bv: 0 }, L(84, 8, 2), arms([164, 172], [160, 170])), c: cap('雙臂伸直跟著球的方向，定住', 'Finish with the arms extended after the ball') }], 40);
  }

  /* ---------- 4. spike: 4-step approach, arm swing, jump and hit ---------- */
  function spikeClip() {
    return hold([{ d: 400, p: m({ x: 300, t: 10, h: -12, bx: 520, bh: 330, bv: 1 }, L(84, 4, 0), arms([6, 20], [-6, 10])), c: cap('站在離網約 4 公尺處，看著二傳手', 'Start about 4 m from the net, watching the setter') },
      { d: 260, p: m({ x: 322, t: 12, h: -10, bx: 530, bh: 336, bv: 1 }, L(80, 22, -16), arms([-20, -6], [20, 40])), c: cap('第 1 步（右腳）：小步啟動', 'Step 1 (right): a small step to get going') },
      { d: 240, p: m({ x: 360, t: 16, h: -10, bx: 540, bh: 338, bv: 1 }, L(80, -18, 24), arms([24, 40], [-24, -10])), c: cap('第 2 步（左腳）：步幅加大，開始加速', 'Step 2 (left): longer, building speed') },
      { d: 240, p: m({ x: 418, t: 30, h: -14, bx: 545, bh: 334, bv: 1 }, L(68, 36, -40), both(-112, -100)), c: cap('第 3 步（右腳）：最長的一步，腳跟先著地，雙臂往後擺', 'Step 3 (right): the longest step, heel first, both arms swing back') },
      { d: 180, p: m({ x: 440, t: 34, h: -16, bx: 548, bh: 328, bv: 1 }, L(60, 20, 28), both(-118, -104)), c: cap('第 4 步（左腳）：踏在右腳旁，屈膝煞車，把衝力轉向上', 'Step 4 (left): plant beside the right foot, knees bent, turning the run into a jump') },
      { d: 160, p: m({ x: 456, t: 14, h: -12, lift: 12, bx: 550, bh: 320, bv: 1, tu: 6, tl: -4, bu: 2, bl: -8 }, both(160, 170)), c: cap('雙臂用力往前上擺，雙腳蹬地起跳', 'Swing both arms up hard and jump off both feet') },
      { d: 220, p: m({ x: 480, t: 4, h: -18, lift: 85, bx: 545, bh: 318, bv: 1, tu: 30, tl: -16, bu: 20, bl: -24 }, arms([190, 290], [160, 166])), c: cap('空中拉弓：擊球手肘高抬到後方，左手指向球', 'In the air, draw the bow: hitting elbow high and back, left hand pointing at the ball') },
      { d: 140, p: m({ x: 490, t: 14, h: -12, lift: 85, bn: 1, bv: 1, tu: 24, tl: -10, bu: 14, bl: -20 }, arms([168, 175], [30, 70])), c: cap('手臂伸直，在擊球肩前上方的最高點擊球，手腕下壓包住球', 'Reach up and hit at full stretch in front of the hitting shoulder; snap the wrist over the ball') },
      { d: 220, p: m({ x: 496, t: 22, h: -10, lift: 40, bx: 650, bh: 120, bv: 1, tu: 20, tl: -10, bu: 14, bl: -16 }, arms([40, 40], [10, 50])), c: cap('手臂順勢往下收到身體旁，不可碰網', 'Follow through down past the hip — never touch the net') },
      { d: 700, p: m({ x: 500, t: 30, h: -14, bv: 0 }, L(64, 12, 8), arms([30, 64], [26, 60])), c: cap('雙腳落地、屈膝緩衝，保護膝蓋', 'Land on both feet with bent knees to protect them') }], 40);
  }

  /* ---------- 5. block ---------- */
  function blockClip() {
    var X = 560, UP = arms([20, 175], [16, 172]);
    return hold([{ d: 500, p: m({ x: X, t: 4, h: -6, bv: 0 }, L(80, 6, 2), UP), c: cap('離網約一臂距離，雙手舉在肩高，掌心朝網', 'Stand about an arm\'s length from the net, hands up at shoulder height, palms to the net') },
      { d: 260, p: m({ x: X, t: 8, h: -8, bv: 0 }, L(64, 8, 2), UP), c: cap('看著攻擊手（不是只看球），屈膝準備起跳', 'Watch the attacker, not only the ball, and bend the knees') },
      { d: 200, p: m({ x: X, t: 2, h: -6, lift: 40, bx: 720, bh: 300, bv: 1, tu: 4, tl: -2, bu: 0, bl: -6 }, arms([150, 160], [146, 156])), c: cap('垂直起跳，雙手往上推', 'Jump straight up, pushing both hands up') },
      { d: 220, p: m({ x: X, t: 10, h: -6, lift: 90, bn: 1, bv: 1, tu: 8, tl: -4, bu: 4, bl: -8 }, arms([145, 125], [141, 121])), c: cap('雙手越過網、往前壓，手指張開、手腕用力，封住球路', 'Reach over the net and press forward: fingers spread, wrists firm, sealing off the ball') },
      { d: 260, p: m({ x: X, t: 2, h: -6, lift: 36, bx: 650, bh: 140, bv: 1, tu: 6, tl: -4, bu: 2, bl: -8 }, arms([172, 176], [170, 174])), c: cap('雙手往上收回，不碰網', 'Pull the hands back up without touching the net') },
      { d: 700, p: m({ x: X, t: 8, h: -6, bv: 0 }, L(66, 6, 2), UP), c: cap('雙腳落在原地，雙手回到肩高，準備轉身', 'Land on both feet in the same spot, hands back up, ready to turn') }], 40);
  }

  /* ---------- 6. overhand float serve ---------- */
  function serveClip() {
    var X = 150, LG = L(84, -12, 14);
    return hold([{ d: 500, p: m({ x: X, t: 6, h: -6, bf: 1, bv: 1 }, LG, arms([-105, 172], [76, 100])), c: cap('站在底線後，左腳在前；左手把球托在擊球肩前方', 'Behind the end line, left foot forward; the left hand holds the ball out in front of the hitting shoulder') },
      { d: 300, p: m({ x: X, t: 2, h: -16, bx: 186, bh: 250, bv: 1 }, LG, arms([-105, 172], [150, 156])), c: cap('低低拋球，只比頭高一點、在擊球肩前方；擊球手肘拉高到後方', 'A low toss, just above head height in front of the hitting shoulder; draw the hitting elbow back and high') },
      { d: 220, p: m({ x: X + 12, t: 4, h: -16, bx: 196, bh: 258, bv: 1 }, L(84, -22, 18), arms([-105, 172], [90, 100])), c: cap('球到最高點時左腳往前踏', 'Step onto the left foot as the ball peaks') },
      { d: 150, p: m({ x: X + 16, t: 10, h: -12, bn: 1, bv: 1 }, L(84, -24, 16), arms([160, 166], [30, 40])), c: cap('手掌張開、手腕鎖住，用掌根打球的正中央', 'Hit the middle of the ball with a firm open palm (the heel of the hand), wrist locked') },
      { d: 300, p: m({ x: X + 16, t: 10, h: -10, bx: 420, bh: 280, bv: 1 }, L(84, -24, 16), arms([120, 120], [20, 40])), c: cap('手臂短促停住、指向目標；不壓手腕，球才會「飄」', 'Stop the arm short, pointing at the target — no wrist snap, so the ball floats') },
      { d: 700, p: m({ x: X + 16, t: 10, h: -10, bv: 0 }, L(84, -24, 16), arms([120, 120], [20, 40])), c: cap('定住，再進場準備防守', 'Hold it, then move into the court to defend') }], 40);
  }

  /* hands and feet (the owner's order: wrist, hand shape and foot angle must be detailed). From the captions: dig = hands
   * clasped, arms straight (a flat platform); set = fingers spread round the ball above the forehead (wrist back); spike =
   * the far hand points at the ball, the hitting hand is open and the wrist snaps over the ball; block = fingers spread,
   * wrists firm, pressed forward over the net; serve = open ball hand, firm open palm with the wrist locked. A foot that is
   * in the air (lift > 0) is relaxed and pointed (assumption: toes down in a jump, 20-30 degrees below the flat foot). */
  function hands(id, F) {
    function set(a, b, o) { for (var i = a; i <= b; i++) if (F[i]) for (var k in o) F[i].p[k] = o[k]; }
    F.forEach(function (f) { var p = f.p; p.wN = 0; p.wF = 0; p.hsN = 'relaxed'; p.hsF = 'relaxed';
      if (p.lift > 0 && typeof p.tl === 'number') { var pt = p.lift >= 20 ? 30 : 20; p.ftN = p.tl + 90 - pt; p.ftF = p.bl + 90 - pt; } });
    if (id === 'dig') set(1, 5, { hsN: 'grip', hsF: 'grip' });
    else if (id === 'set') set(1, 6, { hsN: 'claw', hsF: 'claw', wN: 40, wF: 40 });
    else if (id === 'spike') { set(6, 6, { hsN: 'open', hsF: 'point' }); set(7, 7, { hsN: 'open', hsF: 'point', wN: -35 }); set(8, 8, { hsN: 'open', wN: -55 }); }
    else if (id === 'block') { set(0, 5, { hsN: 'open', hsF: 'open' }); set(3, 3, { wN: -30, wF: -30 }); }
    else if (id === 'serve') { set(0, 1, { hsF: 'open', wF: 20 }); set(0, 2, { hsN: 'open' }); set(3, 7, { hsN: 'open', wN: 0 }); }
    return F;
  }

  function clips(id) {
    return hands(id, id === 'ready' ? readyClip() : id === 'dig' ? digClip() : id === 'set' ? setClip() :
      id === 'spike' ? spikeClip() : id === 'block' ? blockClip() : serveClip());
  }

  /* the ball: white with a blue and a yellow panel */
  function ballSvg(c, r) {
    var q = function (a, b, k) { return 'M' + (c.x - r * a) + ' ' + (c.y + r * b) + ' Q' + c.x + ' ' + (c.y + r * k) + ' ' + (c.x + r * a) + ' ' + (c.y + r * b); };
    return S.circle(c, r, '#FFFFFF', '#1F4E9C', 1.1) +
      '<path d="' + q(0.92, -0.35, 0.45) + '" fill="none" stroke="#1F4E9C" stroke-width="' + (r * 0.36).toFixed(1) + '"/>' +
      '<path d="' + q(0.8, 0.5, 1.1) + '" fill="none" stroke="#F2C230" stroke-width="' + (r * 0.36).toFixed(1) + '"/>' +
      S.circle(c, r, 'none', '#1F4E9C', 1.1);
  }
  function unit(a, b) { var dx = b.x - a.x, dy = b.y - a.y, l = Math.sqrt(dx * dx + dy * dy) || 1; return { x: dx / l, y: dy / l }; }

  function makeClip(s, view, level, lang) {
    var F = clips(s.id), cx = 210;
    var scale = { ready: 0.6, dig: 0.6, set: 0.56, spike: 0.45, block: 0.45, serve: 0.52 }[s.id];
    return {
      scale: scale, base: { x: 150, face: 1, lift: 0, bv: 0, bx: 0, bh: 0, bn: 0, bf: 0, b2: 0, bft: 0, bat: 0 }, cx: cx, ground: false, advance: 0,
      labelAt: [300, 34], still: 0.3, frames: F,
      props: function (J, c) {
        var sc = c.scale, gy = c.gy, back = '', fr = '', p = c.pose, r = BALL_R * sc;
        var sx = function (x) { return cx + (x - cx) * sc; }, sh = function (h) { return gy - h * sc; };
        back += S.line({ x: 0, y: gy }, { x: 420, y: gy }, C.ink, 2.5, ' stroke-linecap="butt"');      // the court
        if (s.id === 'serve') back += S.line({ x: sx(150) - 30, y: gy - 0.2 }, { x: sx(150) - 4, y: gy - 0.2 }, '#fff', 1.6);   // the end line
        var top = gy - NET_H * sc, bot = gy - (NET_H - 105) * sc;                                // the net is 1 m deep
        back += S.line({ x: NET_SX + 3, y: gy }, { x: NET_SX + 3, y: top - 4 }, '#5D6475', 2.4);  // post (end-on)
        back += S.rect(NET_SX - 1.5, top, 3, bot - top, '#D9D7D0', '#5D6475', 1);                // the net, end-on
        back += S.line({ x: NET_SX, y: top }, { x: NET_SX, y: top + 0.5 }, '#fff', 4);            // white top band
        if ((p.bv || 0) > 0.5) {
          var k2 = Math.max(0, Math.min(1, p.b2 || 0)), kp = s.id === 'dig' ? k2 : 0, kt = k2 - kp,
            kn = Math.max(0, Math.min(1, p.bn || 0)), kf = Math.max(0, Math.min(1, p.bf || 0)), ab = Math.max(0, 1 - kp - kt - kn - kf);
          var free = { x: sx(p.bx), y: sh(p.bh) };
          var uN = unit(J.eN, J.hN), pf = S.mid(J.eN, J.hN, 0.62);
          var nrm = { x: -uN.y, y: uN.x }; if (nrm.y > 0) nrm = { x: -nrm.x, y: -nrm.y };
          var onP = { x: pf.x + nrm.x * (r + 2), y: pf.y + nrm.y * (r + 2) };                 // resting on the forearms
          var hm = S.mid(J.hN, J.hF), onT = { x: hm.x + uN.x * (r + 1), y: hm.y + uN.y * (r + 1) };   // above the set hands
          var onN = { x: J.hN.x + uN.x * (r + 1), y: J.hN.y + uN.y * (r + 1) };               // at the hitting hand
          var onF = { x: J.hF.x, y: J.hF.y - r - 1 };                                         // on the left palm
          var b = { x: free.x * ab + onP.x * kp + onT.x * kt + onN.x * kn + onF.x * kf, y: free.y * ab + onP.y * kp + onT.y * kt + onN.y * kn + onF.y * kf };
          fr += ballSvg(b, r);
        }
        return { back: back, front: fr, hud: '' };
      }
    };
  }

  /* ---------- the six lessons ---------- */
  var LIST = [
    { id: 'ready', n: 1, zh: '準備姿勢', py: 'Ready Position', en: 'Ready Position',
      type: { zh: '步法 · 基礎', en: 'Footwork · basics' }, muscles: { zh: '大腿、小腿、反應', en: 'Thighs, calves, reaction' },
      equip: { zh: '排球、護膝（建議）', en: 'Volleyball, knee pads (recommended)' }, dose: { zh: '3 組 × 10 次「小跳 — 移動 — 停穩」', en: '3 sets × 10 "hop — move — stop"' },
      tags: { zh: ['每一球之前', '先到位再擊球'], en: ['Before every ball', 'Get there first, then play it'] },
      note: { zh: '屈膝 · 前腳掌 · 小跳 · 移動 · 停穩', en: 'KNEES BENT · ON YOUR TOES · HOP · MOVE · SETTLE' },
      how: { zh: '雙腳比肩稍寬，右腳可略在前，膝蓋彎曲到大約在腳尖上方，上身前傾，重心放在前腳掌。雙臂放鬆舉在身前、手肘微彎。對手擊球的一瞬間做一個小跳步，雙腳同時落地，看清來球後用小而快的步子移動，在球到之前停穩，讓身體而不是手臂去追球。',
        en: 'Feet a little wider than the shoulders, the right foot may be slightly ahead, knees bent until they are roughly over the toes, chest leaning forward and the weight on the balls of the feet. Arms relaxed in front with soft elbows. Make a small hop as the opponent hits, land on both feet, read the ball and move with short, quick steps so that you are stopped and balanced before it arrives — move the body to the ball, not just the arms.' },
      mistakes: { zh: '站直、腳跟著地；雙臂太早伸直相扣，跑不動；邊跑邊擊球；看球太晚。', en: 'Standing tall on the heels; locking the arms together too early so you cannot run; playing the ball while still moving; reading the ball late.' },
      practice: { zh: '同伴手指往左、右、前、後任一方向，你小跳後移動兩步再停穩；3 組 × 10 次。', en: 'A partner points left, right, forward or back; hop, move two steps that way and settle — 3 sets of 10.' },
      use: { zh: '排球每一次接、傳、扣都從準備姿勢開始；到位越早，球越好處理。', en: 'Every pass, set and attack starts from here; the earlier you are in place, the easier the ball is to play.' },
      bars: [['反應', 'Reaction', 92], ['步法', 'Footwork', 90], ['平衡', 'Balance', 86], ['專注', 'Focus', 82]] },

    { id: 'dig', n: 2, zh: '低手墊球', py: 'Forearm Pass', en: 'Forearm Pass (Dig)',
      type: { zh: '接球', en: 'Passing' }, muscles: { zh: '大腿、肩膀、前臂', en: 'Thighs, shoulders, forearms' },
      equip: { zh: '排球、護膝', en: 'Volleyball, knee pads' }, dose: { zh: '3 組 × 20 球', en: '3 sets × 20 balls' },
      tags: { zh: ['接發球和防守', '手臂是平台，不是球拍'], en: ['Serve receive and defence', 'A platform, not a bat'] },
      note: { zh: '雙手相扣 · 手臂伸直 · 膝前接球 · 用腿推送', en: 'HANDS TOGETHER · STRAIGHT ARMS · IN FRONT · LIFT WITH THE LEGS' },
      how: { zh: '先移到球的後方。一手握拳、另一手包住，兩個拇指並排朝下，手肘伸直，前臂形成一個平坦的「平台」。在膝蓋前方用手腕上方約 5–10 公分的前臂接球，平台的角度對準目標（通常是二傳手）。擊球時用腿輕輕往上推送，手臂不要揮動，最後平台保持指向目標。',
        en: 'Move behind the ball first. Make a fist with one hand and wrap the other hand around it, thumbs side by side pointing down, elbows locked, so the forearms form a flat platform. Meet the ball on the forearms a few centimetres above the wrists, out in front of the knees, with the platform angled at the target (usually the setter). Lift gently with the legs instead of swinging the arms, and hold the platform pointing at the target.' },
      mistakes: { zh: '手臂往上揮；手肘彎曲讓平台不平；在身體旁邊或用手掌接球；站直只用手臂去夠球。', en: 'Swinging the arms up; bent elbows that break the platform; playing the ball beside the body or off the hands; standing tall and reaching with the arms.' },
      practice: { zh: '同伴在 3–4 公尺外下手拋球，你把球墊回到同伴頭上；熟練後改成對墊；3 組 × 20 球。', en: 'A partner tosses underarm from 3–4 m; pass the ball back above their head; then pass to each other — 3 sets of 20.' },
      use: { zh: '接發球和防守幾乎都靠低手墊球；第一球接得好，才能組織進攻。', en: 'Almost every serve receive and dig is a forearm pass; a good first touch is what makes an attack possible.' },
      bars: [['控球', 'Control', 92], ['步法', 'Footwork', 88], ['平衡', 'Balance', 86], ['專注', 'Focus', 85]] },

    { id: 'set', n: 3, zh: '上手傳球', py: 'Overhead Set', en: 'Overhead Set',
      type: { zh: '傳球', en: 'Setting' }, muscles: { zh: '手指、手腕、手臂、腿', en: 'Fingers, wrists, arms, legs' },
      equip: { zh: '排球', en: 'Volleyball' }, dose: { zh: '3 組 × 20 球', en: '3 sets × 20 balls' },
      tags: { zh: ['二傳手的主要技術', '用手指，不用掌心'], en: ['The setter\'s main skill', 'Fingers, not palms'] },
      note: { zh: '到球下 · 三角形 · 手指接球 · 手腳一起伸', en: 'UNDER THE BALL · TRIANGLE · FINGERS · EXTEND TOGETHER' },
      how: { zh: '及早移到球的下方，面向要傳的方向，右腳略在前。雙手舉到額頭上方，手指張開，拇指和食指圍成一個三角形的「窗口」，透過它看球。用手指和拇指接球（不是掌心），手肘和膝蓋同時微彎緩衝，然後手臂和腿一起伸直，把球推向目標，最後雙臂跟著球的方向伸直。',
        en: 'Get under the ball early, facing where you want to set it, right foot slightly forward. Bring the hands up above the forehead with the fingers spread, thumbs and index fingers making a triangle "window" you look through. Take the ball on the fingers and thumbs — never the palms — let the elbows and knees give a little, then extend the arms and legs together to push the ball to the target, finishing with the arms reaching after it.' },
      mistakes: { zh: '用掌心拍球（持球犯規）；雙手在臉前太低；手和腳沒有一起出力；不面向目標。', en: 'Slapping the ball with the palms (a held ball); hands too low in front of the face; arms and legs not working together; not facing the target.' },
      practice: { zh: '先對牆連續上手傳球 30 次，球保持在額頭上方；再和同伴對傳；3 組 × 20 球。', en: 'Set against a wall 30 times in a row keeping the ball above your forehead, then set with a partner — 3 sets of 20.' },
      use: { zh: '上手傳球最準，是組織進攻的關鍵；二傳手幾乎每回合都會用到。', en: 'The overhead set is the most accurate touch and the key to building an attack; the setter uses it in almost every rally.' },
      bars: [['手感', 'Touch', 92], ['準確度', 'Accuracy', 90], ['步法', 'Footwork', 86], ['協調', 'Coordination', 85]] },

    { id: 'spike', n: 4, zh: '扣球', py: 'Spike', en: 'Spike (Attack)',
      type: { zh: '進攻', en: 'Attack' }, muscles: { zh: '腿、核心、肩膀', en: 'Legs, core, shoulder' },
      equip: { zh: '排球、球網、護膝', en: 'Volleyball, net, knee pads' }, dose: { zh: '3 組 × 8 次助跑扣球', en: '3 sets × 8 approach-and-hit' },
      tags: { zh: ['四步助跑', '最高點擊球'], en: ['Four-step approach', 'Hit at full reach'] },
      note: { zh: '右 · 左 · 右 · 左 · 擺臂 · 起跳 · 拉弓 · 擊球', en: 'RIGHT · LEFT · RIGHT · LEFT · ARMS · JUMP · DRAW · HIT' },
      how: { zh: '右手攻擊手的四步助跑是「右、左、右、左」——後三步就是三步助跑的「左、右、左」。第 1、2 步逐漸加速；第 3 步（右腳）最長，腳跟先著地，雙臂往後擺；第 4 步左腳踏在右腳旁，屈膝把衝力轉為向上。雙臂用力往前上擺、雙腳起跳。空中「拉弓」：擊球手肘高抬到後方，左手指向球。接著手臂伸直，在擊球肩前上方的最高點擊球，手腕下壓包住球讓它往下走。手臂順勢收到身體旁，不可碰網，最後雙腳落地、屈膝緩衝。',
        en: 'A right-hander\'s four-step approach goes right, left, right, left — the last three are the same left-right-left as the three-step approach. Steps 1 and 2 build speed; step 3 (right) is the longest, landing heel first while both arms swing back; on step 4 the left foot plants beside the right with bent knees, turning the run into a jump. Swing both arms up hard and take off from both feet. In the air, draw the bow: hitting elbow high and back, left hand pointing at the ball. Then reach up and hit the ball at full stretch in front of the hitting shoulder, snapping the wrist over the top so it goes down. Follow through past the hip without touching the net, and land on both feet with bent knees.' },
      mistakes: { zh: '助跑太早或太晚；最後兩步太近，衝到網前；只用單腳起跳；在頭後方擊球；落地時膝蓋伸直或單腳落地。', en: 'Starting the approach too early or late; the last two steps too short so you run into the net; taking off from one foot; hitting the ball behind the head; landing stiff-legged or on one foot.' },
      practice: { zh: '先不用球，練習「右、左、右 — 左」的節奏和擺臂起跳 10 次；再自己拋球扣向牆；最後由二傳手傳球完整練習；3 組 × 8 次。', en: 'Without a ball, practise the right-left-right-left rhythm with the arm swing and jump 10 times; then toss to yourself and hit into a wall; then hit from a set — 3 sets of 8.' },
      use: { zh: '扣球是得分的主要方式；好的助跑讓你跳得更高、打得更重。', en: 'The spike is the main way to score; a good approach makes you jump higher and hit harder.' },
      bars: [['爆發力', 'Power', 92], ['時機', 'Timing', 90], ['協調', 'Coordination', 90], ['肩膀活動度', 'Shoulder mobility', 84]] },

    { id: 'block', n: 5, zh: '攔網', py: 'Block', en: 'Block',
      type: { zh: '網前防守', en: 'Net defence' }, muscles: { zh: '腿、肩膀、手腕', en: 'Legs, shoulders, wrists' },
      equip: { zh: '排球、球網', en: 'Volleyball, net' }, dose: { zh: '3 組 × 10 次起跳', en: '3 sets × 10 jumps' },
      tags: { zh: ['第一道防線', '雙手越網下壓'], en: ['The first line of defence', 'Hands over and pressing'] },
      note: { zh: '雙手舉起 · 看攻擊手 · 垂直跳 · 越網壓 · 不碰網', en: 'HANDS UP · WATCH THE HITTER · STRAIGHT UP · PRESS OVER · NO NET' },
      how: { zh: '站在離網約一臂距離，雙腳與肩同寬，雙手舉在肩高、掌心朝網。看著對方攻擊手（不是只看球），判斷他的起跳時機和方向，沿網移到位置。屈膝後垂直起跳，雙手往上推，越過網往前壓，手指張開、手腕用力，把球路封住。下降時把手往上收回，不可碰網，雙腳落在原地，立即轉身準備下一球。',
        en: 'Stand about an arm\'s length from the net, feet shoulder-width apart, hands up at shoulder height with the palms to the net. Watch the opposing hitter — not only the ball — to read when and where they will hit, and move along the net to get in front of them. Bend the knees, jump straight up and push the hands up and over the net, pressing forward with spread fingers and firm wrists to seal off the ball. Pull the hands back on the way down without touching the net, land on both feet where you took off, and turn for the next ball.' },
      mistakes: { zh: '跳得太早；往網的方向撲而碰網；雙手分太開讓球從中間穿過；手臂往下揮（網上「拍」球）；落地壓到隊友或越過中線。', en: 'Jumping too early; drifting into the net; hands too far apart so the ball goes between them; swinging the arms down at the ball; landing on a teammate or over the centre line.' },
      practice: { zh: '在網前原地起跳 10 次，每次雙手越網並保持手不碰網；再請同伴站在箱子上從網的另一邊扣球，你練習封堵。', en: 'Jump at the net 10 times reaching over without touching it; then have a partner on a box hit from the other side while you block.' },
      use: { zh: '攔網可以直接得分，也能讓對方的扣球變慢、方便後排防守。', en: 'A block can win the point outright, or slow the attack down so the back row can dig it.' },
      bars: [['時機', 'Timing', 92], ['爆發力', 'Power', 86], ['判斷', 'Reading the hitter', 90], ['手腕力量', 'Firm wrists', 84]] },

    { id: 'serve', n: 6, zh: '上手飄球發球', py: 'Float Serve', en: 'Overhand Float Serve',
      type: { zh: '發球', en: 'Serve' }, muscles: { zh: '肩膀、核心、手腕穩定', en: 'Shoulder, core, firm wrist' },
      equip: { zh: '排球、球網', en: 'Volleyball, net' }, dose: { zh: '3 組 × 10 次發球', en: '3 sets × 10 serves' },
      tags: { zh: ['每一分從發球開始', '球不旋轉才會飄'], en: ['Every rally starts here', 'No spin makes it float'] },
      note: { zh: '低拋 · 拉肘 · 踏左腳 · 掌根擊球 · 短停', en: 'LOW TOSS · ELBOW BACK · STEP LEFT · HEEL OF THE HAND · SHORT STOP' },
      how: { zh: '站在底線後，左腳在前，左手把球托在擊球肩的前方。把球低低地拋起，只比頭高一點；同時擊球手的手肘往後拉高到耳朵旁。球到最高點時左腳往前踏，手掌張開、手腕鎖住，用掌根擊中球的正中央。手臂短促停住、指向目標，不要壓手腕，球因為不旋轉，飛行時會左右「飄」，對手很難接。初學者也可以先用下手發球，熟練後再練上手。',
        en: 'Stand behind the end line with the left foot forward and the ball held on the left hand in front of the hitting shoulder. Toss it low — just above head height — while drawing the hitting elbow back and up beside the ear. As the ball peaks, step onto the left foot and hit the very middle of the ball with a firm, open palm (the heel of the hand), wrist locked. Stop the arm short, pointing at the target, with no wrist snap: a ball with no spin wobbles in the air and is hard to pass. Beginners can start with an underarm serve and move up to this one.' },
      mistakes: { zh: '拋球太高或忽前忽後；擊中球的側邊或下方；手腕下壓讓球旋轉；踩到底線（發球犯規）。', en: 'A toss too high or in a different place each time; hitting the side or bottom of the ball; snapping the wrist so the ball spins; stepping on the end line (a fault).' },
      practice: { zh: '先只練拋球：讓球落回左手原位 10 次；再站在離網 4–5 公尺處發球，逐步退到底線；3 組 × 10 次。', en: 'Practise the toss alone — the ball should drop back into the left hand — 10 times; then serve from 4–5 m from the net and move back to the end line — 3 sets of 10.' },
      use: { zh: '發球是唯一完全由自己控制的技術；穩定的飄球能讓對手接發球失誤。', en: 'The serve is the one skill you control completely; a steady float serve forces passing errors.' },
      bars: [['穩定', 'Consistency', 92], ['準確度', 'Accuracy', 90], ['協調', 'Coordination', 86], ['手腕穩定', 'Firm wrist', 84]] }
  ];

  /* where the net stands in figure units in each lesson (it is drawn at one screen x, and the scale differs per lesson) */
  var NET_XS = {}, SCALES = { ready: 0.6, dig: 0.6, set: 0.56, spike: 0.45, block: 0.45, serve: 0.52 };
  for (var id in SCALES) NET_XS[id] = Math.round(210 + (NET_SX - 210) / SCALES[id]);
  w.VOLLEYBALL = { LIST: LIST, makeClip: makeClip, NET_X: NET_XS.spike, NET_XS: NET_XS };
})(window);
