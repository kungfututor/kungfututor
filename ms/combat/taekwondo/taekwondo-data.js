/* Taekwondo basics — 10 techniques of Olympic-style sparring (kyorugi, World Taekwondo rules):
 * fighting stance, body punch, front kick, roundhouse (bandal), cut kick, side kick, back kick,
 * axe kick, head roundhouse and spinning hook kick. Side view; the grey figure (kt-partner.js) is
 * the opponent. Our own wording of widely taught taekwondo fundamentals. Points are World Taekwondo's
 * from 1 January 2026 (turning kicks score double their base: 4 to the body, 6 to the head).
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, KP = w.KTPartner;
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function cap(zh, en) { return { zh: zh, en: en }; }

  var X0 = 140;
  // fighting stance: side-on, feet a long step apart on one line, both knees soft, on the balls of the feet;
  // hands carried lower than in boxing (the lead hand guards the body, the rear hand the chin)
  var LEGS = { x: X0, t: 0, h: 2, fN: { x: 26, y: 85 }, fF: { x: -26, y: 85 }, ftN: 80, ftF: 70, kbN: 1, kbF: 1 };
  var GUARD = { su: 42, sl: 150, fu: 30, fl: 172 };
  var BASE = m(KP.base, { hit: 0, oa1: 40, oa2: 150, ob1: 30, ob2: 170, ola: 14, olb: 4, ol: 18, wy: 0, wyh: 0.4, fyN: 0, fyF: 0, face: 1 });   // (every frame carries these keys, or it borrows the next frame's: without face the spin snapped round at once)   // the opponent in the same stance
  function P() { return m.apply(null, [BASE, LEGS, GUARD].concat([].slice.call(arguments))); }
  var OX = 226;                                                    // kicking distance (opponent's hips)

  var CLIPS = {
    stance: { hit: null, frames: [
      { d: 700, p: P({ ox: 268 }), c: cap('側身站，兩腳前後一大步、在同一直線上', 'Stand side-on, feet a long step apart on one line') },
      { d: 300, p: P({ x: X0 + 2, h: 6, fN: { x: 26, y: 84 }, fF: { x: -26, y: 84 }, ftN: 70, ftF: 60, ox: 268 }), e: 'out' },
      { d: 300, p: P({ ox: 268 }), e: 'in', c: cap('用前腳掌輕輕彈跳，隨時可以出腳', 'Bounce lightly on the balls of the feet, ready to kick') },
      { d: 300, p: P({ x: X0 + 2, h: 6, fN: { x: 26, y: 84 }, fF: { x: -26, y: 84 }, ftN: 70, ftF: 60, ox: 268 }), e: 'out' },
      { d: 800, p: P({ ox: 268 }), c: cap('前手護身體，後手護下巴', 'Lead hand guards the body, rear hand the chin') }
    ] },
    punch: { hit: 'hF', trail: 'hF', frames: [
      { d: 700, p: P({ ox: 212 }), c: cap('近距離站架', 'Stance at close range') },
      { d: 150, p: P({ ox: 212 }), e: 'in' },
      { d: 300, p: P({ x: X0 + 6, t: 10, fu: 66, fl: 66, fF: { x: -22, y: 84 }, ftF: 40, ox: 212, ot: -6, hit: 1 }), e: 'out', c: cap('轉髖，後手直拳打在對方護甲上', 'Turn the hips and drive the rear fist straight into the chest protector') },
      { d: 500, p: P({ ox: 214 }), c: cap('收回站架（只可打身體，不可打頭）', 'Back to stance (punches score to the body only — never the head)') }
    ] },
    front: { hit: 'tF', trail: 'aF', frames: [
      { d: 700, p: P({ ox: OX }), c: cap('站架', 'Stance') },
      { d: 220, p: P({ t: -6, fF: { x: 24, y: 30 }, ftF: 120, ftN: 60, ox: OX }), c: cap('後腿提膝到腰高，膝蓋指向對方', 'Lift the rear knee to waist height, pointing at the target') },
      { d: 200, p: P({ t: -16, fF: { x: 82, y: -4 }, ftF: 150, ftN: 60, ox: OX, ot: -8, hit: 1 }), e: 'out', c: cap('小腿彈出，用前腳掌踢中身體', 'Snap the lower leg out and strike with the ball of the foot') },
      { d: 220, p: P({ t: -6, fF: { x: 24, y: 30 }, ftF: 120, ox: OX + 4 }), c: cap('原路收回提膝', 'Snap it back to the chamber') },
      { d: 500, p: P({ ox: OX + 4 }), c: cap('落腳回到站架', 'Set it down in your stance') }
    ] },
    bandal: { hit: 'aF', trail: 'aF', frames: [
      { d: 700, p: P({ ox: OX }), c: cap('站架', 'Stance') },
      { d: 170, p: P({ t: -8, fF: { x: 12, y: 40 }, ftF: 60, ftN: 50, wy: 60, wyh: 1, fyN: 60, ox: OX }), c: cap('前腳轉開，後腿提膝', 'Turn the lead foot out and bring the rear knee up') },
      { d: 150, p: P({ t: -30, h: 16, fF: { x: 80, y: 0 }, ftF: 110, ftN: 50, fu: -10, fl: 20, wy: 90, wyh: 1, fyN: 90, ox: OX, ot: -7, hit: 1 }), e: 'out', c: cap('轉髖，用腳背快速踢中護甲側面', 'Turn the hip over and whip the instep into the side of the chest protector') },
      { d: 200, p: P({ t: -10, fF: { x: 16, y: 40 }, ftF: 60, wy: 60, wyh: 1, fyN: 60, ox: OX + 4 }), c: cap('收腿', 'Recoil the leg') },
      { d: 500, p: P({ ox: OX + 4 }), c: cap('回到站架', 'Back to stance') }
    ] },
    cut: { hit: 'aN', trail: 'aN', frames: [
      { d: 450, p: P({ ox: OX - 8 }), c: cap('站架，對方準備上前', 'Stance; the opponent is about to come in') },
      { d: 450, p: P({ x: X0 - 4, fN: { x: 30, y: 85 }, fF: { x: -22, y: 85 }, ox: OX - 8 }) },   // (weight eases back without sinking: in 3D a low, wide stretch here made the body pop up as the foot left)
      { d: 200, p: P({ t: -8, fN: { x: 34, y: 36 }, ftN: 125, ox: OX - 8 }), c: cap('前腳提膝', 'Lift the lead knee') },
      { d: 220, p: P({ t: -22, fN: { x: 84, y: 14 }, ftN: 176, ox: OX, ot: -10, hit: 1 }), e: 'out', c: cap('用整個腳底把對方推停', 'Stop them with the whole sole of the foot') },
      { d: 220, p: P({ t: -8, fN: { x: 34, y: 36 }, ftN: 125, ox: OX + 14 }), c: cap('收回', 'Pull it back') },
      { d: 500, p: P({ ox: OX + 14 }), c: cap('距離拉開，回到站架', 'Distance restored — back to stance') }
    ] },
    side: { hit: 'aN', trail: 'aN', frames: [
      { d: 700, p: P({ ox: OX }), c: cap('站架', 'Stance') },
      { d: 220, p: P({ t: -14, fN: { x: 30, y: 34 }, ftN: 110, ftF: 40, wy: -60, wyh: 1, fyF: -60, ox: OX }), c: cap('前腳提膝收到胸前，支撐腳轉開', 'Fold the lead knee up to the chest; the standing foot turns away') },
      { d: 220, p: P({ t: -42, h: 10, fN: { x: 88, y: 2 }, ftN: 168, ftF: 30, su: 70, sl: 120, wy: -90, wyh: 1, fyF: -90, ox: OX, ot: -12, hit: 1 }), e: 'out', c: cap('腳刀與腳跟直線踹出，身體、腿、頭成一直線', 'Thrust out heel-first along a straight line — head, hips and foot in one line') },
      { d: 220, p: P({ t: -14, fN: { x: 30, y: 34 }, ftN: 110, wy: -60, wyh: 1, fyF: -60, ox: OX + 10 }), c: cap('收回提膝', 'Re-chamber') },
      { d: 500, p: P({ ox: OX + 10 }), c: cap('落回站架', 'Back to stance') }
    ] },
    back: { hit: 'aF', trail: 'aF', frames: [
      { d: 700, p: P({ ox: OX }), c: cap('站架', 'Stance') },
      { d: 200, p: P({ x: X0 + 22, fN: { x: 4, y: 85 }, fF: { x: -44.4, y: 77.3 }, ftF: 40, ox: OX }) },   // weight onto the lead foot first, both feet still down
      { d: 180, p: P({ fF: { x: -20, y: 60 }, ftF: 60, ox: OX }) },
      { d: 280, p: P({ face: -1, t: 10, fN: { x: -26, y: 85 }, fF: { x: 6, y: 58 }, ftN: 70, ftF: 60, ox: OX }), c: cap('以前腳為軸轉身，後腳離地跟著轉，眼睛從肩上看', 'Spin on the lead foot — the rear foot leaves the floor and turns with you; look over the shoulder') },
      { d: 200, p: P({ face: -1, t: 18, fN: { x: -22, y: 85 }, ftN: 70, fF: { x: -20, y: 34 }, ftF: 60, ox: OX }), c: cap('後腿提膝', 'Chamber the kicking knee') },
      { d: 220, p: P({ face: -1, t: 34, fN: { x: -18, y: 85 }, ftN: 70, fF: { x: -86, y: -8 }, ftF: 2, ox: OX, ot: -12, hit: 1 }), e: 'out', c: cap('腳跟直線向後踹中護甲（轉身踢身體 4 分）', 'Drive the heel straight back into the chest protector (a turning body kick: 4 points)') },
      { d: 240, p: P({ face: -1, t: 18, fN: { x: -22, y: 85 }, ftN: 70, fF: { x: -20, y: 34 }, ftF: 60, ox: OX + 12 }), c: cap('收腿', 'Recoil the leg') },
      { d: 320, p: P({ fN: { x: 26, y: 85 }, fF: { x: -55, y: 70 }, ftF: 60, ftN: 70, ox: OX + 12 }), c: cap('腳不落地，繼續轉回正面', 'Keep the foot up and turn back to face them') },
      { d: 220, p: P({ x: X0 + 22, fN: { x: 4, y: 85 }, fF: { x: -48, y: 85 }, ftF: 70, ox: OX + 12 }), c: cap('後腳放回原位', 'Set the rear foot down behind you') },
      { d: 300, p: P({ ox: OX + 12 }), c: cap('重心移回中間，回到站架', 'Settle the weight back between the feet, in your stance') },
      { d: 400, p: P({ ox: OX + 12 }) }
    ] },
    axe: { hit: 'aF', trail: 'aF', frames: [
      { d: 700, p: P({ ox: OX - 6 }), c: cap('站架', 'Stance') },
      { d: 150, p: P({ t: -10, fF: { x: 60, y: 60 }, ftF: 120, ftN: 70, ox: OX - 6 }) },   // the straight leg swings up on an arc (not folded in past the hip)
      { d: 180, p: P({ t: -18, fF: { x: 84, y: 4 }, ftF: 140, ftN: 70, ox: OX - 6 }) },
      { d: 200, p: P({ t: -32, fF: { x: 30, y: -80 }, ftF: 160, ftN: 70, ox: OX - 6 }), c: cap('後腿伸直往上抬過頭', 'Swing the straight rear leg up higher than the head') },
      { d: 200, p: P({ t: -32, h: 6, fF: { x: 70, y: -48 }, ftF: 150, ox: OX - 12, ot: -4, oh: 14, hit: 1 }), e: 'out', c: cap('腳跟往下劈在對方頭部（頭部 3 分）', 'Chop the heel down onto the head (head kick: 3 points)') },
      { d: 220, p: P({ t: -4, fF: { x: 40, y: 60 }, ftF: 90, ox: OX - 2 }), c: cap('順勢落到前面', 'Let it land in front') },
      { d: 600, p: P({ ox: OX + 34, x: X0 + 36, fN: { x: -10, y: 85 }, fF: { x: 26, y: 85 } }), c: cap('換成另一邊的站架', 'You end in the opposite stance') }
    ] },
    head: { hit: 'aF', trail: 'aF', frames: [
      { d: 700, p: P({ ox: OX }), c: cap('站架', 'Stance') },
      { d: 180, p: P({ t: -10, fF: { x: 14, y: 30 }, ftF: 70, ftN: 40, wy: 60, wyh: 1, fyN: 60, ox: OX }), c: cap('前腳轉開，膝蓋抬高', 'Pivot the lead foot and bring the knee up high') },
      { d: 170, p: P({ t: -46, h: 26, fF: { x: 66, y: -52 }, ftF: 120, ftN: 40, fu: 20, fl: 60, wy: 90, wyh: 1, fyN: 90, ox: OX, ot: -4, oh: -18, hit: 1 }), e: 'out', c: cap('轉髖，腳背踢中頭部護具（頭部 3 分）', 'Turn the hip over and land the instep on the headgear (head kick: 3 points)') },
      { d: 220, p: P({ t: -12, fF: { x: 16, y: 34 }, ftF: 60, wy: 60, wyh: 1, fyN: 60, ox: OX + 4 }), c: cap('收腿', 'Recoil') },
      { d: 500, p: P({ ox: OX + 4 }), c: cap('回到站架，雙手保持', 'Back to stance, hands still up') }
    ] },
    hook: { hit: 'aF', trail: 'aF', frames: [
      { d: 700, p: P({ ox: OX }), c: cap('站架', 'Stance') },
      { d: 200, p: P({ x: X0 + 22, fN: { x: 4, y: 85 }, fF: { x: -44.4, y: 77.3 }, ftF: 40, ox: OX }) },   // weight onto the lead foot first, both feet still down
      { d: 160, p: P({ fF: { x: -20, y: 60 }, ftF: 60, ox: OX }) },
      { d: 260, p: P({ face: -1, t: 10, fN: { x: -26, y: 85 }, fF: { x: 6, y: 58 }, ftN: 70, ftF: 60, ox: OX }), c: cap('以前腳為軸快速轉身，後腳離地', 'Spin fast on the lead foot, the rear foot leaving the floor') },
      { d: 200, p: P({ face: -1, t: 30, fN: { x: -22, y: 85 }, ftN: 70, fF: { x: -60, y: -40 }, ftF: 10, ox: OX }), c: cap('腿伸直往後上方甩出', 'Swing the straightening leg up and round behind you') },
      { d: 180, p: P({ face: -1, t: 48, fN: { x: -18, y: 85 }, ftN: 70, fF: { x: -76, y: -52 }, ftF: -20, ox: OX, ot: 4, oh: 20, hit: 1 }), e: 'out', c: cap('腳跟勾中頭部（轉身踢頭 6 分）', 'Hook the heel across the head (turning head kick: 6 points)') },
      { d: 240, p: P({ face: -1, t: 16, fN: { x: -22, y: 85 }, ftN: 70, fF: { x: -16, y: 40 }, ftF: 60, ox: OX + 10 }), c: cap('收腿', 'Recoil the leg') },
      { d: 320, p: P({ fN: { x: 26, y: 85 }, fF: { x: -55, y: 70 }, ftF: 60, ftN: 70, ox: OX + 10 }), c: cap('腳不落地，繼續轉回正面', 'Keep the foot up and turn back to face them') },
      { d: 220, p: P({ x: X0 + 22, fN: { x: 4, y: 85 }, fF: { x: -48, y: 85 }, ftF: 70, ox: OX + 10 }), c: cap('後腳放回原位', 'Set the rear foot down behind you') },
      { d: 300, p: P({ ox: OX + 10 }), c: cap('重心移回中間，回到站架', 'Settle the weight back between the feet, in your stance') },
      { d: 400, p: P({ ox: OX + 10 }) }
    ] }
  };

  // hand shape and wrist per key frame (18 Dec 2026): setHands(id, {frame: {hsN, hsF, wN, wF}}) - a value holds until the next one given
  function setHands(id, spec) { var cur = {}; CLIPS[id].frames.forEach(function (fr, i) { var s = spec[i]; if (s) for (var k in s) cur[k] = s[k]; fr.p = m(fr.p, cur); }); }
  function wrap(a) { while (a > 180) a -= 360; while (a <= -180) a += 360; return a; }
  var FISTS = { hsN: 'fist', hsF: 'fist' }, CUP = { hsN: 'claw', hsF: 'claw' }, OPEN = { hsN: 'open', hsF: 'open' };
  // sparring hands are closed fists in every move
  Object.keys(CLIPS).forEach(function (id) { setHands(id, { 0: FISTS }); });


  // 3D only (the drawing ignores them): wy turns chest and hips (wyh 1 = the hips right over) and fyN / fyF pivot the
  // standing foot with them — the side kick turns away from its kicking (near) side, the roundhouses towards it
  // one-legged moments: the hips move over the standing foot so the figure never tips over (see KTFigure.balanceClip)
  ['front', 'bandal', 'cut', 'side', 'back', 'axe', 'head', 'hook'].forEach(function (k) { w.KTFigure.balanceClip(CLIPS[k].frames, { base: { x: X0 } }); });

  // (after the balancing above, so the hips do not move under the lifted foot) The kicking foot leaves the floor straight up
  // and comes back straight down: where a frame takes it from the floor into the
  // air (or back), a short moment with that foot just lifted over its own spot goes in between, so it never skims the floor.
  var KICKFOOT = { front: 'fF', bandal: 'fF', cut: 'fN', side: 'fN', axe: 'fF', head: 'fF', back: 'fF', hook: 'fF' };
  Object.keys(KICKFOOT).forEach(function (id) {
    var F = CLIPS[id].frames, k = KICKFOOT[id], out = [];
    F.forEach(function (fr, i) {
      var nx = F[(i + 1) % F.length], a = fr.p[k], b = nx.p[k];
      out.push(fr);
      if (!a || !b || i === F.length - 1) return;
      var up = a.y >= 80 && b.y < 75, down = a.y < 75 && b.y >= 80;
      if (!up && !down) return;
      var base = up ? fr.p : nx.p, f = base[k], q = {}; q[k] = { x: f.x, y: f.y - 14 };   // (the stance it leaves or lands in, with that foot raised over its spot)
      // (160 ms: the 3D moves the weight across on to the standing leg while the foot comes off the floor — any quicker and the
      //  hips snap sideways)
      out.push({ d: 160, p: m(base, q) });
    });
    CLIPS[id].frames = out;
  });

  // The spinning kicks: from the turn back on, the back foot comes down over — and lands exactly on — the spot it started
  // from (the balancing above shifts the hips a little and would otherwise carry the foot along)
  ['back', 'hook'].forEach(function (id) {
    var F = CLIPS[id].frames, last = F[F.length - 1].p, home = last.x + last.fF.x, after = false;
    F.forEach(function (f) {
      if ((f.p.face || 1) < 0) { after = true; return; }
      if (after && f.p.fF.y >= 66) f.p = m(f.p, { fF: { x: home - f.p.x, y: f.p.fF.y } });
    });
  });

  function makeClip(s, view, level, lang) {
    var src = CLIPS[s.id], pace = level < 1 ? 1.8 : 1;
    return {
      scale: 0.88, base: { x: X0 }, cx: X0, ticks: false, labelAt: [350, 28], still: 0.5,
      trail: src.trail || null,
      frames: src.frames.map(function (f) { return { d: Math.round(f.d * pace), p: f.p, e: f.e, c: f.c }; }),
      props: function (J, c) {
        var o = KP.draw(J, c, { cx: X0 }), fr = '', hud = '';
        if (src.hit && c.pose.hit > 0.15) {
          fr += KP.hit(J[src.hit], c.pose.hit);
          if (c.pose.hit > 0.6) hud += S.text(18, 30, (KT.pick('得分：', 'SCORES: ')) + KT.t(s.points), { size: 12, fill: C.red, family: "'JetBrains Mono','Noto Sans TC',monospace" });
        }
        return { back: o.svg, front: fr, hud: hud };
      }
    };
  }

  function T(zh, en) { return { zh: zh, en: en }; }
  var LIST = [
    { id: 'stance', n: 1, zh: '對練站架', py: 'Gyeorugi Junbi', en: 'Fighting Stance', limb: 'base',
      type: T('基本', 'Foundation'), contact: T('—', '—'), target: T('—', '—'), points: T('—', '—'),
      tags: T(['所有技術的起點', '側身 · 彈跳'], ['Where every technique starts', 'Side-on · bouncing']),
      ability: T('平衡與移動', 'Balance and movement'),
      note: T('側身 · 前腳掌 · 輕輕彈跳', 'SIDE-ON · BALLS OF THE FEET · LIGHT BOUNCE'),
      how: T('身體側向對方，兩腳前後約一大步、在同一直線上，兩膝微彎，重心平均、落在前腳掌上。保持輕輕彈跳的節奏，讓任何一腳都能立刻踢出。前手放低護身體，後手護下巴。眼睛看對方的胸口，餘光留意對方的腳。',
        'Turn side-on to your opponent with the feet a long step apart on one line, knees soft, weight even and on the balls of the feet. Keep a light bouncing rhythm so either leg can kick at once. Carry the lead hand low to guard the body and the rear hand by the chin. Look at their chest and keep their feet in your side vision.'),
      mistakes: T('腳跟踩死在地上（出腳慢）；兩腳站得太開或太窄；身體正面朝向對方（目標太大）；雙手垂下。', 'Flat-footed heels (slow kicks); feet too wide or too narrow; facing square on (a bigger target); hands hanging down.'),
      practice: T('原地彈跳 3 × 1 分鐘，聽口令換邊站架；再加上前後滑步。', 'Bounce on the spot for 3 × 1 minute, switching stance on a call; then add forward and back slides.'),
      use: T('對練站架讓你隨時準備進攻和閃避，奧運跆拳道選手整場都保持這個節奏。', 'The fighting stance keeps you ready to attack and evade — Olympic fighters hold this rhythm the whole bout.'),
      bars: [['平衡', 'Balance', 88], ['腳步', 'Footwork', 92], ['節奏', 'Rhythm', 85], ['放鬆', 'Relaxation', 75]] },

    { id: 'punch', n: 2, zh: '身體直拳', py: 'Momtong Jireugi', en: 'Body Punch', limb: 'fist',
      type: T('拳', 'Punch'), contact: T('拳面（後手）', 'Knuckles, rear hand'), target: T('護甲（軀幹）', 'Chest protector (trunk)'), points: T('1 分', '1 point'),
      tags: T(['只能打身體', '近距離得分'], ['Body only', 'Close-range point']),
      ability: T('轉體發力', 'Rotational power'),
      note: T('轉髖 · 直線打 · 只打護甲', 'TURN THE HIPS · STRAIGHT LINE · CHEST PROTECTOR ONLY'),
      how: T('在近距離，後腳跟轉起、轉髖轉肩，後手握緊拳沿直線打在對方的護甲上，另一手保持護頭。打完立刻收回或接踢腿。跆拳道比賽只准用拳打軀幹，打頭會被罰。',
        'At close range, turn the back heel, hips and shoulders and drive the rear fist straight into their chest protector while the other hand guards your head. Pull it back at once or follow with a kick. In taekwondo competition punches may only hit the trunk; punching the head is a foul.'),
      mistakes: T('打向頭部（犯規）；只用手臂；打完身體停在前面；前手掉下來。', 'Aiming at the head (a foul); arm-only punching; leaving your weight out front; dropping the lead hand.'),
      practice: T('對護甲或沙袋打 3 組 × 10 拳，每拳後接一個中段踢。', '3 × 10 punches on a protector or bag, each followed by a roundhouse kick.'),
      use: T('拳要夠力才會得分（現在的電子護甲也能感應拳），常用來在近距離推開對方、製造踢腿的空間。', 'A punch has to land with real force to score (electronic protectors now sense punches too); it is often used up close to make space for a kick.'),
      bars: [['轉體', 'Rotation', 88], ['時機', 'Timing', 80], ['距離感', 'Distance', 78], ['防守', 'Defence', 72]] },

    { id: 'front', n: 3, zh: '前踢', py: 'Ap Chagi', en: 'Front Kick', limb: 'foot',
      type: T('踢', 'Kick'), contact: T('前腳掌', 'Ball of the foot'), target: T('護甲（軀幹）', 'Chest protector (trunk)'), points: T('2 分（身體）', '2 points (body)'),
      tags: T(['最基本的腿法', '提膝、彈出、收回'], ['The most basic kick', 'Chamber, snap, recoil']),
      ability: T('提膝與彈腿', 'Chamber and snap'),
      note: T('先提膝 · 彈出 · 原路收回', 'KNEE UP FIRST · SNAP · SAME WAY BACK'),
      how: T('後腿膝蓋提到腰高、指向目標，接著小腿快速往前彈出，腳趾往上翹，用前腳掌踢中。踢完沿原路把小腿收回提膝，再落地回到站架。',
        'Lift the rear knee to waist height, pointing at the target, then snap the lower leg forward with the toes pulled back and strike with the ball of the foot. Snap it back to the chamber along the same line and set it down in your stance.'),
      mistakes: T('不提膝直接甩腿；腳趾沒翹起來（傷腳趾）；踢完不收回；身體往後倒太多。', 'Swinging the leg without chambering; toes not pulled back (they get hurt); not recoiling; leaning far back.'),
      practice: T('扶牆慢速練「提膝 → 彈出 → 收回 → 落地」每腳 10 次，再對踢靶練。', 'Holding a wall, slowly practise chamber → snap → recoil → set down, 10 per leg, then on a pad.'),
      use: T('前踢是所有腿法的基礎，在比賽裡也用來阻止對方衝進來。', 'The front kick underpins every other kick, and in a bout it stops an opponent rushing in.'),
      bars: [['提膝', 'Chamber', 88], ['彈腿速度', 'Snap', 85], ['平衡', 'Balance', 80], ['柔軟度', 'Flexibility', 70]] },

    { id: 'bandal', n: 4, zh: '橫踢（中段）', py: 'Bandal Chagi', en: 'Roundhouse Kick (Bandal)', limb: 'foot',
      type: T('踢', 'Kick'), contact: T('腳背', 'Instep'), target: T('護甲側面', 'Side of the chest protector'), points: T('2 分', '2 points'),
      tags: T(['比賽最常用的腿法', '快、短、連續'], ['The most-used kick in competition', 'Fast, short, repeatable']),
      ability: T('速度與轉髖', 'Speed and hip turn'),
      note: T('轉前腳 · 提膝 · 轉髖 · 腳背', 'PIVOT · KNEE UP · TURN THE HIP · INSTEP'),
      how: T('前腳腳跟往前轉、腳尖轉開，後腿提膝往前，同時轉髖讓膝蓋橫過來，小腿快速彈出，用腳背踢中護甲側面。動作比泰拳中段踢更小、更快，踢完立刻收回，可以連續踢。',
        'Turn the lead heel forward so the toes point away, bring the rear knee up and across as the hip turns over, and snap the lower leg out to land the instep on the side of the chest protector. It is smaller and faster than a Muay Thai roundhouse; recoil at once and it can be thrown again and again.'),
      mistakes: T('前腳不轉（傷膝、踢不到）；用腳尖或腳趾踢；動作太大太慢；踢完不收腿被對方反擊。', 'Not pivoting the lead foot (strains the knee, falls short); kicking with the toes; a big slow swing; leaving the leg out so you get countered.'),
      practice: T('踢靶連續橫踢 3 組 × 20 下，左右換邊；再練「前腳橫踢 + 後腳橫踢」的雙飛踢。', 'Continuous roundhouse kicks on a pad, 3 × 20, both sides; then the double kick: lead-leg then rear-leg roundhouse.'),
      use: T('橫踢（Bandal）是奧運跆拳道得分最多的技術，打到電子護甲就有 2 分。', 'The bandal is the top-scoring technique in Olympic taekwondo — 2 points whenever it lands on the electronic protector.'),
      bars: [['速度', 'Speed', 92], ['轉髖', 'Hip turn', 85], ['連續性', 'Repetition', 82], ['平衡', 'Balance', 80]] },

    { id: 'cut', n: 5, zh: '前腳推踢', py: 'Cut Kick (Mireo Chagi)', en: 'Cut Kick (Push Kick)', limb: 'foot',
      type: T('踢', 'Kick'), contact: T('整個腳底', 'Whole sole of the foot'), target: T('護甲正面', 'Front of the chest protector'), points: T('2 分（有力踢中時）', '2 points (if it lands with force)'),
      tags: T(['用前腳擋住對方', '控制距離'], ['Blocks the opponent with the lead leg', 'Controls distance']),
      ability: T('距離控制', 'Distance control'),
      note: T('前腳提膝 · 腳底推 · 上身後仰', 'LEAD KNEE UP · PUSH WITH THE SOLE · LEAN BACK'),
      how: T('看到對方準備上前，重心先放到後腳，前腳提膝，接著把腿伸直，用整個腳底推在對方護甲正面，把對方擋停。上身稍微往後，雙手保持。推完收腿回到站架。',
        'As the opponent gets ready to come in, settle onto the back leg, lift the lead knee and straighten the leg into the front of their chest protector with the whole sole, stopping them. Lean back slightly and keep the hands in place. Pull the leg back into your stance.'),
      mistakes: T('只把腳伸出去不推；太慢，被對方先踢到；推完站不穩。', 'Reaching with the foot instead of pushing; too late, so they kick first; losing balance afterwards.'),
      practice: T('夥伴拿護甲慢慢走過來，你練習在對方踏步時推踢，每邊 10 次。', 'A partner walks in slowly with a protector; push-kick as they step, 10 each side.'),
      use: T('推踢（cut kick）是現代比賽很重要的技術，用來打斷對方進攻、控制距離，有力踢中時也能得分。', 'The cut kick is a key modern competition technique for breaking up attacks and controlling distance — and it scores when it lands with force.'),
      bars: [['距離控制', 'Distance control', 92], ['時機', 'Timing', 88], ['單腳平衡', 'One-leg balance', 82], ['髖部推送', 'Hip drive', 78]] },

    { id: 'side', n: 6, zh: '側踢', py: 'Yeop Chagi', en: 'Side Kick', limb: 'foot',
      type: T('踢', 'Kick'), contact: T('腳刀、腳跟', 'Heel and blade of the foot'), target: T('護甲（軀幹）', 'Chest protector (trunk)'), points: T('2 分', '2 points'),
      tags: T(['最有力量的直線腿', '身體成一直線'], ['The most powerful straight kick', 'Body in one line']),
      ability: T('直線發力', 'Straight-line power'),
      note: T('提膝到胸 · 支撐腳轉開 · 腳跟踹出', 'KNEE TO CHEST · STANDING FOOT TURNS · HEEL OUT'),
      how: T('前腳提膝收到胸前，支撐腳轉到腳跟朝向對方，接著把腿沿直線踹出，用腳跟和腳刀踢中目標。上身往後傾，讓頭、髖和腳成一直線。踢完收回提膝再落地。',
        'Fold the lead knee up to your chest and turn the standing foot until its heel points at the opponent, then thrust the leg out along a straight line and strike with the heel and blade of the foot. Lean the upper body back so head, hips and foot form one line. Re-chamber before setting the foot down.'),
      mistakes: T('支撐腳沒轉（踢不直、傷膝）；用腳尖踢；上身彎腰；踢完腿直接掉下來。', 'Not turning the standing foot (the kick goes crooked and strains the knee); kicking with the toes; bending at the waist; letting the leg drop afterwards.'),
      practice: T('扶椅背慢速側踢每腳 10 次，停在伸直的位置 2 秒；再對沙袋練。', 'Slow side kicks holding a chair back, 10 per leg, holding the extended position for 2 seconds; then on the bag.'),
      use: T('側踢力量大、距離遠，也很適合用來阻擋對方衝進來。', 'The side kick is powerful and long, and good for stopping an opponent rushing in.'),
      bars: [['直線發力', 'Straight-line power', 90], ['支撐腳轉動', 'Pivot', 85], ['平衡', 'Balance', 85], ['柔軟度', 'Flexibility', 78]] },

    { id: 'back', n: 7, zh: '後踢', py: 'Dwit Chagi', en: 'Back Kick', limb: 'foot',
      type: T('轉身踢', 'Turning kick'), contact: T('腳跟', 'Heel'), target: T('護甲（軀幹）', 'Chest protector (trunk)'), points: T('4 分（轉身踢身體）', '4 points (turning body kick)'),
      tags: T(['反擊衝進來的對手', '轉身踢身體 4 分'], ['Counters a charging opponent', 'Turning body kick: 4 points']),
      ability: T('轉身與準確度', 'Spin and accuracy'),
      note: T('轉身 · 從肩上看 · 腳跟直線向後', 'SPIN · LOOK OVER THE SHOULDER · HEEL STRAIGHT BACK'),
      how: T('以前腳為軸轉身，直到背對對方，眼睛從肩膀上方看著目標。後腿提膝，接著腳跟沿直線往後踹出，腳尖朝下。踢完收腿，繼續轉回原來的站架。',
        'Spin on the lead foot until your back faces the opponent, looking at the target over your shoulder. Chamber the kicking knee, then drive the heel straight back with the toes pointing down. Recoil and keep turning back into your stance.'),
      mistakes: T('轉身時沒看目標（踢偏）；腿往旁邊甩成弧線；轉太多或太少；落地站不穩被反擊。', 'Not looking at the target as you turn (it misses); swinging the leg round in an arc; over- or under-rotating; landing off balance and getting countered.'),
      practice: T('慢速分解：轉身 → 看 → 提膝 → 踹出，每邊 10 次；再對踢靶練。', 'Slow breakdown: turn → look → chamber → thrust, 10 each side; then on a pad.'),
      use: T('後踢最適合在對方衝進來時反擊，轉身踢中身體可得 4 分。', 'The back kick is the classic counter to an opponent charging in, and as a turning body kick it scores 4 points.'),
      bars: [['轉身', 'Spin', 90], ['準確度', 'Accuracy', 88], ['時機', 'Timing', 90], ['平衡', 'Balance', 82]] },

    { id: 'axe', n: 8, zh: '下劈踢', py: 'Naeryeo Chagi', en: 'Axe Kick', limb: 'foot',
      type: T('踢', 'Kick'), contact: T('腳跟或腳底', 'Heel or sole'), target: T('頭部護具', 'Headgear'), points: T('3 分（頭部）', '3 points (head)'),
      tags: T(['從上往下的頭部攻擊', '需要好的柔軟度'], ['A head attack from above', 'Needs good flexibility']),
      ability: T('柔軟度與控制', 'Flexibility and control'),
      note: T('腿伸直往上 · 腳跟往下劈', 'STRAIGHT LEG UP · HEEL CHOPS DOWN'),
      how: T('把伸直的後腿往上抬，高過對方的頭，接著用腳跟或腳底往下劈在對方頭部護具上。上身保持挺直，雙手保持護頭。踢完腿落到前面，變成另一邊的站架。',
        'Swing the straight rear leg up higher than the opponent\'s head, then chop down with the heel or sole onto their headgear. Keep the upper body upright and the hands up. The leg lands in front, leaving you in the opposite stance.'),
      mistakes: T('柔軟度不夠硬抬（拉傷）；腿彎曲抬不高；身體往後倒；落地太重失去平衡。', 'Forcing it without the flexibility (strains); a bent leg that cannot get high; falling back; landing heavily and losing balance.'),
      practice: T('先做腿部伸展，再扶牆慢速向上擺腿每腳 10 次，最後對高靶練。', 'Stretch the legs first, then slow straight-leg swings holding a wall, 10 per leg, and finally on a high pad.'),
      use: T('下劈踢從對方視線上方落下，難以防守，踢中頭部得 3 分。', 'The axe kick drops from above the opponent\'s line of sight and is hard to block; a clean hit to the head scores 3 points.'),
      bars: [['柔軟度', 'Flexibility', 95], ['控制', 'Control', 85], ['平衡', 'Balance', 82], ['時機', 'Timing', 78]] },

    { id: 'head', n: 9, zh: '橫踢（頭部）', py: 'Eolgul Dollyo Chagi', en: 'Head Roundhouse Kick', limb: 'foot',
      type: T('踢', 'Kick'), contact: T('腳背', 'Instep'), target: T('頭部護具', 'Headgear'), points: T('3 分（頭部）', '3 points (head)'),
      tags: T(['最常見的頭部得分', '膝蓋要抬高'], ['The most common head score', 'Get the knee high']),
      ability: T('柔軟度與轉髖', 'Flexibility and hip turn'),
      note: T('前腳轉開 · 膝蓋抬高 · 轉髖到頂', 'PIVOT · KNEE HIGH · TURN THE HIP ALL THE WAY'),
      how: T('動作和中段橫踢一樣，但前腳要轉得更多，膝蓋先抬到胸口以上，上身往後讓髖部完全轉過去，再把小腿彈出，用腳背踢中頭部護具。雙手保持護頭，踢完立刻收腿。',
        'It is the body roundhouse thrown higher: pivot the lead foot further, bring the knee up above chest height, lean back so the hip turns right over, then snap the lower leg out to land the instep on the headgear. Keep the hands up and recoil at once.'),
      mistakes: T('膝蓋沒抬高就甩腿（踢不到頭）；前腳不轉；身體往後倒太多看不到目標；手放下來。', 'Swinging before the knee is high (it never reaches the head); not pivoting; falling back so far you lose sight of the target; dropping the hands.'),
      practice: T('先練中段橫踢，再慢慢提高到頭部高度；對高踢靶每腳 3 組 × 10 下。', 'Master the body kick first, then raise it gradually to head height; 3 × 10 per leg on a high pad.'),
      use: T('頭部橫踢是奧運比賽最常見的頭部得分技術，踢中得 3 分。', 'The head roundhouse is the most common head-scoring technique in Olympic bouts — 3 points.'),
      bars: [['柔軟度', 'Flexibility', 92], ['轉髖', 'Hip turn', 88], ['速度', 'Speed', 85], ['平衡', 'Balance', 82]] },

    { id: 'hook', n: 10, zh: '後旋踢', py: 'Dwi Huryeo Chagi', en: 'Spinning Hook Kick', limb: 'foot',
      type: T('轉身踢', 'Turning kick'), contact: T('腳跟', 'Heel'), target: T('頭部護具', 'Headgear'), points: T('6 分（轉身踢頭部）', '6 points (turning head kick)'),
      tags: T(['分數最高的技術', '轉身 + 頭部'], ['The highest-scoring technique', 'Spin + head']),
      ability: T('轉身、柔軟度與控制', 'Spin, flexibility and control'),
      note: T('快速轉身 · 腿往後上甩 · 腳跟勾頭', 'FAST SPIN · LEG SWINGS UP BEHIND · HEEL HOOKS THE HEAD'),
      how: T('以前腳為軸快速轉身，眼睛從肩上找到目標，後腿伸直往後上方甩起，在腿經過對方頭部時用腳跟往回勾。上身前傾平衡，踢完收腿、轉回站架。',
        'Spin fast on the lead foot and find the target over your shoulder, swing the straightening rear leg up and round behind you, and hook the heel back across the opponent\'s head as the leg passes. Lean the upper body forward to balance, then recoil and turn back into your stance.'),
      mistakes: T('轉身太慢（對方早就看到）；轉身時沒看目標；柔軟度不夠勉強抬腿；落地站不穩。', 'A slow spin they can see coming; not looking as you turn; forcing the height without the flexibility; landing off balance.'),
      practice: T('先練後踢的轉身，再對高靶慢速練後旋踢每邊 10 次，熟練後才加速度。', 'Learn the back-kick spin first, then slow spinning hook kicks on a high pad, 10 each side, adding speed only when it is clean.'),
      use: T('後旋踢是比賽中分數最高的技術：2026 年起轉身踢頭部得 6 分，常常能一腳逆轉比賽。', 'The spinning hook kick is the highest-scoring technique in a bout: from 2026 a turning kick to the head scores 6 points — often enough to turn a match around.'),
      bars: [['轉身', 'Spin', 92], ['柔軟度', 'Flexibility', 90], ['控制', 'Control', 88], ['平衡', 'Balance', 85]] }
  ];

  w.TAEKWONDO = { LIST: LIST, makeClip: makeClip };
})(window);
