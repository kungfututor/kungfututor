/* Canoe / Kayak (ICF Canoe Sprint technique) — 6 lessons: kayak sitting and grip, the kayak catch, the kayak draw (power phase),
 * the kayak exit and air phase, canoe kneeling and grip, the canoe stroke (catch, draw, steer, exit).
 * Side view, the boat travels towards +x (the right) and the paddler faces forward. The kayak paddler sits and uses a two-bladed
 * paddle; the canoe paddler kneels on one knee and uses a one-bladed paddle with a T-grip (ICF Canoe Sprint). Water is a light band;
 * nothing here is a photo.
 *
 * Sources opened (own wording, no text copied):
 *  - ICF Coaches Education Programme, "Canoe Sprint Coaching Manual, Level 2 and 3" (Csaba Szanto), ch. 7-9
 *    (federations.canoeicf.com/sites/default/files/icf_canoe_sprint_coaching_manual_2-3.pdf, now served from paddleworldwide.com):
 *    kayak seat (knees about 120-130 degrees, heels on the hull, balls of the feet on the footrest, trunk vertical or leaning 5-15
 *    degrees), grip distance at least 33 percent of the paddle length, catch / draw / exit / air phase / firming, trunk rotation,
 *    leg work, wrist snap at the exit, canoe kneeling position (kneeling thigh vertical, front leg 95-120 degrees), the capital "A" at
 *    the canoe catch, steering with a "J", exit level with the knee, pull hand near the hip.
 *  - ICF discipline pages "Canoe Sprint" and "Canoe Slalom" (paddleworldwide.com/disciplines/..., the ICF's own site): events,
 *    distances, lanes, slalom gates and penalties.
 *
 * Geometry (0.0095 m per unit): world x along the boat, H = height above the water line (the floor line = water line).
 * The paddle is a straight rod through the two hands. Its lower (pulling) end reaches down to the water, the upper end carries the
 * other blade; all of it is worked out from the real hand positions of the drawn figure, so the paddle always stays in the hands.
 * Pose keys used by the props (defaults in `base`):
 *   pn   1 = the near hand pulls (blade in the water on the near side), -1 = the far hand pulls (far-side blade)
 *   bl   how far the lower blade tip is from the pulling hand, along the shaft: it stops at the water, so a long value = blade in the water
 *   mf, mh, ms, mn  fade-in rings around the feet / hands / seat / kneeling knee (the lesson's pointer)
 * Trunk rotation in the kayak is drawn with the engine's shoulder / hip half-width keys `sw` / `hw` (+ = the near side forward).
 * Assumptions (marked in the report): the paddle's side-view slope is chosen to look like the described 45-70 degrees; wrists flat
 * except the exit snap; foot angle on the footrest 135 degrees; canoe paddle proportions are drawn, not measured.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }

  var GY = 214;                                   // the figure engine's floor line = the water line here

  /* ================= KAYAK ================= */
  var KX = 180, KH = 20;                          // hip x and hip height (seat top is about 7 below)
  var KAX = KX + 76.3, KAH = 4;                   // ankles on the footrest (knees about 125 degrees, ICF)
  var KFT = 135;                                  // toe direction: the heel on the hull, the ball of the foot on the footrest

  /* t torso lean, sw / hw rotation of shoulders / hips, P the pulling hand and T the top hand (relative to the hip: x, height),
     pn which hand pulls, bl blade tip distance, ex extras */
  function K(t, sw, hw, P, T, pn, bl, ex) {
    var hn = pn > 0 ? P : T, hf = pn > 0 ? T : P;
    return m({
      x: KX, y: GY - KH, t: t, h: -0.4 * t, face: 1, sw: sw, hw: hw,
      hN: { x: KX + hn.x, y: GY - hn.y }, hF: { x: KX + hf.x, y: GY - hf.y },
      fN: { x: KAX, y: GY - KAH }, fF: { x: KAX + 2, y: GY - KAH }, kbN: 1, kbF: 1, ftN: KFT, ftF: KFT,
      wN: 0, wF: 0, hsN: 'grip', hsF: 'grip', pn: pn, bl: bl, mf: 0, mh: 0, ms: 0, mn: 0
    }, ex || {});
  }
  function pullWrist(p, deg) { if (p.pn > 0) p.wN = deg; else p.wF = deg; return p; }

  var K_READY = K(8, 0, 0, { x: 62, y: 76 }, { x: 38, y: 104 }, 1, 60);
  var K_CATCH = K(10, 10, 3, { x: 74, y: 66 }, { x: 50, y: 106 }, 1, 140);
  var K_ENTER = K(10, 10, 3, { x: 74, y: 70 }, { x: 50, y: 108 }, 1, 78);          // blade just above the water
  var K_DRAWA = K(8, 4, 0, { x: 56, y: 54 }, { x: 54, y: 98 }, 1, 140);
  var K_DRAWB = K(6, -6, -2, { x: 30, y: 48 }, { x: 58, y: 100 }, 1, 140);
  var K_EXIT = pullWrist(K(6, -6, -2, { x: 26, y: 64 }, { x: 52, y: 96 }, 1, 62), 28);
  var K_AIR1 = K(8, -2, 0, { x: 58, y: 80 }, { x: 28, y: 104 }, -1, 55);            // swapped roles: the far hand will pull
  var K_AIR2 = K(10, -10, -3, { x: 74, y: 66 }, { x: 50, y: 106 }, -1, 78);
  var K_FCATCH = K(10, -10, -3, { x: 74, y: 66 }, { x: 50, y: 106 }, -1, 140);

  function end(fr, hold, cz, ce) {
    var last = fr[fr.length - 1].p;
    fr.push({ d: hold, p: m(last), c: cap(cz, ce) });
    fr.push({ d: 20, p: m(last) });
    return fr;
  }

  /* ---------- 1. kayak: sitting and grip ---------- */
  function ksitClip() {
    return end([
      { d: 700, p: m(K_READY, { ms: 1 }), c: cap('坐在船的中線上，臀部放在座位上', 'Sit on the centreline of the boat, hips on the seat') },
      { d: 800, p: m(K_READY, { mf: 1 }), c: cap('腳跟貼在船底，腳掌前部踩在腳踏板上', 'Heels on the bottom of the boat, balls of the feet on the footrest') },
      { d: 800, p: m(K_READY, { mn: 1 }), c: cap('雙腿稍微彎曲、互相平行（膝蓋約 120–130 度）', 'Legs slightly bent and parallel (knees about 120 to 130 degrees)') },
      { d: 800, p: m(K_READY, { ms: 0 }), c: cap('背部挺直，上身垂直或向前傾 5–15 度，頭放鬆看前方', 'Back straight, trunk upright or leaning 5 to 15 degrees forward, head relaxed and looking ahead') },
      { d: 900, p: m(K_READY, { mh: 1 }), c: cap('握槳：兩手距離至少是槳長的三分之一', 'Grip: hands at least one third of the paddle length apart') },
      { d: 700, p: m(K_READY, { mh: 0 }), c: cap('賽艇很不穩，平衡要靠長時間練習', 'A racing kayak is tippy; balance comes with many hours of paddling') }],
      800, '坐穩、手握槳，準備入水', 'Seated and gripping, ready for the catch');
  }

  /* ---------- 2. kayak: the catch ---------- */
  function kcatchClip() {
    return end([
      { d: 700, p: m(K_READY), c: cap('準備：上身挺直、槳舉在身前', 'Ready: trunk upright, paddle up in front') },
      { d: 700, p: m(K_ENTER, { mh: 1 }), c: cap('上身向拉槳那一側轉動，拉槳肩下沉、手臂向前伸直', 'Rotate the trunk towards the pulling side; lower the pulling shoulder and reach that arm forward') },
      { d: 600, p: m(K_ENTER, { mh: 0 }), c: cap('另一手（推槳手）彎曲，手在太陽穴高度', 'The other (pushing) arm stays bent, hand about temple height') },
      { d: 500, p: m(K_ENTER, { mf: 1 }), c: cap('拉槳側的腿彎曲，準備踩腳踏板', 'The leg on the pulling side is bent, ready to press the footrest') },
      { d: 450, p: m(K_CATCH), c: cap('槳葉在船邊快速、有力地入水（入水）', 'The blade goes in quickly and firmly close to the boat: the catch') },
      { d: 700, p: m(K_CATCH, { mh: 1 }), c: cap('槳葉完全沒入水中後，才開始用力拉', 'Only when the blade is fully under the water do you start to pull') }],
      800, '槳葉完全入水、肌肉繃緊', 'Blade fully in, muscles firm');
  }

  /* ---------- 3. kayak: the draw (power phase) ---------- */
  function kdrawClip() {
    return end([
      { d: 500, p: m(K_CATCH), c: cap('入水之後，沒有停頓，直接接上拉槳', 'No pause between the catch and the draw') },
      { d: 650, p: m(K_DRAWA, { mf: 1 }), c: cap('腿踩腳踏板，上身一邊轉回來一邊帶動槳（力量來自軀幹轉動，不只是手臂）', 'Press the footrest and unwind the trunk; the power comes from the body turning, not from the arm alone') },
      { d: 650, p: m(K_DRAWA, { mh: 1 }), c: cap('槳盡量保持垂直；拉槳手臂伸直，推槳手臂向前推並越過臉前', 'Keep the paddle as upright as you can: pull with a straight arm, push with the other arm across in front of the face') },
      { d: 650, p: m(K_DRAWB), c: cap('手越來越靠近水面時，改為平行水面向後拉；拉槳手不要碰到水', 'When the hand is lowest, pull back level with the water; the pulling hand must never touch the water') },
      { d: 500, p: m(K_DRAWB), c: cap('槳葉保持在水中，直到快到髖部', 'The blade stays in the water until it nears the hip') }],
      800, '力量來自腿、軀幹轉動和手臂的配合', 'Power comes from the legs, the trunk turn and the arms together');
  }

  /* ---------- 4. kayak: the exit and the air phase ---------- */
  function kexitClip() {
    return end([
      { d: 500, p: m(K_DRAWB), c: cap('拉槳到髖部旁', 'The draw has reached the hip') },
      { d: 300, p: m(K_EXIT, { mh: 1 }), c: cap('出水：拉槳手的手腕向上一翻，槳葉就從側面滑出水', 'Exit: snap the pulling wrist upwards and the blade slips out of the water sideways') },
      { d: 600, p: m(K_AIR1), c: cap('空中階段：肩膀放鬆，槳葉往上帶，兩手互換角色', 'Air phase: shoulders relaxed, paddle swings up, the hands change roles') },
      { d: 600, p: m(K_AIR2, { mf: 1 }), c: cap('轉動槳桿，讓另一側的槳葉準備入水', 'Turn the shaft so the other blade is ready to enter') },
      { d: 800, p: m(K_FCATCH, { mh: 1 }), c: cap('另一側入水：身體往另一邊轉，繃緊肌肉（先吐氣再自然吸氣）', 'Catch on the other side: turn the other way, firm up the body (breathe out, then in)') }],
      800, '出水乾淨、回程流暢', 'A clean exit and a smooth recovery');
  }

  /* ================= CANOE (kneeling) ================= */
  var CX = 180, CKH = 24, CFLOOR = 6.5;           // the kneeling knee on the pad, the floor line
  var CFAX = CX + 45, CFAH = 9.5;                 // the front foot, flat on the floor
  /* hx hip x relative to the knee, t torso, sw shoulders, P pulling hand, T top hand (relative to the knee x, absolute height) */
  function Cp(hx, t, sw, P, T, bl, ex) {
    var hxA = CX + hx, hh = CKH + Math.sqrt(44 * 44 - hx * hx);                    // the knee stays on the pad
    var tu = Math.atan2(-hx, hh - CKH) / D2R;                                       // hip to knee, 0 = down, negative = knee behind the hip
    return m({
      x: hxA, y: GY - hh, t: t, h: -0.4 * t, face: 1, sw: sw, hw: 0,
      hN: { x: CX + P.x, y: GY - P.y }, hF: { x: CX + T.x, y: GY - T.y },
      tu: tu, tl: -78, ftN: -48,
      fF: { x: CFAX, y: GY - CFAH }, kbF: 1, ftF: 90,
      wN: 0, wF: 0, hsN: 'grip', hsF: 'grip', pn: 1, bl: bl, mf: 0, mh: 0, ms: 0, mn: 0
    }, ex || {});
  }
  var C_REST = Cp(4, 12, 0, { x: 52, y: 78 }, { x: 40, y: 108 }, 60);
  var C_CATCH = Cp(22, 40, 10, { x: 112, y: 84 }, { x: 92, y: 138 }, 140);
  var C_ENTER = Cp(22, 40, 10, { x: 112, y: 88 }, { x: 92, y: 140 }, 80);
  var C_DRAWA = Cp(12, 26, 4, { x: 84, y: 76 }, { x: 86, y: 128 }, 140);
  var C_DRAWB = Cp(4, 12, -8, { x: 46, y: 66 }, { x: 80, y: 112 }, 140);
  var C_STEER = Cp(4, 10, -8, { x: 40, y: 64 }, { x: 80, y: 114 }, 140);
  var C_EXIT = Cp(4, 12, -4, { x: 24, y: 64 }, { x: 66, y: 112 }, 60);
  var C_RECOV = Cp(10, 26, 6, { x: 72, y: 92 }, { x: 70, y: 124 }, 40);

  /* ---------- 5. canoe: kneeling and grip ---------- */
  function ckneelClip() {
    return end([
      { d: 700, p: m(C_REST, { mn: 1 }), c: cap('單膝跪在膝墊上，大腿幾乎垂直', 'Kneel on one knee on the pad, that thigh nearly upright') },
      { d: 800, p: m(C_REST, { mf: 1 }), c: cap('另一隻腳向前踩在船底，膝蓋約彎 95–120 度', 'The other foot is forward on the floor, knee bent about 95 to 120 degrees') },
      { d: 800, p: m(C_REST, { mh: 1 }), c: cap('單葉槳：一手在頂端的 T 型握把，另一手在槳桿下方', 'Single-blade paddle: one hand on the T-grip at the top, the other lower on the shaft') },
      { d: 800, p: m(C_REST, { mf: 0, mh: 0 }), c: cap('重心大約在船的中間，高重心使它比皮艇更不穩', 'Your weight sits about in the middle of the boat; the high body makes it tippier than a kayak') },
      { d: 700, p: m(C_REST), c: cap('跪的位置也決定船的前後水平', 'Where you kneel also sets how level the boat floats') }],
      800, '坐穩跪好，準備入水', 'Kneeling and balanced, ready for the catch');
  }

  /* ---------- 6. canoe: the stroke ---------- */
  function cstrokeClip() {
    return [
      { d: 600, p: m(C_ENTER), c: cap('入水前：上身前傾、髖部往前推、手臂伸出', 'Before the entry: lean forward, push the hip ahead, arms reaching') },
      { d: 450, p: m(C_CATCH, { mh: 1 }), c: cap('入水：背、上方手臂、槳和下方手臂像一個大寫的 A', 'The catch: the back, top arm, paddle and lower arm form a capital A') },
      { d: 700, p: m(C_DRAWA), c: cap('拉槳：槳盡量保持垂直，雙臂往下壓、上身慢慢起來', 'The draw: paddle as upright as possible, both arms press down while the trunk comes up') },
      { d: 600, p: m(C_DRAWB), c: cap('拉槳結束時，下方的手還在膝蓋前面或齊平', 'At the end of the draw the lower hand is still in front of, or level with, the knee') },
      { d: 500, p: m(C_STEER, { mh: 1 }), c: cap('修正方向：槳葉微微轉成「J」形（轉一下 T 型握把），把船推回直線', 'Steer: a slight twist of the T-grip makes a "J", pushing the boat back on a straight line') },
      { d: 350, p: m(C_EXIT), c: cap('出水：手靠近髖部，槳葉與膝蓋齊平時往上提出', 'Exit: the hand near the hip, the blade lifted out when level with the knee') },
      { d: 700, p: m(C_RECOV), c: cap('回程：放鬆、槳向前擺', 'Recovery: relax and swing the paddle forward') },
      { d: 500, p: m(C_ENTER), c: cap('上身前傾、準備下一次入水', 'Lean forward, ready for the next catch') }];
  }

  function clips(id) {
    return id === 'ksit' ? ksitClip() : id === 'kcatch' ? kcatchClip() : id === 'kdraw' ? kdrawClip() : id === 'kexit' ? kexitClip() :
      id === 'ckneel' ? ckneelClip() : cstrokeClip();
  }

  /* ---------- drawing ---------- */
  function add(a, b, k) { return { x: a.x + b.x * k, y: a.y + b.y * k }; }
  function unit(a, b) { var dx = b.x - a.x, dy = b.y - a.y, L = Math.sqrt(dx * dx + dy * dy) || 1; return { x: dx / L, y: dy / L }; }
  var DARK = '#3A3F4E', GREY = '#8F95A3', WATER = '#4A90D9';
  function ring(c, r, op, sc) { return op > 0.02 ? S.circle(c, r * sc, 'none', C.red, 1.6, ' opacity="' + (Math.round(op * 100) / 100) + '"') : ''; }

  /* the paddle: a rod through the two hands; returns svg for the back (far blade, shaft) and the front (near blade) */
  function paddle(pull, top, p, sc, wy, canoe, drawFar) {
    var dir = unit(top, pull), dTop = { x: -dir.x, y: -dir.y }, out = { back: '', front: '' };
    var toWater = dir.y > 0.05 ? (wy + 4 * sc - pull.y) / dir.y : 1e9;
    var len = Math.max(8 * sc, Math.min((p.bl || 100) * sc, toWater));
    var tip = add(pull, dir, len), bladeLen = (canoe ? 38 : 30) * sc, bladeStart = add(tip, dir, -bladeLen);
    var upLen = canoe ? 12 * sc : 50 * sc, upEnd = add(top, dTop, upLen);
    var nearSvg = S.line(upEnd, tip, '#5D6475', 2.8 * sc);
    var bladeSvg = canoe ? S.poly([bladeStart, add(bladeStart, { x: -dir.y, y: dir.x }, 4.5 * sc), add(tip, { x: -dir.y, y: dir.x }, 4.5 * sc), tip, bladeStart], '#8A1E14', 1, C.red)
      : S.line(bladeStart, tip, C.red, 6 * sc);
    var far = '';
    if (canoe) far = S.line(add(top, dTop, 2 * sc), add(top, dTop, 12 * sc), '#2B2F3A', 3.4 * sc) +
      S.line(add(add(top, dTop, 12 * sc), { x: -dir.y, y: dir.x }, 6 * sc), add(add(top, dTop, 12 * sc), { x: -dir.y, y: dir.x }, -6 * sc), '#2B2F3A', 3.4 * sc);
    else far = S.line(add(top, dTop, 28 * sc), upEnd, '#E8A39D', 7 * sc);
    var s = nearSvg + far + bladeSvg;
    if (drawFar) out.back = s; else out.front = s;
    return { svg: out, tip: tip };
  }

  function makeClip(s, view, level, lang) {
    var canoe = s.id.charAt(0) === 'c', F = clips(s.id), scale = 1.12, cx = 240;
    return {
      scale: scale,
      base: { x: canoe ? CX + 4 : KX, y: GY - (canoe ? 68 : KH), sw: 0, hw: 0, pn: 1, bl: 100, mf: 0, mh: 0, ms: 0, mn: 0, face: 1, lift: 0 },
      cx: cx, ground: false, advance: 0, labelAt: [320, 28], still: 0.3, frames: F,
      props: function (J, c) {
        var sc = c.scale, gy = c.gy, p = c.pose, back = '', fr = '';
        var sx = function (x) { return cx + (x - cx) * sc; }, sh = function (h) { return gy - h * sc; };
        var wy = sh(0), ph = c.phase || 0;
        function X(x, h) { return { x: sx(x), y: sh(h) }; }
        var pullNear = (p.pn || 1) > 0;
        var pull = pullNear ? J.hN : J.hF, top = pullNear ? J.hF : J.hN;
        if (!canoe) {
          // the kayak: a long narrow hull (cut away so that the legs show), a raised foredeck, the seat and the footrest
          back += S.poly([X(-120, 10), X(KX + 14, 10), X(KX + 40, 18), X(KX + 70, 28), X(KX + 112, 26), X(KX + 190, 11), X(560, 9), X(560, -8), X(-120, -8), X(-120, 10)], DARK, 1.8, '#EEF1F6');
          back += S.line(X(KX - 40, 1), X(KX + 150, 1), GREY, 1.2);                       // the floor inside the hull
          var an = X(KAX, KAH), u = { x: Math.sin(KFT * D2R), y: Math.cos(KFT * D2R) }, nrm = { x: -u.y, y: u.x };
          var bar = add(an, u, 12 * sc);
          back += S.line(add(bar, nrm, 9 * sc), add(bar, nrm, -9 * sc), '#8A6A3A', 3 * sc) + S.line(bar, { x: bar.x + 2 * sc, y: sh(1) }, '#8A6A3A', 1.6 * sc);
          var seat = { x: J.hip.x, y: J.hip.y + 6.8 * sc };
          back += S.rect(seat.x - 12 * sc, seat.y, 24 * sc, 5 * sc, '#C9CDD6', DARK, 1.3);
          var pd = paddle(pull, top, p, sc, wy, false, !pullNear);
          back += pd.svg.back; fr += pd.svg.front;
          fr += ring(X(KAX - 4, KAH + 8), 16, p.mf, sc) + ring(pull, 13, p.mh, sc) + ring({ x: seat.x, y: seat.y + 3 * sc }, 15, p.ms, sc) + ring(J.kN, 14, p.mn, sc);
          fr += S.line({ x: 40, y: 70 }, { x: 82, y: 70 }, C.ink, 2) + S.poly([{ x: 74, y: 65 }, { x: 82, y: 70 }, { x: 74, y: 75 }], C.ink, 2);
        } else {
          // the canoe: a long narrow open hull, the kneeling pad and the floor
          back += S.poly([X(-120, 12), X(560, 12), X(560, -8), X(-120, -8), X(-120, 12)], DARK, 1.8, '#EEF1F6');
          back += S.line(X(-120, 12), X(560, 12), DARK, 2.8) + S.line(X(CX - 40, CFLOOR), X(CX + 110, CFLOOR), GREY, 1.4);
          back += S.rect(sx(CX - 14), sh(CKH - 2), 28 * sc, (CKH - 2 - CFLOOR) * sc, '#C9CDD6', DARK, 1.3);
          var pd2 = paddle(pull, top, p, sc, wy, true, false);
          back += pd2.svg.back; fr += pd2.svg.front;
          fr += ring(J.kN, 14, p.mn, sc) + ring(J.aF, 15, p.mf, sc) + ring(pull, 13, p.mh, sc);
          fr += S.line({ x: 40, y: 70 }, { x: 82, y: 70 }, C.ink, 2) + S.poly([{ x: 74, y: 65 }, { x: 82, y: 70 }, { x: 74, y: 75 }], C.ink, 2);
        }
        var pts = [], i;
        for (i = 0; i <= 42; i++) { var xx = i * 10; pts.push({ x: xx, y: wy + Math.sin(xx * 0.045 + ph * 6.283 * 2) * 1.5 }); }
        fr += S.poly(pts.concat([{ x: 420, y: 262 }, { x: 0, y: 262 }, pts[0]]), WATER, 1.6, WATER, ' fill-opacity="0.2"');
        return { back: back, front: fr, hud: '' };
      }
    };
  }

  /* ---------- the six lessons ---------- */
  var LIST = [
    { id: 'ksit', n: 1, zh: '皮艇：坐姿與握槳', py: 'Kayak: Sitting and Grip', en: 'Kayak: Sitting and Grip',
      type: { zh: '基礎', en: 'Basics' }, muscles: { zh: '核心、腿、背、前臂', en: 'Core, legs, back, forearms' },
      equip: { zh: '皮艇、雙葉槳', en: 'Kayak and a two-bladed paddle' }, dose: { zh: '先在穩定的皮艇上練 10 分鐘', en: '10 minutes in a stable kayak first' },
      tags: { zh: ['中線坐穩', '腳跟貼船底'], en: ['Centred on the seat', 'Heels on the hull'] },
      note: { zh: '座位 · 腳踏板 · 膝蓋 120–130° · 握槳', en: 'SEAT · FOOTREST · KNEES 120-130° · GRIP' },
      how: { zh: '根據國際輕艇總會（ICF）教練手冊：坐在船的中線上，雙腿稍微彎曲、互相平行，膝蓋約 120 至 130 度，腳跟貼在船底、腳掌前部踩在腳踏板上。背挺直，上身垂直或向前傾 5 至 15 度，頭放鬆、看前方。握槳時兩手的距離至少是槳長的三分之一。你和船有三個接觸點：臀部（座位）、腳跟（船底）、腳掌（腳踏板），力量就是從這三點傳進船裡。',
        en: 'From the ICF coaching manual: sit on the centreline of the boat with the legs slightly bent and parallel, the knees at about 120 to 130 degrees, the heels resting on the bottom of the boat and the balls of the feet on the footrest. Keep the back straight with the trunk upright or leaning 5 to 15 degrees forward, and the head relaxed and looking ahead. Hold the paddle with the hands at least one third of the paddle length apart. You touch the boat at three points: the seat, the heels and the footrest, and all your power goes into the boat through them.' },
      mistakes: { zh: '坐偏中線；腿太直或太彎；駝背；握槳兩手太近；把槳握得太緊（會很快疲勞）。', en: 'Sitting off the centreline; legs too straight or too bent; slouching; hands too close together; gripping the shaft too tightly, which tires you quickly.' },
      practice: { zh: '先在穩定的休閒皮艇上練習坐姿和握槳；上船前在岸上用槳舉過頭，手肘成直角，量出兩手的距離。', en: 'Practise the seat and grip first in a stable kayak; on land, rest the paddle on your head with the elbows at right angles to find a good hand spacing.' },
      use: { zh: '競賽皮艇很不穩定，穩定的坐姿是所有划槳動作的基礎。', en: 'A racing kayak is very unstable, so a steady seat is the base for every stroke.' },
      bars: [['平衡', 'Balance', 90], ['姿勢', 'Posture', 88], ['核心', 'Core', 85], ['放鬆', 'Relaxation', 80]] },

    { id: 'kcatch', n: 2, zh: '皮艇：入水', py: 'Kayak: The Catch', en: 'Kayak: The Catch',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '核心、肩、背、腿', en: 'Core, shoulders, back, legs' },
      equip: { zh: '皮艇、雙葉槳', en: 'Kayak and a two-bladed paddle' }, dose: { zh: '3 組 × 10 槳（每槳停在入水位置）', en: '3 sets × 10 strokes, pausing at the catch' },
      tags: { zh: ['先入水再用力', '靠近船邊'], en: ['Blade in first', 'Close to the boat'] },
      note: { zh: '轉身 · 拉槳肩下沉 · 入水快 · 靠近船', en: 'ROTATE · LOW SHOULDER · QUICK ENTRY · CLOSE TO THE BOAT' },
      how: { zh: 'ICF 教練手冊說，入水開始時上身挺直或略向前傾，向拉槳側轉動接近最大幅度；拉槳的肩膀下沉、手臂向前伸直；另一側的手臂彎曲，手在太陽穴高度、手肘在肩高附近並在肩的後面。拉槳側的腿彎曲，準備踩腳踏板。槳葉在船邊快速、有力地入水，從側面看槳葉角度約 45 度，所以全身肌肉都要繃緊。槳葉完全沒入水中才開始用力。',
        en: 'The ICF coaching manual describes the catch like this: the trunk is upright or leaning slightly forward and rotated close to its maximum towards the pulling side; the pulling shoulder is lowered and that arm reaches forward straight; the other arm stays bent with the hand about temple height and the elbow near shoulder height, behind the shoulder. The leg on the pulling side is bent, ready to press the footrest. The blade goes in quickly and firmly close to the boat, at about 45 degrees seen from the side, with all the muscles firm. Start to pull only when the blade is fully under the water.' },
      mistakes: { zh: '槳葉離船太遠入水；肌肉鬆軟，入水不夠有力；沒轉身，只用手臂伸；槳葉還沒完全入水就用力。', en: 'Entering far from the boat; soft muscles and a weak entry; reaching with the arm without turning the trunk; pulling before the blade is fully in.' },
      practice: { zh: '用「入水停止」練習：每槳停在入水位置，檢查轉身、肩膀和槳葉位置。', en: 'Pause at the catch on every stroke and check the turn, the shoulders and the blade position.' },
      use: { zh: '入水時的力量、速度和方向決定了這一槳能讓船多快（ICF 教練手冊）。', en: 'The force, speed and direction of the paddle at the catch decide how fast the boat can go (ICF coaching manual).' },
      bars: [['入水準確', 'Precision', 92], ['轉身', 'Rotation', 88], ['時機', 'Timing', 88], ['平衡', 'Balance', 82]] },

    { id: 'kdraw', n: 3, zh: '皮艇：拉槳（動力階段）', py: 'Kayak: The Draw', en: 'Kayak: The Draw',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '核心、背、肩、腿', en: 'Core, back, shoulders, legs' },
      equip: { zh: '皮艇、雙葉槳', en: 'Kayak and a two-bladed paddle' }, dose: { zh: '3 組 × 2 分鐘輕鬆划', en: '3 sets × 2 minutes of easy paddling' },
      tags: { zh: ['軀幹轉動帶動槳', '槳保持垂直'], en: ['Trunk turn drives it', 'Paddle upright'] },
      note: { zh: '腿踩踏板 · 軀幹轉回 · 槳垂直 · 手不碰水', en: 'LEG DRIVE · TRUNK UNWINDS · UPRIGHT PADDLE · HAND OFF THE WATER' },
      how: { zh: 'ICF 教練手冊強調，皮艇的划槳動作是靠軀幹的轉動完成，不是只用手臂拉。拉槳時，拉槳側的腿踩腳踏板，軀幹轉回，同時拉槳側的手臂拉、另一側的手臂推；推槳的手越過臉的前面。槳盡量保持垂直。槳垂直時，手離水面最近，之後手改為平行水面向後拉，拉槳的手不應碰到水。身體像腿「跑步」一樣左右輪流用力。',
        en: 'The ICF coaching manual stresses that kayak strokes come from the turning of the trunk, not from pulling with the arms. In the draw the leg on the pulling side presses the footrest, the trunk unwinds, and the pulling arm pulls while the other arm pushes across in front of the face. Keep the paddle as upright as you can. When it is upright the hand is closest to the water, then it moves back level with the water; the pulling hand should never touch the water. The legs alternate almost like running in the boat.' },
      mistakes: { zh: '只用手臂拉；上身不轉；槳向外斜得太多；手碰到水；一側的腿沒有踩。', en: 'Pulling with the arms only; no trunk turn; the paddle leaning far out; the hand touching the water; not pressing with the leg.' },
      practice: { zh: '先做「只轉身」的練習（手臂像一個固定的框），再加上腿，最後才加手臂。', en: 'First practise turning the trunk with the arms held like a fixed frame, then add the legs, and last the arms.' },
      use: { zh: '大塊的背和軀幹肌肉比手臂小肌肉更有力、更耐久。', en: 'The big back and trunk muscles are stronger and last longer than the small arm muscles.' },
      bars: [['軀幹力量', 'Trunk power', 92], ['腿部', 'Legs', 85], ['協調', 'Coordination', 88], ['耐力', 'Endurance', 85]] },

    { id: 'kexit', n: 4, zh: '皮艇：出水與空中階段', py: 'Kayak: Exit and Air Phase', en: 'Kayak: Exit and Air Phase',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '前臂、肩、核心', en: 'Forearms, shoulders, core' },
      equip: { zh: '皮艇、雙葉槳', en: 'Kayak and a two-bladed paddle' }, dose: { zh: '3 組 × 2 分鐘輕鬆划，專心做出水', en: '3 sets × 2 minutes of easy paddling, focusing on the exit' },
      tags: { zh: ['手腕向上翻', '出水乾淨'], en: ['Snap the wrist up', 'A clean exit'] },
      note: { zh: '到髖部出水 · 手腕上翻 · 肩放鬆 · 繃緊再入水', en: 'EXIT AT THE HIP · WRIST SNAP · RELAX · FIRM UP' },
      how: { zh: '槳葉在大約與髖部齊平時離開水面。拉槳手的手腕向上一翻，接著前臂、手肘、肩膀依序抬起，槳葉就從側面滑出水面，阻力最小。出水之後進入空中階段：肩膀放鬆，槳往上帶，兩手互換角色（上手變下手），並轉動槳桿，讓另一側的槳葉準備入水。回程結束時身體再繃緊（先用力吐氣，再自然吸氣），準備下一次入水。',
        en: 'The blade leaves the water at about hip level. A snap of the pulling wrist upwards, followed by the forearm, elbow and shoulder, slips the blade out sideways with the least resistance. Then comes the air phase: the shoulders relax, the paddle swings up, the hands change roles (the top hand becomes the pulling hand) and the shaft is turned to put the other blade ready for the entry. At the end of the recovery the body firms up again (breathe out hard, then in naturally) ready for the catch.' },
      mistakes: { zh: '出水太晚，槳葉在水中拖；用肩膀和手肘先抬，而不是手腕；槳帶起水花；回程肌肉太緊；沒有轉動槳桿。', en: 'Exiting too late so the blade drags; lifting with the shoulder and elbow instead of the wrist; lifting water; tense muscles in the recovery; not turning the shaft.' },
      practice: { zh: '放慢練習出水：在髖部旁停一下，檢查手腕、手肘、肩的順序，再接空中階段。', en: 'Slow the exit down: stop at the hip and check the order wrist, elbow, shoulder, then add the air phase.' },
      use: { zh: '出水要平滑、快速又乾淨；回程越流暢，船在兩槳之間減速越少。', en: 'The exit must be smooth, quick and clean; the smoother the recovery, the less the boat slows between strokes.' },
      bars: [['手腕控制', 'Wrist control', 90], ['放鬆', 'Relaxation', 85], ['節奏', 'Rhythm', 88], ['平衡', 'Balance', 82]] },

    { id: 'ckneel', n: 5, zh: '獨木舟：跪姿與握槳', py: 'Canoe: Kneeling and Grip', en: 'Canoe: Kneeling and Grip',
      type: { zh: '基礎', en: 'Basics' }, muscles: { zh: '核心、腿、背、前臂', en: 'Core, legs, back, forearms' },
      equip: { zh: '獨木舟（C1）、單葉槳', en: 'Canoe (C1) and a single-blade paddle' }, dose: { zh: '先在穩定的船上練 10 分鐘', en: '10 minutes in a stable boat first' },
      tags: { zh: ['單膝跪', '單葉槳'], en: ['One-knee kneel', 'Single blade'] },
      note: { zh: '單膝跪墊 · 另一腳在前 · T 型握把 · 重心在中間', en: 'ONE KNEE ON THE PAD · FRONT FOOT · T-GRIP · CENTRED' },
      how: { zh: '根據 ICF 教練手冊，獨木舟選手單膝跪在膝墊上，這條跪著的大腿大致垂直；另一條腿向前，腳踩在船底，膝蓋約彎 95 至 120 度。兩隻腳和跪的膝蓋形成一個又窄又長的三角形，那是你的平衡基礎。單葉槳：一隻手握頂端的 T 型握把，另一隻手握在槳桿下方。你的重心大致在船的中間；比較高大或較重的人要稍微跪在中心後面，較輕的人稍微在前面。',
        en: 'From the ICF coaching manual: the canoeist kneels on one knee on the pad with that thigh about upright, and the other leg forward with the foot on the floor and the knee bent about 95 to 120 degrees. The two feet and the kneeling knee make a narrow, long triangle, which is the base of your balance. The paddle has one blade: one hand holds the T-grip at the top and the other holds the shaft lower down. Your weight sits about in the middle of the boat; taller or heavier paddlers kneel a little behind the centre and lighter ones a little ahead.' },
      mistakes: { zh: '膝蓋位置偏離中線；前腳踩得太滑；重心太前或太後（船頭下沉或翹起）；兩手握槳都太緊。', en: 'Kneeling off the centreline; a front foot that slips; weight too far forward or back so the bow dips or lifts; gripping with both hands too tightly.' },
      practice: { zh: '先在穩定的船上練習跪姿與平衡；有些人會在前腳下放防滑墊。', en: 'Practise the kneel and balance in a stable boat first; many paddlers put a non-slip patch under the front foot.' },
      use: { zh: '獨木舟的重心比皮艇高、支撐點小，所以更不穩，平衡全靠大量練習。', en: 'A canoe paddler sits high with small points of support, so it is less stable than a kayak; balance comes only with plenty of practice.' },
      bars: [['平衡', 'Balance', 92], ['核心', 'Core', 86], ['腿部', 'Legs', 82], ['姿勢', 'Posture', 85]] },

    { id: 'cstroke', n: 6, zh: '獨木舟：划槳全程', py: 'Canoe: The Stroke', en: 'Canoe: The Stroke',
      type: { zh: '整合', en: 'Putting it together' }, muscles: { zh: '全身協調、背、肩', en: 'Whole-body coordination, back, shoulders' },
      equip: { zh: '獨木舟（C1）、單葉槳', en: 'Canoe (C1) and a single-blade paddle' }, dose: { zh: '3 組 × 2 分鐘輕鬆划', en: '3 sets × 2 minutes of easy paddling' },
      tags: { zh: ['入水 · 拉槳 · 修正方向 · 出水', '只划一側'], en: ['Catch, draw, steer, exit', 'One side only'] },
      note: { zh: '入水 · 拉槳 · J 形修正 · 出水 · 回程', en: 'CATCH · DRAW · STEER WITH A J · EXIT · RECOVER' },
      how: { zh: '先入水：上身前傾、髖部往前推，背、上方手臂、槳和下方手臂像一個大寫的 A，槳以尖銳的角度在船邊入水。拉槳：槳盡量保持垂直，雙臂往下壓，上身漸漸回正，拉槳結束時下方的手還在膝蓋前面或齊平。因為單葉槳只在一側划，船會往一邊轉，所以每一槳尾聲要修正方向：稍微轉動 T 型握把，讓槳葉做一個「J」形動作，把船推回直線。出水：手靠近髖部，槳葉大約與膝蓋齊平時往上提出，然後放鬆、把槳向前擺。',
        en: 'At the catch lean forward and push the hip ahead; the back, the top arm, the paddle and the lower arm form a capital A as the blade goes in at a sharp angle close to the hull. In the draw keep the paddle as upright as you can, press down with both arms and let the trunk come back up; at the end of the draw the lower hand is still in front of, or level with, the knee. Because a single blade works on one side only, the canoe wants to turn, so every stroke ends with steering: a slight twist of the T-grip makes the blade do a "J" and pushes the boat back onto its line. The exit follows with the hand near the hip and the blade lifted out about level with the knee, then relax and swing the paddle forward.' },
      mistakes: { zh: '忘了修正方向，船一直轉；修正太大太慢，船速掉很多；出水太晚；入水時身體直立、沒有前傾。', en: 'Forgetting to steer so the boat keeps turning; steering too much or too slowly, which costs speed; exiting too late; staying upright at the catch instead of leaning in.' },
      practice: { zh: '先分開練習修正方向（把它練到像一個順暢的延伸動作），再加入整個划槳動作（ICF 手冊建議初學者要單獨教修正）。', en: 'Practise the steering on its own until it becomes a smooth extension of the draw, then add the whole stroke (the ICF manual suggests teaching it separately to beginners).' },
      use: { zh: '修正方向要盡量小，因為它會讓每一槳的尾聲損失一點速度。', en: 'Keep the steering as small as it can be, because it costs a little speed at the end of every stroke.' },
      bars: [['協調', 'Coordination', 90], ['平衡', 'Balance', 88], ['控制', 'Control', 88], ['耐力', 'Endurance', 82]] }
  ];

  w.CANOE = { LIST: LIST, makeClip: makeClip };
})(window);
