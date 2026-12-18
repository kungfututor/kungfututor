/* Rowing (Olympic sculling) — 6 lessons that follow one stroke: sitting and grip, the catch, the drive, the finish, the recovery,
 * the full stroke.
 * Side view of a sculler (one rower, two oars) sitting in a shell. A rower faces the STERN, so the figure faces +x = the stern and the
 * boat moves to the LEFT (the arrow in the picture); press the mirror button to see it the other way round. The feet are on the
 * foot stretcher (stern side of the seat), the seat slides on rails, the near oar rests in its oarlock on the rigger and is held at the
 * handle. Water is a light band with a waving line. Nothing here is a photo.
 *
 * Sources opened for the technique (own wording, no text copied):
 *  - FISA (World Rowing) Coaching Development Programme, Handbook Level II, ch. 3 "Basic Rowing Technique"
 *    (worldrowing.com/wp-content/uploads/2020/12/Level2Chapter3BasicRowingTechnique_English.pdf): drive order, body angle at the entry,
 *    hands lead the recovery, the entry is the key point, left hand in front of the right, 220-250 strokes in a 2,000 m race.
 *  - FISA Coaching Development Programme, Handbook Level III, ch. 3 "Intermediate Rowing Technique": at the entry arms nearly straight,
 *    wrists flat, shins essentially vertical, blades squared; the recovery order arm-body-legs; the drive order legs-body-arms;
 *    smooth quick release with the blades feathered.
 *  - World Rowing, "Practical Boat Rigging" (Postiglione and Draper): stretcher angle 40-45 degrees, heel depth 12-19 cm,
 *    sculling catch / finish angles (experienced 55-72 / 40-45 degrees), inboard example 88 cm, oar mechanics (pin = pivot).
 *  - USRowing "The Stroke" (usrowing.org/learn-about-rowing/overview/the-stroke): blade vertical at the entry, handle pressed down and
 *    turned so the blade goes flat at the finish, hands move away past the knees in the recovery.
 *  - Craftsbury Outdoor Center, "Tech Tip: Relaxed Grip": keep the hold on the handle light.
 *  - World Rowing "2015 Media Guide, World Rowing Championships" (about rowing, boat classes: sculling = two oars each, single scull
 *    average 8.2 m / min. 14 kg) and the World Rowing "Rowing and Para Rowing" events page (14 Olympic boat classes).
 *
 * Geometry (0.0095 m per unit): world x along the boat (+x = stern), H = height above the water line. The boat floats on H = 0.
 *   AX/AH   the ankles, fixed on the stretcher (the feet do not move)      HIPH  hip joint height on the seat
 *   PINX/PINH  the oarlock (the pivot of the oar)                          K     outboard / inboard length of the oar (the lever)
 * The oar is a straight lever through the pin: with the near hand at the handle, the blade sits at  pin + K * (pin - hand),
 * so a hand that is higher lifts the blade down into the water and a hand pressed down lifts the blade out. All of this is worked out
 * from the real hand position of the drawn figure, so the oar always stays in the hands.
 * Pose keys used by the props (defaults in `base`): fe feather 0 = blade upright (squared) .. 1 = flat (feathered);
 *   mf, mh, mp, ms  fade-in rings around the feet, hands, oarlock, seat (the lesson's pointer).
 * 3D Lab hints (for the owner): near oar held by hN along (pin - hand); blade = pin + K*(pin-hand); seat at the hip x; stretcher plate
 * at 135 degrees (toe direction) through (AX, AH).
 * Assumptions (marked in the report): stretcher baseline 135 degrees toe direction (a 45 degree plate); wrists flat everywhere;
 * the shoulders/back are one stiff bar, so the body angle at the entry is smaller than the handbook's "about 45 degrees".
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }

  var GY = 214;                       // the figure engine's floor line = the water line here
  var AX = 270, AH = 14;              // ankles on the stretcher
  var HIPH = 36;                      // hip joint height (seat top is about 6.5 units below)
  var PINX = 248, PINH = 40;          // the oarlock
  var K = 2.27;                       // outboard / inboard
  var FT = 135;                       // toe direction of the foot on the stretcher
  var UP = 28, LO = 30;               // placeholders for readability (arm segments are 30 + 28 in the engine)

  /* hands straight out to the full reach of the arms at torso lean t, hands at height hh */
  function straightRx(t, hh) {
    var s = 58 * Math.sin(t * D2R), top = HIPH + 58 * Math.cos(t * D2R), dy = top - hh;
    return s + Math.sqrt(Math.max(0, 58 * 58 - dy * dy)) * 0.985;
  }
  /* one body position. d = hip to ankle along the boat, t = torso lean towards the stern, rx = hands in front of the hips (null = arms straight),
     hh = hand height, fe = feather */
  function R(d, t, rx, hh, fe, ex) {
    var hx = AX - d, r = (rx === null || rx === undefined) ? straightRx(t, hh) : rx;
    return m({
      x: hx, y: GY - HIPH, t: t, h: -0.55 * t, face: 1,
      hN: { x: hx + r, y: GY - hh }, hF: { x: hx + r + 3, y: GY - hh },   // left (far) hand a little in front of the right
      fN: { x: AX, y: GY - AH }, fF: { x: AX + 2, y: GY - AH }, kbN: 1, kbF: 1,
      ftN: FT, ftF: FT, wN: 0, wF: 0, hsN: 'grip', hsF: 'grip',
      fe: fe || 0, mf: 0, mh: 0, mp: 0, ms: 0
    }, ex || {});
  }

  /* ---------- the key positions ---------- */
  var D_CATCH = 40.4, D_FIN = 83.7;
  var CATCH = R(D_CATCH, 26, null, 60, 0);
  var DR1 = R(62, 24, null, 60, 0);
  var DR2 = R(76, 16, null, 60, 0);
  var DR3 = R(D_FIN, -4, null, 60, 0);
  var DR4 = R(D_FIN, -11, 26, 60, 0);
  var FIN = R(D_FIN, -14, 6, 60, 0);
  var TAP = R(D_FIN, -14, 6, 50, 1);                      // handle pressed down, blade out and flat
  var AWAY = R(D_FIN, -14, null, 52, 1);
  var SW1 = R(D_FIN, 0, null, 52, 1);
  var SW2 = R(D_FIN, 14, null, 52, 1);
  var SL1 = R(70, 22, null, 52, 0.8);
  var SL2 = R(52, 26, null, 52, 0.35);
  var SIT = R(80, 4, 26, 52, 1);

  function end(fr, hold, cz, ce) {                        // a calm hold, then a near cut back to the start
    var last = fr[fr.length - 1].p;
    fr.push({ d: hold, p: m(last), c: cap(cz, ce) });
    fr.push({ d: 20, p: m(last) });
    return fr;
  }

  /* ---------- 1. sitting and grip ---------- */
  function sitClip() {
    return end([
      { d: 700, p: m(SIT, { mf: 1 }), c: cap('坐穩在滑座上，雙腳固定在腳蹬板的鞋子裡', 'Sit on the sliding seat with both feet fixed in the shoes on the foot stretcher') },
      { d: 800, p: m(SIT, { mh: 1 }), c: cap('手握槳柄：手指輕輕勾住，不要握死，手腕保持平直', 'Hold the handles lightly in the fingers, never a tight squeeze, wrists flat') },
      { d: 800, p: m(SIT, { mh: 1, t: 4 }), c: cap('左手在右手前面（兩隻手握各自的一支槳）', 'Left hand a little in front of the right; each hand holds its own oar') },
      { d: 800, p: m(SIT, { mp: 1 }), c: cap('槳放在槳架上的槳座裡：槳座就是槳的支點', 'Each oar rests in an oarlock on the rigger; the oarlock is the pivot of the oar') },
      { d: 800, p: m(SIT, { ms: 1 }), c: cap('座位在滑軌上前後滑動，腳固定不動', 'The seat slides on its rails while the feet stay fixed') },
      { d: 700, p: m(SIT, { ms: 0, t: 6 }), c: cap('坐高、放鬆，肩膀往下', 'Sit tall and relaxed, shoulders down') }],
      800, '槳葉輕輕離開水面，準備划第一槳', 'Blades just off the water, ready for the first stroke');
  }

  /* ---------- 2. the catch ---------- */
  function catchClip() {
    return end([
      { d: 600, p: m(SL1), c: cap('回程尾聲：槳葉平放，座位往前滑', 'End of the recovery: blade flat, seat sliding forward') },
      { d: 700, p: m(SL2), c: cap('座位前滑時，把槳葉轉成直立（豎直）', 'As the seat slides, turn the blade upright (squared)') },
      { d: 700, p: m(R(D_CATCH + 2, 26, null, 55, 0, { mh: 1 })), c: cap('手臂接近伸直、手腕平直，準備入水', 'Arms nearly straight, wrists flat, ready to enter') },
      { d: 600, p: m(CATCH, { mf: 1 }), c: cap('完全前伸：小腿大致垂直，身體從髖部前傾', 'Fully forward: shins about upright, body leaning forward from the hips') },
      { d: 500, p: m(CATCH, { mp: 1 }), c: cap('手稍微抬高，槳葉就直立落入水中（入水）', 'Lift the hands a little and the upright blade drops into the water: the catch') },
      { d: 700, p: m(R(D_CATCH + 3, 26, null, 60, 0)), c: cap('槳葉先入水，再開始用腿蹬', 'Blade in the water first, only then start pushing with the legs') }],
      800, '槳葉在水裡，雙腿準備出力', 'Blade in, legs ready to push');
  }

  /* ---------- 3. the drive ---------- */
  function driveClip() {
    return end([
      { d: 500, p: m(CATCH), c: cap('入水：槳葉直立在水中', 'The catch: blade upright in the water') },
      { d: 600, p: m(DR1, { mf: 1 }), c: cap('第一步：用腿蹬，手臂伸直、身體角度不變', 'First, push with the legs; arms stay straight, body angle stays') },
      { d: 600, p: m(DR2), c: cap('雙腿快蹬直時，身體才開始往後打開', 'As the legs come down flat, the body starts to swing back') },
      { d: 600, p: m(DR3, { ms: 1 }), c: cap('第二步：身體往後擺，手臂還是伸直', 'Second, swing the body back; arms still straight') },
      { d: 600, p: m(DR4, { mh: 1 }), c: cap('第三步：最後才用手臂把槳柄拉向身體', 'Third, the arms finish by drawing the handle in to the body') },
      { d: 500, p: m(FIN), c: cap('全程保持槳葉在同樣的深度', 'Keep the blade at the same depth all the way') }],
      800, '順序：腿、身體、手臂', 'The order: legs, body, arms');
  }

  /* ---------- 4. the finish ---------- */
  function finishClip() {
    return end([
      { d: 500, p: m(DR3), c: cap('腿已伸直，身體往後擺', 'Legs flat, body swinging back') },
      { d: 600, p: m(DR4), c: cap('手臂把槳柄拉向下肋，身體略微後仰', 'The arms draw the handle to the lower ribs, body leaning back a little') },
      { d: 700, p: m(FIN, { mh: 1 }), c: cap('收槳：體重留在槳的後面，槳葉還在水裡', 'The finish: weight kept behind the oars, blades still in the water') },
      { d: 300, p: m(R(D_FIN, -14, 6, 55, 0.5, { mh: 1 })), c: cap('把槳柄往下壓，槳葉就被撬出水面', 'Press the handle down and the blade lifts out of the water') },
      { d: 500, p: m(TAP, { mh: 1 }), c: cap('同時轉動槳柄，槳葉由直立變成平放', 'Turn the handle at the same time: the blade goes from upright to flat') },
      { d: 600, p: m(R(D_FIN, -14, 24, 52, 1)), c: cap('出水要乾淨俐落，然後雙手往前送', 'A smooth, quick, clean release, then the hands push away') }],
      800, '槳葉平放、離開水面', 'Blade flat and clear of the water');
  }

  /* ---------- 5. the recovery ---------- */
  function recoveryClip() {
    return end([
      { d: 500, p: m(TAP), c: cap('收槳之後：槳葉平放，離開水面', 'After the release: blade flat and clear of the water') },
      { d: 700, p: m(AWAY, { mh: 1 }), c: cap('第一步：雙手先把槳向前推開，手臂伸直', 'First the hands push the oars away from the body, arms straight') },
      { d: 700, p: m(SW1), c: cap('第二步：身體從髖部往前擺', 'Second, the body swings forward from the hips') },
      { d: 700, p: m(SW2), c: cap('手越過膝蓋，槳葉保持平放、離水', 'Hands pass over the knees, blade flat and clear of the water') },
      { d: 800, p: m(SL1, { ms: 1 }), c: cap('第三步：身體到位後，座位才往前滑', 'Third, only when the body is in position does the seat slide forward') },
      { d: 800, p: m(SL2, { mf: 1 }), c: cap('放鬆而有控制：把槳葉轉成直立，準備入水', 'Relaxed but controlled; turn the blade upright, ready for the entry') }],
      800, '順序：手臂、身體、雙腿', 'The order: arms, body, legs');
  }

  /* ---------- 6. the full stroke ---------- */
  function strokeClip() {
    return [
      { d: 500, p: m(CATCH), c: cap('入水：槳葉直立落入水中', 'The catch: the upright blade drops in') },
      { d: 520, p: m(DR1), c: cap('蹬腿：手臂伸直', 'Legs push, arms straight') },
      { d: 480, p: m(DR2), c: cap('身體開始往後擺', 'Body starts to swing back') },
      { d: 420, p: m(DR3), c: cap('腿蹬直，身體往後', 'Legs flat, body back') },
      { d: 420, p: m(DR4), c: cap('手臂拉槳柄到下肋', 'Arms draw the handle to the ribs') },
      { d: 300, p: m(FIN), c: cap('收槳', 'The finish') },
      { d: 380, p: m(TAP), c: cap('壓槳柄出水、槳葉轉平', 'Press down, blade out and flat') },
      { d: 600, p: m(AWAY), c: cap('回程：手先送出', 'Recovery: the hands go first') },
      { d: 600, p: m(SW1), c: cap('身體往前擺', 'Then the body swings over') },
      { d: 600, p: m(SW2), c: cap('手越過膝蓋', 'Hands over the knees') },
      { d: 700, p: m(SL1), c: cap('座位前滑，槳葉慢慢轉直立', 'Seat slides, blade turns upright') },
      { d: 700, p: m(SL2), c: cap('放鬆控制地前伸', 'Relaxed, controlled reach') },
      { d: 420, p: m(R(D_CATCH + 2, 26, null, 55, 0)), c: cap('準備入水', 'Ready for the entry') }];
  }

  function clips(id) {
    return id === 'sit' ? sitClip() : id === 'catch' ? catchClip() : id === 'drive' ? driveClip() :
      id === 'finish' ? finishClip() : id === 'recovery' ? recoveryClip() : strokeClip();
  }

  /* ---------- drawing ---------- */
  function add(a, b, k) { return { x: a.x + b.x * k, y: a.y + b.y * k }; }
  function unit(a, b) { var dx = b.x - a.x, dy = b.y - a.y, L = Math.sqrt(dx * dx + dy * dy) || 1; return { x: dx / L, y: dy / L }; }
  var DARK = '#3A3F4E', GREY = '#8F95A3', WATER = '#4A90D9';

  function ring(c, r, op, sc) { return op > 0.02 ? S.circle(c, r * sc, 'none', C.red, 1.6, ' opacity="' + (Math.round(op * 100) / 100) + '"') : ''; }

  /* one oar from the hand through the pin to its blade; returns the svg parts */
  function oarSvg(hand, pin, fe, sc, col, bladeCol, thick) {
    var dir = unit(pin, hand), len = Math.sqrt(Math.pow(hand.x - pin.x, 2) + Math.pow(hand.y - pin.y, 2));
    var blade = { x: pin.x - dir.x * len * K, y: pin.y - dir.y * len * K };
    var handleEnd = add(hand, dir, 9 * sc);
    var th = Math.max(0, Math.min(1, fe)) * Math.PI / 2, v = { x: 9 * sc * Math.sin(th), y: 9 * sc * Math.cos(th) };
    var shaft = S.line(hand, blade, col, thick * sc);
    var handle = S.line(add(hand, dir, -2 * sc), handleEnd, '#2B2F3A', 4.4 * sc) + S.line(add(hand, dir, 3 * sc), add(hand, dir, 7 * sc), C.red, 4.6 * sc);
    var bl = S.line({ x: blade.x - v.x, y: blade.y - v.y }, { x: blade.x + v.x, y: blade.y + v.y }, bladeCol, 4 * sc);
    return { shaft: shaft, handle: handle, blade: bl, bladePt: blade };
  }

  function makeClip(s, view, level, lang) {
    var F = clips(s.id), scale = 1.12, cx = 240;
    return {
      scale: scale,
      base: { x: AX - 62, y: GY - HIPH, fe: 0, mf: 0, mh: 0, mp: 0, ms: 0, face: 1, lift: 0 },
      cx: cx, ground: false, advance: 0, labelAt: [330, 30], still: 0.3, frames: F,
      props: function (J, c) {
        var sc = c.scale, gy = c.gy, p = c.pose, back = '', fr = '';
        var sx = function (x) { return cx + (x - cx) * sc; }, sh = function (h) { return gy - h * sc; };
        var wy = sh(0), ph = c.phase || 0;
        function X(x, h) { return { x: sx(x), y: sh(h) }; }
        // the hull: a long shallow shell, seen from the side (it carries on beyond both edges of the picture)
        back += S.poly([X(-90, 12), X(520, 12), X(520, -8), X(-90, -8), X(-90, 12)], DARK, 1.8, '#EEF1F6');
        back += S.line(X(-90, 12), X(520, 12), DARK, 2.8) + S.line(X(-90, 8), X(520, 8), '#C9CDD6', 1.2);
        // slide rails with their posts
        back += S.line(X(152, 21), X(268, 21), GREY, 2.2) + S.line(X(152, 21), X(152, 12), GREY, 1.6) + S.line(X(268, 21), X(268, 12), GREY, 1.6);
        // foot stretcher: a tilted plate under the sole, and a strap over the foot
        var an = X(AX, AH), u = { x: Math.sin(FT * D2R), y: Math.cos(FT * D2R) }, nrm = { x: -u.y, y: u.x };
        var p0 = add(add(an, nrm, 5 * sc), u, -21 * sc), p1 = add(add(an, nrm, 5 * sc), u, 36 * sc);
        back += S.line(p0, p1, '#8A6A3A', 3.4 * sc) + S.line(p0, { x: p0.x, y: sh(10) }, '#8A6A3A', 1.8 * sc);
        // the rigger (the arm that holds the oarlock out from the hull) and the oarlock
        var pin = X(PINX, PINH);
        back += S.line(X(PINX - 38, 12), X(PINX, PINH - 4), GREY, 2) + S.line(X(PINX + 16, 12), X(PINX, PINH - 4), GREY, 2);
        // the seat on the rails, under the hips
        var seat = { x: J.hip.x, y: J.hip.y + 6.8 * sc };
        back += S.line({ x: seat.x, y: seat.y + 5 * sc }, { x: seat.x, y: sh(21) }, GREY, 1.6);
        back += S.rect(seat.x - 11 * sc, seat.y, 22 * sc, 5 * sc, '#C9CDD6', DARK, 1.3);
        // the far oar (behind the rower, paler) and the near oar's handle end
        var far = oarSvg({ x: J.hF.x, y: J.hF.y }, { x: pin.x + 1, y: pin.y - 1 }, p.fe || 0, sc, '#B9BDC8', '#E8A39D', 2.4);
        back += far.shaft + far.blade;
        var near = oarSvg(J.hN, pin, p.fe || 0, sc, '#5D6475', C.red, 3);
        back += near.handle;
        // front: the oar's shaft over the body, the oarlock, the pointers, the water over the submerged parts
        fr += near.shaft + near.blade;
        fr += S.circle(pin, 3.6 * sc, '#fff', DARK, 1.6) + S.line({ x: pin.x, y: pin.y - 3.6 * sc }, { x: pin.x, y: pin.y - 8 * sc }, DARK, 1.6);
        var bp = near.bladePt;
        if (bp.y > wy - 7 * sc) {                                                            // the blade is in or at the water: ripples
          fr += S.poly([{ x: bp.x - 11 * sc, y: wy }, { x: bp.x - 6 * sc, y: wy - 1.6 * sc }, { x: bp.x, y: wy }, { x: bp.x + 6 * sc, y: wy - 1.6 * sc }, { x: bp.x + 11 * sc, y: wy }], '#fff', 1.4);
        }
        var pts = [], i;
        for (i = 0; i <= 42; i++) { var xx = i * 10; pts.push({ x: xx, y: wy + Math.sin(xx * 0.045 + ph * 6.283 * 2) * 1.5 }); }
        fr += S.poly(pts.concat([{ x: 420, y: 262 }, { x: 0, y: 262 }, pts[0]]), WATER, 1.6, WATER, ' fill-opacity="0.2"');
        fr += ring(X(AX - 5, AH + 12), 17, p.mf, sc) + ring(J.hN, 13, p.mh, sc) + ring(pin, 11, p.mp, sc) + ring({ x: seat.x, y: seat.y + 3 * sc }, 15, p.ms, sc);
        // the way the boat travels
        fr += S.line({ x: 150, y: 70 }, { x: 108, y: 70 }, C.ink, 2) + S.poly([{ x: 116, y: 65 }, { x: 108, y: 70 }, { x: 116, y: 75 }], C.ink, 2);
        return { back: back, front: fr, hud: '' };
      }
    };
  }

  /* ---------- the six lessons ---------- */
  var LIST = [
    { id: 'sit', n: 1, zh: '坐姿與握槳', py: 'Sitting and Grip', en: 'Sitting and Grip',
      type: { zh: '基礎', en: 'Basics' }, muscles: { zh: '核心、背、前臂、雙腿', en: 'Core, back, forearms, legs' },
      equip: { zh: '單人雙槳艇（或划船機）', en: 'Single scull (or a rowing machine)' }, dose: { zh: '上船前先在陸地練 5–10 分鐘', en: '5–10 minutes on land before you get in the boat' },
      tags: { zh: ['輕輕握，不要握死', '手腕平直'], en: ['Light hold, no squeeze', 'Flat wrists'] },
      note: { zh: '坐高 · 腳固定 · 輕握槳柄 · 手腕平直', en: 'SIT TALL · FEET FIXED · LIGHT GRIP · FLAT WRISTS' },
      how: { zh: '坐在滑座上，坐高、放鬆，雙腳固定在腳蹬板的鞋裡。世界賽艇總會的艇具調整資料建議把腳蹬板的角度定在 40 至 45 度之間。雙手用手指輕輕握住槳柄，不要用力握死，手腕保持平直、手放鬆。單人雙槳艇每隻手各握一支槳；國際賽艇總會（FISA）的教練手冊建議左手放在右手前面。每支槳都擱在槳架外伸臂上的槳座裡，槳座就是槳的支點。',
        en: 'Sit tall on the sliding seat with both feet fixed in the shoes on the foot stretcher (the tilted foot board). The World Rowing rigging guide suggests setting the stretcher between 40 and 45 degrees. Hold each handle lightly in your fingers, not in a tight squeeze, with the wrists flat and the hands relaxed. In a single scull each hand holds its own oar, and the FISA coaching handbook has the left hand a little in front of the right. Each oar rests in an oarlock on the rigger (the arm that holds it out from the boat); the oarlock is the pivot of the oar.' },
      mistakes: { zh: '用力握緊槳柄（前臂很快就累，其他動作也變難）；手腕上翹或下折；駝背；腳沒有固定好。', en: 'Gripping the handle hard (the forearms tire and the rest of the stroke gets harder); bent or cocked wrists; slouching; feet not fixed in the shoes.' },
      practice: { zh: '先在陸地或划船機上練：坐高、放鬆肩膀、只用手指輕輕握把，檢查手腕是否平直，再上船。', en: 'Practise on land or on a rowing machine first: sit tall, drop the shoulders, hold the handle in the fingers only and check the wrists are flat; then get in the boat.' },
      use: { zh: '划船的每一個動作都從這個穩定、放鬆的坐姿開始。', en: 'Every part of the stroke starts from this balanced, relaxed seat and a light hold.' },
      bars: [['平衡', 'Balance', 85], ['姿勢', 'Posture', 90], ['放鬆', 'Relaxation', 85], ['前臂耐力', 'Forearm endurance', 70]] },

    { id: 'catch', n: 2, zh: '入水', py: 'The Catch', en: 'The Catch',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '雙腿、髖、背、肩', en: 'Legs, hips, back, shoulders' },
      equip: { zh: '單人雙槳艇（或划船機）', en: 'Single scull (or a rowing machine)' }, dose: { zh: '3 組 × 10 槳，每槳都停在入水位置檢查', en: '3 sets × 10 strokes, pausing at the catch to check each one' },
      tags: { zh: ['槳葉先入水', '小腿大致垂直'], en: ['Blade in first', 'Shins about upright'] },
      note: { zh: '前伸 · 手臂伸直 · 槳葉直立 · 先入水再蹬腿', en: 'REACH · ARMS STRAIGHT · SQUARED BLADE · WATER FIRST' },
      how: { zh: '入水是座位滑到最前面的位置：雙腿折起、小腿大致垂直，手臂接近伸直、手腕平直，身體從髖部前傾。FISA 教練手冊給出的入水體角大約是 45 度，但火柴人的背不能彎，所以動畫的前傾角度比較小。槳葉要轉成直立（豎直），稍微抬高雙手，槳葉就會落進水裡。手冊說入水是整個划槳動作最重要的一刻：槳葉要先入水，再用腿用力蹬腳蹬板。',
        en: 'The catch is the front of the slide: legs folded, shins about upright, arms nearly straight with flat wrists, and the body leaning forward from the hips. The FISA coaching handbook gives a body angle of about 45 degrees at the entry; the stick figure leans less because its back cannot bend. Turn the blade upright (squared) and lift the hands a little so that it drops into the water. The handbook calls the entry the most important point of the stroke: get the blade in the water before the legs push hard on the foot board.' },
      mistakes: { zh: '槳葉還沒入水就開始蹬腿；槳葉入水太深或太淺；入水時手臂已經彎曲、身體緊繃；槳葉沒有轉成直立。', en: 'Pushing with the legs before the blade is in the water; a blade that is too deep or too shallow; bent arms and a tense body at the catch; a blade not squared.' },
      practice: { zh: '用「在入水位置暫停」練習：雙手伸到最前、停住，檢查小腿、手腕和槳葉，再落槳。FISA 手冊的練習還包括把槳葉直立著划進入水（squared blade rowing）。', en: 'Pause at the catch: stop with the hands out at full reach and check shins, wrists and blade, then drop the blade in. The FISA drill list also includes rowing with the blade squared for the entry.' },
      use: { zh: '一場 2,000 公尺比賽大約有 220 至 250 槳；每槳少前進 5 公分，全程就少約 12.5 公尺。', en: 'A 2,000 m race has about 220 to 250 strokes; losing 5 cm on every stroke costs roughly 12.5 m over the race (FISA handbook).' },
      bars: [['入水準確', 'Precision', 92], ['柔軟度', 'Flexibility', 78], ['平衡', 'Balance', 85], ['時機', 'Timing', 90]] },

    { id: 'drive', n: 3, zh: '划水推進', py: 'The Drive', en: 'The Drive',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '股四頭肌、臀、背、肱二頭肌', en: 'Quads, glutes, back, arms' },
      equip: { zh: '單人雙槳艇（或划船機）', en: 'Single scull (or a rowing machine)' }, dose: { zh: '3 組 × 2 分鐘輕鬆划，專心做順序', en: '3 sets × 2 minutes of easy rowing, focusing on the order' },
      tags: { zh: ['腿、身體、手臂', '槳葉深度不變'], en: ['Legs, body, arms', 'Same blade depth'] },
      note: { zh: '腿先蹬 · 身體再擺 · 手臂最後 · 保持深度', en: 'LEGS FIRST · THEN BODY · ARMS LAST · KEEP THE DEPTH' },
      how: { zh: '划水的順序是腿、身體、手臂。先用雙腿蹬，手臂保持伸直、身體角度不變；腿快蹬直時，身體才往後擺；最後才用手臂把槳柄拉向下肋。FISA 手冊說前半段主要靠腿，接著是背部，結束時才輪到肩膀和手臂。整個過程槳葉要保持在同一個深度，這樣力量才都用在推船上。',
        en: 'The order of the drive is legs, then body, then arms. Push with the legs first while the arms stay straight and the body keeps its angle. As the legs come down flat the body swings back, and only at the end do the arms draw the handle in to the lower ribs. The FISA handbook says the first half relies mainly on the legs, then the back, and the shoulders and arms close the stroke. Keep the blade at the same depth throughout so that all the push goes into the boat.' },
      mistakes: { zh: '一開始就用手臂拉；身體太早打開；槳葉在划水途中上浮或下沉；腿蹬完就放鬆，沒有接上身體和手臂。', en: 'Pulling with the arms first; opening the body too early; the blade rising or diving during the drive; letting the push die after the legs and not joining in the body and arms.' },
      practice: { zh: '慢速練習「只用腿」、「腿加身體」、「全動作」三個階段（FISA 手冊的練習有 1/2 滑軌划與只用手臂划），每階段 10 槳。', en: 'Row slowly in three stages: legs only, legs plus body, then the full drive (the FISA drills include half-slide rowing and arms-only rowing), 10 strokes each.' },
      use: { zh: '船在划水時加速最快；順序對，力量就能一路傳到槳。', en: 'The boat accelerates most during the drive; the right order sends the power all the way to the blade.' },
      bars: [['腿部力量', 'Leg power', 92], ['核心', 'Core', 85], ['協調', 'Coordination', 88], ['耐力', 'Endurance', 80]] },

    { id: 'finish', n: 4, zh: '收槳與出水', py: 'The Finish', en: 'The Finish',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '背、肩、前臂、核心', en: 'Back, shoulders, forearms, core' },
      equip: { zh: '單人雙槳艇（或划船機）', en: 'Single scull (or a rowing machine)' }, dose: { zh: '3 組 × 10 槳，專心做乾淨的出水', en: '3 sets × 10 strokes, focusing on a clean release' },
      tags: { zh: ['壓下槳柄', '槳葉轉平'], en: ['Press the handle down', 'Turn the blade flat'] },
      note: { zh: '拉到肋骨 · 體重在槳後 · 下壓出水 · 轉平', en: 'TO THE RIBS · WEIGHT BEHIND · PRESS DOWN · FEATHER' },
      how: { zh: '手臂把槳柄拉到下肋，身體略微後仰，體重保持在槳的後面。接著把槳柄往下壓，槳葉就會被撬出水面，同時轉動槳柄，讓槳葉從直立變成平放（轉平）。FISA 手冊要求出水要順、快而乾淨，槳葉平放並離開水面。出水之後，雙手立刻往前送。',
        en: 'The arms draw the handle in to the lower ribs, the body leans back a little and the weight stays behind the oars. Then press the handle down: that lifts the blade out of the water, and at the same time you turn the handle so the blade changes from upright to flat (feathered). The FISA handbook asks for a smooth, quick release with the blades feathered and clear of the water. Straight after it the hands push away.' },
      mistakes: { zh: '出水太慢，槳葉拖在水裡；身體往後倒太多；用抬肩膀代替壓槳柄；槳葉沒轉平就送出。', en: 'A slow release with the blade dragging; leaning back too far; lifting the shoulders instead of pressing the handle down; sending the blade away without turning it flat.' },
      practice: { zh: '在出水位置停住：檢查體重是否在後面、槳柄是否在下肋，再慢慢下壓並轉平。然後加快成連貫動作。', en: 'Stop at the finish: check that the weight is behind and the handle is at the ribs, then press down and turn flat slowly. Speed it up into one smooth movement afterwards.' },
      use: { zh: '乾淨的出水讓船不被拖慢，下一個動作（回程）才順。', en: 'A clean release does not slow the boat and sets up a smooth recovery.' },
      bars: [['背部力量', 'Back strength', 85], ['手控制', 'Hand control', 92], ['時機', 'Timing', 90], ['平衡', 'Balance', 82]] },

    { id: 'recovery', n: 5, zh: '回程', py: 'The Recovery', en: 'The Recovery',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '核心、腿後側、肩', en: 'Core, hamstrings, shoulders' },
      equip: { zh: '單人雙槳艇（或划船機）', en: 'Single scull (or a rowing machine)' }, dose: { zh: '3 組 × 2 分鐘輕鬆划，專心做回程', en: '3 sets × 2 minutes of easy rowing, focusing on the recovery' },
      tags: { zh: ['手、身體、腿', '放鬆但有控制'], en: ['Arms, body, legs', 'Relaxed but controlled'] },
      note: { zh: '手先走 · 身體前擺 · 到位後才滑座 · 槳葉離水', en: 'HANDS FIRST · BODY OVER · THEN SLIDE · BLADE CLEAR' },
      how: { zh: '回程是回到入水位置的路，要放鬆但有控制。順序是手臂、身體、雙腿：先用手把槳向前推開、手臂伸直，再讓身體從髖部往前擺，手越過膝蓋；身體到了入水的角度之後，座位才開始往前滑。整個過程槳葉保持平放並離開水面，快到入水時才轉成直立。',
        en: 'The recovery is the way back to the catch, relaxed but controlled. The order is arms, body, legs: the hands push the oars away from the body with straight arms, then the body swings forward from the hips and the hands pass over the knees. Only when the body is at its entry angle does the seat start to slide forward. The blade stays flat and clear of the water, and is turned upright just before the entry.' },
      mistakes: { zh: '身體還沒到位就急著滑座；手向上抬太高讓槳葉靠近水面；回程太趕，到入水時失去控制；手越過膝蓋前身體先衝出去。', en: 'Rushing the seat before the body is in position; hands too high, or the blade too close to the water; rushing so that you lose control at the catch; the body going before the hands.' },
      practice: { zh: '做「停在手臂伸直」的練習：回程中手臂伸直時停一下（FISA 手冊有 1–3–5 槳停手練習），再接身體和座位。', en: 'Pause when the hands reach full extension on the recovery (the FISA drill list has stopping the hands on full extension on 1, 3 and 5 strokes), then add the body and the seat.' },
      use: { zh: '回程是休息和準備：放鬆回來，下一槳才有力。', en: 'The recovery is your rest and your set-up: come back relaxed and the next stroke is stronger.' },
      bars: [['放鬆', 'Relaxation', 90], ['控制', 'Control', 92], ['柔軟度', 'Flexibility', 78], ['節奏', 'Rhythm', 88]] },

    { id: 'stroke', n: 6, zh: '完整一槳', py: 'The Full Stroke', en: 'The Full Stroke',
      type: { zh: '整合', en: 'Putting it together' }, muscles: { zh: '全身協調', en: 'Whole-body coordination' },
      equip: { zh: '單人雙槳艇（或划船機）', en: 'Single scull (or a rowing machine)' }, dose: { zh: '3 × 5 分鐘輕鬆划，一次想一個重點', en: '3 × 5 minutes of easy rowing, thinking about one point at a time' },
      tags: { zh: ['划水有力，回程放鬆', '節奏一致'], en: ['Strong drive, calm recovery', 'Same rhythm each stroke'] },
      note: { zh: '入水 · 蹬腿 · 後擺 · 手拉 · 出水 · 回程', en: 'CATCH · LEGS · BODY · ARMS · RELEASE · RECOVER' },
      how: { zh: '把前面五課連成一個完整的循環：入水、用腿蹬、身體往後擺、手臂拉槳柄、壓下槳柄出水並轉平，然後手先走、身體前擺、座位前滑，回到入水。FISA 手冊的總結說，好的技術是划水有力而順暢，回程放鬆而有控制，而且每一槳的節奏和長度都一樣。',
        en: 'Link the five lessons into one cycle: the catch, legs push, body swings back, arms draw the handle, press down and turn flat for the release, then hands first, body over, seat slides, and back to the catch. The FISA handbook sums up good technique as a powerful but fluid drive, a relaxed but controlled recovery and the same pattern and length every stroke.' },
      mistakes: { zh: '划水和回程的節奏一樣快（回程應該更放鬆）；每一槳長度不同；疲勞時動作變形仍然硬划。', en: 'Rushing the recovery as fast as the drive; a different length on every stroke; carrying on with a broken stroke when tired.' },
      practice: { zh: '先輕鬆划，每 10 槳只想一個重點（入水、順序、出水、回程），再慢慢加快。', en: 'Row easily and think about one point per 10 strokes (the catch, the order, the release, the recovery), then speed up gradually.' },
      use: { zh: '奧運賽艇比賽是 2,000 公尺，一槳一槳地重複同一個好動作。', en: 'An Olympic rowing race is 2,000 m: the same good stroke repeated again and again.' },
      bars: [['協調', 'Coordination', 92], ['節奏', 'Rhythm', 90], ['耐力', 'Endurance', 85], ['技術', 'Technique', 90]] }
  ];

  w.ROWING = { LIST: LIST, makeClip: makeClip };
})(window);
