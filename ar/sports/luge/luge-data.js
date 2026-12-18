/* Luge (Olympic) — 5 lessons: the start (start handles and paddling), the lying position, steering, the finish, doubles.
 * Side view of a slider on a luge sled. The figure faces +x = the way the sled travels (feet first, lying on the back), so the sled goes to
 * the RIGHT. The sled is drawn at the figure's scale (0.0095 m per unit): two runners (steels) with the curved front "horns", a seat pod,
 * the pull handles; the ice is a light band with ticks that slide past. Nothing here is a photo.
 *
 * Sources opened for the rules and the equipment (numbers are theirs; wording is my own):
 *  - FIL (International Luge Federation), "International Luge Regulations - Artificial Track", 2024 edition (IRO), the copy of FIL's own PDF
 *    "2024-iro-with-amendements-2025.pdf" kept by the Internet Archive (the FIL site www.fil-luge.org itself did not answer - connection timed out
 *    on every try on 18 Dec 2026, so the PDF was read from web.archive.org). Used:
 *      Sled chapter 1.2 weights singles 21-25 kg, doubles 25-30 kg;  1.3.1 / 1.3.2 the pod may not go past the athlete's shoulders at the back nor past
 *      the front edge of the kneecap at the front (doubles: front man's kneecap to back man's shoulders), doubles seat height 170 mm,
 *      doubles athletes sit one behind the other;  1.3.3 runner plus steel at most 50 mm wide / 80 mm high, runner horns at least 270 mm high,
 *      foot supports for the back man of a doubles sled at most 300 mm long, runner there at most 130 mm high;  1.3.4.1 doubles steels 410-450 mm apart;
 *      steering "must result from the function of the sled components", on a doubles sled it may be supplemented by foot supports for the person on the back.
 *      Race clothing 2.1 gloves: spikes at most 5 mm; 2.2 safety helmet mandatory; 2.3 luge shoes mandatory.
 *      Start rules 1.3: green light, start within 20 s (singles) / 35 s (doubles) of "Track is clear"; the start is valid when the athlete has left the
 *      start handles with a push and set the sled moving; no flying start; 1.5 no help to accelerate.  Start facility 3.4: flat iced area to sit on, at least 2000 mm
 *      to the handles, two handles 230-270 mm above the ice, 700 +-10 mm apart, at least 130 mm long, start ramp gradient 20-25 %, 10-30 m long; start light barrier
 *      5-10 m after the handles.  General rules 3.1: the athlete travels on the sled from start to finish "in a seated or reclined position"; after a crash he must be
 *      in contact with the sled at the finish;  3.2 pushing, paddling or walking with the sled to the finish barrier = disqualification.
 *      Finish 2.1: the finish light barrier is triggered by athlete or sled, the athlete (the pair) must be in contact with the sled; 2.2 a zone where the athlete must
 *      be able to leave the track without help; light barriers 300 mm above the bottom of the track.
 *  - "Interdisciplinary Health and Performance Management of the Sliding Athlete: A Clinical Commentary", Int J Sports Phys Ther
 *    (ijspt.scholasticahq.com/article/146093): luge start in six phases (block, compression, pull, extension, push-off, paddle; typically 3-6 paddles with the
 *    spiked glove fingertips), lying position on the back with the chin slightly tucked and the feet against the runners, braking after the finish by sitting up with the
 *    shoe covers on the ice and lifting the front of the sled.
 *  - slidingonice.com "How to Slide - Luge": rock back once or twice, pull hard on the handles, paddle, then lie low and still; steering is a whole-body job
 *    (head leads, then shoulders, then feet), foot steering only for big moves; on straights stay still.
 *  - TNT Sports "How do you correctly steer a luge" (tntsports.co.uk): press the leg of the side opposite the turn onto its runner, drive the shoulder on the turn's
 *    side into the pod, shift weight to the turn side, lift the handle on that side; too early a steer lengthens the skid.
 *  - NBC Olympics "How does Olympic luge work?" and Team GB "Explained: Luge": feet first on the back, no brakes or handlebars, steering by shoulders and calves,
 *    spiked gloves, speeds above 140 km/h; women's doubles joined the Olympics at Milano Cortina 2026.
 *  - CBS Sports (quoting the Seattle Times) on doubles: the heavier rear driver lies behind, the lighter front driver is nestled between his legs (secondary source).
 *
 * Geometry (0.0095 m per unit). Ice frame: x along the track, H = height above the ice. Sled frame: x from the hip along the sled, H above the ice.
 *   HIPH 26.5 = the hip joint lying on the pod (pod top 20 + the radius of the hip ball);  runners 8 high (<= 80 mm), horns up to 28 (>= 270 mm);
 *   start handles 26 high (230-270 mm), light barrier 31 high (300 mm), seat pod 10.5-20 high.
 * Pose keys handed to the painter (defaults in `base`): dx sled shift, pit nose-up pitch (finish only), mhd msh mhn mlg mpd mdim mbm fade-in rings and the dimension line,
 *   yw sled yaw (top-view inset), ps right-shoulder pressure, pc left-calf pressure, ph head look, sg start handles drawn, bm finish beam drawn, db the back man (doubles) drawn.
 * ASSUMPTIONS (marked in the report): the length of the runners and where the two bridges sit (the rules fix the pod by the athlete's shoulders and kneecaps and give
 * no runner length in the part read); the pull handles on the pod beside the hips; the back man's pose in doubles (the rules give "one behind the other" and foot supports
 * on the runners; the straddling pose follows the CBS / Seattle Times text); hand shape 'claw' for the spiked glove on the ice; feet at 90 degrees to the shin on the
 * horns; the head tilt of 12 degrees ("chin slightly tucked").
 */
(function (w) {
  'use strict';
  var KF = w.KTFigure, S = KF.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function V(x, y) { return { x: x, y: y }; }
  function pick(zh, en) { return (w.KT && w.KT.pick) ? w.KT.pick(zh, en) : en; }
  var GY = 214, CX = 210, HIPH = 26.5, HX = 40, HHT = 26, FOOT = { x: 87.5, h: 30 }, BEAMX = 10, BEAMH = 31;
  var DARK = '#3A3F4E', GREY = '#8F95A3', ICE = '#DCEBF7';

  function ik(b, t, L1, L2, bend) {                       // the shin angle the figure engine will find (so the foot angle can be set to "shin + 90")
    var dx = t.x - b.x, dy = t.y - b.y, d = Math.sqrt(dx * dx + dy * dy);
    d = Math.max(Math.abs(L1 - L2) + 0.01, Math.min(L1 + L2 - 0.01, d));
    var a0 = Math.atan2(dx, dy) / D2R, c = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d);
    var al = Math.acos(Math.max(-1, Math.min(1, c))) / D2R, ua = a0 + bend * al;
    var mid = { x: b.x + L1 * Math.sin(ua * D2R), y: b.y + L1 * Math.cos(ua * D2R) };
    return Math.atan2(t.x - mid.x, t.y - mid.y) / D2R;
  }

  /* ---------- one world, built around a sled whose hip sits at ice x = S0 ---------- */
  function world(S0) {
    function tw(x, hh, dx, pit) {                         // sled frame -> ice frame, nose-up pitch about the rear end (-70, 0)
      var a = (pit || 0) * D2R, cs = Math.cos(a), sn = Math.sin(a), rx = x + 70;
      return { x: S0 + (dx || 0) - 70 + rx * cs - hh * sn, h: rx * sn + hh * cs };
    }
    function P(o) {
      var dx = o.dx || 0, pit = o.pit || 0, hip = tw(0, HIPH, dx, pit), q = { x: hip.x, y: GY - hip.h, t: (o.t || 0) - pit, h: o.h || 0, dx: dx, pit: pit, face: 1, kbN: 1, kbF: 1 };
      function sl(pt) { var r = tw(pt.x, pt.h, dx, pit); return { x: r.x, y: GY - r.h }; }
      function iw(pt) { return { x: S0 + pt.x, y: GY - pt.h }; }
      q.hN = o.hNw ? iw(o.hNw) : sl(o.hN || { x: -2, h: 26 }); q.hF = o.hFw ? iw(o.hFw) : sl(o.hF || { x: -1, h: 25.5 });
      q.fN = o.fNw ? iw(o.fNw) : sl(o.fN || FOOT); q.fF = o.fFw ? iw(o.fFw) : sl(o.fF || { x: FOOT.x - 1, h: FOOT.h });
      var hp = { x: q.x, y: q.y };
      q.ftN = typeof o.ftN === 'number' ? o.ftN : ik(hp, q.fN, 44, 44, 1) + 90;
      q.ftF = typeof o.ftF === 'number' ? o.ftF : ik(hp, q.fF, 44, 44, 1) + 90;
      q.wN = o.wN || 0; q.wF = o.wF || 0; q.hsN = o.hsN || 'grip'; q.hsF = o.hsF || 'grip';
      for (var k in o) if (!(k in q) && typeof o[k] === 'number') q[k] = o[k];
      return q;
    }
    return { S0: S0, tw: tw, P: P };
  }

  var BASE = { dx: 0, pit: 0, mhd: 0, msh: 0, mhn: 0, mlg: 0, mpd: 0, mdim: 0, mbm: 0, yw: 0, ps: 0, pc: 0, ph: 0, sg: 0, bm: 0, db: 0, wN: 0, wF: 0, hsN: 'grip', hsF: 'grip', kbN: 1, kbF: 1, face: 1 };

  /* ---------- the lessons' key positions ---------- */
  function frames(id, K) {
    var P = K.P, LIE = { t: -90, h: 12 };
    function lie(ex) { return P(m(LIE, ex || {})); }
    function end(fr, hold, cz, ce) { var last = fr[fr.length - 1].p; fr.push({ d: hold, p: m(last), c: cap(cz, ce) }); fr.push({ d: 20, p: m(last) }); return fr; }
    var hdl = { hNw: { x: HX, h: HHT }, hFw: { x: HX - 1, h: HHT }, hsN: 'grip', hsF: 'grip', sg: 1 };

    if (id === 'start') {
      // hips on the pod; the sled slides (dx) while the hands stay on the fixed start handles
      var ready = P(m(hdl, { dx: 0, t: 38, h: -28 })), rockB = P(m(hdl, { dx: 12, t: 18, h: -10 })), comp = P(m(hdl, { dx: -14, t: 45, h: -35 })),
        pull = P(m(hdl, { dx: -10, t: 46, h: -38 })), ext = P(m(hdl, { dx: 10, t: 25, h: -15 })), push = P(m(hdl, { dx: 38, t: 0, h: 0 }));
      function pad(dx, hand, hx, ex) {                    // reclined, one gloved hand on the ice at ice-x hx
        var o = { dx: dx, t: -62, h: -8, sg: 1, hsN: 'grip', hsF: 'grip', hN: { x: 6, h: 30 }, hF: { x: 7, h: 29.5 } };
        if (hand === 'N') { o.hNw = { x: hx, h: 11 }; o.hsN = 'claw'; o.wN = -25; } else { o.hFw = { x: hx, h: 11 }; o.hsF = 'claw'; o.wF = -25; }
        return P(m(o, ex || {}));
      }
      var s1a = pad(56, 'N', 26), s1b = pad(76, 'N', 26), s2a = pad(80, 'F', 56), s2b = pad(104, 'F', 56), s3a = pad(124, 'N', 100), s3b = pad(148, 'N', 100),
        flat = P({ dx: 158, t: -90, h: 12, sg: 1 });
      return end([
        { d: 800, p: m(ready), c: cap('坐在平坦的冰面上，雙手握住兩個起跑把手（離冰約 23–27 公分）', 'Sit on the flat start ice with both hands on the start handles (about 23 to 27 cm above the ice)') },
        { d: 650, p: m(rockB), c: cap('身體和雪橇向前搖（1–2 次），累積動能', 'Rock the body and sled forward, once or twice, to build movement') },
        { d: 650, p: m(comp), c: cap('再向後拉，上身折向膝蓋，肩和髖都屈起來', 'Rock back and fold the body forward, shoulders and hips bent') },
        { d: 550, p: m(pull), c: cap('用力拉住把手，把身體和雪橇一起往前帶', 'Pull hard on the handles to drive body and sled forward') },
        { d: 600, p: m(ext), c: cap('髖部向前推，上身挺起，直到髖部和把手對齊', 'Drive the hips forward and straighten up until the hips are level with the handles') },
        { d: 550, p: m(push), c: cap('最後從把手上推出去：雪橇動起來才算有效起跑', 'Push off the handles: the start counts once you have left them with a push and the sled moves') },
        { d: 500, p: m(s1a), c: cap('身體向後靠，用手套指尖的小釘子在冰上划第一下', 'Lean back and paddle: the spiked fingertips of the glove dig into the ice') },
        { d: 500, p: m(s1b), c: cap('手向後划過身側，雪橇向前滑', 'The hand pulls back past the side while the sled slides ahead') },
        { d: 450, p: m(s2a), c: cap('換另一隻手，再划一下', 'Change hands for the next paddle') },
        { d: 450, p: m(s2b), c: cap('通常划 3–6 下，看賽道的長度', 'Usually 3 to 6 paddles, depending on the track') },
        { d: 450, p: m(s3a), c: cap('第三下', 'The third paddle') },
        { d: 450, p: m(s3b), c: cap('最後一下划完就把雙手收回', 'After the last paddle the hands come back') },
        { d: 700, p: m(flat), c: cap('躺平，手放在雪橇把手上，進入躺姿', 'Lie flat, hands on the sled handles: the lying position') }],
        800, '起跑有效，之後不能靠推或划衝過終點', 'The start is done; from here you may not push or paddle');
    }
    if (id === 'lie') {
      return end([
        { d: 700, p: lie({ t: -30, h: 0, mpd: 1 }), c: cap('坐在座椅（雪橇墊）上，雙腳放在雪橇滑板前端的彎曲部分，手握把手', 'Sit on the seat pod, feet on the curved front of the runners, hands on the handles') },
        { d: 700, p: lie({ t: -62, h: 4 }), c: cap('身體慢慢往後躺', 'Lie back slowly') },
        { d: 700, p: lie({ h: 0 }), c: cap('完全躺平在背上，腳朝前', 'Flat on your back, feet pointing the way you travel') },
        { d: 800, p: lie({ h: 12, mhd: 1 }), c: cap('下巴微收，頭靠在後面', 'Chin slightly tucked, head resting back') },
        { d: 800, p: lie({ mlg: 1 }), c: cap('小腿輕輕貼著滑板前端，雙腳不亂動', 'Calves rest lightly on the front of the runners, feet quiet') },
        { d: 800, p: lie({ msh: 1 }), c: cap('肩膀穩穩躺在座椅裡', 'Shoulders settle in the pod') },
        { d: 800, p: lie({ mhn: 1 }), c: cap('手輕握把手，手臂放鬆', 'Hands hold the handles lightly, arms relaxed') }],
        900, '直線時保持不動，讓雪橇自己滑', 'On the straights stay still and let the sled run');
    }
    if (id === 'steer') {
      var LL = { mhd: 0, ps: 0, pc: 0 };
      return end([
        { d: 700, p: lie(m(LL, {})), c: cap('直線：保持不動', 'On the straight: stay still') },
        { d: 800, p: lie({ h: 18, ph: 1, mhd: 1 }), c: cap('進彎前，頭先看向彎道（頭帶動身體）', 'Before a bend the head leads: look down the curve with the chin') },
        { d: 800, p: lie({ h: 18, ph: 1, ps: 1, msh: 1, yw: 4 }), c: cap('轉彎那一側的肩膀輕壓進座椅', 'The shoulder on the side of the turn presses into the pod') },
        { d: 900, p: lie({ h: 18, ph: 1, ps: 1, pc: 1, mlg: 1, yw: 9, fN: { x: FOOT.x, h: FOOT.h - 1.5 } }), c: cap('要大轉彎時，用另一側腿的小腿壓下那一邊的滑板（右彎壓左腿）', 'For a bigger turn press the calf of the other leg onto its runner (left calf for a right turn)') },
        { d: 800, p: lie({ h: 14, ph: 1, ps: 1, pc: 0, yw: 12, hN: { x: -2, h: 29 }, mhn: 1 }), c: cap('重心靠向轉彎方向，轉彎側的把手稍微提起', 'Weight shifts to the turn side and the handle on that side is lifted a little') },
        { d: 800, p: lie({ h: 12, yw: 4 }), c: cap('出彎後慢慢放鬆，回到不動', 'Out of the bend, ease off and go still again') }],
        900, '太早轉會滑出去；動作要小、要順', 'Steer too early and the sled skids: small and smooth');
    }
    if (id === 'finish') {
      var q = function (dx, ex) { return lie(m({ dx: dx }, ex || {})); };
      var sit1 = P({ dx: 14, t: -40, h: 0, fNw: { x: 14 + 76, h: 3 }, fFw: { x: 14 + 71, h: 3 }, ftN: 90, ftF: 90 }),
        sit2 = P({ dx: 42, t: 6, h: 0, pit: 8, fNw: { x: 42 + 70, h: 3 }, fFw: { x: 42 + 64, h: 3 }, ftN: 90, ftF: 90, hN: { x: 8, h: 26 }, hF: { x: 9, h: 25.5 } }),
        sit3 = P({ dx: 70, t: 8, h: 0, pit: 14, fNw: { x: 70 + 68, h: 3 }, fFw: { x: 70 + 62, h: 3 }, ftN: 90, ftF: 90, hN: { x: 8, h: 26 }, hF: { x: 9, h: 25.5 } });
      return end([
        { d: 800, p: q(-110, { bm: 1 }), c: cap('終點是一道橫過賽道的光電線', 'The finish is a light beam across the track') },
        { d: 800, p: q(-84, { bm: 1, mbm: 1 }), c: cap('雪橇或選手碰到光線，成績就停止', 'The time stops when the sled or the athlete breaks the beam') },
        { d: 700, p: q(-30, { bm: 1, mbm: 1, mhn: 1 }), c: cap('過線時身體必須接觸著雪橇；用推、划或走過線會被取消成績', 'You must still be in contact with the sled; pushing, paddling or walking it across the line means disqualification') },
        { d: 700, p: m(sit1, { bm: 1 }), c: cap('過線之後，才坐起來', 'Only after the line do you sit up') },
        { d: 800, p: m(sit2, { bm: 1 }), c: cap('雙腳（穿著鞋套）放到冰面上', 'Put your feet (in shoe covers) on the ice') },
        { d: 900, p: m(sit3, { bm: 1 }), c: cap('抬起雪橇的前端，慢慢停下來', 'Lift the front of the sled and slow down') }],
        800, '停穩後自己離開賽道，不需要別人幫忙', 'When stopped, leave the track under your own power');
    }
    // doubles: the front man is the main figure, the back man is drawn by the painter
    var FM = { db: 1 };
    return end([
      { d: 800, p: lie(m(FM, {})), c: cap('雙人雪橇：兩個人前後躺在同一台雪橇上', 'Doubles: two athletes lie one behind the other on one sled') },
      { d: 900, p: lie(m(FM, { mdim: 1 })), c: cap('座椅長度從後面那位的肩膀量到前面那位的膝蓋', 'The seat is measured from the back man\'s shoulders to the front man\'s kneecaps') },
      { d: 900, p: lie(m(FM, { mlg: 1 })), c: cap('後面的人雙腳放在滑板上的腳踏（最長 30 公分）上', 'The back man\'s feet rest on foot supports on the runners (30 cm long at most)') },
      { d: 900, p: lie(m(FM, { msh: 1 })), c: cap('轉彎方法和單人一樣；後面那位的雙腳可以幫忙轉向', 'Steering works as in singles; the back man\'s feet on the supports can add to it') },
      { d: 900, p: lie(m(FM, { mhn: 1 })), c: cap('兩個人都要保持不動，終點時兩個人都要接觸雪橇', 'Both stay still, and both must be in contact with the sled at the finish') }],
      900, '雙人雪橇比較重：25–30 公斤；起跑時限 35 秒', 'A doubles sled is heavier, 25 to 30 kg, and the start window is 35 s');
  }

  /* ---------- drawing ---------- */
  function ring(c, r, op, sc) { return op > 0.02 ? S.circle(c, r * sc, 'none', C.red, 1.6, ' opacity="' + (Math.round(op * 100) / 100) + '"') : ''; }
  function rotv(v, deg) { var a = Math.atan2(v.x, v.y) + deg * D2R, L = Math.sqrt(v.x * v.x + v.y * v.y); return { x: L * Math.sin(a), y: L * Math.cos(a) }; }
  function helmetSvg(J, sc) {                              // full-face helmet: a coloured cap over the head, with a small chin guard
    var hd = J.head, sh = J.sh, hr = KF.DIM.head * sc, dx = hd.x - sh.x, dy = hd.y - sh.y, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var u = V(dx / L, dy / L), f = V(-u.y, u.x), pts = [], a;
    function at(deg, r) { var q = deg * D2R; return V(hd.x + r * (u.x * Math.cos(q) + f.x * Math.sin(q)), hd.y + r * (u.y * Math.cos(q) + f.y * Math.sin(q))); }
    for (a = -105; a <= 140; a += 15) pts.push(at(a, hr + 1.8));
    var out = S.poly(pts.concat([pts[0]]), '#191D28', 1.3, '#2F7BD8');
    return out;
  }

  /* the plan (top) view inset for the steering lesson: the athlete's own left is the top edge of the picture */
  function planSvg(p) {
    var x0 = 12, y0 = 10, W = 150, H = 104, cx = x0 + W / 2, cy = y0 + 62, yw = p.yw || 0, o = '';
    o += S.rect(x0, y0, W, H, '#FFFFFF', '#C9CDD6', 1.4, ' rx="6"');
    o += S.text(x0 + 8, y0 + 14, pick('俯視圖', 'TOP VIEW'), { size: 9, fill: GREY, ls: '0.08em' });
    o += S.text(x0 + W - 8, y0 + 14, pick('→ 前進', 'travel →'), { size: 9, fill: GREY, anchor: 'end' });
    o += S.text(cx, y0 + 29, pick('左', 'LEFT'), { size: 8, fill: GREY, anchor: 'middle' });
    o += S.text(cx, y0 + H - 4, pick('右', 'RIGHT'), { size: 8, fill: GREY, anchor: 'middle' });
    var g = '<g transform="rotate(' + (Math.round(yw * 10) / 10) + ' ' + cx + ' ' + cy + ')">';
    var L0 = cx - 50, L1 = cx + 50, yl = cy - 13, yr = cy + 13;
    g += S.line(V(L0, yl), V(L1 - 10, yl), DARK, 4) + S.line(V(L1 - 10, yl), V(L1, yl - 5), DARK, 4);               // left runner and its horn
    g += S.line(V(L0, yr), V(L1 - 10, yr), DARK, 4) + S.line(V(L1 - 10, yr), V(L1, yr + 5), DARK, 4);               // right runner
    g += S.rect(L0 + 6, cy - 10, 62, 20, '#EEF1F6', DARK, 1.4, ' rx="8"');                                         // the pod
    g += S.circle(V(L0 + 2, cy), 5.5, 'none', DARK, 2);                                                            // the head, behind the pod
    var look = (p.ph || 0) * (yw >= 0 ? 1 : -1) * 6;
    g += S.line(V(L0 - 3, cy), V(L0 - 9, cy + look), DARK, 1.6);
    g += S.line(V(L0 + 12, cy - 9), V(L0 + 50, cy - 9), '#B9BDC8', 3) + S.line(V(L0 + 12, cy + 9), V(L0 + 50, cy + 9), '#B9BDC8', 3);
    g += S.line(V(L0 + 70, cy - 4), V(L1 - 12, cy - 4), '#B9BDC8', 3) + S.line(V(L0 + 70, cy + 4), V(L1 - 12, cy + 4), '#B9BDC8', 3);
    if (p.pc > 0.05) g += S.circle(V(L1 - 22, yl), 6 * p.pc + 1.5, C.red, 'none', 0, ' opacity="' + Math.min(1, 0.25 + p.pc * 0.75) + '"') + S.line(V(L1 - 22, yl - 12), V(L1 - 22, yl - 5), C.red, 2);
    if (p.ps > 0.05) g += S.circle(V(L0 + 20, cy + 10), 6 * p.ps + 1.5, C.red, 'none', 0, ' opacity="' + Math.min(1, 0.25 + p.ps * 0.75) + '"');
    g += '</g>';
    o += g;
    if (yw > 1) o += S.poly([V(cx + 56, cy - 6), V(cx + 66, cy + 4), V(cx + 62, cy + 18)], C.red, 2) + S.poly([V(cx + 57, cy + 14), V(cx + 62, cy + 19), V(cx + 67, cy + 13)], C.red, 2);
    return o;
  }

  function makeClip(s) {
    var id = s.id, S0 = id === 'start' ? 127 : id === 'doubles' ? 275 : id === 'finish' ? 220 : 193, sc = id === 'start' ? 1.1 : id === 'doubles' ? 1.15 : id === 'finish' ? 1.1 : 1.45, K = world(S0), F = frames(id, K);
    var runEnd = id === 'doubles' ? -200 : -76, podRear = id === 'doubles' ? -186 : -62, scroll = (id === 'start' || id === 'finish') ? 0 : 12;
    return {
      scale: sc, cx: CX, base: BASE, ground: false, advance: 0, labelAt: [330, 30], still: 0.3, frames: F,
      props: function (J, c) {
        var p = c.pose, gy = c.gy, SC = c.scale, back = '', fr = '', hud = '';
        var sx = function (x) { return CX + (x - CX) * SC; }, sh = function (hh) { return gy - hh * SC; };
        function X(x, hh) { return V(sx(S0 + x), sh(hh)); }                     // ice frame
        function T(x, hh) { var r = K.tw(x, hh, p.dx, p.pit); return V(sx(r.x), sh(r.h)); }   // sled frame
        // ---- the ice: a light band, the surface line and ticks that slide past ----
        var wy = sh(0), off = scroll ? (c.phase * 26 * scroll) % 26 : 0, i, ticks = '';
        back += S.rect(0, wy, 420, 260 - wy, ICE, 'none', 0);
        back += S.line(V(0, wy), V(420, wy), C.ink, 2.5, ' stroke-linecap="butt"');
        for (i = -1; i < 18; i++) { var tx = i * 26 - off; ticks += S.line(V(tx, wy + 7), V(tx - 7, wy + 15), '#B9BDC8', 1.5); }
        back += ticks;
        // ---- start handles (lesson 1) ----
        if (p.sg > 0.5) {
          back += S.line(X(HX + 8, 0), X(HX + 8, HHT - 1.5), GREY, 2.6 * SC) + S.line(X(HX - 8, HHT), X(HX + 9, HHT), '#2B2F3A', 4.2 * SC) + S.line(X(HX - 7, HHT - 2.2), X(HX + 8, HHT - 2.2), C.red, 1.2 * SC);
          fr += S.text(sx(S0 + HX + 8), wy + 14, pick('起跑把手', 'start handle'), { size: 8, fill: GREY, anchor: 'middle', weight: 600 });
        }
        // ---- finish line and light beam (lesson 4) ----
        if (p.bm > 0.5) {
          var bxs = sx(S0 + BEAMX);
          back += S.line(V(bxs, wy), V(bxs, wy - 62 * SC), '#2B2F3A', 2.2) + S.rect(bxs - 3, wy - 62 * SC - 4, 6, 6, '#2B2F3A', 'none', 0);
          back += S.line(V(bxs, wy), V(bxs, wy + 6), C.red, 2.4);
          fr += S.circle(V(bxs, sh(BEAMH)), 3.3 * SC, C.red, '#fff', 1.2);
          fr += S.text(bxs, wy - 62 * SC - 9, pick('終點', 'FINISH'), { size: 9, fill: C.red, anchor: 'middle', weight: 700 });
          fr += ring(V(bxs, sh(BEAMH)), 15, p.mbm, SC);
        }
        // ---- the back man in doubles (drawn first so the front man lies in front of him) ----
        var back2 = V(0, 0), bm = null;
        if (p.db > 0.5) {
          var hipB = K.tw(-128, HIPH, p.dx, p.pit), fB = K.tw(-44, 18, p.dx, p.pit), fB2 = K.tw(-45, 18, p.dx, p.pit), hB = K.tw(-134, 24, p.dx, p.pit), hB2 = K.tw(-132, 23.5, p.dx, p.pit);
          var qb = { x: hipB.x, y: GY - hipB.h, t: -90, h: 12, face: 1, kbN: 1, kbF: 1, hN: V(hB.x, GY - hB.h), hF: V(hB2.x, GY - hB2.h), fN: V(fB.x, GY - fB.h), fF: V(fB2.x, GY - fB2.h), wN: 0, wF: 0, hsN: 'grip', hsF: 'grip' };
          qb.ftN = ik(V(qb.x, qb.y), qb.fN, 44, 44, 1) + 90; qb.ftF = ik(V(qb.x, qb.y), qb.fF, 44, 44, 1) + 90;
          var JB = KF.solve(qb, { groundY: gy, scale: SC, cx: CX }); bm = JB;
          back += KF.mannequin(JB, qb, SC, KF.PAL.opp, KF.PAL.oppFar, KF.jointsOn());
          fr += helmetSvg(JB, SC);
        }
        // ---- the sled: seat pod and bridges (behind the slider), runners (in front) ----
        var pod = [T(podRear, 13), T(podRear + 2, 22), T(podRear + 14, 20.5), T(0, 19.6), T(44, 18.4), T(45, 11), T(36, 10.5), T(-40, 10.5)];
        back += S.poly(pod.concat([pod[0]]), DARK, 1.6, '#EEF1F6');
        back += S.line(T(podRear + 14, 20.5), T(44, 18.4), '#C9CDD6', 1.2);
        var bridges = id === 'doubles' ? [-150, -60, 30] : [-38, 30];
        bridges.forEach(function (bx) { back += S.line(T(bx, 8), T(bx, 11), GREY, 3 * SC); });
        var hornPts = [T(runEnd, 4), T(55, 4), T(68, 5), T(79, 10), T(88, 19), T(94, 27)];
        fr += S.poly(hornPts, DARK, 7 * SC) + S.poly(hornPts, '#C9CDD6', 4.6 * SC) + S.line(T(runEnd, 0.8), T(55, 0.8), GREY, 1.8 * SC);
        // the pull handles on the pod, from the hands to the pod top
        if (id !== 'start' || p.sg < 0.5) {
          [[J.hN, 19.6], [J.hF, 19.6]].forEach(function (hh) { fr += S.line(hh[0], V(hh[0].x - 1, T(0, hh[1]).y), '#2B2F3A', 1.6 * SC); });
        }
        // foot supports for the back man (doubles)
        if (id === 'doubles') {
          fr += S.line(T(-58, 14), T(-32, 14), '#8A6A3A', 3 * SC);
        }
        // ---- the glove marks when a hand digs into the ice (start) ----
        [J.hN, J.hF].forEach(function (hh) {
          if (hh.y > wy - 14 * SC && id === 'start') fr += S.line(V(hh.x - 4, wy - 0.8), V(hh.x - 18 * SC, wy - 0.8), '#FFFFFF', 2) + S.line(V(hh.x + 1, wy - 3.5), V(hh.x + 2, wy - 0.5), C.red, 1.6);
        });
        fr += helmetSvg(J, SC);
        // ---- pointers ----
        fr += ring(J.head, 21, p.mhd, SC) + ring(V((J.sh.x + J.hip.x) / 2, (J.sh.y + J.hip.y) / 2 - 2), 20, p.msh, SC) + ring(J.hN, 13, p.mhn, SC);
        fr += ring(V((J.kN.x + J.aN.x) / 2, (J.kN.y + J.aN.y) / 2), 17, p.mlg, SC) + ring(T(-20, 16), 17, p.mpd, SC);
        if (p.mhd > 0.02 && bm) fr += ring(bm.head, 21, p.mhd, SC);
        if (id === 'doubles') {
          if (bm) fr += ring(bm.sh, 15, p.msh, SC) + ring(V((bm.aN.x + bm.aF.x) / 2, bm.aN.y), 14, p.mlg, SC);
          if (p.mdim > 0.02) {
            var a = T(-186, 50), b = T(44, 50);
            fr += '<g opacity="' + Math.round(p.mdim * 100) / 100 + '">' + S.line(a, b, C.red, 1.6) + S.line(V(a.x, a.y - 5), V(a.x, a.y + 5), C.red, 1.6) + S.line(V(b.x, b.y - 5), V(b.x, b.y + 5), C.red, 1.6) +
              S.text((a.x + b.x) / 2, a.y - 7, pick('座椅長度：後面的肩 → 前面的膝', 'seat: back man\'s shoulders → front man\'s kneecaps'), { size: 9, fill: C.red, anchor: 'middle', weight: 600 }) + '</g>';
          }
        }
        // the way the sled travels
        if (id !== 'start') hud += S.line(V(300, 60), V(342, 60), C.ink, 2) + S.poly([V(334, 55), V(342, 60), V(334, 65)], C.ink, 2);
        if (id === 'steer') hud += planSvg(p);
        return { back: back, front: fr, hud: hud };
      }
    };
  }

  /* ---------- the five lessons ---------- */
  var LIST = [
    { id: 'start', n: 1, zh: '起跑與划冰', py: 'The Start: Handles and Paddling', en: 'Start and Paddling',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '背、肩、手臂、髖部', en: 'Back, shoulders, arms, hips' },
      equip: { zh: '雪橇、起跑把手、帶小釘的手套', en: 'Sled, start handles, spiked gloves' }, dose: { zh: '3 組 × 5 次起跑，每次只想一個階段', en: '3 sets × 5 starts, one phase in mind each time' },
      tags: { zh: ['拉把手', '手套釘划冰'], en: ['Pull the handles', 'Spiked-glove paddling'] },
      note: { zh: '握把手 · 搖 · 拉 · 推出去 · 划冰 · 躺下', en: 'HANDLES · ROCK · PULL · PUSH OFF · PADDLE · LIE BACK' },
      how: { zh: '坐在起跑區平坦的冰面上，雙手握住兩側的起跑把手。國際雪橇總會（FIL）規定：把手離冰 230 至 270 毫米，兩個把手相距約 700 毫米，長度至少 130 毫米。先把身體和雪橇向前、向後搖一兩次，再用力拉把手，髖部向前送、上身挺起，最後從把手上推出去。期刊 IJSPT 的專文把起跑分成六段：準備搖動、壓縮、拉、伸展、推出、划冰。離開把手後，用手套指尖的小釘子在冰上划，通常 3 到 6 下，再躺平。FIL 的規定：綠燈亮、收到「賽道已清空」後，單人要在 20 秒內起跑；離開把手並推動雪橇才算起跑有效；不准別人幫忙加速，也不准「飛躍式起跑」。',
        en: 'Sit on the flat start ice with both hands on the start handles at your sides. FIL sets the handles 230 to 270 mm above the ice, about 700 mm apart and at least 130 mm long. Rock your body and the sled back and forth once or twice, pull hard on the handles, drive the hips forward and straighten up, then push off the handles. A sports-medicine article in IJSPT splits the start into six phases: block, compression, pull, extension, push-off and paddle. After you let go, dig the spiked fingertips of your gloves into the ice, usually 3 to 6 times, and then lie back. FIL rules: after the green light and the "track is clear" call a singles slider must start within 20 s; the start is valid once you have left the handles with a push and the sled is moving; nobody may help you accelerate and a flying start is not allowed.' },
      mistakes: { zh: '只用手臂拉、髖部沒有跟上；划得又長又慢；太早躺下、還沒推出去；手套的釘子超過規定長度（最長 5 毫米）。', en: 'Pulling with the arms only and leaving the hips behind; long, slow paddles; lying back before the push-off is finished; spikes longer than the 5 mm limit.' },
      practice: { zh: '先分段練：只練搖和拉、再加上推出，最後加上划冰。每個階段 5 次，最後連成一個動作。', en: 'Practise it in parts: rock and pull only, then add the push-off, then the paddles; five of each, then join them into one movement.' },
      use: { zh: '起跑決定了一整趟的初速，是雪橇少數可以用力量直接加速的地方。', en: 'The start sets your speed for the whole run; it is the one place where your own strength speeds the sled up.' },
      bars: [['爆發力', 'Power', 92], ['協調', 'Coordination', 85], ['背部力量', 'Back strength', 85], ['時機', 'Timing', 85]] },

    { id: 'lie', n: 2, zh: '躺姿', py: 'The Lying Position', en: 'Lying Position',
      type: { zh: '基礎', en: 'Basics' }, muscles: { zh: '核心、頸、小腿、手臂', en: 'Core, neck, calves, arms' },
      equip: { zh: '雪橇（座椅、滑板、把手）', en: 'Sled (seat pod, runners, handles)' }, dose: { zh: '先在乾地上用墊子練 5 分鐘，再上冰', en: '5 minutes on a mat first, then on the ice' },
      tags: { zh: ['背朝下、腳朝前', '保持不動'], en: ['On the back, feet first', 'Stay still'] },
      note: { zh: '躺平 · 下巴收 · 小腿貼滑板 · 手輕握 · 不亂動', en: 'FLAT · CHIN IN · CALVES ON RUNNERS · LIGHT GRIP · STILL' },
      how: { zh: '雪橇選手背部朝下、雙腳朝前躺在座椅上。FIL 規定選手從起點到終點必須坐著或躺著留在雪橇上。頭靠後、下巴微收，雙腳放在滑板前端向上彎起的部分（FIL 規定這個彎角至少 270 毫米高），小腿輕輕貼著，肩膀和小腿穩定在座椅裡，手輕握把手。IJSPT 的專文說頭和下巴要保持在固定位置；專業教學網站也提醒：在直線上保持不動，讓雪橇自己跑。雪橇沒有手把方向盤，也沒有煞車。',
        en: 'A luge slider lies on the back, feet first, on the seat pod. FIL requires the athlete to stay on the sled from start to finish in a seated or reclined position. Head back, chin slightly tucked, feet resting on the upturned front ends of the runners (FIL says those horns are at least 270 mm high), calves lightly in contact, shoulders and lower legs steady in the pod, and a relaxed hold on the handles. The IJSPT article notes the head and chin stay in a fixed position, and a coaching site adds: on the straights stay as still as you can and let the sled run. A luge has no steering wheel and no brakes.' },
      mistakes: { zh: '頭抬太高；全身緊繃；一直亂動腳；坐起來（會被處罰）。', en: 'Holding the head up high; a stiff body; fidgeting with the feet; sitting up during the run (penalised).' },
      practice: { zh: '在墊子上躺好，閉眼數 10 秒保持不動，再睜眼檢查頭、肩、腳的位置。', en: 'Lie on a mat, hold still for a 10-second count, then check head, shoulders and feet.' },
      use: { zh: '好的躺姿讓雪橇穩定又低風阻，所有轉彎動作都從這個姿勢開始。', en: 'A good lying position keeps the sled steady and low in the wind, and every steering move starts from it.' },
      bars: [['穩定', 'Stability', 92], ['放鬆', 'Relaxation', 88], ['核心', 'Core', 80], ['姿勢', 'Posture', 90]] },

    { id: 'steer', n: 3, zh: '轉彎', py: 'Steering with Shoulders, Legs and Calves', en: 'Steering',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '頸、肩、小腿、核心', en: 'Neck, shoulders, calves, core' },
      equip: { zh: '雪橇、賽道', en: 'Sled, track' }, dose: { zh: '先在慢速或短賽道上練，每次只練一個轉彎動作', en: 'On a slow or short track, one steering move at a time' },
      tags: { zh: ['頭先看、肩再壓、腿最後', '動作要小'], en: ['Head, then shoulder, then legs', 'Small moves'] },
      note: { zh: '頭帶 · 肩壓 · 小腿壓滑板 · 重心靠向彎道', en: 'HEAD LEADS · SHOULDER · CALF ON RUNNER · LEAN IN' },
      how: { zh: '雪橇沒有方向盤，選手用身體轉彎。教學網站 slidingonice 說：轉彎從頭開始，下巴看向彎道，再帶動肩膀，最後才是雙腳；只用腳轉是常見的誤解，腳的動作只用在需要大轉向的時候。TNT Sports 說明：把轉彎那一側的肩膀壓進座椅，重心靠向彎道方向，並用「另一側腿」的小腿壓住那一側的滑板（要右轉就壓左小腿），轉彎側的把手稍微提起。NBC 和 Team GB 也說：雪橇用肩膀和小腿的壓力來轉。右上角的俯視圖畫出右轉：左小腿壓住左邊滑板，右肩壓進座椅。',
        en: 'A luge has no steering wheel; the slider steers with the body. The coaching site slidingonice says steering starts at the head: the chin looks down the curve, which turns the shoulders and then the feet, and steering with the feet alone is a common mistake; foot steering is kept for big moves. TNT Sports explains the pressures: drive the shoulder on the turn side into the pod, shift your weight towards the bend, press the calf of the opposite leg onto its runner (for a right turn, press the left calf), and lift the handle on the turn side a little. NBC and Team GB also say the sled turns by shoulder and calf pressure. The top-view box in the corner shows a right turn: the left calf presses the left runner and the right shoulder presses into the pod.' },
      mistakes: { zh: '太早開始轉（雪橇會滑出去、要再修正）；先用腳再用身體（會反向轉）；動作太大、一直修正。', en: 'Steering too early (the sled skids and needs correcting); starting with the feet before the upper body (it turns the wrong way first); big moves and constant corrections.' },
      practice: { zh: '先在地上練「頭先看」的順序：頭、肩、腿，再在慢速的冰上加上小腿壓力。', en: 'First learn the order on a mat: head, shoulder, legs; then add the calf pressure on slow ice.' },
      use: { zh: '時速超過 100 公里，只有小小的動作才能把雪橇留在最快的線上。', en: 'At over 100 km/h only small, smooth moves keep the sled on the fastest line.' },
      bars: [['精準', 'Precision', 92], ['反應', 'Reaction', 90], ['控制', 'Control', 90], ['放鬆', 'Relaxation', 80]] },

    { id: 'finish', n: 4, zh: '終點與減速', py: 'The Finish and Slowing Down', en: 'The Finish',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '核心、腿、手臂', en: 'Core, legs, arms' },
      equip: { zh: '雪橇、鞋套', en: 'Sled, shoe covers' }, dose: { zh: '跟教練在短賽道練習過線與停車', en: 'With a coach on a short track: crossing the line and stopping' },
      tags: { zh: ['過線時要接觸雪橇', '過線後才坐起'], en: ['In contact at the line', 'Sit up after the line'] },
      note: { zh: '光電線 · 不推不划 · 過線後坐起 · 腳放冰上 · 抬前端', en: 'LIGHT BEAM · NO PUSHING · SIT UP AFTER · FEET DOWN · LIFT NOSE' },
      how: { zh: '終點是一道光電線（高度離賽道底部約 300 毫米）。FIL 規定：選手或雪橇碰到光線，成績就停止，而且選手必須接觸著雪橇。如果在終點前出了狀況，選手要在身體接觸雪橇的情況下讓雪橇碰到光線；用推、划或走的把雪橇送過線，會被取消成績（雙人要兩個人都接觸）。過線之後才可以坐起來。IJSPT 的專文說：減速時選手坐起來，穿著鞋套的雙腳放在冰面上，並把雪橇前端抬起來。FIL 也規定主辦單位要留一塊區域，讓選手不靠別人幫忙就能離開賽道（奧運、世錦賽和世界盃）。',
        en: 'The finish is a light beam across the track (set about 300 mm above the bottom of the track). FIL rules: the time stops when the sled or the athlete breaks the beam, and the athlete must be in contact with the sled. If something goes wrong before the line, the athlete must still reach the beam in contact with the sled; pushing, paddling or walking the sled over the line means disqualification (in doubles both athletes must be in contact). Only after the line do you sit up. The IJSPT article describes slowing down by sitting up with the shoe covers on the ice and lifting the front of the sled. FIL also asks organisers for an area where the athlete can leave the track without help (Olympics, World Championships and World Cups).' },
      mistakes: { zh: '還沒過線就坐起來；過線前下車用腳推；坐起來太快、身體失去平衡。', en: 'Sitting up before the line; getting off and pushing before the line; sitting up too fast and losing balance.' },
      practice: { zh: '在短賽道練習：過線、坐起、雙腳放下、慢慢停下，每一步都慢。', en: 'On a short track practise: cross the line, sit up, feet down, slow to a stop, one calm step at a time.' },
      use: { zh: '成績在過線的一瞬間就決定了，之後的減速是為了安全。', en: 'The result is decided the moment you cross the line; slowing down afterwards is about safety.' },
      bars: [['控制', 'Control', 88], ['平衡', 'Balance', 85], ['安全', 'Safety', 92], ['時機', 'Timing', 85]] },

    { id: 'doubles', n: 5, zh: '雙人雪橇', py: 'Doubles', en: 'Doubles',
      type: { zh: '整合', en: 'Team' }, muscles: { zh: '核心、腿、全身協調', en: 'Core, legs, whole-body teamwork' },
      equip: { zh: '雙人雪橇（25–30 公斤）', en: 'Doubles sled (25 to 30 kg)' }, dose: { zh: '兩個人一起練，先練一起躺好、一起保持不動', en: 'Together: first lie down together and stay still together' },
      tags: { zh: ['一前一後', '後面的腳踏幫忙轉向'], en: ['One behind the other', 'Foot supports help steer'] },
      note: { zh: '一前一後 · 座椅長度 · 腳踏 · 一起不動', en: 'ONE BEHIND · SEAT LENGTH · FOOT SUPPORTS · STILL' },
      how: { zh: '雙人雪橇有兩位選手，一前一後躺在同一台雪橇上（FIL 規定兩人要一前一後）。座椅的長度規定是：從後面那位選手的肩膀量到前面那位選手的膝蓋前緣；座椅高度最高 170 毫米。雪橇重 25 至 30 公斤，兩條滑板相距 410 至 450 毫米。FIL 說轉向要靠雪橇本身的構造，雙人雪橇上後面那位選手的腳踏可以幫忙轉向（腳踏最長 300 毫米）。CBS Sports 引用西雅圖時報：後面那位選手（通常較重）躺在後面，前面較輕的選手被夾在他的雙腿之間。單人雪橇的起跑要在 20 秒內，雙人是 35 秒；終點時兩個人都要接觸雪橇。本頁的後面選手姿勢是依這些資料畫的示意。女子雙人雪橇在 2026 年米蘭—科爾蒂納冬奧首次登場。',
        en: 'A doubles sled carries two athletes lying one behind the other (FIL requires them to sit one behind the other). The seat is measured from the back man\'s shoulders to the front edge of the front man\'s kneecaps, and its height is at most 170 mm. The sled weighs 25 to 30 kg and the steels are 410 to 450 mm apart. FIL says steering must come from the sled\'s own parts, and on a doubles sled it may be added to by foot supports for the person on the back (at most 300 mm long). CBS Sports, quoting the Seattle Times, says the heavier rear driver lies behind and the lighter front driver is nestled between his legs. A singles start window is 20 s, doubles 35 s, and at the finish both athletes must be in contact with the sled. The back man\'s pose here is a sketch built from these texts. Women\'s doubles made its Olympic debut at Milano Cortina 2026.' },
      mistakes: { zh: '兩個人動作不一致；後面的人亂動腳影響轉向；只有一個人接觸雪橇就過線。', en: 'The two moving differently; the back man fidgeting and upsetting the steering; crossing the line with only one of the two in contact.' },
      practice: { zh: '兩個人一起躺在雪橇上，先練「一起保持不動 10 秒」，再練一起起跑。', en: 'Lie on the sled together and hold still for 10 seconds, then practise the start together.' },
      use: { zh: '雙人項目的成績看兩個人像一個人一樣配合。', en: 'In doubles the result comes from two people acting as one.' },
      bars: [['默契', 'Teamwork', 95], ['穩定', 'Stability', 88], ['協調', 'Coordination', 90], ['時機', 'Timing', 88]] }
  ];

  w.LUGE = { LIST: LIST, makeClip: makeClip };
})(window);
