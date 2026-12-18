/* Shooting — 6 lessons: 10 m air pistol stance, breathing and trigger squeeze, 10 m air rifle standing, rifle kneeling,
 * rifle prone, and the shotgun mount and swing (trap / skeet). The page teaches body position, balance, breathing and
 * range safety only; handling a real gun is learned from a qualified coach on a supervised range.
 *
 * Side view of a right-handed shooter; the target is on the right (+x). Simplifications:
 *  - A real pistol or rifle shooter stands side-on to the target (feet across the line of fire), so a camera at the side
 *    would see the chest or the back. Here the stick figure is drawn in profile facing the target, like the other sports;
 *    the arm, the gun and the balance read the same.
 *  - Standing rifle: the left elbow really rests on the hip because the upper body leans back AND to the side and the left
 *    arm crosses the chest. In profile the elbow is drawn tucked down against the body over the hip.
 *  - Prone: the body really lies at a slight angle to the line of fire and the right knee is often drawn up to the side;
 *    from the side both legs are drawn straight back along the mat.
 *  - The targets are drawn face-on and much larger than real (a 10 m air rifle target card is only about 17 cm wide),
 *    and much closer than 10, 25 or 50 m, so they fit the picture. The target centre sits at the height of the aimed gun.
 *
 * The guns (0.0095 m per unit): pose key `gun` says which gun is shown (1 = air pistol, 2 = rifle, 3 = shotgun) and `ra`
 * is its barrel angle (absolute like the limbs: 0 = down, 90 = forward, 180 = up).
 *  - Pistol: held in the RIGHT (near) hand, drawn from J.hN along `ra`.
 *  - Rifle / shotgun: butt in the RIGHT shoulder, right (near) hand on the grip, left (far) hand under the fore-end. They
 *    are drawn from the butt: `mt` = how far the gun is mounted (0 = butt low at the right hip, 1 = butt in the shoulder,
 *    cheek on the stock). The arm angles are solved here so both hands sit exactly on the gun.
 * Other keys: `sp` = the shot hole shown on the target (0/1); `kv` = kneeling roll shown; the clay (lesson 6):
 * `qx`/`qh` = position and height, `qv` = shown, `qb` = broken.
 *
 * 3D hints (for the 3D Lab):
 *   pistol, trigger -> held: 'pistol'  (right hand, along ra)
 *   standing, kneeling, prone -> held: 'rifle' (right hand on the grip, GRIP units from the butt; left hand under the
 *     fore-end; butt at the right shoulder when mt = 1). kneeling also has the kneeling roll under the right instep.
 *     prone lies on a shooting mat.
 *   shotgun -> held: 'shotgun' (as the rifle; mt 0 -> 1 is the mount), clay keys qx/qh/qv/qb.
 * TARGET_X = where the target stand is (figure units). Our own wording of widely taught technique; the rules in the guide
 * follow the ISSF rules.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function legs(n, f) { return { tu: n[0], tl: n[1], bu: f[0], bl: f[1] }; }
  function sin(a) { return Math.sin(a * D2R); }
  function cos(a) { return Math.cos(a * D2R); }
  function Pt(o, l, a) { return { x: o.x + l * sin(a), y: o.y + l * cos(a) }; }
  function ang(a, b) { return Math.atan2(b.x - a.x, b.y - a.y) / D2R; }
  function ik(base, tgt, L1, L2, bend) {
    var dx = tgt.x - base.x, dy = tgt.y - base.y, d = Math.sqrt(dx * dx + dy * dy);
    d = Math.max(Math.abs(L1 - L2) + 0.01, Math.min(L1 + L2 - 0.01, d));
    var a0 = Math.atan2(dx, dy) / D2R, c = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d);
    var ua = a0 + bend * Math.acos(Math.max(-1, Math.min(1, c))) / D2R;
    return [ua, ang(Pt(base, L1, ua), tgt)];
  }

  var TARGET_X = 440;
  /* gun sizes in figure units (d = along the barrel from the butt, o = below the barrel line) */
  var GRIP = { 2: 22, 3: 24 };                 // where the right hand holds: rifle / shotgun
  var LINE_UP = 2;                             // mounted: the barrel line sits this far above the shoulder joint (cheek on the stock)
  var OFF = 3;                                 // the hands sit this far below the barrel line
  var LOW = { x: 8, y: -24 };                  // the butt's place relative to the hips when the gun is down (mt 0)
  var WARN = [];

  function shRel(t) { return { x: 58 * sin(t), y: -58 * cos(t) }; }
  function buttRel(t, mt) {
    var s = shRel(t);
    return { x: LOW.x + (s.x - LOW.x) * mt, y: LOW.y + (s.y - LINE_UP - LOW.y) * mt };
  }
  function along(B, ra, d, o) { var ux = sin(ra), uy = cos(ra); return { x: B.x + ux * d - uy * o, y: B.y + uy * d + ux * o }; }

  /* a long gun pose: o has t, ra, mt, gun and either f (where the left hand holds, units from the butt) or e (a point,
     relative to the hips, the left elbow is aimed at — the left forearm then reaches up to the gun). Arms become angles. */
  function long(o) {
    var p = m(o), s = shRel(o.t), B = buttRel(o.t, o.mt), r;
    r = ik(s, along(B, o.ra, GRIP[o.gun], OFF), 30, 28, -1); p.su = r[0]; p.sl = r[1];
    if (o.e) {
      var el = Pt(s, 30, ang(s, o.e)), n0 = along(B, o.ra, 0, OFF), ux = sin(o.ra), uy = cos(o.ra);
      var qx = n0.x - el.x, qy = n0.y - el.y, qu = qx * ux + qy * uy, disc = qu * qu - (qx * qx + qy * qy) + 28 * 28;
      if (disc < 0) { WARN.push('forearm cannot reach the gun'); disc = 0; }
      var hand = along(B, o.ra, -qu + Math.sqrt(disc), OFF);
      p.fu = ang(s, o.e); p.fl = ang(el, hand); p.fd = Math.round(-qu + Math.sqrt(disc));
    } else {
      r = ik(s, along(B, o.ra, o.f, OFF), 30, 28, -1); p.fu = r[0]; p.fl = r[1];
    }
    delete p.e; delete p.f;
    for (var k in p) if (typeof p[k] === 'number') p[k] = Math.round(p[k] * 100) / 100;
    return p;
  }

  /* ---------- 1. 10 m air pistol stance ---------- */
  // feet about shoulder-width, legs straight but not locked, left hand in the pocket / at the belt, pistol in the right hand
  var PST = m({ x: 150, t: 0, h: 0, gun: 1 }, legs([4, 0], [-4, -6]), { fu: -12, fl: 52 });
  var P_DOWN = m(PST, { su: 40, sl: 40, ra: 40 });                 // arm down at about 45°, muzzle pointing down-range at the floor
  var P_HIGH = m(PST, { su: 110, sl: 111, ra: 111, h: -6 });       // straight arm, a little above the target
  var P_AIM = m(PST, { su: 90, sl: 90, ra: 90 });                  // settled on the target
  function pistolClip() {
    return [{ d: 600, p: m(P_DOWN, { sp: 0 }), c: cap('側身站好，雙腳約與肩同寬，左手放進口袋或扣在腰帶；槍口始終指向靶區，手指離開扳機', 'Stand side-on, feet about shoulder-width apart, left hand in the pocket or on the belt; the muzzle always points down-range and the finger stays off the trigger') },
      { d: 500, p: m(P_DOWN, { h: -2 }), c: cap('先閉眼站一下：身體自然對準靶的方向，不用肌肉硬轉', 'Close your eyes for a moment: let the body settle so it naturally faces the target, without forcing it with muscles') },
      { d: 600, p: P_HIGH, c: cap('手臂伸直、肩膀放鬆，把槍舉到略高於靶的位置', 'Straight arm, relaxed shoulder: raise the pistol a little above the target') },
      { d: 700, p: P_AIM, c: cap('慢慢「沉」到靶上：照門、準星對齊，重心平均在雙腳', 'Settle slowly down onto the target: rear and front sight lined up, weight even on both feet') },
      { d: 700, p: m(P_AIM, { su: 90.5 }), c: cap('手腕鎖定，手臂和槍成一直線；晃動是正常的，保持平穩就好', 'Wrist locked, arm and pistol in one straight line; a little wobble is normal — just keep it calm') },
      { d: 600, p: P_DOWN, c: cap('沒有把握就放下手臂休息，再重新舉槍', 'If it does not feel right, lower the arm, rest and start again') },
      { d: 700, p: P_DOWN, c: cap('放下時槍口仍朝向靶區', 'Lowered, the muzzle still points down-range') },
      { d: 20, p: P_DOWN }];
  }

  /* ---------- 2. breathing and trigger squeeze ---------- */
  function triggerClip() {
    var IN = m(P_HIGH, { t: -1, sp: 0 }), OUT = m(P_AIM, { sp: 0 }), SHOT = m(P_AIM, { sp: 1 });
    return [{ d: 500, p: m(P_DOWN, { sp: 0 }), c: cap('站好，手指放在扳機護弓外', 'Set the stance, finger resting outside the trigger guard') },
      { d: 700, p: IN, c: cap('舉槍到靶上方，同時深吸一口氣', 'Raise the pistol above the target while taking a deep breath in') },
      { d: 800, p: OUT, c: cap('一邊慢慢吐氣，一邊讓槍沉到靶上', 'Breathe out slowly as the pistol settles down onto the target') },
      { d: 700, p: m(OUT, { su: 90.4 }), c: cap('吐到一半自然停住（呼吸的自然停頓），對準後手指才進入扳機護弓', 'Stop at the natural pause in the breath; only now, on target, does the finger go onto the trigger') },
      { d: 500, p: SHOT, c: cap('只動手指，平順地往正後方加壓，讓擊發「自然發生」', 'Move only the finger: squeeze smoothly straight back and let the shot surprise you') },
      { d: 800, p: m(SHOT, { su: 90.2 }), c: cap('擊發後仍保持瞄準 1–2 秒（隨動），手指才離開扳機', 'Follow through: keep the sights on the target for a second or two, then take the finger off the trigger') },
      { d: 20, p: m(SHOT) }];
  }

  /* ---------- 3. 10 m air rifle standing ---------- */
  // upright body leaning a little back (both feet on the floor), hips pushed slightly forward over the feet
  var RST = m({ x: 150, gun: 2 }, legs([-3, -3], [-7, -7]));
  var R_LOW = long(m(RST, { t: 0, h: 4, ra: 125, mt: 0, f: 40 }));
  var R_MOUNT = long(m(RST, { t: -4, h: 26, ra: 100, mt: 1, f: 30 }));
  var R_AIM = long(m(RST, { t: -8, h: 33, ra: 90, mt: 1, f: 30 }));
  function standingClip() {
    return [{ d: 600, p: m(R_LOW, { sp: 0 }), c: cap('側身站好，雙腳約與肩同寬；步槍槍口朝靶區上方，手指離開扳機', 'Stand side-on with the feet about shoulder-width apart; the muzzle points up and down-range, finger off the trigger') },
      { d: 700, p: m(R_MOUNT, { sp: 0 }), c: cap('槍托抵進右肩窩，左手肘收下來靠在髖部上', 'Bring the butt into the right shoulder pocket and drop the left elbow onto the hip') },
      { d: 700, p: m(R_AIM, { sp: 0 }), c: cap('上身微微後仰來平衡步槍的重量；臉頰貼在托腮板上', 'Lean the upper body slightly back to balance the rifle\'s weight; cheek resting on the cheek piece') },
      { d: 700, p: m(R_AIM, { sp: 0, ra: 90.4 }), c: cap('骨骼撐住步槍，肌肉放鬆；吐氣，在自然停頓時對準', 'Let the bones carry the rifle and the muscles relax; breathe out and aim in the natural pause') },
      { d: 500, p: m(R_AIM, { sp: 1 }), c: cap('平順加壓擊發', 'A smooth squeeze, and the shot goes') },
      { d: 800, p: m(R_AIM, { sp: 1, ra: 90.2 }), c: cap('保持姿勢隨動，然後手指離開扳機', 'Hold the position to follow through, then take the finger off the trigger') },
      { d: 20, p: m(R_AIM, { sp: 1 }) }];
  }

  /* ---------- 4. rifle kneeling ---------- */
  // sitting on the right heel (instep on the kneeling roll), right knee on the floor, left foot forward with the shin
  // about upright, left elbow just in front of the point of the left knee
  var KST = m({ x: 150, gun: 2, kv: 1, ftN: -60 }, legs([66, -92], [126, 5]));
  var K_LOW = long(m(KST, { t: 12, h: 4, ra: 130, mt: 0, f: 40 }));
  var K_AIM = long(m(KST, { t: 20, h: 5, ra: 90, mt: 1, e: { x: 37, y: -28 } }));
  function kneelingClip() {
    return [{ d: 600, p: m(K_LOW, { sp: 0 }), c: cap('跪姿：右膝著地，坐在右腳跟上，右腳背墊著跪姿墊；槍口朝靶區', 'Kneel: right knee on the floor, sit on the right heel with the instep on the kneeling roll; muzzle down-range') },
      { d: 500, p: m(K_LOW, { sp: 0, h: 0 }), c: cap('左腳在前，左小腿大約垂直', 'Left foot forward, left shin roughly upright') },
      { d: 800, p: m(K_AIM, { sp: 0 }), c: cap('舉槍抵肩，左手肘放在左膝蓋稍前方，不要骨頭頂骨頭', 'Mount the rifle; rest the left elbow just in front of the point of the left knee, not bone on bone') },
      { d: 700, p: m(K_AIM, { sp: 0, ra: 90.4 }), c: cap('上身重量落在右腳跟上；吐氣，自然停頓時對準', 'Body weight sinks onto the right heel; breathe out and aim in the natural pause') },
      { d: 500, p: m(K_AIM, { sp: 1 }), c: cap('平順擊發', 'A smooth squeeze') },
      { d: 800, p: m(K_AIM, { sp: 1, ra: 90.2 }), c: cap('保持隨動，手指離開扳機', 'Follow through, then finger off the trigger') },
      { d: 20, p: m(K_AIM, { sp: 1 }) }];
  }

  /* ---------- 5. rifle prone ---------- */
  // lying on the front on the mat, chest raised on both elbows, legs straight back; torso about 22° up from the floor
  var PRN = m({ x: 150, gun: 2, mat: 1, ftN: -90, ftF: -90 }, legs([-87.4, -87.4], [-87.4, -87.4]));
  var R_DN = long(m(PRN, { t: 68, h: -46, ra: 87, mt: 1, e: { x: 74, y: 5 } }));
  var R_PR = long(m(PRN, { t: 68, h: -43, ra: 90, mt: 1, e: { x: 74, y: 5 } }));
  function proneClip() {
    return [{ d: 600, p: m(R_DN, { sp: 0 }), c: cap('趴在射擊墊上，身體與射擊線成一個小角度；兩個手肘都放在墊上', 'Lie on your front on the mat, body at a slight angle to the line of fire; both elbows on the mat') },
      { d: 700, p: m(R_PR, { sp: 0 }), c: cap('左手肘在步槍正下方附近，讓骨頭撐住槍；槍托抵肩，臉頰貼槍', 'Left elbow close to under the rifle so the bones hold it up; butt in the shoulder, cheek on the stock') },
      { d: 700, p: m(R_PR, { sp: 0, ra: 90.4 }), c: cap('身體放鬆、貼地；吐氣，在自然停頓時對準', 'Relax and sink into the mat; breathe out and aim in the natural pause') },
      { d: 500, p: m(R_PR, { sp: 1 }), c: cap('平順加壓擊發', 'A smooth squeeze, and the shot goes') },
      { d: 800, p: m(R_PR, { sp: 1, ra: 90.2 }), c: cap('保持隨動，然後手指離開扳機', 'Follow through, then finger off the trigger') },
      { d: 20, p: m(R_PR, { sp: 1 }) }];
  }

  /* ---------- 6. shotgun mount and swing ---------- */
  // weight a little forward on the front (left) foot, knees soft. In skeet the gun starts low as drawn; in trap most
  // shooters mount the gun before calling. The swing really turns the whole body from the hips (across the picture);
  // from the side it shows as the barrel rising with the clay.
  var SST = m({ x: 150, gun: 3, qv: 1, qb: 0 }, legs([-8, -10], [14, 4]));
  var S_LOW = long(m(SST, { t: 8, h: -4, ra: 100, mt: 0, f: 50 }));
  var S_UP = long(m(SST, { t: 10, h: 17, ra: 76, mt: 1, f: 48 }));
  var S_SW = long(m(SST, { t: 10, h: 20, ra: 86, mt: 1, f: 48 }));
  var S_FT = long(m(SST, { t: 10, h: 22, ra: 95, mt: 1, f: 48 }));
  function shotgunClip() {
    return [{ d: 600, p: m(S_LOW, { qx: 440, qh: 12, qv: 0 }), c: cap('準備姿勢：重心略在前腳，槍托放低在腰側，槍口朝靶飛出的方向', 'Ready: weight a little on the front foot, butt low at the side, muzzle pointing where the target will fly') },
      { d: 300, p: m(S_LOW, { qx: 442, qh: 30, qv: 1 }), c: cap('喊「Pull」，眼睛先找到靶，不是看槍', 'Call "pull" and find the target with your eyes first, not the gun') },
      { d: 400, p: m(S_UP, { qx: 446, qh: 80, qv: 1 }), c: cap('把槍舉到臉頰，再抵進肩窩——槍去找臉，不是臉去找槍', 'Bring the gun up to the cheek and into the shoulder — the gun comes to the face, not the face to the gun') },
      { d: 300, p: m(S_SW, { qx: 452, qh: 130, qv: 1 }), c: cap('用髖部帶動整個上身跟著靶擺動，槍口跟上並超前', 'Swing the whole upper body from the hips with the target; the muzzle catches up and moves through') },
      { d: 120, p: m(S_SW, { ra: 91.5, qx: 456, qh: 150, qv: 1, qb: 1 }), c: cap('擊發，靶被打碎', 'Fire — the target breaks') },
      { d: 800, p: m(S_FT, { qx: 460, qh: 158, qv: 1, qb: 1 }), c: cap('擊發後繼續擺動（隨動），然後把槍口朝向靶區、手指離開扳機', 'Keep swinging after the shot (follow-through), then keep the muzzle down-range and the finger off the trigger') },
      { d: 20, p: m(S_FT, { qx: 460, qh: 158, qv: 1, qb: 1 }) }];
  }

  /* hands (the owner's order: wrist and hand shape must be detailed). The right hand grips the pistol / rifle / shotgun grip, so
   * the hand follows the gun: wrist bend = barrel angle minus forearm angle, kept inside +-65 degrees (caption: "wrist locked,
   * arm and pistol in one straight line" = about 0 for the pistol). The left hand is in the pocket / on the belt for the
   * pistol (relaxed), open under the fore-end for the rifle (the ISSF way; assumption) and gripping the fore-end of the shotgun. */
  function wr(a) { a = ((a % 360) + 540) % 360 - 180; return Math.max(-65, Math.min(65, a)); }
  function hands(id, F) {
    F.forEach(function (f) {
      var p = f.p, ra = typeof p.ra === 'number' ? p.ra : 90;
      p.hsN = 'grip'; p.wN = wr(ra - p.sl); p.wF = 0; p.hsF = 'relaxed';
      if (id === 'standing' || id === 'kneeling' || id === 'prone') { p.hsF = 'open'; p.wF = wr(ra - p.fl); }
      else if (id === 'shotgun') { p.hsF = 'grip'; p.wF = wr(ra - p.fl); }
    });
    return F;
  }

  function clips(id) {
    return hands(id, id === 'pistol' ? pistolClip() : id === 'trigger' ? triggerClip() : id === 'standing' ? standingClip() :
      id === 'kneeling' ? kneelingClip() : id === 'prone' ? proneClip() : shotgunClip());
  }

  /* ---------- drawing ---------- */
  function frame(B, ra, sc) {                                   // (d, o) in gun units -> screen point
    var ux = sin(ra), uy = cos(ra);
    return function (d, o) { return { x: B.x + (ux * d - uy * o) * sc, y: B.y + (uy * d + ux * o) * sc }; };
  }
  var DARK = '#2B2F3A', WOOD = '#8A6A3A', WOODF = '#C9A26A';
  function pistolSvg(hand, ra, sc) {                            // a 10 m air pistol: about 40 cm long
    var at = frame(hand, ra, sc), out = '';
    var grip = [at(-3, -2), at(2, -2), at(-1, 10), at(-8, 10), at(-3, -2)];
    out += S.poly(grip, DARK, 1.2, WOODF);                               // the anatomical grip, in the hand
    out += S.line(at(-8, -5), at(24, -5), DARK, 4.2 * sc + 1.2, ' stroke-linecap="butt"');   // frame and barrel above the hand
    out += S.poly([at(3, -2.5), at(4, 2.5), at(8, 2.5), at(8, -2.5)], DARK, 1, 'none');      // trigger guard
    out += S.line(at(23, -7), at(23, -9.5), DARK, 1.6);                  // front sight
    out += S.line(at(-6, -7), at(-6, -9.5), DARK, 1.6);                  // rear sight
    return out;
  }
  function rifleSvg(B, ra, sc) {                                // a 10 m air rifle / small-bore target rifle: about 110 cm
    var at = frame(B, ra, sc), out = '';
    var stock = [at(0, -4), at(0, 8), at(3, 8), at(14, 4), at(18, 4), at(21, 11), at(25, 11), at(25, 4), at(30, 4), at(52, 5), at(54, 1), at(54, -1), at(30, -1.5), at(24, -5), at(8, -5), at(0, -4)];
    out += S.poly(stock, WOOD, 1.3, WOODF);
    out += S.line(at(28, -1.2), at(108, -1.2), DARK, 2.2 * sc + 1, ' stroke-linecap="butt"');   // barrel / cylinder
    out += S.rect(at(30, -6).x - 2, at(30, -6).y - 2, 4, 4, DARK);                                // rear (diopter) sight
    out += S.line(at(104, -2), at(104, -6), DARK, 2.4);                                          // front sight tunnel
    return out;
  }
  function shotgunSvg(B, ra, sc) {                              // an over-and-under shotgun: about 120 cm
    var at = frame(B, ra, sc), out = '';
    var stock = [at(0, -3), at(0, 7), at(3, 7), at(22, 3), at(30, 2), at(30, -2), at(22, -2.5), at(0, -3)];
    out += S.poly(stock, WOOD, 1.3, WOODF);
    out += S.poly([at(29, -2.5), at(40, -2.5), at(40, 3), at(29, 3), at(29, -2.5)], DARK, 1, '#5D6475');   // receiver
    out += S.line(at(40, -1.6), at(122, -1.6), DARK, 1.6 * sc + 0.8, ' stroke-linecap="butt"');            // top barrel
    out += S.line(at(40, 0.6), at(120, 0.6), DARK, 1.6 * sc + 0.8, ' stroke-linecap="butt"');              // bottom barrel
    out += S.poly([at(44, 1), at(62, 1), at(62, 3.5), at(44, 3.5), at(44, 1)], WOOD, 1, WOODF);             // fore-end
    return out;
  }
  function targetSvg(x, cy, gy, pistol, hole) {                 // a target card drawn face-on on a stand
    var r = 15, out = '';
    out += S.line({ x: x, y: gy }, { x: x, y: cy + r }, '#8F95A3', 2.2);
    out += S.line({ x: x - 8, y: gy }, { x: x + 8, y: gy }, '#5D6475', 2.4);
    out += S.rect(x - r - 2, cy - r - 2, 2 * r + 4, 2 * r + 4, '#FFFFFF', '#5D6475', 1.2);
    out += S.circle({ x: x, y: cy }, pistol ? 9 : 7, C.ink);                                   // the black aiming mark
    [r, r * 0.8, r * 0.6].forEach(function (rr) { out += S.circle({ x: x, y: cy }, rr, 'none', '#5D6475', 0.8); });
    [r * 0.4, r * 0.2].forEach(function (rr) { out += S.circle({ x: x, y: cy }, rr, 'none', '#FFFFFF', 0.8); });
    if (hole > 0.5) out += S.circle({ x: x + 1.2, y: cy - 0.8 }, 1.8, C.red, '#FFFFFF', 0.8);   // the shot, close to the centre
    return out;
  }
  function claySvg(c, broken) {
    if (!broken) return '<ellipse cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" rx="5" ry="2.2" fill="#F06A1D" stroke="#7A2E08" stroke-width="1"/>';
    var out = '';
    [[-6, -3, 30], [5, -4, -20], [-3, 4, 70], [7, 3, 10], [0, -7, -50]].forEach(function (q) {
      out += S.line({ x: c.x + q[0], y: c.y + q[1] }, { x: c.x + q[0] + 2.6 * cos(q[2]), y: c.y + q[1] + 2.6 * sin(q[2]) }, '#F06A1D', 2.2);
    });
    return out;
  }

  /* the figure's own default pose keys (kt-figure.js BASE) — used to find the height of the aimed gun */
  var FIG = { lift: 0, t: 0, h: 0, su: 8, sl: 14, fu: -8, fl: -2, tu: 3, tl: 0, bu: -3, bl: -5, s: 0 };

  function makeClip(s, view, level, lang) {
    var F = clips(s.id), prone = s.id === 'prone', shot = s.id === 'shotgun', pistol = s.id === 'pistol' || s.id === 'trigger';
    var scale = prone ? 0.74 : 0.66, cx = 210, GY = 214;
    var base = { x: 150, gun: pistol ? 1 : shot ? 3 : 2, ra: 90, mt: pistol ? 0 : 1, face: 1, lift: 0, sp: 0, kv: 0, mat: 0, qx: 400, qh: 0, qv: 0, qb: 0 };
    /* the target centre: the height of the barrel line in the aim pose */
    var aim = pistol ? P_AIM : s.id === 'standing' ? R_AIM : s.id === 'kneeling' ? K_AIM : R_PR, tcy = 0;
    if (!shot) {
      var J0 = w.KTFigure.solve(m(FIG, base, aim), { groundY: GY, scale: scale, cx: cx });
      if (pistol) tcy = frame(J0.hN, 90, scale)(10, -5).y;
      else { var B0 = S.mid({ x: J0.hip.x + LOW.x * scale, y: J0.hip.y + LOW.y * scale }, { x: J0.sh.x, y: J0.sh.y - LINE_UP * scale }, 1); tcy = B0.y - 1.2 * scale; }
    }
    return {
      scale: scale, base: base, cx: cx, groundY: GY, ground: false, advance: 0, labelAt: [300, 34], still: 0.6, frames: F,
      props: function (J, c) {
        var sc = c.scale, gy = c.gy, back = '', fr = '', p = c.pose;
        var sx = function (x) { return cx + (x - cx) * sc; }, sh = function (h) { return gy - h * sc; };
        back += S.line({ x: 0, y: gy }, { x: 420, y: gy }, C.ink, 2.5, ' stroke-linecap="butt"');      // the range floor
        if ((p.mat || 0) > 0.5) back += S.rect(sx(40), gy - 3, (300 - 40) * sc, 3, '#5B7F6A', 'none', 0);   // shooting mat
        if (!shot) back += targetSvg(sx(TARGET_X), tcy, gy, pistol, p.sp || 0);
        else {
          back += S.rect(sx(470) - 26, gy - 9, 40, 9, '#9AA09A', '#5D6475', 1.2);                     // the trap house, low and far
          if ((p.qv || 0) > 0.5) fr += claySvg({ x: sx(p.qx), y: sh(p.qh) }, (p.qb || 0) > 0.5);
        }
        if ((p.kv || 0) > 0.5) back += S.circle({ x: J.aN.x - 4 * sc, y: gy - 7.5 * sc }, 7.5 * sc, '#5B7F6A', '#2F4A3A', 1); // kneeling roll
        var ra = typeof p.ra === 'number' ? p.ra : 90, g = Math.round(p.gun || 1);
        if (g === 1) fr += pistolSvg(J.hN, ra, sc);
        else {
          var mt = Math.max(0, Math.min(1, typeof p.mt === 'number' ? p.mt : 1));
          var B = S.mid({ x: J.hip.x + LOW.x * sc, y: J.hip.y + LOW.y * sc }, { x: J.sh.x, y: J.sh.y - LINE_UP * sc }, mt);
          fr += g === 3 ? shotgunSvg(B, ra, sc) : rifleSvg(B, ra, sc);
        }
        return { back: back, front: fr, hud: '' };
      }
    };
  }

  /* ---------- the six lessons ---------- */
  var LIST = [
    { id: 'pistol', n: 1, zh: '10 米氣手槍站姿', py: 'Air Pistol Stance', en: '10 m Air Pistol Stance',
      type: { zh: '手槍 · 基礎', en: 'Pistol · basics' }, muscles: { zh: '肩膀、腿、核心穩定', en: 'Shoulder, legs, core stability' },
      equip: { zh: '氣手槍（由教練提供）、護目鏡、耳塞', en: 'Air pistol (from the coach), eye and ear protection' }, dose: { zh: '5 組 × 舉槍定住 10 秒', en: '5 sets × raise and hold for 10 s' },
      tags: { zh: ['單手站姿', '只在有人管理的靶場'], en: ['One hand, standing', 'Only on a supervised range'] },
      note: { zh: '槍口朝靶區 · 手臂伸直 · 由上往下沉', en: 'MUZZLE DOWN-RANGE · STRAIGHT ARM · SETTLE DOWN' },
      how: { zh: '在有靶場管理員的靶場上，側身站在射擊位置，雙腳約與肩同寬，膝蓋伸直但不鎖死，重心平均落在雙腳。左手放進口袋或扣在腰帶上。先閉眼站一下，讓身體自然對準靶，而不是用肌肉轉過去。右手持槍，槍口始終朝向靶區，手指放在扳機護弓外。手臂伸直、肩膀放鬆，把槍舉到略高於靶，再慢慢沉到靶上，讓照門和準星對齊。晃動是正常的，保持平穩；不對就放下休息再來。',
        en: 'On a range run by a range officer, stand side-on at your firing point with the feet about shoulder-width apart, knees straight but not locked and the weight even on both feet. Put the left hand in a pocket or on the belt. Close your eyes for a moment and let the body settle so it naturally faces the target, rather than twisting there with muscle. Hold the pistol in the right hand with the muzzle always pointing down-range and the finger outside the trigger guard. With a straight arm and a relaxed shoulder, raise the pistol a little above the target, then settle slowly down onto it until the rear and front sights line up. A small wobble is normal — stay calm; if it is not right, lower the arm, rest and start again.' },
      mistakes: { zh: '聳肩或手臂彎曲；身體往後仰或往前傾太多；用手腕硬轉去對準靶；舉槍時手指就放在扳機上；放下時槍口離開靶區。', en: 'A shrugged shoulder or a bent arm; leaning far back or forward; twisting the wrist to find the target; a finger on the trigger while raising; letting the muzzle leave the down-range direction when lowering.' },
      practice: { zh: '在家不用槍：手握一個水瓶，做「舉高 — 沉下 — 定住 10 秒 — 放下」5 組，對著牆上的小點練習。真槍只在靶場、由教練指導下練習。', en: 'At home without any gun: hold a water bottle and do 5 rounds of "raise — settle — hold 10 seconds — lower" towards a small dot on the wall. Practise with a real pistol only on a range, under a coach.' },
      use: { zh: '10 米氣手槍的每一發都從同樣的站姿開始；站得穩、對得自然，才能每一發都一樣。', en: 'Every 10 m air pistol shot starts from the same stance; a steady, naturally aligned body lets you repeat each shot the same way.' },
      bars: [['平衡', 'Balance', 92], ['穩定', 'Steadiness', 92], ['專注', 'Focus', 90], ['肩膀耐力', 'Shoulder endurance', 80]] },

    { id: 'trigger', n: 2, zh: '呼吸與扣扳機', py: 'Breathing and Trigger', en: 'Breathing and Trigger Squeeze',
      type: { zh: '手槍 · 擊發', en: 'Pistol · shot release' }, muscles: { zh: '呼吸控制、手指獨立動作', en: 'Breath control, finger independence' },
      equip: { zh: '氣手槍（由教練提供）、護目鏡、耳塞', en: 'Air pistol (from the coach), eye and ear protection' }, dose: { zh: '3 組 × 10 次空槍（教練許可）', en: '3 sets × 10 dry shots (with the coach\'s OK)' },
      tags: { zh: ['吐氣後的自然停頓', '只動手指'], en: ['The natural pause after breathing out', 'Move only the finger'] },
      note: { zh: '吐氣 · 停頓 · 平順加壓 · 保持', en: 'BREATHE OUT · PAUSE · SMOOTH SQUEEZE · HOLD' },
      how: { zh: '站好姿勢、槍口朝靶區。舉槍到靶上方時深吸一口氣，接著一邊慢慢吐氣，一邊讓槍沉到靶上。吐到一半，呼吸會有一個自然的停頓，這時候身體最穩。只有在對準靶之後，手指才進入扳機護弓。只動手指，平順地往正後方加壓，讓擊發「自然發生」，不要猛扣。擊發後仍保持瞄準 1–2 秒，這叫隨動，然後手指離開扳機，槍口仍朝靶區。若停頓太久開始晃，就放下手臂重新呼吸。',
        en: 'Set your stance with the muzzle down-range. Take a deep breath in as you raise the pistol above the target, then breathe out slowly while it settles down onto the target. Partway out there is a natural pause in the breath, when the body is most still. Only now, aimed at the target, does the finger go onto the trigger. Move only the finger and squeeze smoothly straight back so the shot breaks almost as a surprise — never snatch it. After the shot keep the sights on the target for a second or two (the follow-through), then take the finger off the trigger with the muzzle still down-range. If the pause runs too long and you start to wobble, lower the arm and breathe again.' },
      mistakes: { zh: '憋氣太久導致晃動；猛扣扳機讓槍口往下跳；擊發瞬間眨眼或抬頭看靶；舉槍時手指就放在扳機上。', en: 'Holding the breath too long until you shake; jerking the trigger so the muzzle dips; blinking or lifting the head to look at the target as the shot goes; resting the finger on the trigger while raising.' },
      practice: { zh: '不用槍：手臂伸直，練「吸氣舉高 — 吐氣沉下 — 停頓 5 秒 — 放下」的節奏 10 次。教練許可下，再在靶場做空槍擊發，觀察準星是否跳動。', en: 'Without a gun: with a straight arm, rehearse the rhythm "breathe in and raise — breathe out and settle — pause 5 seconds — lower" 10 times. Then, with the coach\'s OK, dry-fire on the range and watch whether the front sight jumps.' },
      use: { zh: '好的擊發是精準射擊的關鍵：姿勢再穩，猛扣一下就會打偏。', en: 'A clean shot release is the key to accuracy: however steady the stance, one jerk of the trigger sends the shot wide.' },
      bars: [['呼吸控制', 'Breath control', 92], ['手指控制', 'Finger control', 92], ['專注', 'Focus', 90], ['耐心', 'Patience', 88]] },

    { id: 'standing', n: 3, zh: '10 米氣步槍立姿', py: 'Air Rifle Standing', en: '10 m Air Rifle Standing',
      type: { zh: '步槍 · 立姿', en: 'Rifle · standing' }, muscles: { zh: '腿、下背、核心平衡', en: 'Legs, lower back, core balance' },
      equip: { zh: '氣步槍（由教練提供）、射擊服、護目鏡、耳塞', en: 'Air rifle (from the coach), shooting clothing, eye and ear protection' }, dose: { zh: '5 組 × 舉槍定住 15 秒', en: '5 sets × mount and hold for 15 s' },
      tags: { zh: ['左手肘靠在髖部', '上身微後仰平衡'], en: ['Left elbow on the hip', 'Upper body leans back to balance'] },
      note: { zh: '槍口朝靶區 · 骨骼撐槍 · 上身微後仰', en: 'MUZZLE DOWN-RANGE · BONES HOLD IT · STILL' },
      how: { zh: '側身站在射擊位置，雙腳約與肩同寬，重心平均在雙腳。槍口始終朝向靶區，手指在扳機護弓外。把槍托抵進右肩窩，左手肘收下來靠在左髖上，左手在槍下方托住步槍。上身微微往後、往右仰，用骨骼而不是肌肉撐住步槍的重量；雙腳都踩在地上，所以這個後仰是平衡的。臉頰輕貼托腮板，眼睛自然地看進照門。吐氣，在自然停頓時對準，平順擊發並保持隨動，然後手指離開扳機。',
        en: 'Stand side-on at the firing point, feet about shoulder-width apart, weight even on both feet. The muzzle always points down-range and the finger stays outside the trigger guard. Set the butt into the right shoulder pocket, bring the left elbow down to rest on the left hip and support the rifle from underneath with the left hand. Let the upper body lean slightly back and to the right so the bones, not the muscles, carry the rifle\'s weight — both feet stay on the floor, so the lean stays balanced. Rest the cheek lightly on the cheek piece so the eye looks naturally through the rear sight. Breathe out, aim in the natural pause, squeeze smoothly and follow through, then take the finger off the trigger.' },
      mistakes: { zh: '用手臂肌肉硬撐步槍；左手肘懸空沒有靠在髖上；頭歪向托腮板或用力壓臉；膝蓋鎖死或重心偏一腳。', en: 'Holding the rifle up with arm muscle; the left elbow floating off the hip; craning the head or pressing hard on the cheek piece; locked knees or the weight on one foot.' },
      practice: { zh: '在教練指導下先做「舉槍 — 定住 15 秒 — 放下」不擊發，5 組；感覺身體何時靠骨骼撐住、肌肉放鬆。', en: 'Under a coach, first do "mount — hold 15 seconds — lower" without firing, 5 sets, feeling for the moment the skeleton carries the rifle and the muscles let go.' },
      use: { zh: '立姿是 10 米氣步槍唯一的姿勢，也是 50 米步槍三姿的最後一個姿勢。', en: 'Standing is the only position in 10 m air rifle and the last of the three positions in 50 m rifle.' },
      bars: [['平衡', 'Balance', 94], ['穩定', 'Steadiness', 92], ['專注', 'Focus', 90], ['核心', 'Core', 82]] },

    { id: 'kneeling', n: 4, zh: '步槍跪姿', py: 'Rifle Kneeling', en: 'Rifle Kneeling',
      type: { zh: '步槍 · 跪姿', en: 'Rifle · kneeling' }, muscles: { zh: '髖、腳踝柔軟度、核心', en: 'Hip and ankle flexibility, core' },
      equip: { zh: '步槍（由教練提供）、跪姿墊、射擊服、護目鏡、耳塞', en: 'Rifle (from the coach), kneeling roll, shooting clothing, eye and ear protection' }, dose: { zh: '3 組 × 保持跪姿 1 分鐘', en: '3 sets × hold the position 1 minute' },
      tags: { zh: ['坐在右腳跟上', '左手肘放在左膝上'], en: ['Sit on the right heel', 'Left elbow on the left knee'] },
      note: { zh: '槍口朝靶區 · 坐在腳跟上 · 手肘在膝蓋稍前', en: 'MUZZLE DOWN-RANGE · SIT ON THE HEEL · ELBOW ON KNEE' },
      how: { zh: '在射擊位置跪下：右膝著地，右腳背放在跪姿墊上，臀部坐在右腳跟上。左腳放在前面，左小腿大約垂直。槍口始終朝向靶區，手指在扳機護弓外。把槍托抵進右肩，左手肘放在左膝蓋稍前方的位置，避免骨頭頂骨頭而滑動；左手在槍下方托住。上身重量往下落在右腳跟上，肌肉放鬆。吐氣，在自然停頓時對準，平順擊發並保持隨動，然後手指離開扳機。',
        en: 'Kneel at the firing point: right knee on the floor, right instep on the kneeling roll, seat resting on the right heel. Put the left foot forward with the left shin roughly upright. The muzzle always points down-range and the finger stays outside the trigger guard. Set the butt into the right shoulder and rest the left elbow just in front of the point of the left knee, so bone does not sit on bone and slide; the left hand supports the rifle from underneath. Let the body weight sink down onto the right heel with the muscles relaxed. Breathe out, aim in the natural pause, squeeze smoothly and follow through, then take the finger off the trigger.' },
      mistakes: { zh: '手肘正壓在膝蓋骨上而滑動；臀部沒有坐實在腳跟上；左小腿往前或往後傾太多；上身用力撐著不放鬆。', en: 'The elbow right on the kneecap so it slides; the seat not really resting on the heel; the left shin tipped far forward or back; holding the body up with effort instead of relaxing.' },
      practice: { zh: '不用槍：每天在跪姿墊上保持這個跪坐姿勢 1 分鐘 × 3 組，增加腳踝和髖部的柔軟度；用槍只在教練指導下進行。', en: 'Without a gun: hold the kneeling sit on a roll for 1 minute × 3 sets each day to build ankle and hip flexibility; train with a rifle only under a coach.' },
      use: { zh: '跪姿是 50 米步槍三姿比賽中的第一個姿勢。', en: 'Kneeling is the first of the three positions in the 50 m rifle three-positions event.' },
      bars: [['穩定', 'Steadiness', 90], ['柔軟度', 'Flexibility', 86], ['專注', 'Focus', 90], ['耐力', 'Endurance', 80]] },

    { id: 'prone', n: 5, zh: '步槍臥姿', py: 'Rifle Prone', en: 'Rifle Prone',
      type: { zh: '步槍 · 臥姿', en: 'Rifle · prone' }, muscles: { zh: '肩膀、頸部、放鬆', en: 'Shoulders, neck, relaxation' },
      equip: { zh: '步槍（由教練提供）、射擊墊、背帶、護目鏡、耳塞', en: 'Rifle (from the coach), mat, sling, eye and ear protection' }, dose: { zh: '3 組 × 保持臥姿 1 分鐘', en: '3 sets × hold the position 1 minute' },
      tags: { zh: ['最穩的姿勢', '雙肘著地'], en: ['The steadiest position', 'Both elbows down'] },
      note: { zh: '槍口朝靶區 · 雙肘著地 · 身體斜對射擊線', en: 'MUZZLE DOWN-RANGE · BOTH ELBOWS DOWN · RELAX' },
      how: { zh: '在射擊墊上趴下，身體與射擊線成一個小角度，而不是正對在步槍後方。槍口始終朝向靶區，手指在扳機護弓外。兩個手肘都放在墊上，左手肘盡量靠近步槍的正下方，讓骨骼和背帶撐住步槍的重量。槍托抵肩，臉頰輕貼槍托，頭不要用力抬。整個身體放鬆、貼在墊上。吐氣，在自然停頓時對準，平順擊發並保持隨動，然後手指離開扳機。',
        en: 'Lie on your front on the mat with the body at a slight angle to the line of fire, not straight behind the rifle. The muzzle always points down-range and the finger stays outside the trigger guard. Both elbows rest on the mat; place the left elbow as close to under the rifle as you can, so the bones and the sling carry the rifle\'s weight. Set the butt into the shoulder and rest the cheek lightly on the stock without straining the neck. Let the whole body relax and sink into the mat. Breathe out, aim in the natural pause, squeeze smoothly and follow through, then take the finger off the trigger.' },
      mistakes: { zh: '左手肘離步槍太遠，只能靠肌肉撐；身體正對在步槍後方，頸部扭著；肩膀聳起；擊發後馬上抬頭。', en: 'The left elbow far out to the side so muscle has to hold the rifle; lying straight behind the rifle with a twisted neck; hunched shoulders; lifting the head straight after the shot.' },
      practice: { zh: '不用槍：趴在墊上、雙肘撐起胸口，保持 1 分鐘 × 3 組，練習肩頸放鬆；用槍只在教練指導下進行。', en: 'Without a gun: lie on a mat propped on both elbows for 1 minute × 3 sets and practise relaxing the shoulders and neck; train with a rifle only under a coach.' },
      use: { zh: '臥姿是最穩的姿勢，初學者常從這裡學起；它也是 50 米步槍三姿的第二個姿勢。', en: 'Prone is the steadiest position, so beginners often start here; it is also the second position in 50 m rifle three positions.' },
      bars: [['穩定', 'Steadiness', 95], ['放鬆', 'Relaxation', 90], ['專注', 'Focus', 90], ['肩頸柔軟度', 'Shoulder & neck mobility', 78]] },

    { id: 'shotgun', n: 6, zh: '霰彈槍舉槍與擺動', py: 'Shotgun Mount', en: 'Shotgun Mount and Swing',
      type: { zh: '飛靶 · 多向 / 雙向', en: 'Clay target · trap / skeet' }, muscles: { zh: '腿、髖部轉動、肩膀', en: 'Legs, hip rotation, shoulder' },
      equip: { zh: '霰彈槍（由教練提供）、護目鏡、耳罩', en: 'Shotgun (from the coach), eye and ear protection' }, dose: { zh: '3 組 × 10 次空槍舉槍（教練許可）', en: '3 sets × 10 empty-gun mounts (with the coach\'s OK)' },
      tags: { zh: ['槍去找臉', '用髖部擺動'], en: ['The gun comes to the face', 'Swing from the hips'] },
      note: { zh: '眼睛先找靶 · 臉頰再到肩 · 繼續擺', en: 'EYES ON THE CLAY · CHEEK, SHOULDER · SWING THROUGH' },
      how: { zh: '站在射擊位置，雙腳約與肩同寬，重心略在前腳，膝蓋放鬆。槍口始終朝向靶飛出的方向，手指在扳機護弓外。雙向飛靶要從低槍姿勢開始，槍托放低在腰側；多向飛靶的選手大多先舉好槍再喊靶。喊「Pull」後，眼睛先找到靶，再把槍舉到臉頰、抵進肩窩——槍去找臉，不是臉去找槍。用髖部帶動整個上身跟著靶擺動，手臂和槍一起轉，槍口跟上靶後擊發，並且繼續擺動（隨動）。之後槍口仍朝靶區，手指離開扳機。',
        en: 'Stand at the station with the feet about shoulder-width apart, the weight a little on the front foot and the knees soft. The muzzle always points where the targets fly and the finger stays outside the trigger guard. In skeet you start with the gun low, butt down at your side; in trap most shooters mount the gun before calling. Call "pull", find the target with your eyes first, then bring the gun up to the cheek and into the shoulder — the gun comes to the face, not the face to the gun. Swing the whole upper body from the hips with the target, arms and gun moving as one; as the muzzle moves through the target, fire and keep swinging (the follow-through). Then keep the muzzle down-range and take the finger off the trigger.' },
      mistakes: { zh: '低頭去找槍托；只用手臂揮槍而不轉髖；看到靶就停下來擊發（停槍）；擊發後立刻停止擺動；喊靶前手指就在扳機上。', en: 'Dropping the head to meet the stock; swinging with the arms instead of turning from the hips; stopping the gun to shoot; stopping the swing as soon as the shot goes; a finger on the trigger before the call.' },
      practice: { zh: '在教練許可下，用確認已清空的槍或練習用槍，對著牆角的直線做「舉槍 — 沿線擺動」10 次 × 3 組。', en: 'With the coach\'s OK and a checked-empty or dummy gun, practise "mount — swing along the line" where a wall meets the ceiling, 10 times × 3 sets.' },
      use: { zh: '多向和雙向飛靶的每一發都靠一致的舉槍和流暢的擺動。', en: 'Every shot in trap and skeet relies on a consistent mount and a smooth swing.' },
      bars: [['手眼協調', 'Hand-eye', 92], ['時機', 'Timing', 90], ['髖部轉動', 'Hip turn', 86], ['一致性', 'Consistency', 90]] }
  ];

  w.SHOOTING = { LIST: LIST, makeClip: makeClip, TARGET_X: TARGET_X, GRIP: GRIP, WARN: WARN };
})(window);
