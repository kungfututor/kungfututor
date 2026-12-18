/* Fencing basics — 10 fundamentals of Olympic fencing (FIE rules): en garde, advance, retreat, lunge,
 * parry 4 and riposte, parry 6 and riposte, disengage, beat attack, flèche and the sabre head cut.
 * Side view; the grey figure (kt-partner.js) is the opponent, both holding a blade. Our own wording of
 * widely taught fencing fundamentals. Right-handed fencer: weapon hand and front foot are both the right.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, KP = w.KTPartner, D2R = Math.PI / 180;
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function cap(zh, en) { return { zh: zh, en: en }; }
  function tipOf(h, deg, len) { return { x: h.x + len * Math.sin(deg * D2R), y: h.y + len * Math.cos(deg * D2R) }; }

  var X0 = 96, BLADE = 90, OX = 300;                  // the blade is about 90 cm long (lesson units ≈ cm)
  // en garde: side-on, front foot pointing at the opponent, back foot at a right angle, knees bent over the toes;
  // weapon arm forward with the elbow bent about a hand's width from the body, back arm raised behind for balance
  var LEGS = { x: X0, t: 0, h: 0, fN: { x: 38, y: 72 }, fF: { x: -30, y: 72 }, ftN: 90, ftF: 90, kbN: 1, kbF: 1 };
  var GUARD = { su: 32, sl: 78, fu: -50, fl: -165, bk: 98 };
  var BASE = m(KP.base, { hit: 0, ox: OX, ot: 0, oa1: 32, oa2: 78, ob1: -50, ob2: -165, ola: 26, olb: 0, ol: 22, obk: 98 });
  function P() { return m.apply(null, [BASE, LEGS, GUARD].concat([].slice.call(arguments))); }
  // the lunge: front shin upright, front thigh nearly level, back leg straight, back arm swept down behind
  // (front thigh about 74° from down with the shin upright: foot at (42, 56); back leg straight at about 50° behind: foot at (-68, 56)
  //  — both feet the same height; the hips travel 38 so the back foot keeps its spot and only the front foot moves)
  var LUNGE = { x: X0 + 38, t: 8, fN: { x: 42, y: 56 }, fF: { x: -67, y: 56 }, ftN: 90, ftF: 90, su: 86, sl: 88, bk: 92, fu: -95, fl: -92, obk: 80 };
  // the opponent lunging at you (their arm, legs and blade)
  var OLUNGE = { ox: OX - 40, ot: 8, oa1: 86, oa2: 88, ola: 70, olb: 2, ol: 48, ob1: -95, ob2: -92, obk: 92 };

  var CLIPS = {
    guard: { hit: null, frames: [
      { d: 900, p: P(), c: cap('前腳指向對手，後腳橫向成直角，兩膝彎曲', 'Front foot points at the opponent, back foot at a right angle, both knees bent') },
      { d: 600, p: P({ su: 30, sl: 74 }), c: cap('持劍手在前，手肘離身體約一個手掌寬', 'Weapon arm forward, elbow about a hand\'s width from the body') },
      { d: 900, p: P(), c: cap('後手舉起在後方保持平衡（佩劍則放在腰間）', 'Back arm raised behind for balance (in sabre it rests on the hip)') }
    ] },
    advance: { hit: null, frames: [
      { d: 600, p: P(), c: cap('預備姿勢', 'En garde') },
      { d: 110, p: P({ x: X0, fN: { x: 38, y: 58 }, fF: { x: -30, y: 72 } }) },
      { d: 130, p: P({ x: X0 + 11, fN: { x: 49, y: 58 }, fF: { x: -41, y: 72 } }) },
      { d: 150, p: P({ x: X0 + 11, fN: { x: 49, y: 72 }, fF: { x: -41, y: 72 } }), c: cap('前腳先往前一小步，腳跟先著地', 'The front foot steps first, landing heel first') },
      { d: 110, p: P({ x: X0 + 11, fN: { x: 49, y: 72 }, fF: { x: -41, y: 58 } }) },
      { d: 130, p: P({ x: X0 + 22, fN: { x: 38, y: 72 }, fF: { x: -30, y: 58 } }) },
      { d: 150, p: P({ x: X0 + 22, fN: { x: 38, y: 72 }, fF: { x: -30, y: 72 } }), c: cap('後腳跟上同樣距離，回到預備姿勢', 'The back foot follows the same distance — back in en garde') },
      { d: 500, p: P({ x: X0 + 22 }) },
      { d: 110, p: P({ x: X0 + 22, fN: { x: 38, y: 72 }, fF: { x: -30, y: 58 } }) },
      { d: 130, p: P({ x: X0 + 11, fN: { x: 49, y: 72 }, fF: { x: -41, y: 58 } }) },
      { d: 150, p: P({ x: X0 + 11, fN: { x: 49, y: 72 }, fF: { x: -41, y: 72 } }), c: cap('再後退一步回到原位：後腳先', 'Retreat once to get back: back foot first') },
      { d: 110, p: P({ x: X0 + 11, fN: { x: 49, y: 58 }, fF: { x: -41, y: 72 } }) },
      { d: 130, p: P({ x: X0, fN: { x: 38, y: 58 }, fF: { x: -30, y: 72 } }) },
      { d: 400, p: P({ x: X0, fN: { x: 38, y: 72 }, fF: { x: -30, y: 72 } }) }
    ] },
    retreat: { hit: null, frames: [
      { d: 600, p: P(), c: cap('預備姿勢', 'En garde') },
      { d: 110, p: P({ x: X0, fN: { x: 38, y: 72 }, fF: { x: -30, y: 58 } }) },
      { d: 130, p: P({ x: X0 - 11, fN: { x: 49, y: 72 }, fF: { x: -41, y: 58 } }) },
      { d: 150, p: P({ x: X0 - 11, fN: { x: 49, y: 72 }, fF: { x: -41, y: 72 } }), c: cap('後腳先往後一步', 'The back foot moves back first') },
      { d: 110, p: P({ x: X0 - 11, fN: { x: 49, y: 58 }, fF: { x: -41, y: 72 } }) },
      { d: 130, p: P({ x: X0 - 22, fN: { x: 38, y: 58 }, fF: { x: -30, y: 72 } }) },
      { d: 150, p: P({ x: X0 - 22, fN: { x: 38, y: 72 }, fF: { x: -30, y: 72 } }), c: cap('前腳跟著後退，兩腳距離不變', 'The front foot follows — the distance between the feet never changes') },
      { d: 500, p: P({ x: X0 - 22 }) },
      { d: 110, p: P({ x: X0 - 22, fN: { x: 38, y: 58 }, fF: { x: -30, y: 72 } }) },
      { d: 130, p: P({ x: X0 - 11, fN: { x: 49, y: 58 }, fF: { x: -41, y: 72 } }) },
      { d: 150, p: P({ x: X0 - 11, fN: { x: 49, y: 72 }, fF: { x: -41, y: 72 } }), c: cap('再前進一步回到原位：前腳先', 'Advance once to get back: front foot first') },
      { d: 110, p: P({ x: X0 - 11, fN: { x: 49, y: 72 }, fF: { x: -41, y: 58 } }) },
      { d: 130, p: P({ x: X0, fN: { x: 38, y: 72 }, fF: { x: -30, y: 58 } }) },
      { d: 400, p: P({ x: X0, fN: { x: 38, y: 72 }, fF: { x: -30, y: 72 } }) }
    ] },
    lunge: { hit: 'tip', frames: [
      { d: 600, p: P(), c: cap('預備姿勢', 'En garde') },
      { d: 200, p: P({ su: 86, sl: 88, bk: 92 }), c: cap('手臂先伸直，劍尖指向目標', 'Extend the arm first — the point leads') },
      { d: 300, p: P(LUNGE, { hit: 1, ot: -4 }), e: 'out', c: cap('前腳踢出，後腿蹬直，後手往後放下', 'Kick the front foot out, drive the back leg straight, drop the back arm') },
      { d: 300, p: P(LUNGE), c: cap('劍尖刺中，劍身微彎', 'The point lands and the blade bends slightly') },
      { d: 360, p: P({ x: X0 + 10 }), c: cap('後腿彎曲把身體拉回', 'Bend the back knee and pull yourself back') },
      { d: 600, p: P(), c: cap('回到預備姿勢', 'Back to en garde') }
    ] },
    parry4: { hit: 'tip', hit2: 'mid', frames: [
      { d: 600, p: P(), c: cap('預備姿勢', 'En garde') },
      { d: 320, p: P(OLUNGE, { obk: 94 }), c: cap('對手弓步刺向你的胸口', 'The opponent lunges at your chest') },
      { d: 180, p: P(OLUNGE, { su: 38, sl: 62, bk: 128, obk: 112, parry: 1 }), e: 'out', c: cap('第四擋：劍往內側（左邊）一撥，用劍身根部擋開', 'Parry 4: move the blade across to the inside (your left) and knock theirs aside with the strong part of the blade') },
      { d: 240, p: P(OLUNGE, { su: 84, sl: 86, bk: 94, obk: 116, hit: 1 }), e: 'out', c: cap('立刻還擊，直刺對方胸口', 'Riposte at once — straight to their chest') },
      { d: 400, p: P({ ox: OX }), c: cap('對手退回，你回到預備姿勢', 'They recover; you return to en garde') },
      { d: 400, p: P() }
    ] },
    parry6: { hit: 'tip', hit2: 'mid', frames: [
      { d: 600, p: P(), c: cap('預備姿勢', 'En garde') },
      { d: 320, p: P(OLUNGE, { obk: 100 }), c: cap('對手從外側上方刺來', 'The opponent attacks high on the outside') },
      { d: 180, p: P(OLUNGE, { su: 36, sl: 96, bk: 116, obk: 76, parry: 1 }), e: 'out', c: cap('第六擋：手往外（右邊）微移、劍尖朝上，把對手的劍擋到外側', 'Parry 6: shift the hand slightly out (to your right), point up, and push their blade outside') },
      { d: 240, p: P(OLUNGE, { su: 84, sl: 86, bk: 94, obk: 74, hit: 1 }), e: 'out', c: cap('沿著對手的劍滑進去還擊', 'Riposte along their blade') },
      { d: 400, p: P({ ox: OX }), c: cap('回到預備姿勢', 'Back to en garde') },
      { d: 400, p: P() }
    ] },
    disengage: { hit: 'tip', frames: [
      { d: 600, p: P({ obk: 102, bk: 100 }), c: cap('兩劍相交，對手壓住你的劍', 'Blades engaged; the opponent leans on your blade') },
      { d: 180, p: P({ bk: 70, su: 40, sl: 72 }), c: cap('手指轉動，劍尖從對手劍下方繞過去', 'With the fingers, dip the point under their blade') },
      { d: 160, p: P({ bk: 96, su: 70, sl: 84 }), c: cap('從另一邊出來，手臂同時伸直', 'Come up on the other side as the arm extends') },
      { d: 300, p: P(LUNGE, { obk: 112, hit: 1 }), e: 'out', c: cap('弓步刺中', 'Lunge and hit') },
      { d: 400, p: P({ x: X0 + 10, obk: 98 }) },
      { d: 600, p: P(), c: cap('回到預備姿勢', 'Back to en garde') }
    ] },
    beat: { hit: 'tip', hit2: 'mid', frames: [
      { d: 600, p: P(), c: cap('預備姿勢，對手的劍指向你', 'En garde; their point is on you') },
      { d: 140, p: P({ bk: 84, su: 36, sl: 70 }), c: cap('劍稍微往下準備', 'Drop the blade slightly to load') },
      { d: 120, p: P({ bk: 112, su: 40, sl: 80, obk: 130, parry: 1 }), e: 'out', c: cap('用劍身中段快速敲開對手的劍', 'Beat their blade aside sharply with the middle of yours') },
      { d: 300, p: P(LUNGE, { obk: 126, hit: 1 }), e: 'out', c: cap('趁對手的劍還沒回來，立刻弓步刺', 'Lunge before their blade comes back') },
      { d: 400, p: P({ x: X0 + 10 }) },
      { d: 600, p: P(), c: cap('回到預備姿勢', 'Back to en garde') }
    ] },
    fleche: { hit: 'tip', frames: [
      // (the front foot never moves: it pushes off; the back leg crosses in front, lands, and swings back behind to start again)
      { d: 600, p: P({ ox: OX + 20 }), c: cap('預備姿勢，距離比弓步遠', 'En garde, a little further away than a lunge') },
      { d: 220, p: P({ su: 86, sl: 88, bk: 92, t: 16, x: X0 + 14, fN: { x: 24, y: 80 }, fF: { x: -44, y: 78 }, ox: OX + 20 }), c: cap('手臂伸直，身體往前傾到快要失去平衡', 'Arm extended, lean forward until you are about to fall') },
      { d: 220, p: P({ su: 88, sl: 90, bk: 92, t: 22, x: X0 + 44, fN: { x: -6, y: 82 }, ftN: 60, fF: { x: 30, y: 44 }, ox: OX + 20, hit: 1 }), e: 'out', c: cap('前腳蹬地，後腳往前跨過前腳，劍尖先刺中', 'Push off the front foot; the back leg crosses in front — the point lands first') },
      { d: 320, p: P({ su: 80, sl: 86, bk: 96, t: 14, x: X0 + 60, fN: { x: -22, y: 80 }, ftN: 50, fF: { x: 40, y: 84 }, ox: OX + 20 }), c: cap('後腳落在前面，接著從對手身旁跑過去（不可撞人）', 'The back foot lands in front; then run on past the opponent’s side (never into them)') },
      { d: 260, p: P({ x: X0 + 30, fN: { x: 8, y: 84 }, fF: { x: 20, y: 52 }, ox: OX + 20 }), c: cap('練習時把那隻腳收回到後面', 'To practise again, swing that foot back behind you') },
      { d: 220, p: P({ x: X0 + 8, fN: { x: 30, y: 80 }, fF: { x: -38, y: 66 }, ox: OX + 20 }) },
      { d: 600, p: P({ ox: OX + 20 }), c: cap('回到預備姿勢', 'Back to en garde') }
    ] },
    cut: { hit: 'tip', frames: [
      { d: 600, p: P({ fu: -20, fl: 30, ox: OX - 10 }), c: cap('佩劍預備：後手放在腰間', 'Sabre en garde: back hand on the hip') },
      { d: 180, p: P({ fu: -20, fl: 30, su: 78, sl: 96, bk: 138, ox: OX - 10 }), c: cap('手臂伸出，劍刃翹起', 'Extend the arm with the blade cocked up') },
      { d: 280, p: P(LUNGE, { fu: -20, fl: 30, su: 92, sl: 96, bk: 118, ox: OX - 10, hit: 1 }), e: 'out', c: cap('弓步，手腕帶動劍刃往下劈在面罩上', 'Lunge and snap the wrist so the edge cuts down onto the mask') },
      { d: 400, p: P({ fu: -20, fl: 30, x: X0 + 10, ox: OX - 10 }) },
      { d: 600, p: P({ fu: -20, fl: 30, ox: OX - 10 }), c: cap('回到預備姿勢', 'Back to en garde') }
    ] }
  };

  // hand shape and wrist per key frame (18 Dec 2026): setHands(id, {frame: {hsN, hsF, wN, wF}}) - a value holds until the next one given
  function setHands(id, spec) { var cur = {}; CLIPS[id].frames.forEach(function (fr, i) { var s = spec[i]; if (s) for (var k in s) cur[k] = s[k]; fr.p = m(fr.p, cur); }); }
  function wrap(a) { while (a > 180) a -= 360; while (a <= -180) a += 360; return a; }
  var FISTS = { hsN: 'fist', hsF: 'fist' }, CUP = { hsN: 'claw', hsF: 'claw' }, OPEN = { hsN: 'open', hsF: 'open' };
  // The weapon hand grips the weapon: the wrist is the angle between the forearm and the blade; the back hand is relaxed
  Object.keys(CLIPS).forEach(function (id) {
    CLIPS[id].frames.forEach(function (fr) { var p = fr.p; p.hsN = 'grip'; p.hsF = 'relaxed'; p.wN = Math.max(-75, Math.min(75, wrap(p.bk - p.sl))); });
  });
  // steps: the front foot lands heel first (toes up) - caption of the advance; a lifted back foot hangs relaxed, slightly pointed
  ['advance', 'retreat'].forEach(function (id) {
    CLIPS[id].frames.forEach(function (fr) { var p = fr.p; if (p.fN && p.fN.y < 72) p.ftN = id === 'advance' ? 112 : 105; if (p.fF && p.fF.y < 72) p.ftF = 72; });
  });


  function makeClip(s, view, level, lang) {
    var src = CLIPS[s.id], pace = level < 1 ? 1.8 : 1;
    return {
      scale: 0.8, base: { x: X0 }, cx: X0 + 100, ticks: false, labelAt: [350, 28], still: 0.5,
      trail: null,
      frames: src.frames.map(function (f) { return { d: Math.round(f.d * pace), p: f.p, e: f.e, c: f.c }; }),
      props: function (J, c) {
        var p = c.pose, sc = c.scale, o = KP.draw(J, c, { cx: X0 + 100 }), back = o.svg, fr = '', hud = '';
        // the opponent's blade (their angles are mirrored on screen)
        var oh = o.O.hN, ot = tipOf(oh, -p.obk, BLADE * sc);
        back += S.line(oh, ot, '#A9AFBA', 2.2) + S.circle(oh, 4.2 * sc, '#C9CDD3', '#8F95A3', 1.2);
        // your blade, with a bell guard at the hand
        var t = tipOf(J.hN, p.bk, BLADE * sc), mid = tipOf(J.hN, p.bk, BLADE * 0.35 * sc);
        fr += S.line(J.hN, t, '#4A5060', 2.4) + S.circle(J.hN, 4.6 * sc, '#D7DADF', '#4A5060', 1.2);
        if (src.hit2 && p.parry > 0.15) fr += KP.hit(mid, p.parry);
        if (src.hit && p.hit > 0.15) {
          fr += KP.hit(t, p.hit);
          if (p.hit > 0.6) hud += S.text(18, 30, KT.pick('擊中：', 'TOUCH: ') + KT.t(s.target), { size: 12, fill: C.red, family: "'JetBrains Mono','Noto Sans TC',monospace" });
        }
        return { back: back, front: fr, hud: hud };
      }
    };
  }

  function T(zh, en) { return { zh: zh, en: en }; }
  var LIST = [
    { id: 'guard', n: 1, zh: '預備姿勢', py: 'En Garde', en: 'En Garde', type: T('基本', 'Foundation'), weapon: T('三種劍', 'All three weapons'), target: T('—', '—'),
      tags: T(['所有動作的起點', '側身 · 兩膝彎曲'], ['Where every action starts', 'Side-on · knees bent']),
      ability: T('平衡與準備', 'Balance and readiness'),
      note: T('前腳指向對手 · 後腳直角 · 膝蓋在腳尖上', 'FRONT FOOT AT THE OPPONENT · BACK FOOT AT 90° · KNEES OVER THE TOES'),
      how: T('兩腳約肩寬的一倍半，前腳腳尖指向對手，後腳橫向與前腳成直角，兩腳跟在同一直線上。兩膝彎曲、膝蓋對準腳尖，重心在兩腳中間，上身挺直。持劍手在前，手肘彎曲、離身體約一個手掌寬，劍尖指向對手。後手舉起在後方（佩劍則放在腰間）。',
        'Stand with the feet about one and a half shoulder-widths apart, the front toes pointing at the opponent and the back foot at a right angle to it, both heels on one line. Bend both knees over the toes, keep the weight between the feet and the upper body upright. The weapon arm is forward with the elbow bent about a hand\'s width from the body and the point aimed at the opponent. The back arm is raised behind you (in sabre it rests on the hip).'),
      mistakes: T('膝蓋太直（移動慢）；膝蓋往內倒；上身前傾；持劍手伸得太直或太僵。', 'Straight knees (slow footwork); knees collapsing inwards; leaning forward; a stiff, over-straight weapon arm.'),
      practice: T('對鏡保持預備姿勢 30 秒 × 5 次，檢查腳的角度與膝蓋位置。', 'Hold en garde in a mirror for 5 × 30 seconds, checking the foot angles and knees.'),
      use: T('預備姿勢讓你隨時能往前攻擊或往後退，是擊劍的基礎。', 'En garde lets you attack or retreat at any instant — the base of all fencing.'),
      bars: [['平衡', 'Balance', 90], ['腿力', 'Leg strength', 82], ['姿勢', 'Posture', 88], ['放鬆', 'Relaxation', 72]] },

    { id: 'advance', n: 2, zh: '前進', py: 'Marche', en: 'Advance', type: T('步法', 'Footwork'), weapon: T('三種劍', 'All three weapons'), target: T('—', '—'),
      tags: T(['前腳先走', '兩腳距離不變'], ['Front foot first', 'Feet stay the same distance apart']),
      ability: T('距離控制', 'Distance control'),
      note: T('前腳先 · 腳跟先著地 · 後腳跟上', 'FRONT FOOT FIRST · HEEL FIRST · BACK FOOT FOLLOWS'),
      how: T('前腳腳尖抬起，用腳跟先往前一小步落地，接著後腳跟上同樣的距離，回到預備姿勢。整個過程上身高度不變，不要上下跳動。',
        'Lift the front toes and step forward a short way, landing heel first, then bring the back foot up the same distance so you are back in en garde. Keep your head at the same height throughout — no bobbing.'),
      mistakes: T('後腳先動；步子太大；身體上下起伏；腳拖地。', 'Moving the back foot first; steps that are too big; bobbing up and down; dragging the feet.'),
      practice: T('在地上畫一條線，沿線前進 10 步、後退 10 步，重複 5 次。', 'Along a line on the floor, 10 advances and 10 retreats, 5 times.'),
      use: T('前進用來縮短距離，準備發動攻擊。', 'The advance closes the distance and sets up your attacks.'),
      bars: [['步法', 'Footwork', 92], ['距離感', 'Distance', 88], ['平衡', 'Balance', 82], ['節奏', 'Rhythm', 78]] },

    { id: 'retreat', n: 3, zh: '後退', py: 'Retraite', en: 'Retreat', type: T('步法', 'Footwork'), weapon: T('三種劍', 'All three weapons'), target: T('—', '—'),
      tags: T(['後腳先走', '保持安全距離'], ['Back foot first', 'Keeps you out of reach']),
      ability: T('防守距離', 'Defensive distance'),
      note: T('後腳先 · 前腳跟上 · 不要轉身', 'BACK FOOT FIRST · FRONT FOOT FOLLOWS · STAY SIDE-ON'),
      how: T('後腳先往後一步，前腳腳跟推地、跟著後退同樣的距離。上身保持挺直、高度不變，持劍手保持在前方。',
        'Step back with the back foot first, then push off the front heel and bring the front foot back the same distance. Keep the body upright at the same height, and the weapon arm forward.'),
      mistakes: T('前腳先退（會絆倒）；退步時把手縮回；身體轉正面。', 'Moving the front foot first (you trip); pulling the arm back as you retreat; turning square to the opponent.'),
      practice: T('夥伴往前走，你保持同樣距離往後退，1 分鐘 × 3 回合。', 'A partner advances while you keep the same distance by retreating — 3 × 1 minute.'),
      use: T('後退讓對手的攻擊落空，再找機會反擊。', 'Retreating makes the opponent\'s attack fall short, so you can counter.'),
      bars: [['步法', 'Footwork', 92], ['距離感', 'Distance', 90], ['反應', 'Reaction', 82], ['平衡', 'Balance', 80]] },

    { id: 'lunge', n: 4, zh: '弓步刺', py: 'Fente', en: 'Lunge', type: T('攻擊', 'Attack'), weapon: T('三種劍', 'All three weapons'), target: T('對手軀幹', 'Opponent\'s torso'),
      tags: T(['最基本的攻擊', '手先、腳後'], ['The basic attack', 'Hand first, then foot']),
      ability: T('爆發力與準確度', 'Explosiveness and accuracy'),
      note: T('手臂先伸 · 前腳踢出 · 後腿蹬直', 'ARM FIRST · KICK THE FRONT FOOT · DRIVE THE BACK LEG'),
      how: T('從預備姿勢，先把持劍手伸直、劍尖指向目標，接著前腳往前踢出，後腿用力蹬直，後手往後放下幫助平衡。落地時前腳小腿垂直、膝蓋在腳跟上方。刺中後彎曲後腿，把身體拉回預備姿勢。',
        'From en garde, extend the weapon arm first so the point is on target, then kick the front foot forward and drive the back leg straight, dropping the back arm behind you for balance. On landing the front shin is upright with the knee over the heel. After the hit, bend the back knee and pull yourself back to en garde.'),
      mistakes: T('腳比手先動（劍尖還沒到就被看穿）；前膝超過腳尖（傷膝）；上身前傾太多；後腳跟離地。', 'Moving the foot before the hand (the attack is easy to read); the front knee past the toes (strains the knee); leaning far forward; the back heel lifting.'),
      practice: T('對牆上的靶慢速弓步 3 組 × 10 次，先檢查手先、腳後的順序。', 'Slow lunges at a wall target, 3 × 10, checking hand-then-foot every time.'),
      use: T('弓步是幾乎所有攻擊的最後一步，好的弓步又快又能馬上收回。', 'The lunge finishes almost every attack; a good one is fast and recovers at once.'),
      bars: [['爆發力', 'Explosiveness', 90], ['準確度', 'Accuracy', 88], ['腿力', 'Leg strength', 86], ['柔軟度', 'Flexibility', 75]] },

    { id: 'parry4', n: 5, zh: '第四擋與還擊', py: 'Parry 4 (Quarte) & Riposte', en: 'Parry 4 & Riposte', type: T('防守反擊', 'Defend & counter'), weapon: T('鈍劍、重劍', 'Foil, épée'), target: T('對手胸口', 'Opponent\'s chest'),
      tags: T(['擋開內側的攻擊', '擋完立刻還擊'], ['Blocks attacks to the inside', 'Riposte straight after']),
      ability: T('反應與手指控制', 'Reaction and finger control'),
      note: T('劍往內一撥 · 用劍根擋 · 立刻還擊', 'SMALL MOVE INSIDE · STRONG OF THE BLADE · RIPOSTE AT ONCE'),
      how: T('對手刺向你胸口內側時，手往內側（右手持劍者的左邊）移動一小段，劍尖保持向上，用靠近護手的劍身根部把對手的劍撥開。擋開後手臂立刻伸直還擊。動作要小，劍尖不要離開對手太遠。',
        'As the opponent attacks the inside of your chest, move the hand a short way across to the inside (your left if you are right-handed), keeping the point up, and knock their blade aside with the strong part of your blade near the guard. Then extend straight away for the riposte. Keep the movement small so your point stays near the target.'),
      mistakes: T('動作太大（劍尖離開目標）；用劍尖去擋；擋完不還擊；手臂縮回身體。', 'A big sweeping parry (the point leaves the target); blocking with the tip; parrying without riposting; pulling the arm into the body.'),
      practice: T('夥伴慢速直刺，你練擋 4 + 還擊 10 次，熟練後加速。', 'A partner thrusts slowly while you parry 4 and riposte, 10 times, then speed up.'),
      use: T('在鈍劍和佩劍中，擋開對手的攻擊就拿到「攻擊權」，還擊刺中就得分。', 'In foil and sabre, a successful parry gives you the right of way, so your riposte scores.'),
      bars: [['反應', 'Reaction', 90], ['手指控制', 'Finger control', 88], ['時機', 'Timing', 88], ['準確度', 'Accuracy', 80]] },

    { id: 'parry6', n: 6, zh: '第六擋與還擊', py: 'Parry 6 (Sixte) & Riposte', en: 'Parry 6 & Riposte', type: T('防守反擊', 'Defend & counter'), weapon: T('鈍劍、重劍', 'Foil, épée'), target: T('對手胸口', 'Opponent\'s chest'),
      tags: T(['擋開外側上方的攻擊', '預備姿勢的自然位置'], ['Blocks high outside attacks', 'The natural en garde line']),
      ability: T('反應與控制', 'Reaction and control'),
      note: T('手往外 · 劍尖向上 · 沿劍還擊', 'HAND OUT · POINT UP · RIPOSTE ALONG THE BLADE'),
      how: T('對手攻擊你外側上方時，手稍微往外（右手持劍者的右邊）移，劍尖向上，用劍身根部把對手的劍推到外側。接著沿著對手的劍滑進去還擊。',
        'When the opponent attacks high on your outside, shift the hand slightly out (to your right if right-handed), point up, and push their blade outside with the strong part of yours. Then slide along their blade for the riposte.'),
      mistakes: T('手移動太多；手腕翻轉太大；擋完停頓；身體往後倒。', 'Moving the hand too far; over-turning the wrist; pausing after the parry; leaning back.'),
      practice: T('與夥伴交替練「刺 → 擋 6 → 還擊」，每人 10 次。', 'Take turns with a partner: attack → parry 6 → riposte, 10 each.'),
      use: T('第六擋保護大部分選手的預備位置，是重劍最常用的擋法之一。', 'Parry 6 covers the line most fencers stand in, and is one of the most used parries in épée.'),
      bars: [['反應', 'Reaction', 88], ['控制', 'Control', 88], ['時機', 'Timing', 86], ['準確度', 'Accuracy', 82]] },

    { id: 'disengage', n: 7, zh: '轉移刺', py: 'Dégagement', en: 'Disengage', type: T('攻擊', 'Attack'), weapon: T('鈍劍、重劍', 'Foil, épée'), target: T('對手軀幹', 'Opponent\'s torso'),
      tags: T(['繞過對手的劍', '用手指，不用手臂'], ['Goes round the opponent\'s blade', 'Fingers, not the arm']),
      ability: T('手指靈巧', 'Finger dexterity'),
      note: T('劍尖從下方繞 · 手臂同時伸直 · 弓步', 'POINT DIPS UNDER · ARM EXTENDS · LUNGE'),
      how: T('兩劍相交、對手壓住你的劍時，用手指讓劍尖從對手劍的下方繞到另一邊，同時手臂伸直，接著弓步刺中。繞的圈要小，手的位置幾乎不動。',
        'When the blades are engaged and the opponent leans on yours, use the fingers to dip the point under their blade and come up on the other side as the arm extends, then lunge. Keep the circle small; the hand barely moves.'),
      mistakes: T('用整個手臂繞（太慢太大）；繞完沒伸手就弓步；繞的時候劍尖指向地面。', 'Circling with the whole arm (too big, too slow); lunging before extending; the point dropping to the floor as you circle.'),
      practice: T('夥伴壓住你的劍，你練轉移 + 伸手 10 次，再加上弓步。', 'A partner presses on your blade; disengage and extend 10 times, then add the lunge.'),
      use: T('轉移刺讓你在對手壓劍或想擋的時候，從另一邊刺中。', 'The disengage lets you hit on the other side just as the opponent presses or tries to parry.'),
      bars: [['手指靈巧', 'Finger dexterity', 92], ['時機', 'Timing', 88], ['準確度', 'Accuracy', 85], ['速度', 'Speed', 80]] },

    { id: 'beat', n: 8, zh: '擊劍攻擊', py: 'Battement', en: 'Beat Attack', type: T('攻擊', 'Attack'), weapon: T('三種劍', 'All three weapons'), target: T('對手軀幹', 'Opponent\'s torso'),
      tags: T(['先敲開對手的劍', '再立刻攻擊'], ['Knock their blade aside', 'Then attack at once']),
      ability: T('爆發力與時機', 'Snap and timing'),
      note: T('短促敲擊 · 用劍中段 · 立刻弓步', 'SHORT SHARP BEAT · MIDDLE OF THE BLADE · LUNGE AT ONCE'),
      how: T('對手劍尖指向你時，劍稍微往下準備，接著用劍身中段快速敲在對手的劍上，把它敲開。趁對手的劍還沒回到原位，立刻伸手弓步刺中。',
        'When the opponent\'s point is on you, drop your blade slightly, then snap the middle of your blade into theirs to knock it aside. Before their blade comes back, extend and lunge.'),
      mistakes: T('敲得太大力、太大動作；敲完停頓；用劍尖敲（沒力）；手先縮回再敲。', 'A huge, heavy beat; pausing after it; beating with the tip (no effect); pulling the arm back before beating.'),
      practice: T('夥伴劍尖指向你，練「敲 → 伸手 → 弓步」10 次。', 'With a partner\'s point on you: beat → extend → lunge, 10 times.'),
      use: T('敲擊能打掉對手的攻擊權並打開路線，在鈍劍與佩劍中特別常用。', 'A beat takes away the opponent\'s right of way and opens the line — especially common in foil and sabre.'),
      bars: [['時機', 'Timing', 90], ['爆發力', 'Snap', 86], ['手指控制', 'Finger control', 82], ['腳步配合', 'Hand-foot timing', 85]] },

    { id: 'fleche', n: 9, zh: '衝刺', py: 'Flèche', en: 'Flèche', type: T('攻擊', 'Attack'), weapon: T('鈍劍、重劍（佩劍禁止）', 'Foil, épée (banned in sabre)'), target: T('對手軀幹', 'Opponent\'s torso'),
      tags: T(['爆發的跑步式攻擊', '劍尖先到'], ['An explosive running attack', 'The point arrives first']),
      ability: T('爆發力與平衡', 'Explosiveness and balance'),
      note: T('手先伸 · 身體前傾 · 後腳跨過前腳', 'ARM FIRST · LEAN · BACK LEG CROSSES'),
      how: T('從比弓步更遠的距離，先伸直手臂，身體往前傾到快要失去平衡，接著前腳蹬地，後腳往前跨過前腳，劍尖在後腳落地前刺中。刺中後從對手身旁跑過去，不可以撞到對手。',
        'From further away than a lunge, extend the arm and lean forward until you are almost falling, then push off the front foot so the back leg crosses in front — the point lands before that foot does. Run past the opponent afterwards; never crash into them.'),
      mistakes: T('先跑再伸手（太慢）；撞到對手（會被判罰）；在佩劍中使用（犯規）。', 'Running before extending (too slow); colliding with the opponent (a penalty); using it in sabre (not allowed).'),
      practice: T('先對牆靶慢速練伸手 + 前傾 + 跨步，熟練後才加速度。', 'Practise extend + lean + cross slowly at a wall target before adding speed.'),
      use: T('衝刺在重劍和鈍劍中可以出其不意地大幅縮短距離；佩劍規則禁止跨步交叉，所以不能用。', 'In épée and foil the flèche closes a big distance by surprise; sabre rules forbid crossing the feet forwards, so it is not allowed there.'),
      bars: [['爆發力', 'Explosiveness', 92], ['時機', 'Timing', 85], ['平衡', 'Balance', 80], ['勇氣', 'Commitment', 85]] },

    { id: 'cut', n: 10, zh: '佩劍劈頭', py: 'Sabre Head Cut', en: 'Sabre Head Cut', type: T('攻擊', 'Attack'), weapon: T('佩劍', 'Sabre'), target: T('面罩（頭部）', 'Mask (head)'),
      tags: T(['佩劍可用劍刃劈', '手腕帶動'], ['Sabre scores with the edge', 'Driven by the wrist']),
      ability: T('手腕控制', 'Wrist control'),
      note: T('手先伸 · 劍刃翹起 · 手腕往下劈', 'ARM FIRST · BLADE COCKED · WRIST SNAPS DOWN'),
      how: T('佩劍的預備姿勢後手放在腰間。攻擊時手臂先往前伸，劍刃稍微翹起，接著弓步，同時用手腕和手指讓劍刃往下劈在對手面罩上。動作要短，手臂保持伸直，不要大力揮劍。',
        'In sabre the back hand rests on the hip. To attack, extend the arm with the blade cocked slightly up, then lunge as the wrist and fingers bring the edge down onto the opponent\'s mask. Keep it short with the arm extended — never a big swing.'),
      mistakes: T('把劍舉過頭大力揮（太慢、會被反擊）；手臂彎曲；用手肘而不是手腕。', 'Raising the sabre over your head for a big swing (slow and easy to counter); a bent arm; cutting from the elbow instead of the wrist.'),
      practice: T('對著頭高的靶慢速練「伸手 → 劈」10 次，再加上弓步。', 'At a head-height target, slow extend → cut, 10 times, then add the lunge.'),
      use: T('佩劍的有效部位是腰部以上（包括頭和手臂），劈頭是最常見的得分動作之一。', 'In sabre the target is everything above the waist, including the head and arms; the head cut is one of the most common scoring actions.'),
      bars: [['手腕控制', 'Wrist control', 90], ['速度', 'Speed', 88], ['時機', 'Timing', 86], ['腳步配合', 'Hand-foot timing', 84]] }
  ];

  w.FENCING = { LIST: LIST, makeClip: makeClip };
})(window);
