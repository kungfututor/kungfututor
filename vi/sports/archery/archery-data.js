/* Archery (Olympic recurve) — 5 lessons: stance and set-up, raise and draw, anchor and aim, release and follow-through,
 * the full shot cycle.
 * Side view of a right-handed archer: the bow is in the LEFT hand (the far hand, hF), the string is drawn with the RIGHT
 * hand (the near hand, hN), and the target is on the right (+x). A real archer stands side-on to the target with the
 * chest towards the camera and the head turned to the target; a stick figure drawn in profile gives the same picture
 * (bow arm out towards the target, draw elbow behind, feet apart along the shooting direction), so that is how it is
 * drawn. The draw arm partly moves towards / away from the camera, so its upper arm and forearm are drawn foreshortened
 * (`luN` / `laN` < 1). The target is not to scale: it stands a few metres away instead of 70 m.
 *
 * Pose keys used by the props (all have defaults in `base`):
 *   ra   angle of the bow in the bow (far, left) hand, like the limbs: 0 = down, 90 = forward, 180 = bow upright
 *   dr   how far the string is drawn, 0 (braced, at rest) .. 1 (full draw at the anchor); bends the limbs
 *   hk   1 = the string fingers are hooked on the string (the nock follows the near hand), 0 = string at rest
 *   av   1 = an arrow is shown, 0 = no arrow (before nocking)
 *   af   arrow flight 0 (on the string) .. 1 (in the gold of the target)
 *   aim  1 = show the dashed aiming line from the eye through the sight to the gold
 * 3D Lab hints (for the owner): every lesson: held: 'bow' in the far (left) hand along `ra`; string nock at the near
 *   hand while hk = 1; arrow from the nock through the arrow rest; arrow in the target when af = 1. TARGET_X (front
 *   face of the target), GOLD_H (height of the gold centre) and SHOOT_X (the shooting line) are exported below.
 * 0.0095 m per figure unit. Our own wording of widely taught technique; the rules in the guide follow World Archery.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function legs(n, f) { return { tu: n[0], tl: n[1], bu: f[0], bl: f[1] }; }

  /* ---------- the range ---------- */
  var SHOOT_X = 150;                 // the archer stands astride the shooting line (one foot each side)
  var TARGET_X = 440;                // front face of the target boss (not to scale: really 70 m away)
  var GOLD_H = 137;                  // centre of the gold 130 cm above the ground
  var FACE_R = 64;                   // 122 cm face = 61 cm radius; 10 rings, each 6.1 cm (6.4 units) wide
  var TILT = 12;                     // the boss leans back a little

  /* ---------- the bow (a 68-70 inch recurve, about 170 units long, gripped in the middle) ---------- */
  var BOW = { half: 85, brace: 21, nockUp: 4, rest: 3, arrow: 62 };
  /* limb shape: [along the bow 0..1 from the grip, offset towards the target]; the limbs sweep back towards the archer
     and the tips curve forward again (the recurve); the string leaves the limb at 0.93 */
  var LIMB = [[0.3, 0], [0.5, -5], [0.7, -13], [0.85, -19], [0.93, -21], [1, -18]];

  /* ---------- a small arm solver (same body sizes as kt-figure.js), relative to the shoulder ---------- */
  function P(o, l, a) { return { x: o.x + l * Math.sin(a * D2R), y: o.y + l * Math.cos(a * D2R) }; }
  function ang(a, b) { return Math.atan2(b.x - a.x, b.y - a.y) / D2R; }
  function U(ra) { return { x: Math.sin(ra * D2R), y: Math.cos(ra * D2R) }; }          // along the bow, towards the top
  function Nv(ra) { var u = U(ra); return { x: -u.y, y: u.x }; }                        // across the bow, towards the target
  function bowHand(fu, fl) { return P(P({ x: 0, y: 0 }, 30, fu), 28, fl); }
  function restNock(fu, fl, ra) {                                                         // where the braced string's nock sits
    var h = bowHand(fu, fl), u = U(ra), n = Nv(ra);
    return { x: h.x + u.x * BOW.nockUp - n.x * BOW.brace, y: h.y + u.y * BOW.nockUp - n.y * BOW.brace };
  }
  /* near hand to v with the upper arm at angle su (drawn lu long): the forearm angle and its drawn length follow */
  function armTo(v, su, lu) {
    var e = P({ x: 0, y: 0 }, 30 * lu, su), d = Math.sqrt((v.x - e.x) * (v.x - e.x) + (v.y - e.y) * (v.y - e.y));
    return { su: su, sl: ang(e, v), luN: lu, laN: Math.min(1, d / 28) };
  }
  /* near hand to v, elbow down (two-bone solve) */
  function armIK(v, lu) {
    var L1 = 30 * lu, L2 = 28, d = Math.sqrt(v.x * v.x + v.y * v.y);
    d = Math.max(Math.abs(L1 - L2) + 0.01, Math.min(L1 + L2 - 0.01, d));
    var a0 = Math.atan2(v.x, v.y) / D2R, c = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d);
    var su = a0 - Math.acos(Math.max(-1, Math.min(1, c))) / D2R, e = P({ x: 0, y: 0 }, L1, su);
    return { su: su, sl: ang(e, v), luN: lu, laN: 1 };
  }
  function bowArm(fu, fl, ra) { return { fu: fu, fl: fl, ra: ra }; }
  function hooked(fu, fl, ra, lu) { return m(bowArm(fu, fl, ra), armIK(restNock(fu, fl, ra), lu), { hk: 1 }); }

  /* ---------- the key positions ---------- */
  var STAND = m({ x: SHOOT_X, t: 0, h: 0 }, legs([-13, -13], [13, 13]));      // feet shoulder-width, one each side of the line
  /* bow hanging in the left hand, its lower tip just off the floor; right arm relaxed */
  var REST = m(STAND, bowArm(6, 12, 166), { su: -4, sl: -2, luN: 1, laN: 1, hk: 0, dr: 0, aim: 0 });
  /* nocking: bow held low in front and tilted; the right hand clips the arrow onto the string */
  var NOCK = m(STAND, hooked(35, 75, 150, 1), { dr: 0, aim: 0 });
  /* set: bow upright, bow arm half raised, three fingers hooked on the string */
  var SET = m(STAND, hooked(50, 60, 180, 1), { dr: 0, aim: 0 });
  /* raised: bow arm at shoulder height, straight but not locked; string not yet drawn */
  var RAISE = m(STAND, hooked(88, 92, 180, 0.9), { dr: 0.05, aim: 0 });
  /* half-way through the draw: the elbow is swinging round behind, the upper arm points at the camera (short) */
  var MID = m(STAND, bowArm(88, 92, 180), armTo({ x: 20, y: -4 }, -70, 0.25), { hk: 1, dr: 0.55, aim: 0 });
  /* full draw at the anchor: string hand under the chin, draw elbow behind at shoulder height */
  var ANCHOR = m(STAND, bowArm(88, 92, 180), armTo({ x: 5, y: -6 }, -95, 0.75), { hk: 1, dr: 1, aim: 0 });
  var AIM = m(ANCHOR, { aim: 1 });
  /* release: the fingers relax, the string goes; the hand slides back along the jaw */
  var RELEASE = m(STAND, bowArm(88, 92, 178), armTo({ x: -6, y: -9 }, -100, 0.8), { hk: 0, dr: 0, aim: 0 });
  /* follow-through: draw hand finishes beside the neck, bow arm still up */
  var FOLLOW = m(STAND, bowArm(88, 92, 172), armTo({ x: -12, y: -6 }, -100, 0.95), { hk: 0, dr: 0, aim: 0 });
  /* a controlled let-down: string eased forward, still hooked */
  var LETDOWN = m(RAISE, { dr: 0 });

  function end(fr, hold, cz, ce) {                     // a calm hold, then a near cut back to the start
    var last = fr[fr.length - 1].p;
    fr.push({ d: hold, p: m(last), c: cap(cz, ce) });
    fr.push({ d: 20, p: m(last) });
    return fr;
  }

  /* ---------- 1. stance and set-up ---------- */
  function stanceClip() {
    return end([{ d: 600, p: m(REST, { av: 0, af: 0 }), c: cap('側身對靶，雙腳與肩同寬，一腳在發射線前、一腳在後', 'Side-on to the target, feet shoulder-width apart, one foot either side of the shooting line') },
      { d: 700, p: m(NOCK, { av: 1, af: 0 }), c: cap('搭箭：把箭尾槽扣在弦的搭箭點上，箭桿放在箭台上', 'Nock the arrow: clip its nock onto the string at the nocking point, shaft on the arrow rest') },
      { d: 600, p: m(NOCK, { av: 1, af: 0 }), c: cap('三指勾弦：食指在箭上方，中指和無名指在箭下方，勾在第一指節', 'Hook three fingers: index finger above the arrow, middle and ring finger below, string in the first joints') },
      { d: 700, p: m(SET, { av: 1, af: 0 }), c: cap('握弓手放鬆：弓靠在虎口下方的掌根，手指不要抓緊', 'Set the bow hand: the bow sits against the base of the thumb, fingers relaxed — don\'t squeeze') }],
      700, '站直、重心平均在兩腳，頭轉向靶', 'Stand tall, weight even on both feet, head turned to the target');
  }

  /* ---------- 2. raise and draw ---------- */
  function drawClip() {
    return end([{ d: 500, p: m(SET, { av: 1, af: 0 }), c: cap('預備：勾弦、握弓手放鬆、頭轉向靶', 'Set: fingers hooked, bow hand relaxed, head to the target') },
      { d: 700, p: m(RAISE, { av: 1, af: 0 }), c: cap('舉弓到肩高，弓臂伸直但不鎖死，肩膀下沉', 'Raise the bow to shoulder height; bow arm straight but not locked, shoulders down') },
      { d: 600, p: m(MID, { av: 1, af: 0 }), c: cap('用背部肌肉拉弓：手肘向後繞，肩胛骨往中間靠', 'Draw with the back: the elbow swings round behind as the shoulder blades move together') },
      { d: 600, p: m(ANCHOR, { av: 1, af: 0 }), c: cap('拉到臉旁，弦手停在下巴下方', 'Draw to the face; the string hand comes to rest under the chin') },
      { d: 600, p: m(ANCHOR, { av: 1, af: 0 }), c: cap('拉滿：手肘在肩高、在箭的延長線後方', 'Full draw: the draw elbow at shoulder height, in line behind the arrow') },
      { d: 1000, p: m(LETDOWN, { av: 1, af: 0 }), c: cap('練習時慢慢把弦送回（不放箭），始終對著靶', 'In practice, ease the string back slowly without shooting, still pointing at the target') },
      { d: 600, p: m(SET, { av: 1, af: 0 }), c: cap('放下弓臂', 'Lower the bow arm') }],
      600, '回到預備姿勢，放鬆呼吸', 'Back to the set position; relax and breathe');
  }

  /* ---------- 3. anchor and aim ---------- */
  function anchorClip() {
    return end([{ d: 500, p: m(SET, { av: 1, af: 0 }), c: cap('預備姿勢', 'The set position') },
      { d: 700, p: m(RAISE, { av: 1, af: 0 }), c: cap('舉弓到肩高', 'Raise the bow to shoulder height') },
      { d: 800, p: m(ANCHOR, { av: 1, af: 0 }), c: cap('靠位：弦手食指貼在下巴下方，每一箭都在同一點', 'Anchor: the index finger tucks under the jaw, at exactly the same spot every arrow') },
      { d: 700, p: m(ANCHOR, { av: 1, af: 0 }), c: cap('弦貼著下巴中間和鼻尖（紅點）', 'The string touches the middle of the chin and the tip of the nose (red marks)') },
      { d: 800, p: m(AIM, { av: 1, af: 0 }), c: cap('瞄準：眼睛透過瞄準器的準星對準黃心，弓不要晃', 'Aim: look through the sight and settle the pin on the gold; keep the bow still') },
      { d: 700, p: m(AIM, { av: 1, af: 0 }), c: cap('保持 2–3 秒，背部持續用力', 'Hold for 2–3 seconds while the back keeps pulling') },
      { d: 1000, p: m(LETDOWN, { av: 1, af: 0 }), c: cap('這一課只練習：慢慢把弦送回，不放箭', 'This lesson is practice only: ease the string back without shooting') },
      { d: 600, p: m(SET, { av: 1, af: 0 }), c: cap('放下弓臂', 'Lower the bow arm') }],
      600, '回到預備姿勢', 'Back to the set position');
  }

  /* ---------- 4. release and follow-through ---------- */
  function releaseClip() {
    return end([{ d: 600, p: m(AIM, { av: 1, af: 0 }), c: cap('拉滿、靠位、瞄準', 'Full draw, anchored, aiming') },
      { d: 90, p: m(RELEASE, { av: 1, af: 0.35 }), c: cap('撒放：只是放鬆勾弦的三指，讓弦自己滑出', 'Release: just relax the three fingers and let the string slip away') },
      { d: 300, p: m(FOLLOW, { av: 1, af: 1 }), c: cap('弦手順著脖子往後到耳下，弓臂保持舉高', 'The draw hand travels back along the neck; the bow arm stays up') },
      { d: 700, p: m(FOLLOW, { av: 1, af: 1 }), c: cap('保持收勢，直到箭中靶', 'Hold the finish until the arrow lands') },
      { d: 800, p: m(REST, { av: 1, af: 1 }), c: cap('再慢慢放下弓', 'Then let the bow down') }],
      700, '放鬆站好，準備下一箭', 'Stand relaxed, ready for the next arrow');
  }

  /* ---------- 5. the full shot cycle, at an easy pace ---------- */
  function cycleClip() {
    return end([{ d: 600, p: m(REST, { av: 0, af: 0 }), c: cap('跨站在發射線上', 'Stand astride the shooting line') },
      { d: 700, p: m(NOCK, { av: 1, af: 0 }), c: cap('搭箭、三指勾弦', 'Nock an arrow and hook the string') },
      { d: 600, p: m(SET, { av: 1, af: 0 }), c: cap('握弓手放鬆，頭轉向靶', 'Set the bow hand, head to the target') },
      { d: 700, p: m(RAISE, { av: 1, af: 0 }), c: cap('舉弓到肩高', 'Raise the bow') },
      { d: 600, p: m(MID, { av: 1, af: 0 }), c: cap('用背部拉弓', 'Draw with the back') },
      { d: 600, p: m(ANCHOR, { av: 1, af: 0 }), c: cap('靠位：弦貼下巴和鼻尖', 'Anchor: string on the chin and the nose') },
      { d: 900, p: m(AIM, { av: 1, af: 0 }), c: cap('瞄準並保持', 'Aim and hold') },
      { d: 90, p: m(RELEASE, { av: 1, af: 0.35 }), c: cap('放鬆手指撒放', 'Relax the fingers to release') },
      { d: 300, p: m(FOLLOW, { av: 1, af: 1 }), c: cap('收勢：弦手往後，弓臂不動', 'Follow through: hand back, bow arm up') },
      { d: 700, p: m(FOLLOW, { av: 1, af: 1 }), c: cap('保持收勢', 'Hold the finish') },
      { d: 800, p: m(REST, { av: 1, af: 1 }), c: cap('放下弓', 'Let the bow down') }],
      700, '放鬆，準備下一箭', 'Relax, ready for the next arrow');
  }

  /* hands (the owner's order: wrist and hand shape must be detailed). The string hand hooks the string with three fingers
   * while the string is hooked (hk = 1; caption: "hook three fingers"), then relaxes at the release (caption: "just relax
   * the three fingers"). The bow hand stays relaxed, the bow resting on the base of the thumb (caption), so the wrist is
   * cocked back a little once the bow is raised (assumption: 12 degrees). Feet: standing flat, so no foot angle is needed. */
  function hands(F) {
    F.forEach(function (f) {
      var p = f.p; p.hsN = p.hk > 0.5 ? 'claw' : 'relaxed'; p.hsF = 'relaxed'; p.wN = 0; p.wF = p.fu > 30 ? 12 : 0;
    });
    return F;
  }

  function clips(id) {
    return hands(id === 'stance' ? stanceClip() : id === 'draw' ? drawClip() : id === 'anchor' ? anchorClip() :
      id === 'release' ? releaseClip() : cycleClip());
  }

  /* ---------- drawing ---------- */
  function add(a, b, k) { return { x: a.x + b.x * k, y: a.y + b.y * k }; }
  function lerp(a, b, k) { return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; }
  function limbOff(s) {
    for (var i = 1; i < LIMB.length; i++) if (s <= LIMB[i][0]) {
      var a = LIMB[i - 1], b = LIMB[i]; return a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0]);
    }
    return LIMB[LIMB.length - 1][1];
  }

  /* the bow from the grip (bow hand) along `ra`; returns the svg, the nock, the arrow rest and the sight pin */
  function bowSvg(hand, p, hN, sc) {
    var ra = p.ra, dr = Math.max(0, Math.min(1, p.dr || 0)), hk = Math.max(0, Math.min(1, p.hk || 0));
    var u = U(ra), n = Nv(ra);
    function at(s, o) {
      var a = Math.abs(s), q = a > 0.3 ? (a - 0.3) / 0.7 : 0, sd = s * (1 - 0.05 * dr * q);
      return add(add(hand, u, sd * BOW.half * sc), n, o * sc);
    }
    function limb(sg) {
      var pts = [];
      for (var i = 0; i < LIMB.length; i++) pts.push(at(sg * LIMB[i][0], LIMB[i][1] * (1 + 0.6 * dr)));
      return pts;
    }
    var top = limb(1), bot = limb(-1);
    var sTop = at(0.93, limbOff(0.93) * (1 + 0.6 * dr)), sBot = at(-0.93, limbOff(0.93) * (1 + 0.6 * dr));
    var rest0 = add(add(hand, u, BOW.nockUp * sc), n, -BOW.brace * sc);
    var nock = lerp(rest0, hN, hk);
    var svg = '';
    svg += S.line(at(-0.12, 2), add(at(-0.12 - 0.1, 2), n, 74 * sc), '#5D6475', 1.4);              // long stabiliser rod
    svg += S.circle(add(at(-0.22, 2), n, 74 * sc), 2.2 * sc / 0.7, '#2B2F3A');
    svg += S.line(at(0.24, 2), at(0.24, 30), '#5D6475', 1.2);                                       // sight extension
    var pin = at(0.22, 30);
    svg += S.line(at(0.2, 30), at(0.26, 30), '#2B2F3A', 2.2);
    svg += S.poly([at(0.93, limbOff(0.93) * (1 + 0.6 * dr)), at(1, LIMB[5][1] * (1 + 0.6 * dr))], '#C9C7C0', 1);
    svg += S.poly([sTop, nock, sBot], '#9AA0AC', 1.1);                                              // the string
    svg += S.poly(top, '#2B2F3A', 2.6) + S.poly(bot, '#2B2F3A', 2.6);                               // limbs
    svg += S.line(at(-0.33, 0), at(0.33, 0), '#2B2F3A', 4.2);                                       // riser
    svg += S.line(at(-0.06, -2.5), at(0.06, -2.5), '#2B2F3A', 4.2);                                 // the grip
    return { svg: svg, nock: nock, rest: add(hand, u, BOW.rest * sc), pin: pin, sTop: sTop };
  }

  function arrowSvg(nock, dir, sc) {
    var L = BOW.arrow * sc, tip = add(nock, dir, L), px = { x: -dir.y, y: dir.x }, out = '';
    out += S.line(nock, tip, '#3A4252', 1.4);
    out += S.line(add(tip, dir, -2.5 * sc), tip, '#191D28', 2);
    [1, -1].forEach(function (g) {
      out += S.poly([add(nock, dir, 2.5 * sc), add(add(nock, dir, 4 * sc), px, g * 2.6 * sc), add(add(nock, dir, 11 * sc), px, g * 2.2 * sc), add(nock, dir, 12 * sc)], C.red, 0.8, C.red);
    });
    return out;
  }

  /* target boss on a stand, seen edge-on: the face's rings show as coloured bands down its front */
  function targetSvg(sx, sh, sc) {
    var c = { x: sx(TARGET_X), y: sh(GOLD_H) }, t = TILT * D2R;
    var e = { x: Math.sin(t), y: -Math.cos(t) }, d = { x: Math.cos(t), y: Math.sin(t) };      // up the face / into the boss
    var B = 68 * sc, D = 24 * sc, out = '';
    var tf = add(c, e, B), bf = add(c, e, -B), tb = add(tf, d, D), bb = add(bf, d, D);
    out += S.line(add(c, e, -B * 0.6), { x: sx(TARGET_X - 24), y: sh(0) }, '#8A6A3A', 2.2);          // stand legs
    out += S.line(add(add(c, e, B * 0.5), d, D), { x: sx(TARGET_X + 50), y: sh(0) }, '#8A6A3A', 2.2);
    out += S.poly([tf, tb, bb, bf, tf], '#8A6A3A', 1.4, '#D9C58A');
    var cols = ['#F2C230', C.red, '#2F7BD8', C.ink, '#FFFFFF'], R = FACE_R * sc, ring = R / 5;
    [1, -1].forEach(function (g) {
      for (var k = 0; k < 5; k++) {
        var a = add(c, e, g * k * ring), b = add(c, e, g * (k + 1) * ring);
        out += S.poly([add(a, d, -1.6), add(b, d, -1.6), add(b, d, 1.6), add(a, d, 1.6), add(a, d, -1.6)], '#5D6475', 0.4, cols[k]);
      }
    });
    return out;
  }

  function makeClip(s, view, level, lang) {
    var F = clips(s.id), scale = 0.7, cx = 210;
    return {
      scale: scale, base: { x: SHOOT_X, ra: 166, dr: 0, hk: 0, av: 0, af: 0, aim: 0, face: 1, lift: 0, luN: 1, laN: 1 },
      cx: cx, ground: false, advance: 0, labelAt: [300, 34], still: 0.3, frames: F,
      props: function (J, c) {
        var sc = c.scale, gy = c.gy, back = '', fr = '', p = c.pose;
        var sx = function (x) { return cx + (x - cx) * sc; }, sh = function (h) { return gy - h * sc; };
        back += S.line({ x: 0, y: gy }, { x: 420, y: gy }, C.ink, 2.5);                                  // the ground
        back += S.line({ x: sx(SHOOT_X) - 0.5, y: gy - 0.2 }, { x: sx(SHOOT_X) + 0.5, y: gy - 0.2 }, '#fff', 5);   // shooting line
        back += targetSvg(sx, sh, sc);
        var gold = { x: sx(TARGET_X), y: sh(GOLD_H) };
        fr += S.line(S.mid(J.eF, J.hF, 0.3), S.mid(J.eF, J.hF, 0.85), '#2F7BD8', 4.2);                  // arm guard on the bow forearm
        var b = bowSvg(J.hF, p, J.hN, sc);
        if ((p.aim || 0) > 0.5) {
          var eye = { x: J.head.x + 5 * sc, y: J.head.y - 1 * sc };
          fr += S.line(eye, gold, C.red, 1, ' stroke-dasharray="3 3" opacity="0.8"');
        }
        fr += b.svg;
        if ((p.av || 0) > 0.5) {
          var af = Math.max(0, Math.min(1, p.af || 0));
          var d0 = { x: b.rest.x - b.nock.x, y: b.rest.y - b.nock.y }, l0 = Math.sqrt(d0.x * d0.x + d0.y * d0.y) || 1;
          d0 = { x: d0.x / l0, y: d0.y / l0 };
          var hit = { x: gold.x + 5 * sc - BOW.arrow * sc, y: gold.y };
          var nk = lerp(b.nock, hit, af), dv = lerp(d0, { x: 1, y: 0 }, af), dl = Math.sqrt(dv.x * dv.x + dv.y * dv.y) || 1;
          fr += arrowSvg(nk, { x: dv.x / dl, y: dv.y / dl }, sc);
        }
        if ((p.hk || 0) > 0.5 && (p.dr || 0) > 0.9) {                                                     // string on the chin and the nose
          var y = J.head.y - 3 * sc, k = (y - b.nock.y) / (b.sTop.y - b.nock.y), nose = lerp(b.nock, b.sTop, k);
          fr += S.circle({ x: b.nock.x + 1, y: b.nock.y - 2 }, 2, 'none', C.red, 1.2) + S.circle(nose, 2, 'none', C.red, 1.2);
        }
        return { back: back, front: fr, hud: '' };
      }
    };
  }

  /* ---------- the five lessons ---------- */
  var LIST = [
    { id: 'stance', n: 1, zh: '站姿與準備', py: 'Stance and Set-up', en: 'Stance and Set-up',
      type: { zh: '基礎', en: 'Basics' }, muscles: { zh: '腿、核心、姿勢', en: 'Legs, core, posture' },
      equip: { zh: '反曲弓、箭、護臂、指套', en: 'Recurve bow, arrows, arm guard, finger tab' }, dose: { zh: '每次 10 回（不放箭）', en: '10 rounds each session (no shooting)' },
      tags: { zh: ['每一箭都一樣', '側身對靶'], en: ['The same for every arrow', 'Side-on to the target'] },
      note: { zh: '跨線站 · 搭箭 · 三指勾弦 · 握弓手放鬆', en: 'ASTRIDE THE LINE · NOCK · HOOK · SOFT HAND' },
      how: { zh: '側身站在發射線上，一腳在線前、一腳在線後，雙腳與肩同寬，腳尖連線指向靶心，膝蓋放鬆不鎖死，重心平均在兩腳。把箭尾槽扣在弦的搭箭點上，箭桿放上箭台。右手三指勾弦：食指在箭上方，中指和無名指在箭下方，弦落在第一指節。左手讓弓靠在虎口下方的掌根，手指放鬆，不要抓緊。最後站直、頭轉向靶。',
        en: 'Stand side-on, astride the shooting line with one foot in front of it and one behind, feet shoulder-width apart and a line across the toes pointing at the target. Keep the knees soft, not locked, and the weight even on both feet. Clip the arrow\'s nock onto the string at the nocking point and lay the shaft on the rest. Hook the string with three fingers of the right hand: index finger above the arrow, middle and ring finger below, the string in the first joints. Let the bow sit against the base of the left thumb with the fingers relaxed — don\'t grip it. Finally stand tall and turn your head to the target.' },
      mistakes: { zh: '雙腳太近站不穩；重心偏在腳跟或腳尖；手指握緊弓把；勾弦太深（在第二指節）；箭尾沒扣好。', en: 'Feet too close together; weight on the heels or toes; squeezing the bow handle; hooking the string too deep (in the second joints); a nock not clipped on properly.' },
      practice: { zh: '在發射線上做 10 回「站好 — 搭箭 — 勾弦 — 握弓 — 轉頭」，每次站在同一個位置（可在地上做記號）。', en: 'Do 10 rounds of "stand — nock — hook — set the bow hand — head turn" on the shooting line, standing in the same place each time (mark your feet).' },
      use: { zh: '射箭靠的是重複；每一箭都用完全相同的站姿和準備，箭才會落在同一處。', en: 'Archery is repetition: an identical stance and set-up for every arrow is what makes the arrows land together.' },
      bars: [['平衡', 'Balance', 92], ['一致性', 'Consistency', 92], ['姿勢', 'Posture', 88], ['專注', 'Focus', 80]] },

    { id: 'draw', n: 2, zh: '舉弓與開弓', py: 'Raise and Draw', en: 'Raise and Draw',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '上背（菱形肌、斜方肌）、三角肌後束', en: 'Upper back (rhomboids, trapezius), rear shoulder' },
      equip: { zh: '反曲弓、箭（或彈力帶）', en: 'Recurve bow, arrows (or a resistance band)' }, dose: { zh: '3 組 × 6 次，每次保持 3 秒', en: '3 sets × 6 draws, holding 3 seconds' },
      tags: { zh: ['用背，不用手臂', '肩膀下沉'], en: ['Back, not arm', 'Shoulders down'] },
      note: { zh: '舉到肩高 · 弓臂伸直不鎖死 · 用背拉', en: 'RAISE · SOFT STRAIGHT ARM · PULL WITH THE BACK' },
      how: { zh: '從預備姿勢把弓舉到肩高，弓臂伸直但手肘不鎖死，肩膀下沉不要聳起。開弓時想像用手肘去拉，而不是用手：肩胛骨往中間靠，弦手手肘繞到身後、與肩同高，弦手一路保持放鬆，像一個掛勾。拉到臉旁時，手肘應在箭的延長線後方。練習時若不放箭，一定要慢慢把弦送回，並始終對著靶。',
        en: 'From the set position raise the bow to shoulder height, the bow arm straight but with the elbow not locked and the shoulders down rather than shrugged. Draw by thinking of pulling with the elbow, not the hand: the shoulder blades move together and the draw elbow swings round behind you at shoulder height while the string hand stays relaxed, just a hook. At the face the elbow should sit in line behind the arrow. If you are not shooting, always ease the string back forward slowly, still pointing at the target.' },
      mistakes: { zh: '用手臂和手腕硬拉；拉弓時聳肩；弓臂手肘鎖死或彎曲太多；把弓舉高再往下壓；放下時讓弦「彈」回去。', en: 'Pulling with the arm and wrist; shrugging as you draw; a locked or badly bent bow elbow; raising the bow high and then pushing it down; letting the string snap back when you stop.' },
      practice: { zh: '先用彈力帶在鏡子前做開弓動作，感覺肩胛骨靠攏；再用輕磅數的弓，3 組 × 6 次，拉滿保持 3 秒後慢慢送回。', en: 'Start with a resistance band in front of a mirror and feel the shoulder blades come together; then use a light bow, 3 sets of 6, holding full draw 3 seconds before easing back.' },
      use: { zh: '用背部拉弓可以重複上百次而穩定，也能保護肩膀。', en: 'Drawing with the back muscles stays steady over hundreds of arrows and protects the shoulder.' },
      bars: [['背部力量', 'Back strength', 92], ['姿勢', 'Posture', 90], ['肩膀穩定', 'Shoulder stability', 88], ['一致性', 'Consistency', 85]] },

    { id: 'anchor', n: 3, zh: '靠位與瞄準', py: 'Anchor and Aim', en: 'Anchor and Aim',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '上背、穩定、眼睛', en: 'Upper back, steadiness, eyes' },
      equip: { zh: '反曲弓（含瞄準器）、箭', en: 'Recurve bow with a sight, arrows' }, dose: { zh: '3 組 × 6 次（可不放箭）', en: '3 sets × 6 (shooting optional)' },
      tags: { zh: ['弦貼下巴和鼻尖', '每箭同一點'], en: ['String on chin and nose', 'Same spot every time'] },
      note: { zh: '下巴下方 · 弦貼鼻尖 · 瞄準 · 保持', en: 'UNDER THE CHIN · STRING ON NOSE · AIM · HOLD' },
      how: { zh: '奧運反曲弓選手多用「下巴下方」靠位：拉到臉旁時，弦手食指頂在下巴下方，弦貼著下巴中間和鼻尖。這兩個接觸點讓你每一箭的箭尾都在同一位置。靠位後透過瞄準器，把準星穩穩放在黃心上；不要停止用力，背部持續慢慢拉，保持 2–3 秒再撒放（或在練習時慢慢送回）。',
        en: 'Olympic recurve archers mostly use an under-the-chin anchor: at the face the index finger of the string hand tucks under the jaw and the string touches the middle of the chin and the tip of the nose. Those two contact points put the nock in the same place for every arrow. Once anchored, look through the sight and settle the pin on the gold. Don\'t stop working — keep the back pulling slowly — and hold for 2–3 seconds before you release (or, in practice, ease back down).' },
      mistakes: { zh: '靠位每次不同（有時在嘴角、有時在下巴）；弦沒貼到鼻子；瞄太久導致發抖；靠位後停止用力，弓慢慢「漏」回去；頭往弦靠過去，而不是弦來到臉上。', en: 'A different anchor each time (corner of the mouth one arrow, chin the next); the string not touching the nose; aiming so long that you shake; stopping work at the anchor so the string creeps forward; moving the head to the string instead of bringing the string to the face.' },
      practice: { zh: '對著鏡子拉弓到靠位，檢查弦是否同時貼著下巴和鼻尖，10 次；再在 10 公尺對大靶練習，每箭數「一、二、三」後撒放。', en: 'Draw to the anchor in front of a mirror and check the string touches both chin and nose, 10 times; then shoot at a large face from 10 m, counting "one, two, three" at the anchor before each release.' },
      use: { zh: '穩定的靠位就像步槍的後照門：它決定了每一箭是否從同一點出發。', en: 'A solid anchor works like a rifle\'s rear sight: it decides whether every arrow starts from the same place.' },
      bars: [['一致性', 'Consistency', 94], ['專注', 'Focus', 92], ['穩定', 'Steadiness', 90], ['背部力量', 'Back strength', 82]] },

    { id: 'release', n: 4, zh: '撒放與收勢', py: 'Release and Follow-through', en: 'Release and Follow-through',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '上背、手指放鬆、穩定', en: 'Upper back, relaxed fingers, steadiness' },
      equip: { zh: '反曲弓、箭、護臂、指套', en: 'Recurve bow, arrows, arm guard, finger tab' }, dose: { zh: '每回 6 箭，3–4 回', en: '3–4 ends of 6 arrows' },
      tags: { zh: ['放鬆，不是張開', '保持收勢'], en: ['Relax, don\'t open', 'Hold the finish'] },
      note: { zh: '手指放鬆 · 弦手往後 · 弓臂不動 · 保持收勢', en: 'RELAX · HAND BACK · BOW ARM UP · HOLD' },
      how: { zh: '在靠位並持續用背部拉的同時，只要放鬆勾弦的三根手指，弦就會自己從指套上滑出去。因為背部還在用力，弦手會自然沿著脖子往後滑到耳下或肩上方。弓臂保持舉高、指向靶，直到箭中靶；弓在弓繩（吊帶）裡往前翻是正常的。保持收勢一兩秒，再慢慢放下弓。',
        en: 'While anchored and still pulling with the back, simply relax the three string fingers and the string slips off the tab by itself. Because the back is still working, the draw hand slides naturally back along the neck to finish below the ear or over the shoulder. Keep the bow arm up and pointing at the target until the arrow lands; the bow tipping forward in its sling is normal. Hold the finish for a second or two, then let the bow down.' },
      mistakes: { zh: '刻意把手指張開或往外「彈」；撒放時弦手往前送；放箭後弓臂馬上掉下或往旁邊甩；撒放瞬間閉眼或抬頭看箭；放箭後立刻放鬆整個人。', en: 'Flicking the fingers open; the hand creeping forward at release; dropping or swinging the bow arm away at once; closing the eyes or lifting the head to watch; collapsing the moment the arrow goes.' },
      practice: { zh: '在 5 公尺對大靶（或箭擋）近距離練習撒放，閉上眼睛也可以，只專心感覺手指放鬆和手往後；每回 6 箭，3–4 回。', en: 'Shoot at a big boss from 5 m — even with your eyes closed — thinking only about relaxed fingers and the hand going back; 3–4 ends of 6 arrows.' },
      use: { zh: '乾淨的撒放和收勢讓弦筆直地往前，箭就不會左右亂飛。', en: 'A clean release and follow-through let the string go straight forward, so the arrow does not kick left or right.' },
      bars: [['放鬆', 'Relaxation', 92], ['一致性', 'Consistency', 90], ['背部力量', 'Back strength', 85], ['穩定', 'Steadiness', 88]] },

    { id: 'cycle', n: 5, zh: '完整射箭流程', py: 'Full Shot Cycle', en: 'The Full Shot Cycle',
      type: { zh: '整合', en: 'Putting it together' }, muscles: { zh: '全身協調、背部、專注', en: 'Whole-body coordination, back, focus' },
      equip: { zh: '反曲弓、箭、護臂、指套、靶', en: 'Recurve bow, arrows, arm guard, finger tab, target' }, dose: { zh: '每回 6 箭，4–6 回', en: '4–6 ends of 6 arrows' },
      tags: { zh: ['每箭同一節奏', '慢慢來'], en: ['Same rhythm every arrow', 'Take your time'] },
      note: { zh: '站 · 搭 · 拉 · 靠 · 瞄 · 放 · 收', en: 'STAND · NOCK · DRAW · ANCHOR · AIM · RELEASE' },
      how: { zh: '把前四課串成一個不變的流程：跨線站好、搭箭、三指勾弦、握弓手放鬆並轉頭看靶；舉弓到肩高，用背部拉到下巴下方靠位，弦貼下巴和鼻尖；瞄準並持續用力，放鬆手指撒放，弦手往後、弓臂不動，保持收勢，再放下弓。每一箭都用同樣的節奏，不要趕。',
        en: 'Link the first four lessons into one routine that never changes: stand astride the line, nock, hook three fingers, set a soft bow hand and turn the head to the target; raise the bow, draw with the back to an under-the-chin anchor with the string on chin and nose; aim while still pulling, relax the fingers to release, let the hand travel back and the bow arm stay up, hold the finish, then let the bow down. Use the same rhythm for every arrow and don\'t rush.' },
      mistakes: { zh: '某一步省略或順序改變；看到箭偏了就急著改；每箭的節奏不同；疲勞時還硬射。', en: 'Skipping a step or changing the order; rushing to fix things after one bad arrow; a different rhythm each arrow; carrying on when tired.' },
      practice: { zh: '先在 10 公尺用大靶，每回 6 箭；只評分「流程有沒有每一步都做到」，不看分數。穩定後再慢慢拉遠距離。', en: 'Start at 10 m on a large face with ends of 6; score yourself only on whether every step happened, not on the points. Move back gradually once it is steady.' },
      use: { zh: '奧運選手的厲害之處，就是在壓力下仍能射出一模一樣的每一箭。', en: 'What makes Olympic archers great is shooting every arrow exactly the same way under pressure.' },
      bars: [['一致性', 'Consistency', 95], ['專注', 'Focus', 92], ['節奏', 'Rhythm', 90], ['穩定', 'Steadiness', 88]] }
  ];

  w.ARCHERY = { LIST: LIST, makeClip: makeClip, TARGET_X: TARGET_X, GOLD_H: GOLD_H, SHOOT_X: SHOOT_X };
})(window);
