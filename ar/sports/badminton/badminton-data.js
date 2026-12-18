/* Badminton — 5 lessons: ready stance and split step, overhead forehand clear, jump smash, lunge and net shot, low backhand serve.
 * Side view of a right-handed player hitting towards +x (the net is on the right). The racket is drawn from the near
 * hand along the pose key `ra` (absolute angle, same convention as the limbs: 0 = down, 90 = forward, 180 = up).
 * The shuttle: `bx`/`bh` = position and height in figure units, `sa` = the way its cork points (same angle convention),
 * `bf` = held by the feathers in the far hand, `bat` = on the strings, `bv` = shown. Our own wording of widely taught
 * technique; the rules in the guide follow the BWF Laws of Badminton.
 */
(function (w) {
  'use strict';
  var S = w.KTFigure.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function legs(n, f) { return { tu: n[0], tl: n[1], bu: f[0], bl: f[1] }; }
  function arms(n, f) { return { su: n[0], sl: n[1], fu: f[0], fl: f[1] }; }

  /* dress(F): the wrist and foot detail of every move (added 18 Dec 2026).
   * Wrist wN: the hand is turned to follow the racket held in it (the racket angle `ra` against the forearm), kept inside the wrist's
   * range (about 70 deg back, 80 deg forward) - the lessons describe a cocked, then snapping, then firm wrist.
   * Foot: a frame may carry ft: [near, far] = how far the foot is turned from flat to the shin (minus = toes pointed, plus = toes pulled up);
   * once any frame has it, every frame gets ftN / ftF so the angles roll smoothly from frame to frame. */
  function wrapA(a) { while (a > 180) a -= 360; while (a <= -180) a += 360; return a; }
  function dress(F) {
    var any = F.some(function (fr) { return fr.ft; });
    F.forEach(function (fr) {
      var p = fr.p, d = fr.ft || [0, 0], hs = fr.hs || [];
      p.hsN = hs[0] || 'grip'; p.hsF = hs[1] || 'relaxed';      // hand shapes: the racket hand grips; the free hand is relaxed unless the frame says otherwise
      if (typeof p.ra === 'number') p.wN = Math.max(-70, Math.min(80, wrapA(p.ra - (typeof p.sl === 'number' ? p.sl : 14))));
      if (any) { p.ftN = (p.tl || 0) + 90 + d[0]; p.ftF = (p.bl || 0) + 90 + d[1]; }
    });
    return F;
  }

  var NET_X = 500, NET_H = 160, NET_BAND = 80;                     // net 1.524 m at the centre, 0.76 m deep (0.0095 m per unit)
  var SSL_X = 292;                                                  // short service line, 1.98 m from the net
  var READY = m({ t: 14, h: -8, face: 1 }, legs([24, -16], [20, -20]), arms([30, 110], [40, 100]), { ra: 160 });

  /* ---------- 1. ready stance and split step ---------- */
  function readyClip() {
    return [{ d: 500, p: m(READY, { x: 150, bv: 0 }), c: cap('準備姿勢：雙腳與肩同寬略寬、屈膝，重心在前腳掌，球拍舉在胸前', 'Ready: feet a little wider than the shoulders, knees bent, weight on the balls of the feet, racket up in front of the chest') },
      { d: 220, p: m(READY, { x: 150, t: 8, lift: 10 }, legs([6, -6], [4, -8])), ft: [-20, -20], c: cap('對手擊球的瞬間做「分腿小跳」', 'Split step: a small hop just as the opponent hits') },
      { d: 200, p: m(READY, { x: 150, t: 18 }, legs([30, -22], [26, -26])), c: cap('雙腳同時落地、膝蓋彎曲，隨時可以往任何方向出發', 'Land on both feet with bent knees, ready to push off any way') },
      { d: 220, p: m(READY, { x: 196, t: 20 }, legs([48, -6], [-24, -40])), c: cap('看清來球就用力蹬地，持拍側的腳先跨出', 'Read the shuttle and push off; the racket-side foot leads') },
      { d: 500, p: m(READY, { x: 196 }) }];
  }

  /* ---------- 2. overhead forehand clear ---------- */
  function clearClip() {
    var X = 150;
    return [{ d: 400, p: m(READY, { x: X, bx: 277, bh: 340, sa: -30, bv: 1 }), c: cap('準備姿勢，看著高飛過來的球', 'Ready position, eyes on the high shuttle') },
      { d: 300, p: m({ x: X, t: -6, h: -12, face: 0.6, ra: 180, bx: 230, bh: 307, sa: -22, bv: 1 }, legs([-14, -20], [22, -4]), arms([-100, 170], [160, 165])), hs: ['grip', 'point'], c: cap('側身，持拍腳退到後方；拍舉到肩後，另一手指向來球', 'Turn side-on with the racket foot back; racket up behind the shoulder, free hand pointing at the shuttle') },
      { d: 200, p: m({ x: X + 2, t: 0, h: -10, face: 0.8, ra: -20, bx: 193, bh: 287, sa: -15, bv: 1 }, legs([-6, -16], [16, 0]), arms([170, -40], [60, 30])), hs: ['grip', 'point'], c: cap('蹬後腳轉身，手肘領先往上，拍頭在背後下垂', 'Push off the back foot and turn; the elbow leads up and the racket head drops behind the back') },
      { d: 160, p: m({ x: X + 6, t: 6, h: -8, face: 1, ra: 172, bat: 1, bv: 1 }, legs([-4, -10], [10, 4]), arms([166, 170], [20, 40])), c: cap('手臂伸直，在頭頂略前方的最高點擊球', 'Reach up with a straight arm and hit at the highest point, just in front of the head') },
      { d: 300, p: m({ x: X + 26, t: 20, h: -6, face: 1, ra: 60, bx: 525, bh: 235, sa: 115, bv: 1 }, legs([28, -6], [-14, -24]), arms([70, 72], [-20, 10])), c: cap('球拍順勢揮到身前下方，持拍腳往前落地', 'Let the racket follow through down in front; the racket foot lands forward') },
      { d: 500, p: m(READY, { x: X + 30, bv: 0 }), c: cap('回到場中準備', 'Back to the centre, ready') }];
  }

  /* ---------- 3. jump smash ---------- */
  function smashClip() {
    var X = 150;
    return [{ d: 400, p: m({ x: X, t: -4, h: -12, face: 0.6, ra: 180, bx: 255, bh: 355, sa: -25, bv: 1 }, legs([-14, -20], [22, -4]), arms([-100, 170], [160, 165])), hs: ['grip', 'point'], c: cap('側身準備，拍舉到肩後，另一手指向來球', 'Side-on, racket up behind the shoulder, free hand pointing at the shuttle') },
      { d: 260, p: m({ x: X, t: 4, h: -12, face: 0.6, ra: 180, bx: 237, bh: 329, sa: -20, bv: 1 }, legs([-6, -50], [44, -14]), arms([-100, 170], [160, 165])), hs: ['grip', 'point'], c: cap('屈膝下蹲，準備起跳', 'Bend the knees to load the jump') },
      { d: 220, p: m({ x: X + 4, t: -6, h: -10, face: 0.8, ra: -30, bx: 219, bh: 307, sa: -15, bv: 1, lift: 26 }, legs([-10, -30], [30, -10]), arms([170, -40], [100, 100])), ft: [-25, -25], c: cap('雙腳蹬地起跳，拍頭在背後下垂', 'Jump off both feet; the racket head drops behind the back') },
      { d: 140, p: m({ x: X + 10, t: 16, h: -6, face: 1, ra: 152, bat: 1, bv: 1, lift: 30 }, legs([10, -20], [-10, -30]), arms([160, 164], [30, 36])), ft: [-20, -20], c: cap('在空中最高點、身體前方擊球，拍面向下壓', 'Hit at the top of the jump, in front of the body, angling the racket face down') },
      { d: 260, p: m({ x: X + 24, t: 26, h: -4, face: 1, ra: 40, bx: 560, bh: 150, sa: 67, bv: 1, lift: 4 }, legs([24, -10], [-14, -24]), arms([40, 30], [-30, 0])), ft: [-15, 0], c: cap('球向下急墜；球拍揮到身前，雙腳前後落地', 'The shuttle drives steeply down; the racket swings through and you land one foot ahead of the other') },
      { d: 500, p: m(READY, { x: X + 30, bv: 0 }), c: cap('落地後立刻準備下一球', 'Ready for the next shot as soon as you land') }];
  }

  /* ---------- 4. lunge and net shot ---------- */
  function netClip() {
    var X = 230;
    return [{ d: 400, p: m(READY, { x: X, bx: 535, bh: 225, sa: -60, bv: 1 }), c: cap('準備姿勢，看到對手放網前球', 'Ready, and you see a drop to the net') },
      { d: 240, p: m({ x: X + 40, t: 16, h: -6, face: 1, ra: 130, bx: 520, bh: 196, sa: -30, bv: 1 }, legs([34, -6], [-20, -26]), arms([80, 100], [-30, -20])), ft: [20, 0], c: cap('持拍腳往前跨，球拍先伸出去', 'Step out with the racket foot and reach the racket forward first') },
      { d: 260, p: m({ x: X + 90, t: 20, h: -4, face: 1, ra: 116, bx: 455, bh: 158, sa: -10, bv: 1 }, legs([70, 0], [-50, -58]), arms([100, 100], [-80, -60])), ft: [8, 0], c: cap('弓步：前膝在腳踝正上方，後腿伸直，手臂完全伸出', 'Lunge: front knee over the ankle, back leg long, racket arm fully reaching') },
      { d: 160, p: m({ x: X + 92, t: 20, h: -4, face: 1, ra: 122, bat: 1, bv: 1 }, legs([70, 0], [-50, -58]), arms([102, 100], [-80, -60])), c: cap('在網帶下方、盡量高的位置輕輕把球托過網', 'Meet it as high as you can, just under the tape, and ease it over') },
      { d: 300, p: m({ x: X + 92, t: 20, h: -4, face: 1, ra: 124, bx: 540, bh: 172, sa: 160, bv: 1 }, legs([70, 0], [-50, -58]), arms([102, 100], [-80, -60])), c: cap('球貼網翻過，落在對方網前', 'The shuttle tumbles over the tape and drops close to the net') },
      { d: 500, p: m(READY, { x: X + 10, bv: 0 }), c: cap('前腳蹬地退回場中', 'Push back off the front foot to the centre') }];
  }

  /* ---------- 5. low backhand serve (doubles) ---------- */
  function serveClip() {
    var X = 236;
    var SV = { x: X, t: 22, h: -6, face: 1, bv: 1 };
    var L = legs([14, 4], [-12, -12]);
    return [{ d: 500, p: m(SV, L, { ra: 45, bf: 1, sa: 0 }, arms([42, 172], [45, 70])), hs: ['grip', 'grip'], c: cap('持拍腳在前，站在前發球線後；拍頭朝下，另一手捏住羽毛把球放在拍面前', 'Racket foot forward, just behind the short service line; racket head down, the other hand holds the feathers with the shuttle in front of the strings') },
      { d: 300, p: m(SV, L, { ra: 32, bf: 1, sa: 0 }, arms([42, 180], [45, 70])), hs: ['grip', 'grip'], c: cap('很短的引拍，手腕保持穩定', 'A very short take-back with a firm wrist') },
      { d: 160, p: m(SV, L, { ra: 58, bf: 0, bat: 1, sa: 0 }, arms([46, 172], [40, 60])), c: cap('放開球，用拇指往前「推」，擊球點低於 1.15 公尺', 'Let go and push through with the thumb; contact below 1.15 m') },
      { d: 300, p: m(SV, L, { ra: 68, bx: 520, bh: 174, sa: 90, bv: 1 }, arms([50, 150], [20, 30])), c: cap('球貼著網帶飛過，落在對方前發球線附近', 'The shuttle skims the tape and drops near the opponent\'s short service line') },
      { d: 500, p: m(READY, { x: X + 6, bv: 0 }), c: cap('立刻舉拍，準備封網', 'Racket up at once, ready to attack the return') }];
  }

  function clips(id) {
    return dress(id === 'ready' ? readyClip() : id === 'clear' ? clearClip() : id === 'smash' ? smashClip() : id === 'netshot' ? netClip() : serveClip());
  }

  /* racket: short grip, long thin shaft along `ra`, small oval head (a badminton racket is 68 cm, about 72 units) */
  function racketSvg(hand, ra, sc, o) {
    var a = ra * D2R, ux = Math.sin(a), uy = Math.cos(a), vx = uy, vy = -ux;
    var at = function (d) { return { x: hand.x + ux * d * sc, y: hand.y + uy * d * sc }; };
    var neck = at(o.neck), mid = at(o.neck + o.len / 2), pts = [];
    for (var i = 0; i < 24; i++) {
      var q = i / 24 * Math.PI * 2, A = Math.cos(q) * o.len / 2 * sc, B = Math.sin(q) * o.wid / 2 * sc;
      pts.push({ x: mid.x + ux * A + vx * B, y: mid.y + uy * A + vy * B });
    }
    pts.push(pts[0]);
    return { svg: S.line(at(-o.butt), at(o.gripEnd), o.grip, 3) + S.line(at(o.gripEnd), neck, o.shaft, 1.3) + S.poly(pts, o.frame, 1.5, o.face), head: mid };
  }
  var RACKET = { neck: 41, len: 25, wid: 21, butt: 6, gripEnd: 10, grip: '#2B2F3A', shaft: '#5D6475', frame: '#2B2F3A', face: 'rgba(217,45,32,.14)' };

  /* shuttle: cork (round) leading along `sa`, feather skirt opening behind it */
  function shuttleSvg(c, sa) {
    var a = sa * D2R, ux = Math.sin(a), uy = Math.cos(a), vx = uy, vy = -ux;
    var p = function (d, s) { return { x: c.x + ux * d + vx * s, y: c.y + uy * d + vy * s }; };
    var skirt = [p(1.5, -2.2), p(-8, -5.6), p(-8, 5.6), p(1.5, 2.2), p(1.5, -2.2)];
    return S.poly(skirt, '#5D6475', 1, '#FFFFFF') + S.line(p(-4, -3.9), p(-4, 3.9), '#B9BCC4', 0.8) + S.circle(p(3.4, 0), 2.6, '#F2E6CF', '#5D6475', 1);
  }

  function makeClip(s, view, level, lang) {
    var F = clips(s.id), scale = s.id === 'smash' ? 0.56 : 0.6, cx = 210;
    return {
      scale: scale, base: { x: 150, ra: 160, sa: 0, face: 1, lift: 0, bv: 0, bf: 0, bat: 0 }, cx: cx, ground: false, advance: 0, labelAt: [300, 34], still: 0.3, frames: F,
      props: function (J, c) {
        var sc = c.scale, gy = c.gy, back = '', fr = '', p = c.pose;
        var sx = function (x) { return cx + (x - cx) * sc; }, sh = function (h) { return gy - h * sc; };
        back += S.line({ x: 0, y: gy }, { x: 420, y: gy }, C.ink, 2.5);                                     // the court
        if (s.id === 'serve') back += S.line({ x: sx(SSL_X), y: gy }, { x: sx(SSL_X), y: gy - 1 }, '#fff', 5); // the short service line
        var nx = sx(NET_X);
        if (nx < 430) {
          back += S.line({ x: nx, y: gy }, { x: nx, y: sh(NET_H) }, '#5D6475', 2);                           // the post
          back += S.rect(nx - 3, sh(NET_H), 6, NET_BAND * sc, 'rgba(201,199,192,.55)', '#8F95A3', 0.8);      // the net, end-on
          back += S.line({ x: nx - 3, y: sh(NET_H) + 1 }, { x: nx + 3, y: sh(NET_H) + 1 }, '#fff', 2.5);    // the white tape
        }
        var r = racketSvg(J.hN, typeof p.ra === 'number' ? p.ra : 160, sc, RACKET);
        fr += r.svg;
        if ((p.bv || 0) > 0.5) {
          var bf = Math.max(0, Math.min(1, p.bf || 0)), bt = Math.max(0, Math.min(1, p.bat || 0)), ab = Math.max(0, 1 - bf - bt);
          var bx = typeof p.bx === 'number' ? sx(p.bx) : r.head.x, by = typeof p.bh === 'number' ? sh(p.bh) : r.head.y;
          var pos = { x: bx * ab + J.hF.x * bf + r.head.x * bt, y: by * ab + (J.hF.y + 8) * bf + r.head.y * bt };
          fr += shuttleSvg(pos, typeof p.sa === 'number' ? p.sa : 0);
        }
        return { back: back, front: fr, hud: '' };
      }
    };
  }

  /* ---------- the five lessons ---------- */
  var LIST = [
    { id: 'ready', n: 1, zh: '準備姿勢與分腿小跳', py: 'Ready Stance', en: 'Ready Stance and Split Step',
      type: { zh: '步法 · 基礎', en: 'Footwork · basics' }, muscles: { zh: '小腿、大腿、反應', en: 'Calves, thighs, reaction' },
      equip: { zh: '羽毛球拍', en: 'Badminton racket' }, dose: { zh: '3 組 × 10 次分腿小跳', en: '3 sets × 10 split steps' },
      tags: { zh: ['每一拍之前都做', '球拍永遠舉起'], en: ['Before every shot', 'Racket always up'] },
      note: { zh: '屈膝 · 前腳掌 · 拍舉高 · 對手擊球時小跳', en: 'KNEES BENT · ON YOUR TOES · RACKET UP · HOP AS THEY HIT' },
      how: { zh: '雙腳略比肩寬、膝蓋微彎、上身稍微前傾，重心落在前腳掌。球拍舉在胸前，拍頭朝上，另一手也舉起保持平衡。對手擊球的那一刻輕輕一跳、雙腳同時落地並屈膝，像彈簧一樣壓住，看清球的方向後立刻蹬地出發，通常由持拍側的腳先跨出。',
        en: 'Stand with the feet a little wider than the shoulders, knees soft and chest tipped slightly forward, weight on the balls of the feet. Hold the racket up in front of the chest with the head pointing up and lift the free hand for balance. As the opponent strikes, make a small hop and land on both feet with the knees bent like a spring; as soon as you read the shuttle, push off — usually leading with the racket-side foot.' },
      mistakes: { zh: '站直、腳跟著地；球拍垂在腰下；分腿小跳太早或太晚；跳得太高，落地太慢。', en: 'Standing tall on the heels; letting the racket hang below the waist; split-stepping too early or too late; hopping so high that you land late.' },
      practice: { zh: '請同伴指向場地的四個角落，你做分腿小跳後衝向那一角再退回中間；3 組 × 10 次。', en: 'A partner points to one of the four corners; split step, move to that corner and come back to the middle — 3 sets of 10.' },
      use: { zh: '羽毛球速度極快，分腿小跳讓你在最短時間內起步，是所有步法的起點。', en: 'Badminton is extremely fast; the split step gets you moving in the shortest time and starts every footwork pattern.' },
      bars: [['反應', 'Reaction', 94], ['步法', 'Footwork', 92], ['平衡', 'Balance', 85], ['爆發力', 'Power', 72]] },

    { id: 'clear', n: 2, zh: '正手高遠球', py: 'Clear', en: 'Overhead Forehand Clear',
      type: { zh: '後場擊球', en: 'Rear-court stroke' }, muscles: { zh: '肩膀、前臂、核心轉體、腿', en: 'Shoulder, forearm, core rotation, legs' },
      equip: { zh: '羽毛球拍、羽毛球', en: 'Racket, shuttles' }, dose: { zh: '3 組 × 15 球', en: '3 sets × 15 shuttles' },
      tags: { zh: ['把對手推到後場', '為自己爭取時間'], en: ['Pushes the opponent back', 'Buys you time'] },
      note: { zh: '側身 · 指球 · 手肘領先 · 最高點擊球', en: 'SIDE-ON · POINT · ELBOW LEADS · HIT HIGH' },
      how: { zh: '看到高球就側身，持拍腳往後退到球的下方，球拍舉到肩後，另一手指向來球。蹬後腳轉身，手肘先往上帶，拍頭自然在背後下垂，接著前臂和手腕向上甩出，手臂伸直，在頭頂略前方的最高點擊球，把球打得又高又遠到對方底線。球拍順勢揮到身前，持拍腳往前落地，立刻回到場中。',
        en: 'When you see a high shuttle, turn side-on and step back with the racket foot to get under it, racket up behind the shoulder and the free hand pointing at the shuttle. Push off the back foot and turn: the elbow leads upward and the racket head drops behind your back, then the forearm and wrist whip up so you meet the shuttle with a straight arm at the highest point, just in front of the head, sending it high and deep to the back line. Let the racket follow through down in front, land forward on the racket foot and get back to the centre.' },
      mistakes: { zh: '正對球網、不側身；讓球掉到頭後面才打；手臂彎著擊球；只用手腕、不轉身；打完停在原地。', en: 'Staying square to the net; letting the shuttle drop behind the head; hitting with a bent arm; using only the wrist and no body turn; standing still after the shot.' },
      practice: { zh: '先徒手做影子揮拍 20 次，注意側身與手肘領先；再請同伴發高球，你打回對方底線附近的大區域；3 組 × 15 球。', en: 'Shadow-swing 20 times focusing on the side-on turn and the leading elbow, then have a partner serve high and clear into a big target near the far back line — 3 sets of 15.' },
      use: { zh: '高遠球把對手逼到後場，讓你有時間回位；也是學殺球和吊球的基礎動作。', en: 'The clear pushes the opponent deep and gives you time to recover; it is also the base action for the smash and the drop.' },
      bars: [['轉體', 'Rotation', 90], ['時機', 'Timing', 90], ['肩膀力量', 'Shoulder power', 85], ['步法', 'Footwork', 84]] },

    { id: 'smash', n: 3, zh: '跳殺', py: 'Smash', en: 'Jump Smash',
      type: { zh: '進攻', en: 'Attack' }, muscles: { zh: '腿部爆發力、核心、肩膀、前臂', en: 'Leg power, core, shoulder, forearm' },
      equip: { zh: '羽毛球拍、羽毛球', en: 'Racket, shuttles' }, dose: { zh: '3 組 × 8 次', en: '3 sets × 8 smashes' },
      tags: { zh: ['羽毛球最快的一拍', '向下壓'], en: ['The fastest shot in badminton', 'Hit down'] },
      note: { zh: '下蹲 · 起跳 · 前方擊球 · 向下壓', en: 'LOAD · JUMP · HIT IN FRONT · ANGLE DOWN' },
      how: { zh: '和高遠球一樣先側身、舉拍、另一手指球。屈膝下蹲，雙腳一起蹬地起跳，在空中轉身，手肘領先，拍頭在背後下垂。在跳到最高點時於身體前方擊球，拍面朝下壓，讓球急速向下飛。球拍揮到身前，雙腳前後分開落地、膝蓋彎曲緩衝，然後立刻準備下一球。初學者可以先不跳，練好站立殺球再加上起跳。',
        en: 'Start like the clear: side-on, racket up, free hand pointing. Bend the knees, jump off both feet and turn in the air with the elbow leading and the racket head dropping behind the back. At the top of the jump hit the shuttle in front of the body with the racket face angled down so it drives steeply to the floor. Swing through, land with one foot ahead of the other on bent knees, and be ready for the reply at once. Beginners can learn the standing smash first and add the jump later.' },
      mistakes: { zh: '擊球點在頭上或頭後，球飛得太平；只顧用力、動作僵硬；落地時膝蓋伸直；跳殺後來不及回位。', en: 'Hitting above or behind the head so the shuttle goes flat; forcing it with a stiff arm; landing with straight knees; being too slow to recover after jumping.' },
      practice: { zh: '先站著殺球 10 次找擊球點，再加上原地起跳；請同伴發高球，你殺向前場中間；3 組 × 8 次，每組之間休息 1 分鐘。', en: 'Smash 10 times standing to find the contact point, then add the jump; a partner lifts high and you smash to the middle of the front court — 3 sets of 8 with a minute of rest between sets.' },
      use: { zh: '殺球是羽毛球最主要的得分武器，雙打中更是連續進攻的核心。', en: 'The smash is the main point-winner in badminton and the heart of a sustained attack in doubles.' },
      bars: [['爆發力', 'Power', 94], ['時機', 'Timing', 88], ['協調', 'Coordination', 88], ['核心', 'Core', 84]] },

    { id: 'netshot', n: 4, zh: '上網弓步與搓放網', py: 'Net Shot', en: 'Lunge and Net Shot',
      type: { zh: '網前', en: 'Net play' }, muscles: { zh: '大腿、臀部、手感', en: 'Thighs, hips, touch' },
      equip: { zh: '羽毛球拍、羽毛球', en: 'Racket, shuttles' }, dose: { zh: '3 組 × 12 次', en: '3 sets × 12 lunges' },
      tags: { zh: ['拍子先到，腳再到', '越高擊球越好'], en: ['Racket first, then the foot', 'The higher the better'] },
      note: { zh: '跨步 · 膝在踝上 · 手臂伸直 · 輕托', en: 'STEP · KNEE OVER ANKLE · LONG ARM · SOFT TOUCH' },
      how: { zh: '看到對手放網前球，從場中蹬地，持拍腳向前跨出一大步成弓步：前腳腳跟先著地、腳尖朝球、膝蓋在腳踝正上方，後腿伸長，另一手往後伸保持平衡。球拍比腳先伸出去，在網帶下方盡量高的位置擊球，用手指輕輕把球托或搓過網，讓它貼網落下。最後用前腳蹬地退回場中。',
        en: 'When the opponent drops to the net, push off from the centre and take a long step with the racket foot into a lunge: heel lands first, toes point at the shuttle, front knee stays over the ankle, back leg long and the free arm reaching back for balance. Reach the racket out before the foot lands and meet the shuttle as high as you can, just under the tape, easing or slicing it over with the fingers so it falls close to the net. Then push back off the front foot to the centre.' },
      mistakes: { zh: '膝蓋超過腳尖或向內倒；等球掉得很低才打；揮拍太大把球送高；弓步後站不穩、回不來。', en: 'Letting the knee go past the toes or cave inward; waiting until the shuttle has dropped low; swinging too much and popping it up; losing balance and getting stuck in the lunge.' },
      practice: { zh: '徒手做弓步上網再退回 10 次，注意膝蓋方向；再請同伴在網前拋球，你上網把球輕放過網；3 組 × 12 次。', en: 'Lunge to the net and back 10 times without a shuttle, watching the knee line, then have a partner toss at the net while you lunge and ease it over — 3 sets of 12.' },
      use: { zh: '好的網前球逼對手只能挑高球，把進攻機會留給你。', en: 'A tight net shot forces the opponent to lift, handing you the attack.' },
      bars: [['腿力', 'Leg strength', 90], ['手感', 'Touch', 92], ['平衡', 'Balance', 88], ['步法', 'Footwork', 88]] },

    { id: 'serve', n: 5, zh: '反手發小球', py: 'Low Serve', en: 'Low Backhand Serve',
      type: { zh: '發球', en: 'Serve' }, muscles: { zh: '前臂、手指、專注', en: 'Forearm, fingers, focus' },
      equip: { zh: '羽毛球拍、一筒羽毛球', en: 'Racket, a tube of shuttles' }, dose: { zh: '3 組 × 15 次發球', en: '3 sets × 15 serves' },
      tags: { zh: ['雙打最常用的發球', '擊球點低於 1.15 公尺'], en: ['The standard doubles serve', 'Contact below 1.15 m'] },
      note: { zh: '拍頭朝下 · 小引拍 · 推送 · 貼網', en: 'HEAD DOWN · SHORT BACKSWING · PUSH · SKIM THE TAPE' },
      how: { zh: '站在前發球線後、靠近中線，持拍腳在前，上身略前傾。反手握拍，手肘抬起、拍頭朝下，另一手捏住羽毛，把球放在拍面正前方。手腕保持穩定，只做很短的引拍，放開球的同時用拇指往前推送，擊中球托，讓球貼著網帶飛過，落在對方前發球線附近。整個擊球時球都要低於離地 1.15 公尺，雙腳不可移動。發完立刻舉拍準備封網。',
        en: 'Stand just behind the short service line near the centre line, racket foot forward and chest leaning slightly forward. With a backhand grip, lift the elbow so the racket head points down, and hold the shuttle by its feathers right in front of the strings. Keep the wrist firm, take only a tiny backswing, then let go and push through with the thumb, striking the cork so the shuttle skims the tape and lands near the opponent\'s short service line. The whole shuttle must be below 1.15 m from the floor when you hit it, and your feet must stay put. Get the racket up straight away to attack the return.' },
      mistakes: { zh: '引拍太大、用甩的；球飛太高被對手撲殺；擊球點太高（違例）；發球時移動雙腳或腳踩線。', en: 'A big swing or a flick of the wrist; serving too high so the receiver can rush and kill it; contact above 1.15 m (a fault); moving the feet or touching a line while serving.' },
      practice: { zh: '在網帶上方約 10 公分拉一條繩子，練習讓球從網和繩子之間穿過；3 組 × 15 次，數一數有幾球落在前發球線附近。', en: 'Stretch a string about 10 cm above the net and serve through the gap between the tape and the string — 3 sets of 15, counting how many land near the short service line.' },
      use: { zh: '低發球讓接發球的人無法直接進攻，是雙打每一分的起點。', en: 'A low serve stops the receiver from attacking straight away and starts nearly every doubles rally.' },
      bars: [['手感', 'Touch', 94], ['穩定', 'Consistency', 92], ['專注', 'Focus', 88], ['手腕控制', 'Wrist control', 85]] }
  ];

  w.BADMINTON = { LIST: LIST, makeClip: makeClip };
})(window);
