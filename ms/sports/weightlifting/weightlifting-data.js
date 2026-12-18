/* Olympic weightlifting — 8 lessons: start position, pull, overhead squat, snatch,
 * front squat, clean, split jerk, clean & jerk.
 * Side view, absolute positions (hip x/y, foot targets, arms worked out from where the bar is), so the feet sit on
 * the platform and the hands stay on the bar. Our own wording of widely taught weightlifting technique; the
 * competition facts in the page guide follow the IWF rules.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  var sin = function (a) { return Math.sin(a * D2R); }, cos = function (a) { return Math.cos(a * D2R); };

  var FX = 200, GA = 210;          // ankle x for the lifts, ankle height on the platform
  var MF = FX + 5;                 // mid-foot: the bar's line of travel
  var PLATE = 22;                  // plate radius (45 cm plate)
  var FLOORBAR = 192;              // bar height with the plates resting on the platform
  // how long the straight arm looks from the side: the clean grip is about shoulder-width (full length); the snatch grip
  // is wide (hands ~42 cm out from the middle, ~24 units out from the shoulder), so the arms look shorter: √(57.9² − 24²)
  var CLEAN = 57.9, SNATCH = 52.7;

  function shoulder(hip, t) { return { x: hip.x + 58 * sin(t), y: hip.y - 58 * cos(t) }; }
  function angle(p, q) { return Math.atan2(q.x - p.x, q.y - p.y) / D2R; }
  function dist(p, q) { return Math.sqrt((q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y)); }

  // both arms from the shoulder to the bar. el = where the elbow shows from the side, relative to the shoulder (left out:
  // a straight arm). Upper arm and forearm get the length they appear to have (elbows pointing out sideways look short).
  function arms(sh, bar, el) {
    var e = el ? { x: sh.x + el.x, y: sh.y + el.y } : { x: sh.x + (bar.x - sh.x) * 30 / 58, y: sh.y + (bar.y - sh.y) * 30 / 58 };
    var lu = Math.min(1, dist(sh, e) / 30), la = Math.min(1, dist(e, bar) / 28);
    var su = angle(sh, e), sl = angle(e, bar);
    return { su: su, sl: sl, luN: lu, laN: la, fu: su, fl: sl, luF: lu, laF: la };
  }
  // legs from the shin angle s (forward of upright) and the thigh angle phi (from upright: 90 = thigh level, more = hips
  // below the knees); up = how far the heels are off the platform
  function legs(s, phi, up) {
    var ank = { x: FX + 3, y: GA - (up || 0) };
    var knee = { x: ank.x + 44 * sin(s), y: ank.y - 44 * cos(s) };
    return { hip: { x: knee.x - 44 * sin(phi), y: knee.y - 44 * cos(phi) }, knee: knee, up: up || 0 };
  }
  // the whole figure: feet together on the platform (toes stay down when the heels rise)
  function fig(hip, t, up, armKeys, extra) {
    var ft = Math.acos(Math.min(1, (up || 0) / 10)) / D2R;
    return m({ x: hip.x, y: hip.y, t: t, h: 0, fN: { x: FX + 3, y: GA - (up || 0) }, fF: { x: FX - 1, y: GA - (up || 0) }, ftN: ft, ftF: ft, kbN: 1, kbF: 1 }, armKeys, extra);
  }
  // posed from the legs and the back angle; the bar hangs (or is held) where given
  function pose(L, t, bar, el, extra) { return fig(L.hip, t, L.up, arms(shoulder(L.hip, t), bar, el), extra); }
  // posed from the bar: straight arms of apparent length R, shoulders d in front of the bar, shins at s — the hips follow
  function fromBar(bar, d, s, R) {
    var sh = { x: bar.x + d, y: bar.y - Math.sqrt(R * R - d * d) };
    var knee = { x: FX + 3 + 44 * sin(s), y: GA - 44 * cos(s) };
    var dd = dist(sh, knee), a = (58 * 58 - 44 * 44 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, 58 * 58 - a * a));
    var ux = (knee.x - sh.x) / dd, uy = (knee.y - sh.y) / dd;
    var hip = { x: sh.x + ux * a - uy * h, y: sh.y + uy * a + ux * h };      // the solution behind the bar
    if (hip.x > sh.x) hip = { x: sh.x + ux * a + uy * h, y: sh.y + uy * a - ux * h };
    var t = Math.atan2(sh.x - hip.x, hip.y - sh.y) / D2R;
    return fig(hip, t, 0, arms(sh, bar));
  }
  // bar hanging on straight arms of apparent length R from this body, a little in front of the shoulder line
  function hang(L, t, R, fwd) { var sh = shoulder(L.hip, t); return { x: sh.x + fwd, y: sh.y + Math.sqrt(R * R - fwd * fwd) }; }
  // bar locked out overhead on straight arms, over mid-foot
  function overhead(L, t, R) { var sh = shoulder(L.hip, t), dx = MF - sh.x; return { x: MF, y: sh.y - Math.sqrt(R * R - dx * dx) }; }
  // bar resting on the front of the shoulders (the rack): elbows up in front
  function rack(L, t) { var sh = shoulder(L.hip, t); return { x: sh.x + 10, y: sh.y - 5 }; }
  var RACK_EL = { x: 26, y: 6 };

  /* ---------- the shared positions ---------- */
  var TALL = legs(0.6, 0.6);                                // standing tall
  var POWER = legs(12, 21);                                 // power position: knees re-bent under the bar, trunk near upright
  var TOES = legs(2, -3, 5);                                // full extension: up on the toes, hips through
  var HALF = legs(20, 58);                                  // pulling under / half-way up
  var DEEP = legs(30, 105);                                 // receiving position: full squat, hips below the knees
  var DIP = legs(14, 17);                                   // jerk dip: knees forward, trunk upright

  function startPos(R) { return fromBar({ x: MF + 7, y: FLOORBAR }, R === SNATCH ? 8 : 6, R === SNATCH ? 14 : 16, R); }
  function kneePos(R) { return fromBar({ x: MF + 5, y: 166 }, 9, 4, R); }
  function powerPos(R) { return pose(POWER, 7, hang(POWER, 7, R, 3)); }
  function extendPos(R) { var sh = shoulder(TOES.hip, -8); return pose(TOES, -8, { x: MF + 0.5, y: sh.y + R - 5 }, { x: 4, y: (R - 5) * 0.5 }, { h: 6 }); }
  function tallHang(R) { return pose(TALL, 0, hang(TALL, 0, R, 4)); }

  // the split: front foot forward and flat, back foot back on its ball, hips straight down between them
  function split(k, bar, el, hipY, t) {       // k: 0 feet together → 1 full split
    var hip = { x: FX + 1, y: hipY }, up = 5 * k;
    return m({ x: hip.x, y: hip.y, t: t || 0, h: 0, fN: { x: FX + 3 + 32 * k, y: GA }, fF: { x: FX - 1 - 40 * k, y: GA - up },
      ftN: 90, ftF: Math.acos(up / 10) / D2R, kbN: 1, kbF: 1 }, arms(shoulder(hip, t || 0), bar, el));
  }

  /* ---------- clips ---------- */
  // bar held near the chest on bent arms: where the bar and the elbow show, relative to the shoulder
  function near(L, t, barRel, el, extra) { var sh = shoulder(L.hip, t); return pose(L, t, { x: sh.x + barRel.x, y: sh.y + barRel.y }, el, extra); }
  var UNDER1 = legs(16, 40), UNDER3 = legs(26, 85);          // on the way down under the bar
  // snatch turnover: the elbows stay high and out to the sides (short from the side) while the forearms turn over
  function snatchUnder() {
    return [{ d: 70, p: pose(UNDER1, 4, { x: MF, y: 88 }, { x: 6, y: -2 }), c: cap('手肘高、把自己拉到槓下', 'Elbows high: pull yourself under the bar') },
      { d: 60, p: pose(HALF, 10, { x: MF, y: 84 }, { x: 8, y: -3 }) },
      { d: 60, p: pose(UNDER3, 16, { x: MF, y: 82 }, { x: 6, y: -8 }) }];
  }
  // clean turnover: the elbows whip round under the bar and up in front
  function cleanUnder() {
    return [{ d: 70, p: pose(UNDER1, 4, { x: MF + 1, y: 96 }, { x: 5, y: 2 }), c: cap('手肘快速繞到槓下', 'Whip the elbows round under the bar') },
      { d: 60, p: pose(HALF, 10, { x: MF, y: 98 }, { x: 9, y: 12 }) },
      { d: 60, p: near(UNDER3, 12, { x: 11, y: -3 }, { x: 20, y: 12 }) }];
  }
  // bar lowered from the shoulders to straight arms, close to the body
  function lowerFromRack(R) {
    return [{ d: 220, p: near(TALL, 0, { x: 10, y: 12 }, { x: 8, y: 20 }) }, { d: 180, p: near(TALL, 0, { x: 9, y: 26 }, { x: 7, y: 23 }) }, { d: 450, p: tallHang(R) }];
  }
  // bar lowered from overhead (snatch grip) past the face and chest to straight arms
  function lowerFromOverhead(R) {
    return [{ d: 220, p: near(TALL, 0, { x: 8, y: -20 }, { x: 4, y: -4 }) }, { d: 150, p: near(TALL, 0, { x: 8, y: -4 }, { x: 5, y: -3 }) },
      { d: 200, p: near(TALL, 0, { x: 9, y: 10 }, { x: 2, y: 4 }) }, { d: 450, p: tallHang(R) }];
  }
  function clips(id) {
    var F = [], R;
    if (id === 'start') {
      R = CLEAN;
      F = [{ d: 900, p: tallHang(R), c: cap('雙腳與髖同寬站在槓前，槓在腳掌前半上方', 'Stand with feet hip-width, the bar over the front half of the foot') },
        { d: 700, p: startPos(R), c: cap('蹲下握槓：背平、胸挺、肩膀在槓的正上方略前', 'Squat down to the bar: flat back, chest up, shoulders just over the bar') },
        { d: 900, p: startPos(R), c: cap('鎖握（拇指被四指壓住），手臂伸直、全身收緊', 'Hook grip (thumb trapped under the fingers), arms long, whole body tight') },
        { d: 700, p: kneePos(R), c: cap('用腿推地：膝蓋後移讓出路，背部角度不變', 'Push with the legs: knees move back out of the way, back angle unchanged') },
        { d: 500, p: kneePos(R) },
        { d: 700, p: startPos(R), c: cap('沿原路放回，再練一次', 'Lower along the same path and repeat') }];
    } else if (id === 'pull') {
      R = SNATCH;
      F = [{ d: 800, p: startPos(R), c: cap('寬握起始姿勢：背平、手臂伸直', 'Wide-grip start: flat back, straight arms') },
        { d: 450, p: kneePos(R), c: cap('第一段：用腿把槓拉過膝蓋', 'First pull: the legs bring the bar past the knees') },
        { d: 220, p: powerPos(R), c: cap('膝蓋再往前送，槓貼到髖部（發力位置）', 'Knees come back under: bar at the hips (the power position)') },
        { d: 140, p: extendPos(R), c: cap('踝、膝、髖同時伸直並聳肩，手臂保持放鬆', 'Ankles, knees and hips extend together, then shrug — arms stay loose') },
        { d: 350, p: extendPos(R) },
        { d: 350, p: powerPos(R), c: cap('有控制地放下', 'Lower under control') },
        { d: 350, p: kneePos(R) }];
    } else if (id === 'ohs') {
      R = SNATCH;
      var halfO = pose(HALF, 21, overhead(HALF, 21, R));
      F = [{ d: 800, p: pose(TALL, 2, overhead(TALL, 2, R)), c: cap('寬握把槓鎖在頭頂，雙腳略寬於髖', 'Bar locked out overhead with a wide grip, feet a little wider than the hips') },
        { d: 800, p: halfO, c: cap('臀部往下坐，槓一直在腳掌中間上方', 'Sit straight down; the bar stays over mid-foot') },
        { d: 500, p: pose(DEEP, 20, overhead(DEEP, 20, R)), c: cap('蹲到底：胸挺、手臂鎖死往上撐', 'Full depth: chest up, arms locked and pushing up') },
        { d: 700, p: pose(DEEP, 20, overhead(DEEP, 20, R)) },
        { d: 800, p: halfO, c: cap('腳掌全掌發力站起', 'Drive up through the whole foot') }];
    } else if (id === 'snatch') {
      R = SNATCH;
      F = [{ d: 800, p: startPos(R), c: cap('寬握、鎖握，背平、肩在槓上方', 'Wide hook grip, flat back, shoulders over the bar') },
        { d: 420, p: kneePos(R), c: cap('用腿把槓平順拉過膝蓋', 'Legs lift the bar smoothly past the knees') },
        { d: 200, p: powerPos(R), c: cap('槓貼到髖部', 'Bar brushes the hips') },
        { d: 130, p: extendPos(R), c: cap('全身猛力伸展', 'Explode: full extension') }]
        .concat(snatchUnder(),
        [{ d: 90, p: pose(DEEP, 20, overhead(DEEP, 20, R)), c: cap('深蹲接槓，手臂一次鎖死', 'Catch in the squat with the arms locked at once') },
        { d: 600, p: pose(DEEP, 20, overhead(DEEP, 20, R)) },
        { d: 800, p: pose(HALF, 21, overhead(HALF, 21, R)), c: cap('穩住後站起', 'Steady, then stand up') },
        { d: 900, p: pose(TALL, 2, overhead(TALL, 2, R)), c: cap('站直、雙腳平行，靜止等裁判訊號', 'Stand tall, feet in line, motionless for the referees\' signal') }],
        lowerFromOverhead(R));
    } else if (id === 'frontsquat') {
      var halfR = pose(HALF, 12, rack(HALF, 12), RACK_EL);
      F = [{ d: 800, p: pose(TALL, -2, rack(TALL, -2), RACK_EL), c: cap('槓放在肩膀前方，手肘抬高向前', 'Bar on the front of the shoulders, elbows high and forward') },
        { d: 800, p: halfR, c: cap('直直往下蹲，上身保持直立', 'Squat straight down with the trunk upright') },
        { d: 500, p: pose(DEEP, 12, rack(DEEP, 12), RACK_EL), c: cap('蹲到底，手肘不要掉', 'Full depth — don\'t let the elbows drop') },
        { d: 700, p: pose(DEEP, 12, rack(DEEP, 12), RACK_EL) },
        { d: 800, p: halfR, c: cap('手肘先往上帶，站起', 'Lead with the elbows and stand up') }];
    } else if (id === 'clean' || id === 'cleanjerk') {
      R = CLEAN;
      F = [{ d: 800, p: startPos(R), c: cap('握距約與肩同寬，背平、肩在槓上方', 'Grip about shoulder-width, flat back, shoulders over the bar') },
        { d: 420, p: kneePos(R), c: cap('用腿把槓拉過膝蓋', 'Legs lift the bar past the knees') },
        { d: 200, p: powerPos(R), c: cap('槓貼到大腿上部', 'Bar brushes the upper thighs') },
        { d: 130, p: extendPos(R), c: cap('全身猛力伸展並聳肩', 'Explode: full extension and shrug') }]
        .concat(cleanUnder(),
        [{ d: 90, p: pose(DEEP, 12, rack(DEEP, 12), RACK_EL), c: cap('深蹲接槓：槓落在肩上、手肘抬高', 'Catch in the squat: bar on the shoulders, elbows high') },
        { d: 600, p: pose(DEEP, 12, rack(DEEP, 12), RACK_EL) },
        { d: 800, p: pose(HALF, 12, rack(HALF, 12), RACK_EL), c: cap('站起', 'Stand up') },
        { d: 800, p: pose(TALL, -2, rack(TALL, -2), RACK_EL), c: id === 'clean' ? cap('站直，上搏完成', 'Stand tall — the clean is done') : cap('站直，調整呼吸準備上挺', 'Stand tall and settle before the jerk') }]);
      F = F.concat(id === 'cleanjerk' ? jerk(false) : lowerFromRack(R));
    } else if (id === 'jerk') {
      F = jerk(true);
    }
    return unwrap(detail(F));
  }
  /* ---------- wrist and hand detail (owner's orders 18 Dec 2026) ----------
   * Every hand holds the bar in a hook grip (lesson 1 caption: "Hook grip (thumb trapped under the fingers)"), so the shape is 'grip'.
   * The wrist follows where the bar is: hanging at arm's length = straight (0); overhead = bent back about 55 degrees, the bar sits on
   * the heel of the palm over the wrist (assumption: standard lifting technique, not stated in the captions); in the rack = bent back
   * about 40 (assumption). The feet are already set in this file (heels up = toes down, back foot on its ball in the split). */
  function detail(F) {
    F.forEach(function (f) {
      var p = f.p, sl = ((p.sl + 540) % 360) - 180, w = 0;
      if (Math.abs(sl) > 160) w = 55; else if (sl < -90 && sl > -150) w = 40;
      f.p = m(p, { hsN: 'grip', hsF: 'grip', wN: w, wF: w });
    });
    return F;
  }
  // split jerk from the rack: dip, drive, split under the bar, bring the feet back together
  function jerk(withStart) {
    var up = { x: MF, y: shoulder({ x: FX + 1, y: 136 }, 0).y - 57.9 }, F = [];
    var stand = pose(TALL, -2, rack(TALL, -2), RACK_EL), top = pose(TALL, 0, overhead(TALL, 0, CLEAN));
    if (withStart) F.push({ d: 800, p: stand, c: cap('槓在肩上，手肘略低、全腳掌站穩', 'Bar on the shoulders, elbows a little lower, weight on the whole foot') });
    F.push({ d: 320, p: pose(DIP, 0, rack(DIP, 0), RACK_EL), c: cap('直上直下的小下蹲，上身保持垂直', 'Short dip straight down, trunk vertical') });
    F.push({ d: 150, p: near(TOES, -2, { x: 2, y: -24 }, { x: 14, y: 4 }, { h: -10 }), c: cap('雙腿猛力蹬直，把槓頂離肩膀', 'Drive hard with the legs to launch the bar off the shoulders') });
    F.push({ d: 90, p: m(split(0.5, { x: MF + 1, y: up.y + 10 }, { x: 8, y: -22 }, 126, 0), { fN: { x: FX + 19, y: GA - 5 }, fF: { x: FX - 21, y: GA - 6 }, ftN: 90, ftF: 60 }) });
    F.push({ d: 110, p: split(1, up, null, 136, 0), c: cap('前後分腿，把自己推到槓下，手臂鎖死', 'Split the feet and push yourself under the bar to locked arms') });
    F.push({ d: 700, p: split(1, up, null, 136, 0) });
    // recover: front foot back half-way first, then the back foot forward
    F.push({ d: 260, p: m(split(1, { x: MF, y: up.y - 5 }, null, 131, 0), { fN: { x: FX + 19, y: GA - 5 } }), c: cap('先收前腳，再收後腳', 'Recover: front foot back first, then the back foot') });
    F.push({ d: 240, p: m(split(1, { x: MF, y: up.y - 9 }, null, 127, 0), { fN: { x: FX + 3, y: GA } }) });
    F.push({ d: 260, p: m(split(1, { x: MF, y: up.y - 12 }, null, 124, 0), { fN: { x: FX + 3, y: GA }, fF: { x: FX - 21, y: GA - 5 }, ftF: 60 }) });
    F.push({ d: 900, p: top, c: cap('雙腳平行站直，靜止等裁判訊號', 'Feet in line, standing tall and still for the referees\' signal') });
    // the bar comes back down to the shoulders (and, after a clean & jerk, on down to straight arms)
    F.push({ d: 500, p: stand });
    if (!withStart) F = F.concat(lowerFromRack(CLEAN));
    return F;
  }
  // arm angles: each frame takes the turn nearest the frame before it, so a tween never swings an arm the long way round
  function unwrap(F) {
    ['su', 'sl', 'fu', 'fl'].forEach(function (k) {
      for (var pass = 0; pass < 2; pass++) for (var i = 0; i < F.length; i++) {
        var prev = F[(i + F.length - 1) % F.length].p[k], p = F[i].p;
        if (pass === 0 && i === 0) continue;
        while (p[k] - prev > 180) p[k] -= 360;
        while (p[k] - prev < -180) p[k] += 360;
      }
    });
    return F;
  }

  function makeClip(s, view, level, lang) {
    var F = clips(s.id), wide = s.grip === 'snatch';
    return {
      scale: 0.85, base: { x: FX, y: 124 }, cx: FX, ticks: false, labelAt: [350, 34], still: 0.45,
      trail: 'bar', frames: F,
      props: function (J, c) {
        var sc = c.scale, back = '', hud = '';
        var sx = function (x) { return FX + (x - FX) * sc; }, sy = function (y) { return 214 + (y - 214) * sc; };
        back += S.rect(sx(96), c.gy, sx(330) - sx(96), 4, '#C9A66B');                       // the platform
        back += S.line({ x: sx(MF), y: c.gy }, { x: sx(MF), y: c.gy - 200 }, '#C9C7C0', 1.3, ' stroke-dasharray="4 5"');
        var b = J.hN; J.bar = b;
        back += S.circle(b, PLATE * sc, wide ? '#E7EEF9' : '#E9E7E1', C.ink, 2.5, ' opacity=".92"') + S.circle(b, 4 * sc, C.ink);
        hud += S.text(18, 30, KT.pick('虛線＝腳掌中間（槓鈴貼著身體直上直下）', 'DASHED LINE = MID-FOOT (THE BAR TRAVELS CLOSE AND STRAIGHT)'), { size: 11, fill: '#7C8191', family: "'JetBrains Mono','Noto Sans TC',monospace" });
        return { back: back, front: '', hud: hud };
      }
    };
  }

  /* ---------- the eight lessons ---------- */
  var LIST = [
    { id: 'start', n: 1, grip: 'clean', zh: '起始姿勢與鎖握', py: 'Start Position', en: 'Start Position & Hook Grip',
      type: { zh: '基本功 · 起槓', en: 'Foundation · lift-off' }, muscles: { zh: '腿、背、握力', en: 'Legs, back, grip' },
      equip: { zh: '槓鈴、包膠槓片、舉重台', en: 'Barbell, bumper plates, platform' }, dose: { zh: '3–5 組 × 3–5 次（輕）', en: '3–5 sets × 3–5 reps (light)' },
      tags: { zh: ['每一次試舉的起點', '背平、肩在槓上方'], en: ['Where every lift begins', 'Flat back, shoulders over the bar'] },
      note: { zh: '鎖握 · 背平 · 用腿推地', en: 'HOOK GRIP · FLAT BACK · PUSH WITH THE LEGS' },
      how: { zh: '雙腳與髖同寬，槓在腳掌前半的正上方、貼近小腿。蹲下握槓：先用拇指繞住槓，再用食指和中指壓住拇指（鎖握）。臀部略高於或與膝蓋同高，背部平直、胸口挺起，肩膀在槓的正上方略前，手臂伸直。起槓時用腿推地，膝蓋往後讓路，背部角度到過膝前都不變。',
        en: 'Stand with feet hip-width and the bar over the front half of the foot, close to the shins. Squat down and take a hook grip: wrap the thumb round the bar first, then trap it under the first two fingers. Hips at or a little above knee height, back flat, chest up, shoulders just over the bar and arms straight. To lift off, push the platform away with the legs so the knees move back out of the way; the back keeps the same angle until the bar has passed the knees.' },
      mistakes: { zh: '圓背；臀部先抬起、變成用背拉；手臂彎曲用手拉；槓離小腿太遠；起槓太猛。', en: 'Rounding the back; hips shooting up first so the back does the work; bending the arms to pull; bar drifting away from the shins; yanking the bar off the floor.' },
      practice: { zh: '用木棍或空槓練起始姿勢，停 3 秒再慢慢拉到膝蓋，3 × 5。鎖握一開始會不舒服，幾週後就習慣。', en: 'Practise with a stick or empty bar: hold the start for 3 seconds, then lift slowly to the knees, 3 × 5. The hook grip is uncomfortable at first and feels normal within a few weeks.' },
      use: { zh: '抓舉和上搏都從同一個起始姿勢開始；起點錯了，後面的動作就補不回來。', en: 'The snatch and the clean both start here — if the start is wrong, nothing later in the lift can fix it.' },
      bars: [['背部張力', 'Back tightness', 90], ['腿部推蹬', 'Leg drive', 85], ['握力', 'Grip', 75], ['髖踝活動度', 'Hip & ankle mobility', 70]] },

    { id: 'pull', n: 2, grip: 'snatch', zh: '發力拉（三關節伸展）', py: 'Snatch Pull', en: 'The Pull (Triple Extension)',
      type: { zh: '基本功 · 爆發', en: 'Foundation · power' }, muscles: { zh: '臀腿、斜方肌、小腿', en: 'Glutes and legs, traps, calves' },
      equip: { zh: '槓鈴、包膠槓片', en: 'Barbell, bumper plates' }, dose: { zh: '3–5 組 × 2–4 次', en: '3–5 sets × 2–4 reps' },
      tags: { zh: ['力量來自腿和髖', '手臂只是繩子'], en: ['Power comes from the legs and hips', 'The arms are just ropes'] },
      note: { zh: '過膝 · 貼髖 · 踝膝髖一起伸直', en: 'PAST THE KNEES · TO THE HIPS · EXTEND ALL THREE JOINTS' },
      how: { zh: '從起始姿勢用腿把槓平順拉過膝蓋（第一段）。槓過膝後，膝蓋再往前送到槓的下方，上身接近直立，槓貼到髖部——這是發力位置。接著腳踝、膝蓋、髖部同時用力伸直並聳肩（第二段），槓貼著身體往上飛。手臂全程放鬆伸直，到完全伸展後才彎。',
        en: 'From the start, the legs bring the bar smoothly past the knees (the first pull). Once it clears them, the knees come back under the bar and the trunk rises towards upright with the bar at the hips — the power position. Then the ankles, knees and hips extend together, finished with a shrug (the second pull), and the bar flies up close to the body. The arms stay long and relaxed and bend only after full extension.' },
      mistakes: { zh: '太早彎手臂；還沒到髖部就急著發力；槓離身體太遠、往前甩；只踮腳沒有伸髖；第一段拉太快。', en: 'Bending the arms early; exploding before the bar reaches the hips; letting the bar swing out in front; rising on the toes without finishing the hips; rushing the first pull.' },
      practice: { zh: '先練「從髖部發力」：站直把槓放在髖部，稍微屈膝後猛力伸展聳肩，3 × 3；再從膝上、最後從地面開始。', en: 'Learn it from the top down: bar at the hips, a small knee bend, then extend and shrug, 3 × 3; then from above the knee, and finally from the floor.' },
      use: { zh: '這一拉決定槓能飛多高。抓舉和上搏的差別只在握距和接槓位置。', en: 'The pull decides how high the bar flies. The snatch and the clean differ only in grip width and where the bar is caught.' },
      bars: [['伸髖爆發力', 'Hip extension power', 92], ['腿部推蹬', 'Leg drive', 88], ['斜方肌', 'Traps', 75], ['時機', 'Timing', 85]] },

    { id: 'ohs', n: 3, grip: 'snatch', zh: '過頭深蹲', py: 'Overhead Squat', en: 'Overhead Squat',
      type: { zh: '基本功 · 抓舉接槓', en: 'Foundation · snatch catch' }, muscles: { zh: '腿、核心、肩膀穩定', en: 'Legs, core, shoulder stability' },
      equip: { zh: '木棍或空槓', en: 'Stick or empty bar' }, dose: { zh: '3–4 組 × 3–5 次', en: '3–4 sets × 3–5 reps' },
      tags: { zh: ['抓舉的接槓姿勢', '活動度的試金石'], en: ['Where the snatch is caught', 'The mobility test'] },
      note: { zh: '手臂鎖死 · 槓在腳掌上方 · 蹲到底', en: 'ARMS LOCKED · BAR OVER MID-FOOT · FULL DEPTH' },
      how: { zh: '寬握把槓鎖在頭頂正上方（略在耳後），手臂伸直、用力往上撐。雙腳略寬於髖、腳尖稍外開。臀部直直往下坐到底，膝蓋朝腳尖方向，上身盡量直立，槓始終在腳掌中間的上方。站起時全腳掌發力，手臂保持鎖死。',
        en: 'Hold the bar locked out overhead with a wide grip, just behind the ears, arms straight and actively pushing up. Feet a little wider than the hips, toes turned slightly out. Sit straight down to full depth with the knees tracking over the toes and the trunk as upright as you can, keeping the bar over the middle of the foot. Drive up through the whole foot with the arms still locked.' },
      mistakes: { zh: '手臂彎曲或沒有往上撐；槓往前掉；腳跟離地；膝蓋內夾；蹲不到底。', en: 'Soft or passive arms; the bar drifting forward; heels lifting; knees caving in; cutting the depth short.' },
      practice: { zh: '用木棍每天練 2 × 10，蹲到底停 2–3 秒。腳踝或肩膀太緊時，先墊高腳跟或加寬握距。', en: 'Use a stick daily, 2 × 10, pausing 2–3 seconds at the bottom. If ankles or shoulders are tight, raise the heels slightly or widen the grip.' },
      use: { zh: '抓舉就是把槓接在這個姿勢。這裡穩，抓舉才敢蹲低接槓。', en: 'The snatch is caught in exactly this position — being strong here is what lets you drop under the bar with confidence.' },
      bars: [['肩膀穩定', 'Shoulder stability', 90], ['核心', 'Core', 82], ['腿部力量', 'Leg strength', 80], ['活動度', 'Mobility', 92]] },

    { id: 'snatch', n: 4, grip: 'snatch', zh: '抓舉', py: 'Snatch', en: 'Snatch',
      type: { zh: '比賽動作 · 第一項', en: 'Competition lift 1' }, muscles: { zh: '全身爆發力', en: 'Whole-body power' },
      equip: { zh: '槓鈴、包膠槓片、舉重台', en: 'Barbell, bumper plates, platform' }, dose: { zh: '5–8 組 × 1–3 次', en: '5–8 sets × 1–3 reps' },
      tags: { zh: ['一個動作從地面舉到頭頂', '最快、最講技術'], en: ['Floor to overhead in one movement', 'The fastest, most technical lift'] },
      note: { zh: '貼身 · 伸展到底 · 拉到槓下 · 一次鎖死', en: 'CLOSE · FINISH THE PULL · PULL UNDER · LOCK AT ONCE' },
      how: { zh: '寬握、鎖握，從起始姿勢用腿把槓拉過膝蓋，槓貼到髖部時全身猛力伸展。槓往上飛的瞬間，手肘抬高，把自己快速拉到槓下，在深蹲姿勢用伸直的手臂接住槓。穩住後站直，雙腳平行、全身靜止，等裁判給放槓訊號。',
        en: 'With a wide hook grip, the legs lift the bar past the knees; as it reaches the hips, extend explosively. While the bar is rising, lift the elbows and pull yourself fast under it, catching it on straight arms in the squat. Steady it, stand up, bring the feet in line and stay motionless until the referees signal you to lower the bar.' },
      mistakes: { zh: '接槓時手臂彎曲再推直（比賽判失敗）；槓離身體太遠；沒伸展完就往下鑽；腳往後跳；起槓太快。', en: 'Catching with bent arms and pressing out (a no-lift in competition); bar looping away from the body; diving under before finishing the pull; jumping backwards; ripping the bar off the floor.' },
      practice: { zh: '順序：過頭深蹲 → 髖部高位抓舉 → 膝上抓舉 → 地面抓舉，先用木棍或空槓。每次只做 1–3 下，求快求準。', en: 'Progression: overhead squat → snatch from the hips → from above the knee → from the floor, with a stick or empty bar first. Keep sets to 1–3 reps: speed and precision, not fatigue.' },
      use: { zh: '奧運舉重的第一項。它訓練爆發力、速度、協調與活動度，許多運動項目都用它做體能訓練。', en: 'The first of the two Olympic lifts. It builds power, speed, coordination and mobility, and many sports use it in training.' },
      bars: [['爆發力', 'Power', 95], ['速度', 'Speed', 92], ['技術', 'Technique', 95], ['活動度', 'Mobility', 88]] },

    { id: 'frontsquat', n: 5, grip: 'clean', zh: '前蹲舉', py: 'Front Squat', en: 'Front Squat',
      type: { zh: '基本功 · 上搏接槓', en: 'Foundation · clean catch' }, muscles: { zh: '股四頭肌、臀、上背', en: 'Quads, glutes, upper back' },
      equip: { zh: '槓鈴、蹲舉架', en: 'Barbell, squat rack' }, dose: { zh: '3–5 組 × 2–5 次', en: '3–5 sets × 2–5 reps' },
      tags: { zh: ['上搏的接槓姿勢', '手肘抬高、上身直立'], en: ['Where the clean is caught', 'Elbows high, trunk upright'] },
      note: { zh: '槓在肩上 · 手肘高 · 直上直下', en: 'BAR ON THE SHOULDERS · ELBOWS HIGH · STRAIGHT DOWN AND UP' },
      how: { zh: '槓放在肩膀前方、貼近喉嚨，由肩膀承重而不是手。手肘抬高向前，上臂接近水平，手指輕輕扣住槓。雙腳略寬於髖，直直往下蹲到底，上身保持直立；站起時先想「手肘往上」，全腳掌發力。',
        en: 'Rest the bar on the front of the shoulders close to the throat — the shoulders carry it, not the hands. Lift the elbows high in front so the upper arms are near level, fingers hooked loosely round the bar. Feet a little wider than the hips; squat straight down to full depth with the trunk upright, and come up thinking "elbows up", driving through the whole foot.' },
      mistakes: { zh: '手肘下掉、槓往前滾；上身前傾；用手腕硬撐槓；腳跟離地；蹲不到底。', en: 'Elbows dropping so the bar rolls forward; leaning forward; holding the bar up with the wrists; heels lifting; shallow depth.' },
      practice: { zh: '手腕或肩膀太緊時，先只用兩三根手指扣槓。空槓 3 × 5，蹲到底停 2 秒。', en: 'If wrists or shoulders are tight, hook just two or three fingers round the bar. Empty bar 3 × 5 with a 2-second pause at the bottom.' },
      use: { zh: '上搏之後就是從這個姿勢站起來；前蹲舉越強，上搏越輕鬆。', en: 'Every clean ends by standing up from this position — the stronger the front squat, the easier the clean.' },
      bars: [['股四頭肌', 'Quadriceps', 92], ['上背', 'Upper back', 80], ['核心', 'Core', 85], ['活動度', 'Mobility', 80]] },

    { id: 'clean', n: 6, grip: 'clean', zh: '上搏', py: 'Clean', en: 'Clean',
      type: { zh: '比賽動作 · 挺舉前半', en: 'Competition · C&J part 1' }, muscles: { zh: '全身爆發力', en: 'Whole-body power' },
      equip: { zh: '槓鈴、包膠槓片、舉重台', en: 'Barbell, bumper plates, platform' }, dose: { zh: '5–8 組 × 1–3 次', en: '5–8 sets × 1–3 reps' },
      tags: { zh: ['從地面一次舉到肩上', '手肘要快'], en: ['Floor to the shoulders in one movement', 'Fast elbows'] },
      note: { zh: '貼身 · 伸展到底 · 手肘快繞 · 肩膀接槓', en: 'CLOSE · FINISH THE PULL · FAST ELBOWS · CATCH ON THE SHOULDERS' },
      how: { zh: '握距約與肩同寬、鎖握。用腿把槓拉過膝蓋，槓貼到大腿上部時全身猛力伸展並聳肩。接著手肘快速繞到槓的下方，把自己拉到槓下，在深蹲姿勢讓槓落在肩膀前方、手肘抬高。穩住後站直。',
        en: 'Take a hook grip about shoulder-width. The legs lift the bar past the knees; as it reaches the upper thighs, extend explosively and shrug. Then whip the elbows round under the bar and pull yourself beneath it, catching it on the front of the shoulders in the squat with the elbows high. Steady it and stand up.' },
      mistakes: { zh: '手肘太慢、槓撞到鎖骨；接槓時手肘碰到膝蓋或大腿（比賽判失敗）；用手臂把槓硬拉上來；槓離身體太遠；沒蹲下去接。', en: 'Slow elbows so the bar crashes onto the collarbones; elbows touching the knees or thighs in the catch (a no-lift in competition); muscling the bar up with the arms; bar swinging away; not dropping under it.' },
      practice: { zh: '順序：前蹲舉 → 髖部高位上搏 → 膝上上搏 → 地面上搏。每次 1–3 下。', en: 'Progression: front squat → clean from the hips → from above the knee → from the floor, 1–3 reps at a time.' },
      use: { zh: '上搏是挺舉的前半，也是許多運動員訓練爆發力的主要動作。', en: 'The clean is the first half of the clean & jerk and a staple power exercise for athletes in many sports.' },
      bars: [['爆發力', 'Power', 95], ['腿部力量', 'Leg strength', 90], ['技術', 'Technique', 88], ['手肘速度', 'Elbow speed', 85]] },

    { id: 'jerk', n: 7, grip: 'clean', zh: '分腿上挺', py: 'Split Jerk', en: 'Split Jerk',
      type: { zh: '比賽動作 · 挺舉後半', en: 'Competition · C&J part 2' }, muscles: { zh: '腿部推蹬、肩、三頭肌', en: 'Leg drive, shoulders, triceps' },
      equip: { zh: '槓鈴、蹲舉架或挺舉架', en: 'Barbell, squat rack or jerk blocks' }, dose: { zh: '5–8 組 × 1–3 次', en: '5–8 sets × 1–3 reps' },
      tags: { zh: ['用腿把槓送上頭頂', '把自己推到槓下'], en: ['The legs send the bar overhead', 'Push yourself under the bar'] },
      note: { zh: '直下直上 · 分腿 · 手臂鎖死 · 先收前腳', en: 'STRAIGHT DIP AND DRIVE · SPLIT · LOCK OUT · FRONT FOOT BACK FIRST' },
      how: { zh: '槓在肩上、全腳掌站穩。上身保持垂直，做一個短而直的下蹲，立刻用雙腿猛力往上蹬，把槓頂離肩膀。槓往上的瞬間，雙腳前後分開，把自己推到槓下，手臂一次鎖死：前腳全掌著地、小腿垂直，後腳用前腳掌著地、膝蓋微彎。站穩後先收前腳半步，再收後腳，雙腳平行站直。',
        en: 'With the bar on the shoulders and your weight on the whole foot, dip a short way straight down with the trunk vertical, then drive up hard with the legs to launch the bar off the shoulders. As it rises, split the feet front and back and push yourself under the bar to locked arms: front foot flat with the shin upright, back foot on its ball with the knee slightly bent. Then bring the front foot back half a step, the back foot forward, and stand tall with the feet in line.' },
      mistakes: { zh: '下蹲時上身前傾，槓往前飛；用手臂推而不是用腿蹬；手臂沒有一次鎖死（推舉判失敗）；分腿太窄或後腿伸直；先收後腳。', en: 'Leaning forward in the dip so the bar goes forward; pressing with the arms instead of driving with the legs; not locking out at once (a press-out is a no-lift); a short split or a straight back leg; recovering the back foot first.' },
      practice: { zh: '先練分腿落地：不拿槓，從站姿跳成分腿，3 × 5，每次落在同一個位置。再用空槓從架上練上挺。', en: 'Drill the footwork first: without a bar, jump from standing into the split, 3 × 5, landing in the same spot each time. Then jerk an empty bar from the rack.' },
      use: { zh: '上挺是把最大重量舉過頭頂的方法，也是挺舉成敗的關鍵。', en: 'The jerk is how the heaviest weights get overhead, and it decides the clean & jerk.' },
      bars: [['腿部爆發力', 'Leg drive', 92], ['肩膀穩定', 'Shoulder stability', 85], ['時機', 'Timing', 90], ['腳步', 'Footwork', 85]] },

    { id: 'cleanjerk', n: 8, grip: 'clean', zh: '挺舉', py: 'Clean & Jerk', en: 'Clean & Jerk',
      type: { zh: '比賽動作 · 第二項', en: 'Competition lift 2' }, muscles: { zh: '全身力量與爆發力', en: 'Whole-body strength and power' },
      equip: { zh: '槓鈴、包膠槓片、舉重台', en: 'Barbell, bumper plates, platform' }, dose: { zh: '5–8 組 × 1–2 次', en: '5–8 sets × 1–2 reps' },
      tags: { zh: ['兩段式：先到肩、再過頭', '舉得最重的動作'], en: ['Two parts: to the shoulders, then overhead', 'The heaviest lift'] },
      note: { zh: '上搏 · 站直調息 · 上挺 · 靜止', en: 'CLEAN · STAND AND SETTLE · JERK · HOLD STILL' },
      how: { zh: '先做上搏：把槓從地面一次舉到肩上並站直。調整握距和呼吸，手肘稍微放低。再做上挺：短而直的下蹲、猛力上蹬、分腿把自己推到槓下、手臂鎖死。收腳站直，雙腳平行、全身靜止，等裁判訊號才放槓。',
        en: 'First the clean: lift the bar from the floor to the shoulders in one movement and stand up. Settle your grip and breathing and let the elbows come a little lower. Then the jerk: a short straight dip, a hard drive, split and push yourself under the bar to locked arms. Recover the feet, stand tall with the feet in line and stay motionless until the referees signal you to lower the bar.' },
      mistakes: { zh: '上搏站起後太急著上挺；上挺前槓沒放穩在肩上；上挺時手臂彎曲再推直；收腳前就放槓。', en: 'Rushing the jerk straight after standing up; not settling the bar on the shoulders first; pressing out the jerk; lowering the bar before the feet are in line.' },
      practice: { zh: '上搏和上挺先分開練熟，再接起來：1 次上搏 + 1 次上挺為一組，5–8 組。', en: 'Learn the clean and the jerk separately, then join them: one clean plus one jerk is a set, 5–8 sets.' },
      use: { zh: '奧運舉重的第二項。抓舉最好成績加挺舉最好成績就是總和，決定名次。', en: 'The second Olympic lift. Your best snatch plus your best clean & jerk make the total that decides the ranking.' },
      bars: [['力量', 'Strength', 95], ['爆發力', 'Power', 92], ['技術', 'Technique', 88], ['專注', 'Composure', 85]] }
  ];

  w.WEIGHTLIFTING = { LIST: LIST, makeClip: makeClip };
})(window);
