/* Bobsleigh and skeleton (Olympic) — 6 lessons: 1 the bobsleigh push start, 2 loading into the bob, 3 the driver's steering position,
 * 4 the brakeman and the brake, 5 the skeleton run-up and head-first dive, 6 skeleton lying face down and steering.
 * Side view; the figure and the sled travel to the RIGHT (+x); the camera follows the sled, so the ice (light band with ticks) slides left. The two-man
 * bob and the skeleton sled are drawn at the figure's scale (0.0095 m per unit). Nothing here is a photo.
 *
 * Sources opened (numbers are theirs, wording is mine):
 *  - IBSF International Rules BOBSLEIGH 2026 (ibsf.org/fileadmin/user_upload/Resources/Sports/Rules_Quotas/2026_2027/2026_International_Rules_BOBSLEIGH.pdf, opened
 *    on 18 Dec 2026): 10.6.5 "Only driving from the sitting position is allowed", after a crash the whole team must cross the finish with the sled, a sled that stops before
 *    the line = disqualified; 10.6.8 the start block may be stepped on but its rear edge not crossed, the team starts the timing within 60 s, the athletes accelerate the sled
 *    by pushing, no third-party help; 10.14 weights: 2-man sled at least 170 kg without crew, at most 390.5 kg with crew and equipment; 10.16.1 full-face helmet, 10.16.2
 *    spiked shoes (spikes in brush form, at most 1.5 mm across and 5 mm long, at least 250 per shoe); 12.1.3.1 gauge 670 mm, axle base 1690 mm (2-man), 2130 mm (4-man);
 *    12.2.3.3.2 front axle to the nose 600-750 mm; 12.2.6.3 rear axle to the tail 300-760 mm; 12.2.4.3 the driver's seat to the top of the cowling cut-out at least 650 mm,
 *    side cowling 580-650 mm high; 12.2.7 rear runner at most 1200 mm long; 12.2.8.2 harrow brake worked by two separate handles (handle at least 220 mm in the 2-man bob),
 *    teeth reach at least 50 mm below the runner's running surface (the ice); 12.2.8.3 push bars: the driver's push bar and side push bars retractable, the brakeman's
 *    handles fixed, 670-870 mm high; 12.2.8.5 steering ropes connect the steering handles to the steering mechanism.
 *  - IBSF International Rules SKELETON 2026 (.../2026_International_Rules_SKELETON_01.pdf): 10.6.5 only head-first prone driving, after the start (timing) the athlete may not
 *    lose contact with the sled, no handles, the athlete's arms outside the saddle, the athlete's helmet must break the finish beam, in a crash only contact with the sled is
 *    needed; 12.3 sled length 800-1250 mm, height 80-200 mm, runner gauge 340-380 mm; 12.5 saddle (no pushing aids); 10.14 sled + athlete at most 120 kg (women 102),
 *    sled at most 45 kg (women 38); 10.16 helmet, spiked shoes (same spike limits).
 *  - British Bobsleigh and Skeleton Association (BBSA) "Skeleton technique" and "Bobsleigh technique" (thebbsa.co.uk): standing start, push up to 65 m, spikes, one hand on
 *    the sled, sled placed in the start grooves; chin centimetres from the ice, feet and head hang over the sled, steering by shifting weight, pressing a knee or shoulder on one corner,
 *    a toe tap; bob: the pilot loads first, side pushers follow, the brakeman last, side handles collapse once aboard, the pilot steers with two ropes.
 *  - Int J Sports Phys Ther, "Interdisciplinary Health and Performance Management of the Sliding Athlete: A Clinical Commentary" (ijspt.scholasticahq.com/article/146093): bobsled
 *    push start phases (hit, push, maximal speed), loading front to back, pushers sit head-tucked with the trunk bent, the driver steers from below the cowling, the brakeman brakes
 *    after the line; skeleton start: block, drive, transition, maximal speed, load; 14-18 steps; at the load the hands cross the saddle and the outside leg pushes the athlete on, prone.
 *
 * Geometry (0.0095 m per unit). Bob frame: x along the bob from the REAR axle (x = 0) to the front axle (x = 178 = 1690 mm), nose tip 249 (front axle + 71 = 675 mm), tail -53 (rear axle -
 * 500 mm); H above the ice. Skeleton frame: x from the rear of the sled (0) to the front (121 = 1150 mm), top of the sled 14.
 * Pose keys handed to the painter (defaults in `base`): s ice scroll (units the ice has moved), bx finish line x, pbr push bar retract, bk brake pull, st steering angle (top view),
 * yw skeleton yaw (top view), ps / pk shoulder / knee pressure, qon + qx qh qt qd qhNx.. = the second figure (the brakeman, or the pilot in lesson 4), m* fade-in pointer rings.
 * ASSUMPTIONS (marked in the report): the side silhouette of the bob (rules give widths and heights, not the profile); the length of each runner (100 units) and the height of the
 * bob bottom (9 units); where the brake pivot, the push bars and the ropes' ends sit; the foot rests; hand shape grip on the bars; the toe-pointing of the trailing skeleton feet;
 * the skeleton saddle shape; the exact path of the dive.
 */
(function (w) {
  'use strict';
  var KF = w.KTFigure, S = KF.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function V(x, y) { return { x: x, y: y }; }
  function pick(zh, en) { return (w.KT && w.KT.pick) ? w.KT.pick(zh, en) : en; }
  var GY = 214, CX = 210, DARK = '#3A3F4E', GREY = '#8F95A3', ICE = '#DCEBF7';
  var B0 = 120, SK0 = 150;                                   // world x of the rear axle of the bob / of the rear of the skeleton sled
  var TOPH = 74, BOT = 9, STAND = 9;                          // side cowling top, bob bottom, runner standing surface
  var RBAR = { x: 10, h: 88 };
  var PUSHH = 88;                                              // push bar height (rule 670-870 mm above the standing surface)

  function ik(b, t, L1, L2, bend) {
    var dx = t.x - b.x, dy = t.y - b.y, d = Math.sqrt(dx * dx + dy * dy);
    d = Math.max(Math.abs(L1 - L2) + 0.01, Math.min(L1 + L2 - 0.01, d));
    var a0 = Math.atan2(dx, dy) / D2R, c = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d);
    var al = Math.acos(Math.max(-1, Math.min(1, c))) / D2R, ua = a0 + bend * al;
    var mid = { x: b.x + L1 * Math.sin(ua * D2R), y: b.y + L1 * Math.cos(ua * D2R) };
    return Math.atan2(t.x - mid.x, t.y - mid.y) / D2R;
  }
  /* one absolute figure pose from world points {x, h}: hip, hands, feet (h = height above the ice) */
  function Q(o) {
    var q = { x: o.x, y: GY - o.h, t: o.t || 0, h: o.hd || 0, face: 1, kbN: o.kbN || 1, kbF: o.kbF || 1 };
    function W(p) { return { x: p.x, y: GY - p.h }; }
    q.hN = W(o.hN); q.hF = W(o.hF); q.fN = W(o.fN); q.fF = W(o.fF);
    var hp = { x: q.x, y: q.y };
    q.ftN = typeof o.ftN === 'number' ? o.ftN : ik(hp, q.fN, 44, 44, q.kbN) + 90;
    q.ftF = typeof o.ftF === 'number' ? o.ftF : ik(hp, q.fF, 44, 44, q.kbF) + 90;
    q.wN = o.wN || 0; q.wF = o.wF || 0; q.hsN = o.hsN || 'grip'; q.hsF = o.hsF || 'grip';
    return q;
  }
  /* the second figure travels as flat numeric keys so it tweens with the clip */
  function pk(q) {
    return { qon: 1, qx: q.x, qy: q.y, qt: q.t, qd: q.h, qhNx: q.hN.x, qhNy: q.hN.y, qhFx: q.hF.x, qhFy: q.hF.y, qfNx: q.fN.x, qfNy: q.fN.y, qfFx: q.fF.x, qfFy: q.fF.y,
      qftN: q.ftN, qftF: q.ftF, qwN: q.wN, qwF: q.wF };
  }
  function unpk(p) {
    return { x: p.qx, y: p.qy, t: p.qt, h: p.qd, face: 1, kbN: 1, kbF: 1, hN: V(p.qhNx, p.qhNy), hF: V(p.qhFx, p.qhFy), fN: V(p.qfNx, p.qfNy), fF: V(p.qfFx, p.qfFy),
      ftN: p.qftN, ftF: p.qftF, wN: p.qwN, wF: p.qwF, hsN: 'grip', hsF: 'grip' };
  }
  var BASE = { s: 0, bx: 400, pbr: 0, bk: 0, st: 0, yw: 0, ps: 0, pk: 0, bf: 0, qon: 0, qx: 0, qy: 0, qt: 0, qd: 0, qhNx: 0, qhNy: 0, qhFx: 0, qhFy: 0, qfNx: 0, qfNy: 0, qfFx: 0, qfFy: 0,
    qftN: 0, qftF: 0, qwN: 0, qwF: 0, mh: 0, m2: 0, mf: 0, mt: 0, mhd: 0, mbr: 0, mrp: 0, mbm: 0, mpb: 0, mdv: 0, wN: 0, wF: 0, hsN: 'grip', hsF: 'grip', kbN: 1, kbF: 1, face: 1 };

  /* ---------- the running gait: 8 key poses per stride, linear in time, one foot always on the ice ---------- */
  function foot(u, a, b, lift) {                              // foot relative to the hip; stance moves back a+b over half a stride, swing carries it forward
    u = ((u % 1) + 1) % 1;
    if (u < 0.5) return { x: a - (a + b) * (u / 0.5), h: 3 };
    var k = (u - 0.5) / 0.5; return { x: -b + (a + b) * k, h: 3 + lift * Math.sin(Math.PI * k) };
  }
  function ftOf(hip, tgt, flat) { return flat ? 90 : ik(V(hip.x, GY - hip.h), V(tgt.x, GY - tgt.h), 44, 44, 1) + 90; }

  function frames(id) {
    function end(fr, hold, cz, ce) { var last = fr[fr.length - 1].p; fr.push({ d: hold, p: m(last), c: cap(cz, ce) }); fr.push({ d: 20, p: m(last) }); return fr; }
    var BH = 76;                                              // running hip height
    var PBAR = { x: 112, h: PUSHH }, RBAR = { x: 10, h: PUSHH };
    var seatP = { x: 118, h: 16 }, seatB = { x: 50, h: 16 };

    function pilotSeat(ex) {
      return Q(m({ x: B0 + seatP.x, h: seatP.h, t: 12, hd: -12, hN: { x: B0 + 150, h: 33 }, hF: { x: B0 + 149, h: 32.5 }, fN: { x: B0 + 196, h: 24 }, fF: { x: B0 + 195, h: 23.5 }, hsN: 'grip', hsF: 'grip' }, ex || {}));
    }
    function brakeSeat(ex) {
      return Q(m({ x: B0 + seatB.x, h: seatB.h, t: 25, hd: -25, hN: { x: B0 + 72, h: 14 }, hF: { x: B0 + 71, h: 14.5 }, fN: { x: B0 + 130, h: 22 }, fF: { x: B0 + 129, h: 21.5 }, hsN: 'grip', hsF: 'grip' }, ex || {}));
    }

    if (id === 'push') {
      // 3 strides, 8 key poses each; the step gets longer and the back straightens a little
      var fr = [], s = 0, i, j, P = [{ a: 18, b: 24, lean: 62, lift: 18 }, { a: 24, b: 30, lean: 56, lift: 22 }, { a: 28, b: 34, lean: 50, lift: 26 }];
      var caps = { '0-0': cap('起跑區：兩個人站在雪車後面，雙手抓住推桿／把手，身體壓低', 'At the start block: both stand behind the bob, hands on the push bar and handles, bodies low'),
        '0-4': cap('前幾步又短又有力，一步一步把雪車推動', 'The first steps are short and strong; the bob starts to move'),
        '1-0': cap('步幅漸漸加長，身體慢慢抬高', 'Steps get longer and the body rises a little'),
        '2-0': cap('腿全力蹬地，手臂把雪車往前推，穿帶釘的鞋', 'Legs drive hard on the ice (spiked shoes) while the arms push the bob forward'),
        '2-4': cap('隊友手握固定把手、駕駛握側推桿，一起推到起跑線', 'The brakeman pushes on fixed handles, the pilot on the side bar, together to the start line') };
      for (i = 0; i < 3; i++) for (j = 0; j < 8; j++) {
        var u = j / 8, pr = P[i], gN = foot(u, pr.a, pr.b, pr.lift), gF = foot(u + 0.5, pr.a, pr.b, pr.lift), hb = BH + 1.5 * Math.cos(4 * Math.PI * u);
        var PX = B0 + 26, BX = B0 - 74, gB = foot(u + 0.25, pr.a, pr.b, pr.lift), gB2 = foot(u + 0.75, pr.a, pr.b, pr.lift);
        var pil = Q({ x: PX, h: hb, t: pr.lean, hd: -pr.lean * 0.55, hN: { x: B0 + PBAR.x, h: PBAR.h }, hF: { x: B0 + PBAR.x - 10, h: PBAR.h }, fN: { x: PX + gN.x, h: gN.h }, fF: { x: PX + gF.x, h: gF.h },
          ftN: u < 0.5 ? 90 : undefined, ftF: u >= 0.5 ? 90 : undefined, hsN: 'grip', hsF: 'grip' });
        var brk = Q({ x: BX, h: hb, t: pr.lean, hd: -pr.lean * 0.55, hN: { x: B0 + RBAR.x, h: RBAR.h }, hF: { x: B0 + RBAR.x - 2, h: RBAR.h }, fN: { x: BX + gB.x, h: gB.h }, fF: { x: BX + gB2.x, h: gB2.h },
          hsN: 'grip', hsF: 'grip' });
        var p = m(pil, pk(brk), { s: s, mh: 0, m2: 0, mf: 0 });
        var cp = caps[i + '-' + j];
        if (i === 0 && j === 4) p.mf = 1; if (i === 2 && j === 4) { p.mh = 1; p.m2 = 1; } if (i === 2 && j === 0) p.mf = 1;
        fr.push({ d: 100, e: 'lin', p: p, c: cp });
        s += (pr.a + pr.b) / 4;
      }
      return fr;
    }

    if (id === 'load') {
      var runP = function (x, h, t, hand, ex) { return Q(m({ x: B0 + x, h: h, t: t, hd: -t * 0.5, hN: hand, hF: { x: hand.x - 8, h: hand.h }, fN: { x: B0 + x + 14, h: 3 }, fF: { x: B0 + x - 20, h: 3 }, ftN: 90, ftF: 90 }, ex || {})); };
      var sc = 0, mk = function (pil, brk, ex) { var p = m(pil, pk(brk), { s: sc, bf: 1 }, ex || {}); sc += 22; return p; };
      var bRun = function (x) { return runP(x, BH, 50, { x: B0 + RBAR.x, h: RBAR.h }); };
      var bar = { x: B0 + PBAR.x, h: PBAR.h }, bar2 = { x: B0 + PBAR.x, h: PBAR.h + 0 };
      var f0 = mk(runP(32, BH, 50, bar), bRun(-70), { pbr: 0, bf: 0 });
      var f1 = mk(runP(56, 84, 42, { x: B0 + 124, h: 80 }, { fN: { x: B0 + 60, h: 3 }, fF: { x: B0 + 42, h: 8 }, ftF: undefined }), bRun(-60), { pbr: 0.4, bf: 0 });
      var f2 = mk(Q({ x: B0 + 96, h: 96, t: 25, hd: -10, hN: { x: B0 + 128, h: 80 }, hF: { x: B0 + 124, h: 80 }, fN: { x: B0 + 130, h: 70 }, fF: { x: B0 + 126, h: 66 }, hsN: 'grip', hsF: 'grip' }), bRun(-52), { pbr: 1 });
      var f3 = mk(Q({ x: B0 + 112, h: 50, t: 14, hd: -14, hN: { x: B0 + 140, h: 40 }, hF: { x: B0 + 139, h: 40 }, fN: { x: B0 + 178, h: 28 }, fF: { x: B0 + 176, h: 27 }, hsN: 'grip', hsF: 'grip' }), bRun(-44), { pbr: 1 });
      var f4 = mk(pilotSeat(), Q({ x: B0 - 40, h: 80, t: 40, hd: -20, hN: { x: B0 + 10, h: 84 }, hF: { x: B0 + 8, h: 84 }, fN: { x: B0 - 26, h: 3 }, fF: { x: B0 - 52, h: 3 }, ftN: 90, ftF: 90 }), { pbr: 1, mh: 1 });
      var f5 = mk(pilotSeat(), Q({ x: B0 + 6, h: 100, t: 20, hd: -10, hN: { x: B0 + 34, h: 86 }, hF: { x: B0 + 32, h: 86 }, fN: { x: B0 + 44, h: 70 }, fF: { x: B0 + 38, h: 66 }, hsN: 'grip', hsF: 'grip' }), { pbr: 1 });
      var f6 = mk(pilotSeat(), Q({ x: B0 + 40, h: 52, t: 28, hd: -26, hN: { x: B0 + 70, h: 40 }, hF: { x: B0 + 69, h: 40 }, fN: { x: B0 + 108, h: 30 }, fF: { x: B0 + 106, h: 29 }, hsN: 'grip', hsF: 'grip' }), { pbr: 1 });
      var f7 = mk(pilotSeat(), brakeSeat(), { pbr: 1, mt: 1 });
      return end([{ d: 650, p: f0, c: cap('推到最快的時候，駕駛先上車', 'At full speed the pilot loads first') },
        { d: 600, p: f1, c: cap('駕駛放開推桿（推桿可以收起來），腳最後一蹬', 'The pilot lets go of the bar (it folds away) and drives off with the last step') },
        { d: 550, p: f2, c: cap('身體跳起，越過車身邊緣', 'He jumps up and over the edge of the cowling') },
        { d: 550, p: f3, c: cap('雙腿先伸進車頭，臀部坐下', 'The legs go into the nose first, then the seat') },
        { d: 650, p: f4, c: cap('駕駛坐好，雙手握住操縱繩；煞車手最後一個上車', 'The pilot is seated and holds the steering ropes; the brakeman loads last') },
        { d: 550, p: f5, c: cap('煞車手跳起，從後面進入', 'The brakeman jumps and swings in from behind') },
        { d: 600, p: f6, c: cap('先坐下來，再把頭和上身縮起來', 'He sits, then tucks his head and trunk down') },
        { d: 700, p: f7, c: cap('兩人都坐好、低頭縮身，推桿已收起', 'Both sit tucked down, with the push bars folded away') }],
        800, '整個上車過程要快，不能減慢雪車', 'Loading must be quick so the bob does not slow down');
    }

    if (id === 'drive') {
      var base = pilotSeat(), bs = brakeSeat();
      var ps = m(base, pk(bs), { bf: 1 });
      var pull = function (dx) { return m(pilotSeat({ hN: { x: B0 + 150 - dx, h: 33 }, hF: { x: B0 + 149 + dx, h: 32.5 } }), pk(bs), { bf: 1 }); };
      return end([
        { d: 800, p: m(ps, { mt: 1 }), c: cap('駕駛坐在最前面，身體壓低在車殼裡，只有頭露出來', 'The pilot sits at the front, low inside the cowling, only the head showing above it') },
        { d: 800, p: m(ps, { mh: 1 }), c: cap('雙手握著兩條操縱繩的把手，手肘彎曲、手腕放鬆', 'Both hands hold the handles of the two steering ropes, elbows bent, wrists easy') },
        { d: 800, p: m(ps, { mrp: 1 }), c: cap('繩子連到前輪軸上的轉向裝置', 'The ropes run to the steering mechanism on the front axle') },
        { d: 800, p: m(pull(5), { st: 5, mh: 1 }), c: cap('輕輕拉一條繩，前軸就轉一點點', 'A light pull on one rope swivels the front axle a little') },
        { d: 800, p: m(pull(-5), { st: -5, mh: 1 }), c: cap('轉向動作很小，拉另一條繩就往另一邊', 'The moves are tiny; the other rope turns it the other way') },
        { d: 800, p: m(ps, { mhd: 1 }), c: cap('眼睛看彎道出口；規則只允許坐著駕駛', 'Eyes through the bend to the exit; the rules allow driving from the sitting position only') }],
        900, '先在賽道上走一遍、記住每個彎', 'Walk the track first and learn every bend');
    }

    if (id === 'brake') {
      var pilotStill = pilotSeat();
      var hs = function (ex, bk) {                                                       // the brakeman, as the MAIN figure; the pilot is the second figure
        var he = { x: B0 + 48 + 24 * Math.cos(50 * bk * D2R), h: 14 + 24 * Math.sin(50 * bk * D2R) };
        return m(brakeSeat(m({ t: 25 - 40 * bk, hd: -25 + 20 * bk, hN: he, hF: { x: he.x - 1, h: he.h + 0.5 } }, ex || {})), pk(pilotStill), { bf: 1, bk: bk });
      };
      var sp = 0, adv = function (d) { sp += d; return sp; };
      var a0 = m(hs({}, 0), { s: 0, bx: 330 }), a1 = m(hs({}, 0), { s: adv(90), bx: 330 - 90 }), a2 = m(hs({}, 0), { s: adv(160), bx: 330 - 250 }), a3 = m(hs({}, 0), { s: adv(150), bx: 330 - 400 }),
        a4 = m(hs({}, 0.5), { s: adv(40), bx: 330 - 440 }), a5 = m(hs({}, 1), { s: adv(26), bx: 330 - 466 }), a6 = m(hs({}, 1), { s: adv(12), bx: 330 - 478 }), a7 = m(hs({}, 1), { s: adv(2), bx: 330 - 480 });
      return [
        { d: 700, e: 'lin', p: m(a0, { mbm: 0, mh: 1 }), c: cap('煞車手坐在後面，雙手各握一個煞車把手，低頭縮身', 'The brakeman sits at the back, one hand on each brake handle, head and body tucked') },
        { d: 650, e: 'lin', p: a1, c: cap('全程不煞車，一直等到過了終點線', 'No braking during the run: wait until the finish line is crossed') },
        { d: 650, e: 'lin', p: m(a2, { mbm: 1 }), c: cap('整個隊伍連同雪車一起過線，成績才算', 'The whole team must cross the line with the sled to be ranked') },
        { d: 600, e: 'lin', p: a3, c: cap('過線之後才開始煞車', 'Only after the line does the braking start') },
        { d: 600, e: 'lin', p: m(a4, { mbr: 1 }), c: cap('兩手一起往上、往後拉把手', 'Pull both handles up and back together') },
        { d: 700, e: 'lin', p: m(a5, { mbr: 1 }), c: cap('把手帶動煞車，尖齒插進冰裡（至少 5 公分）', 'The handles swing the brake and its teeth bite into the ice (at least 5 cm)') },
        { d: 800, e: 'lin', p: a6, c: cap('雪車慢慢停下來', 'The bob slows down') },
        { d: 700, e: 'lin', p: a7, c: cap('停穩了再放開把手，然後下車', 'When it has stopped, let go and climb out') },
        { d: 20, e: 'lin', p: a0 }];
    }

    // ---------- skeleton (sled frame: x from the rear of the sled) ----------
    var TOPK = 14, HIPK = 20.5;
    function sk(x, h) { return { x: SK0 + x, h: h }; }
    function prone(ex) {                                                                // lying face down, head forward, arms outside the saddle, legs trailing
      return Q(m({ x: SK0 + 62, h: HIPK, t: 90, hd: 10, hN: sk(66, 18.5), hF: sk(65, 18), fN: sk(-25.4, 21), fF: sk(-24.4, 20.5), hsN: 'relaxed', hsF: 'relaxed', ftN: 70, ftF: 70 }, ex || {}));
    }
    if (id === 'start') {
      var fr2 = [], s2 = 0, k, j2, PP = [{ a: 20, b: 26, lift: 18 }, { a: 24, b: 30, lift: 22 }];
      var caps2 = { '0-0': cap('站在雪橇旁，一隻手放在雪橇上，身體壓低，穿帶釘的鞋', 'Stand beside the sled, one hand on it, body low, spiked shoes on'),
        '0-4': cap('推著雪橇衝刺：手臂伸直，眼睛看前面', 'Sprint while pushing the sled: arm straight, eyes ahead'),
        '1-0': cap('速度越來越快，身體慢慢抬高；整個衝刺大約 14 至 18 步', 'Speed builds and the body rises a little; the whole run takes about 14 to 18 steps') };
      for (k = 0; k < 2; k++) for (j2 = 0; j2 < 8; j2++) {
        var u2 = j2 / 8, pr2 = PP[k], g1 = foot(u2, pr2.a, pr2.b, pr2.lift), g2 = foot(u2 + 0.5, pr2.a, pr2.b, pr2.lift), hh = 60 + 1.5 * Math.cos(4 * Math.PI * u2), lean = 72 - 6 * k, hx = SK0 + 36;
        var q2 = Q({ x: hx, h: hh, t: lean, hd: -lean * 0.6, hN: sk(36 + 58 * Math.sin(lean * D2R) + 3, 23), hF: sk(36 + 58 * Math.sin(lean * D2R) + 2, 23), fN: { x: hx + g1.x, h: g1.h }, fF: { x: hx + g2.x, h: g2.h },
          ftN: u2 < 0.5 ? 90 : undefined, ftF: u2 >= 0.5 ? 90 : undefined, hsN: 'grip', hsF: 'relaxed' });
        var p2 = m(q2, { s: s2 });
        if (k === 0 && j2 === 0) p2.mh = 1; if (k === 0 && j2 === 4) p2.mf = 1;
        fr2.push({ d: 100, e: 'lin', p: p2, c: caps2[k + '-' + j2] });
        s2 += (pr2.a + pr2.b) / 4;
      }
      var base2 = fr2[fr2.length - 1].p;
      var dv = function (x, h, t, hand, f1, f2, ex, hd) { return m(Q(m({ x: SK0 + x, h: h, t: t, hd: hd === undefined ? -10 : hd, hN: hand, hF: { x: hand.x - 2, h: hand.h }, fN: f1, fF: f2, hsN: 'grip', hsF: 'grip' }, ex || {})), { s: s2 }); };
      var d1 = dv(44, 58, 80, sk(98, 22), sk(20, 3), sk(38, 26), { ftN: 90 }, -25);
      var d2 = dv(52, 42, 86, sk(100, 22), sk(14, 22), sk(12, 20), {}, -15);
      var d3 = dv(58, 30, 90, sk(100, 22), sk(-22, 32), sk(-21, 30), {}, 0);
      var d4 = m(prone({ x: SK0 + 62, h: 22 }), { s: s2 });
      var d5 = m(prone(), { s: s2, mhd: 1 });
      var scr = s2;
      return [].concat(fr2.map(function (f) { return f; }), [
        { d: 450, e: 'lin', p: m(d1, { s: scr + 12 }), c: cap('最後幾步：雙手越過鞍座前面，抓住雪橇', 'The last steps: the hands reach over the saddle and grip the sled') },
        { d: 400, p: m(d2, { s: scr + 24 }), c: cap('外側那條腿用力蹬，把身體推上雪橇', 'The outside leg drives and pushes the body up onto the sled') },
        { d: 400, p: m(d3, { s: scr + 36 }), c: cap('頭朝前撲上去，身體在雪橇上方飛過', 'Dive head first, the body flying forward over the sled') },
        { d: 450, p: m(d4, { s: scr + 48 }), c: cap('胸口先落到雪橇上，再放下腰和腿', 'Chest lands first, then the hips and legs settle') },
        { d: 700, p: m(d5, { s: scr + 60 }), c: cap('趴好：頭朝前、肚子朝下，這是唯一允許的姿勢', 'Settled face down, head first: the only position the rules allow') }]);
    }
    // 'lie6': skeleton steering lying face down (main figure only)
    var P0 = prone(), nr = function (ex) { return m(prone(ex.q || {}), ex.p || {}); };
    return end([
      { d: 800, p: m(P0, { s: 0 }), c: cap('趴在雪橇上，頭朝前；雙腳和頭伸出雪橇外面', 'Lie face down, head first; the feet and the head hang over the ends of the sled') },
      { d: 800, p: m(P0, { s: 0, mhd: 1 }), c: cap('下巴離冰只有幾公分', 'The chin is only centimetres from the ice') },
      { d: 800, p: m(P0, { s: 0, mt: 1 }), c: cap('雙手放在身體兩側，在鞍座的外面（規則：手臂必須在鞍座外面）', 'The arms rest along the body outside the saddle (rule: arms outside the saddle)') },
      { d: 900, p: m(prone({ hd: 12 }), { s: 0, ps: 1, yw: 6 }), c: cap('要轉彎：把體重移向轉彎的那一邊', 'To turn, shift your weight towards the side you want to go') },
      { d: 900, p: m(prone({ hd: 12 }), { s: 0, ps: 1, pk: 1, yw: 10 }), c: cap('用那一邊的肩膀或膝蓋壓雪橇的角落', 'Press the shoulder or knee on that side onto the corner of the sled') },
      { d: 800, p: m(prone({ hd: 8, fF: { x: SK0 - 22, h: 3 } }), { s: 0, yw: 4, mf: 1 }), c: cap('大一點的修正：用腳尖在冰上輕點一下', 'For a bigger correction, tap a toe on the ice') },
      { d: 800, p: m(P0, { s: 0 }), c: cap('出彎後放鬆、回到低而穩的姿勢；過終點時頭盔要碰到光線', 'Out of the bend, relax into the low steady position; at the finish the helmet must break the beam') }],
      900, '動作很小；頭一動，氣流就變了', 'Tiny moves: even the head changes the airflow');
  }

  /* ---------- drawing ---------- */
  function ring(c, r, op, sc) { return op > 0.02 ? S.circle(c, r * sc, 'none', C.red, 1.6, ' opacity="' + (Math.round(op * 100) / 100) + '"') : ''; }
  function helmetSvg(J, sc, col) {
    var hd = J.head, sh = J.sh, hr = KF.DIM.head * sc, dx = hd.x - sh.x, dy = hd.y - sh.y, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var u = V(dx / L, dy / L), f = V(-u.y, u.x), pts = [], a;
    function at(deg, r) { var q = deg * D2R; return V(hd.x + r * (u.x * Math.cos(q) + f.x * Math.sin(q)), hd.y + r * (u.y * Math.cos(q) + f.y * Math.sin(q))); }
    for (a = -105; a <= 140; a += 15) pts.push(at(a, hr + 1.8));
    return S.poly(pts.concat([pts[0]]), '#191D28', 1.3, col || '#2F7BD8');
  }

  function planBob(p) {                                                                  // top view of the front of the bob: the front axle swivels
    var x0 = 12, y0 = 10, W = 150, H = 100, cx = x0 + W / 2, cy = y0 + 60, st = p.st || 0, o = '';
    o += S.rect(x0, y0, W, H, '#FFFFFF', '#C9CDD6', 1.4, ' rx="6"');
    o += S.text(x0 + 8, y0 + 14, pick('俯視圖', 'TOP VIEW'), { size: 9, fill: GREY, ls: '0.08em' });
    o += S.text(x0 + W - 8, y0 + 14, pick('前進 →', 'travel →'), { size: 9, fill: GREY, anchor: 'end' });
    o += S.poly([V(cx - 55, cy - 18), V(cx + 20, cy - 20), V(cx + 62, cy - 6), V(cx + 66, cy), V(cx + 62, cy + 6), V(cx + 20, cy + 20), V(cx - 55, cy + 18), V(cx - 55, cy - 18)], DARK, 1.6, '#EEF1F6');
    o += S.line(V(cx - 40, cy - 21), V(cx - 40, cy - 12), DARK, 5) + S.line(V(cx - 40, cy + 21), V(cx - 40, cy + 12), DARK, 5);
    var fx = cx + 30;
    o += '<g transform="rotate(' + (Math.round(st * 10) / 10) + ' ' + fx + ' ' + cy + ')">' + S.line(V(fx - 12, cy - 21), V(fx + 12, cy - 21), DARK, 5) + S.line(V(fx - 12, cy + 21), V(fx + 12, cy + 21), DARK, 5) + S.line(V(fx, cy - 21), V(fx, cy + 21), GREY, 2) + '</g>';
    o += S.line(V(cx - 8, cy - 6), V(fx, cy - 4), C.red, 1.4) + S.line(V(cx - 8, cy + 6), V(fx, cy + 4), C.red, 1.4);
    o += S.text(cx, y0 + H - 5, pick('小拉一條繩，前軸轉一點', 'a small pull swivels the front axle'), { size: 8, fill: GREY, anchor: 'middle' });
    return o;
  }
  function planSkel(p) {                                                                 // top view of a skeleton sled: head forward, weight on a corner
    var x0 = 12, y0 = 10, W = 150, H = 100, cx = x0 + W / 2, cy = y0 + 56, yw = p.yw || 0, o = '';
    o += S.rect(x0, y0, W, H, '#FFFFFF', '#C9CDD6', 1.4, ' rx="6"');
    o += S.text(x0 + 8, y0 + 14, pick('俯視圖', 'TOP VIEW'), { size: 9, fill: GREY, ls: '0.08em' });
    o += S.text(x0 + W - 8, y0 + 14, pick('前進 →', 'travel →'), { size: 9, fill: GREY, anchor: 'end' });
    o += S.text(cx, y0 + 28, pick('左', 'LEFT'), { size: 8, fill: GREY, anchor: 'middle' }) + S.text(cx, y0 + H - 4, pick('右', 'RIGHT'), { size: 8, fill: GREY, anchor: 'middle' });
    var g = '<g transform="rotate(' + (Math.round(yw * 10) / 10) + ' ' + cx + ' ' + cy + ')">';
    g += S.rect(cx - 36, cy - 14, 72, 28, '#EEF1F6', DARK, 1.6, ' rx="6"');
    g += S.line(V(cx - 36, cy - 10), V(cx + 36, cy - 10), DARK, 3) + S.line(V(cx - 36, cy + 10), V(cx + 36, cy + 10), DARK, 3);
    g += S.rect(cx - 30, cy - 5, 62, 10, '#D5D9E1', DARK, 1, ' rx="4"') + S.circle(V(cx + 40, cy), 6, 'none', DARK, 2) + S.line(V(cx + 8, cy - 4), V(cx + 28, cy - 12), DARK, 2) + S.line(V(cx + 8, cy + 4), V(cx + 28, cy + 12), DARK, 2);
    if (p.ps > 0.05) g += S.circle(V(cx + 20, cy + 10), 5 * p.ps + 1.5, C.red, 'none', 0, ' opacity="' + Math.min(1, 0.3 + p.ps * 0.7) + '"');
    if (p.pk > 0.05) g += S.circle(V(cx - 14, cy + 9), 5 * p.pk + 1.5, C.red, 'none', 0, ' opacity="' + Math.min(1, 0.3 + p.pk * 0.7) + '"');
    o += g + '</g>';
    if (yw > 1) o += S.poly([V(cx + 52, cy - 4), V(cx + 62, cy + 6), V(cx + 58, cy + 20)], C.red, 2) + S.poly([V(cx + 53, cy + 16), V(cx + 58, cy + 21), V(cx + 63, cy + 15)], C.red, 2);
    return o;
  }

  function makeClip(sp) {
    var id = sp.id, skel = (id === 'start' || id === 'lie6'), SC = skel ? 1.35 : 1.05, F = frames(id);
    var X0 = skel ? SK0 : B0, scrollMode = (id === 'push' || id === 'load' || id === 'brake' || id === 'start');
    return {
      scale: SC, cx: CX, base: BASE, ground: false, advance: id === 'push' ? 120 + 0 : 0, labelAt: [330, 24], still: 0.3, frames: F,
      props: function (J, c) {
        var p = c.pose, gy = c.gy, sc = c.scale, back = '', fr = '', hud = '';
        var sx = function (x) { return CX + (x - CX) * sc; }, sh = function (h) { return gy - h * sc; };
        function X(x, h) { return V(sx(X0 + x), sh(h)); }
        var wy = sh(0), i;
        // ---- the ice, with ticks sliding to the left at the speed the figure's foot moves back ----
        back += S.rect(0, wy, 420, 260 - wy, ICE, 'none', 0) + S.line(V(0, wy), V(420, wy), C.ink, 2.5, ' stroke-linecap="butt"');
        var sOff = (id === 'push') ? c.s : p.s, off = (((sOff || 0) * sc) % 26 + 26) % 26;
        for (i = -1; i < 18; i++) { var tx = i * 26 - off; back += S.line(V(tx, wy + 7), V(tx - 7, wy + 15), '#B9BDC8', 1.5); }
        if (id === 'lie6') { var t6 = (c.phase * 26 * 12) % 26; back = back.replace(/<line[^>]*\/>$/, ''); for (i = -1; i < 18; i++) back += S.line(V(i * 26 - t6, wy + 7), V(i * 26 - t6 - 7, wy + 15), '#B9BDC8', 1.5); }
        var q2 = null, J2 = null;
        if (p.qon > 0.5) { q2 = unpk(p); J2 = KF.solve(q2, { groundY: gy, scale: sc, cx: CX }); }
        if (!skel) {
          // ---- the two-man bob (bob frame, rear axle at x = 0) ----
          var BK = function (x, h) { return X(x, h); };
          var rRun = function (cxr) { var a = [BK(cxr - 50, 2.5), BK(cxr + 44, 2.5), BK(cxr + 54, 5)]; return S.poly(a, DARK, 6 * sc) + S.poly(a, '#C9CDD6', 3.6 * sc) + S.line(BK(cxr - 50, 0.4), BK(cxr + 46, 0.4), GREY, 1.6 * sc); };
          var hull = [BK(-53, BOT + 40), BK(-45, 66), BK(20, 70), BK(100, TOPH), BK(170, TOPH), BK(212, 64), BK(238, 46), BK(249, 26), BK(246, BOT + 4), BK(200, BOT), BK(-45, BOT), BK(-53, BOT + 40)];
          var hullFill = p.bf > 0.5 ? '#2F7BD8" fill-opacity="0.16' : '#CFDDF3';
          var hullSvg = '<polyline points="' + hull.map(function (q) { return Math.round(q.x * 10) / 10 + ',' + Math.round(q.y * 10) / 10; }).join(' ') + '" fill="' + hullFill + '" stroke="' + DARK + '" stroke-width="1.8" stroke-linejoin="round"/>';
          var seats = S.rect(sx(X0 + 100), sh(BOT + 2), 36 * sc, 3 * sc, '#C9CDD6', DARK, 1) + S.rect(sx(X0 + 32), sh(BOT + 2), 36 * sc, 3 * sc, '#C9CDD6', DARK, 1);
          back += rRun(0) + rRun(178) + S.line(BK(0, 5), BK(0, BOT), GREY, 3 * sc) + S.line(BK(178, 5), BK(178, BOT), GREY, 3 * sc);
          if (q2 && id !== 'push') back += KF.mannequin(J2, q2, sc, KF.PAL.opp, KF.PAL.oppFar, KF.jointsOn()) + helmetSvg(J2, sc, '#E8A39D');
          if (p.bf > 0.5) { back += seats; } else { back += hullSvg; if (q2) back += KF.mannequin(J2, q2, sc, KF.PAL.opp, KF.PAL.oppFar, KF.jointsOn()) + helmetSvg(J2, sc, '#E8A39D'); back += seats; }
          if (p.bf > 0.5) fr += hullSvg;
          fr += S.line(BK(-40, 66), BK(215, 62), DARK, 0.1) ;
          // push bars: the pilot's retractable side bar and the brakeman's fixed handles
          var pbh = PUSHH - (PUSHH - TOPH - 1) * (p.pbr || 0);
          fr += S.line(BK(100, pbh), BK(124, pbh), '#2B2F3A', 4 * sc) + S.line(BK(124, pbh), BK(124, TOPH), GREY, 2.2 * sc) + S.line(BK(101, pbh - 1.8), BK(123, pbh - 1.8), C.red, 1.1 * sc);
          fr += S.line(BK(0, RBAR.h), BK(20, RBAR.h), '#2B2F3A', 4 * sc) + S.line(BK(0, RBAR.h), BK(0, 68), GREY, 2.2 * sc) + S.line(BK(1, RBAR.h - 1.8), BK(19, RBAR.h - 1.8), C.red, 1.1 * sc);
          // steering ropes (the driver's hands to the steering mechanism on the front axle)
          if (id === 'drive' || id === 'load' || id === 'brake') {
            var tgt = BK(186, 24), rp = (id === 'drive');
            if (rp || id === 'load' || id === 'brake') fr += S.line(J.hN, tgt, '#8A6A3A', 1.6 * sc) + S.line(J.hF, V(tgt.x, tgt.y - 2), '#B89B6A', 1.4 * sc) + S.rect(tgt.x - 4, tgt.y - 3, 8, 6, GREY, DARK, 1);
            if (id === 'brake' && q2) fr = fr.replace(/^.*$/, function (a) { return a; });
          }
          // the brake: a lever through the pivot; its handle end rises, its teeth end goes down into the ice
          if (id === 'brake' || id === 'load') {
            var bkk = p.bk || 0, ang = 50 * bkk * D2R, pv = V(48, 14), he = V(pv.x + 24 * Math.cos(ang), pv.y + 24 * Math.sin(ang)), te = V(pv.x - 26 * Math.cos(ang), pv.y - 26 * Math.sin(ang));
            fr += S.line(BK(he.x, he.y), BK(te.x, te.y), '#2B2F3A', 3 * sc) + S.circle(BK(pv.x, pv.y), 3 * sc, '#fff', DARK, 1.4);
            for (i = 0; i < 5; i++) { var tq = V(te.x - 4 * Math.cos(ang) * 0 - i * 4.2 * 0 + (i - 2) * 4.6, te.y - 3); fr += S.line(BK(te.x + (i - 2) * 4.6, te.y), BK(te.x + (i - 2) * 4.6, te.y - 6), '#2B2F3A', 1.6 * sc); }
            if (bkk > 0.6) fr += S.line(BK(te.x - 12, 0.6), BK(te.x + 12, 0.6), '#FFFFFF', 2) ;
          }
          // finish line (brake lesson)
          if (id === 'brake') {
            var bxs = sx(X0 + p.bx);
            if (bxs > -10 && bxs < 430) { fr += S.line(V(bxs, wy), V(bxs, wy - 105 * sc), '#2B2F3A', 2.2) + S.line(V(bxs, wy), V(bxs, wy + 6), C.red, 2.4) + (bxs > 34 && bxs < 386 ? S.text(bxs, wy - 105 * sc - 6, pick('終點線', 'FINISH LINE'), { size: 9, fill: C.red, anchor: 'middle', weight: 700 }) : ''); }
            fr += ring(V(bxs, wy - 20), 14, p.mbm * (bxs > 0 && bxs < 420 ? 1 : 0), sc);
          }
          fr += helmetSvg(J, sc, '#2F7BD8');
          if (id === 'drive') fr += S.line(V(J.head.x + 9 * sc, J.head.y + 2 * sc), V(J.head.x + 14 * sc, J.head.y + 5 * sc), '#8EC3F0', 3 * sc);   // the pilot's face shield
          fr += ring(J.hN, 14, p.mh, sc) + ring(J.head, 21, p.mhd, sc) + ring(V((J.sh.x + J.hip.x) / 2, (J.sh.y + J.hip.y) / 2), 22, p.mt, sc);
          fr += ring(V((J.aN.x + J.aF.x) / 2, J.aN.y), 18, p.mf, sc);
          if (q2) fr += ring(J2.hN, 14, p.m2, sc);
          fr += ring(BK(48, 14), 22, p.mbr, sc);
          if (p.mrp > 0.02) fr += ring(BK(186, 24), 16, p.mrp, sc);
          if (id === 'drive') hud += planBob(p);
          if (id === 'push' && q2) { /* the brakeman is drawn behind the bob in this lesson */ }
          hud += S.line(V(310, 58), V(350, 58), C.ink, 2) + S.poly([V(342, 53), V(350, 58), V(342, 63)], C.ink, 2);
        } else {
          // ---- the skeleton sled (sled frame from the rear end) ----
          var K2 = function (x, h) { return X(x, h); };
          var rn = [K2(8, 3), K2(106, 3), K2(116, 5), K2(121, 10)];
          back += S.poly(rn, DARK, 5 * sc) + S.poly(rn, '#C9CDD6', 3 * sc);
          back += S.line(K2(20, 3), K2(20, 9), GREY, 2 * sc) + S.line(K2(96, 3), K2(96, 9), GREY, 2 * sc);
          back += S.poly([K2(0, 9), K2(0, 14), K2(121, 14), K2(121, 9), K2(0, 9)], DARK, 1.6, '#EEF1F6');
          back += S.line(K2(0, 14), K2(121, 14), '#C9CDD6', 1.2);
          // the saddle (the two raised side pieces at the front, where the hands hold) and the bumpers
          fr += S.poly([K2(78, 14), K2(82, 21), K2(108, 21), K2(112, 14)], '#8F95A3', 2.4 * sc);
          fr += S.line(K2(-1, 11), K2(-1, 16), '#2B2F3A', 3 * sc) + S.line(K2(122, 11), K2(122, 16), '#2B2F3A', 3 * sc);
          fr += helmetSvg(J, sc, '#2F7BD8');
          fr += S.line(V(J.head.x + 10 * sc, J.head.y + 1 * sc), V(J.head.x + 15 * sc, J.head.y + 4 * sc), '#8EC3F0', 3 * sc);
          if (id === 'start') {
            fr += ring(J.hN, 15, p.mh, sc) + ring(V((J.aN.x + J.aF.x) / 2, J.aN.y), 18, p.mf, sc) + ring(J.head, 21, p.mhd, sc);
            hud += S.line(V(310, 58), V(350, 58), C.ink, 2) + S.poly([V(342, 53), V(350, 58), V(342, 63)], C.ink, 2);
          } else {
            fr += ring(J.head, 21, p.mhd, sc) + ring(V((J.sh.x + J.hip.x) / 2, (J.sh.y + J.hip.y) / 2), 22, p.mt, sc) + ring(V((J.aN.x + J.aF.x) / 2, J.aN.y), 17, p.mf, sc);
            hud += planSkel(p) + S.line(V(310, 58), V(350, 58), C.ink, 2) + S.poly([V(342, 53), V(350, 58), V(342, 63)], C.ink, 2);
          }
        }
        if (id === 'push' && q2) { /* second figure drawn above in the back layer for non-push lessons */ }
        return { back: back, front: fr, hud: hud };
      }
    };
  }

  /* ---------- the six lessons ---------- */
  var LIST = [
    { id: 'push', n: 1, zh: '雪車推起跑', py: 'Bobsleigh Push Start', en: 'Push Start',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '腿、臀、背、手臂', en: 'Legs, glutes, back, arms' },
      equip: { zh: '兩人雪車、帶釘鞋、推桿', en: 'Two-man bob, spiked shoes, push bars' }, dose: { zh: '先練衝刺，再練推車，每次 20 至 30 公尺', en: 'Sprints first, then bob pushes, 20 to 30 m each' },
      tags: { zh: ['短而有力的前幾步', '雙手推桿'], en: ['Short, strong first steps', 'Hands on the bars'] },
      note: { zh: '壓低身體 · 蹬冰 · 步幅加長 · 一起推', en: 'LOW BODY · DRIVE OFF THE ICE · LONGER STEPS · PUSH TOGETHER' },
      how: { zh: '雪車選手站在雪車後面，穿著帶釘的鞋，雙手抓住推桿或把手，用力把雪車推動。IBSF 規則說：起跑區可以踩，但不能越過後緣；隊伍要在 60 秒內啟動計時；選手可以推雪車加速，但不准別人幫忙。英國雪車與鋼架雪車協會（BBSA）說，推車從站立開始，約推 65 公尺。期刊 IJSPT 把推車分成：爆發撞擊、推、最高速。前面幾步又短又有力，之後才逐漸變長。兩人雪車的規則：煞車手的把手固定、高度 670 至 870 毫米；駕駛的側推桿可以收起來。鞋上的釘子要排成刷子狀，每鞋至少 250 根，最長 5 毫米。',
        en: 'The bob athletes stand behind the bob in spiked shoes, hands on the push bars or handles, and drive it forward. IBSF rules: the start block may be stepped on but its rear edge not crossed; the team must trigger the timing within 60 s; the athletes accelerate the sled by pushing it and no one else may help. The British Bobsleigh and Skeleton Association (BBSA) says the push starts from standing and runs about 65 m. The IJSPT article splits the push into the hit, the push and top speed: first steps short and strong, then longer. In the two-man bob the brakeman\'s handles are fixed and 670 to 870 mm high; the pilot\'s side push bar can fold away. Spikes on the shoes must be in brush form, at least 250 per shoe and at most 5 mm long.' },
      mistakes: { zh: '第一步太大、失去力量；兩個人步伐不同步；推桿高度不合適、手臂太彎；跑完才發現沒有把雪車推直。', en: 'A first step that is too long and loses power; the two athletes out of step; arms too bent on the bars; pushing the bob off line.' },
      practice: { zh: '先在乾地上練衝刺和推重物，再用雪車推車練習，兩個人一起數步伐。', en: 'Practise sprints and sled pushes on dry land, then push the bob together, counting steps aloud.' },
      use: { zh: '推車是整趟滑行的起點，也是唯一能靠自己力量讓雪車加速的地方（IBSF：選手可以推雪車加速）。', en: 'The push starts the whole run; the athletes may accelerate the sled by pushing it (IBSF), and this is the only part where your own strength does that.' },
      bars: [['爆發力', 'Power', 95], ['腿部力量', 'Leg strength', 92], ['速度', 'Speed', 92], ['默契', 'Teamwork', 85]] },

    { id: 'load', n: 2, zh: '上車', py: 'Loading into the Bob', en: 'Loading',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '核心、髖、腿', en: 'Core, hips, legs' },
      equip: { zh: '兩人雪車', en: 'Two-man bob' }, dose: { zh: '先在靜止的雪車上練，再用慢速滑行練', en: 'On a standing bob first, then at walking speed' },
      tags: { zh: ['駕駛先上', '煞車手最後'], en: ['Pilot first', 'Brakeman last'] },
      note: { zh: '駕駛先 · 推桿收起 · 煞車手最後 · 低頭縮身', en: 'PILOT FIRST · BARS FOLD · BRAKEMAN LAST · HEAD DOWN' },
      how: { zh: '推車的最後，選手要跳進雪車。BBSA 說：駕駛先上，邊推手接著上，煞車手在後面最後上；上車之後邊推桿收起來。IJSPT 說上車是由前到後有順序地進行，盡量不減速；上車後推車手低著頭、身體彎起來縮在車裡。IBSF 規定：駕駛的側推桿和其他側推桿都可以收起來；煞車手的把手固定不動。規則還規定戴全罩式安全帽。',
        en: 'At the end of the push the athletes jump into the bob. BBSA says the pilot loads first, the side pushers follow, the brakeman loads last, and the side handles fold away once everyone is aboard. The IJSPT article says loading goes in order from the front to the back and tries to cost as little speed as possible; once in, the pushers sit with the head tucked and the trunk bent. IBSF: the driver\'s side push bar and the side bars are retractable; the brakeman\'s handles are fixed. A full-face helmet is compulsory.' },
      mistakes: { zh: '跳得太早或太晚、被車殼絆住；推桿沒有收好；坐下後頭抬太高。', en: 'Jumping too early or too late and catching the cowling; a push bar left sticking up; sitting with the head up.' },
      practice: { zh: '在靜止的雪車旁練「跳上、收腿、坐下、低頭」，先慢後快。', en: 'Beside a standing bob practise: jump, tuck the legs, sit, head down: slowly first.' },
      use: { zh: '上車的好壞決定你帶著多少速度進入第一個彎。', en: 'How well you load decides how much speed you carry into the first bend.' },
      bars: [['時機', 'Timing', 92], ['敏捷', 'Agility', 88], ['核心', 'Core', 85], ['默契', 'Teamwork', 90]] },

    { id: 'drive', n: 3, zh: '駕駛姿勢與轉向', py: "The Driver's Position and Steering", en: "Driver's Position",
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '手臂、肩、核心、頸', en: 'Arms, shoulders, core, neck' },
      equip: { zh: '兩人雪車（操縱繩）', en: 'Two-man bob (steering ropes)' }, dose: { zh: '在安全的短賽道與教練一起學習', en: 'Learn on a short, safe track with a coach' },
      tags: { zh: ['低坐', '輕拉操縱繩'], en: ['Sit low', 'Light rope pulls'] },
      note: { zh: '坐低 · 握繩 · 小動作 · 看出口', en: 'SIT LOW · HOLD ROPES · SMALL MOVES · LOOK TO THE EXIT' },
      how: { zh: '駕駛坐在雪車的最前面。IJSPT 說駕駛在車殼的下面操縱；規則要求駕駛座到車殼開口上緣至少 650 毫米，所以身體藏在車殼裡，只有頭露出來。BBSA 說轉向用兩條繩子；IBSF 規定這些繩子把轉向把手連到轉向機構。每一次轉向只是輕輕拉一點點，前面的軸就會轉一點。規則只允許坐著駕駛。IJSPT 說面罩通常只有駕駛戴。',
        en: 'The pilot sits at the very front. The IJSPT article says the driver steers from below the cowling; IBSF requires at least 650 mm from the driver\'s seat to the top of the cowling cut-out, so the body is hidden inside and only the head shows. BBSA says steering uses two ropes; IBSF says the ropes connect the steering handles to the steering mechanism. Each steering move is only a light pull, and the front axle swivels a little. The rules allow driving from the sitting position only. IJSPT notes that face shields are usually worn only by the pilot.' },
      mistakes: { zh: '拉得太大太急（雪車會晃）；身體太高；看著腳前面而不是看出口。', en: 'Big, sudden pulls (the bob wobbles); sitting too high; looking at the front of the bob instead of the exit.' },
      practice: { zh: '先在地面用模型練繩子的手感，再上冰，每次只改一個動作。', en: 'Feel the ropes on a ground model first, then on the ice, changing one thing at a time.' },
      use: { zh: '轉向每次只拉一點點，才不會讓雪車晃動（本頁的建議）。', en: 'Keep every steering pull small so the bob does not wobble (this page advice).' },
      bars: [['精準', 'Precision', 95], ['反應', 'Reaction', 90], ['專注', 'Focus', 92], ['記憶', 'Memory of the track', 88]] },

    { id: 'brake', n: 4, zh: '煞車手與終點', py: 'The Brakeman, the Brake and the Finish', en: 'Brake and Finish',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '手臂、背、核心', en: 'Arms, back, core' },
      equip: { zh: '兩人雪車（耙式煞車）', en: 'Two-man bob (harrow brake)' }, dose: { zh: '在靜止的雪車上練拉把手的動作', en: 'Practise the handle pull on a standing bob' },
      tags: { zh: ['過線才煞車', '兩手一起拉'], en: ['Brake after the line', 'Both handles together'] },
      note: { zh: '過線 · 拉把手 · 尖齒插冰 · 慢慢停', en: 'CROSS THE LINE · PULL · TEETH IN THE ICE · STOP' },
      how: { zh: '煞車手坐在雪車後面。IBSF 規定只能用耙式煞車，由兩個各自獨立的把手操作，把手長度至少 220 毫米；尖齒要能插進冰面以下至少 50 毫米。整個隊伍必須連同雪車一起過線才算；雪車若在終點前停下來，整隊會被取消資格。過線之後，煞車手兩手一起往上、往後拉把手，把煞車的尖齒壓進冰裡讓雪車停下來（IJSPT 說過線後由煞車手負責煞車）。',
        en: 'The brakeman sits at the back. IBSF allows only a harrow brake, worked by two separate handles at least 220 mm long, with teeth that can bite at least 50 mm below the ice surface. The whole team must cross the finish line together with the sled to be ranked, and a sled that stops before the line is disqualified. After the line the brakeman pulls both handles up and back, pressing the brake teeth into the ice to stop the bob (IJSPT: the brakeman brakes after the finish line).' },
      mistakes: { zh: '在終點前就拉煞車（會被取消資格）；只拉一邊把手（會偏）；手鬆開太早。', en: 'Braking before the line (disqualification); pulling only one handle (the bob swings); letting go too early.' },
      practice: { zh: '在靜止的雪車上練雙手同時拉把手，每次 10 下。', en: 'On a standing bob practise pulling both handles at once, 10 times.' },
      use: { zh: '成績在過線時就決定，煞車是為了安全停車。', en: 'The result is decided at the line; the brake is there to stop safely.' },
      bars: [['控制', 'Control', 88], ['手臂力量', 'Arm strength', 85], ['時機', 'Timing', 88], ['安全', 'Safety', 92]] },

    { id: 'start', n: 5, zh: '鋼架雪車：助跑與飛撲', py: 'Skeleton: Run-up and Head-first Dive', en: 'Skeleton Start',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '腿、臀、肩、核心', en: 'Legs, glutes, shoulders, core' },
      equip: { zh: '鋼架雪車、帶釘鞋', en: 'Skeleton sled, spiked shoes' }, dose: { zh: '先練衝刺，再練推車與撲上雪橇', en: 'Sprints first, then pushing the sled and the dive' },
      tags: { zh: ['一手推車', '頭朝前撲上去'], en: ['One hand on the sled', 'Head-first dive'] },
      note: { zh: '一手推 · 衝刺 · 手越過鞍座 · 外側腿蹬 · 撲上去', en: 'ONE HAND PUSH · SPRINT · HANDS OVER SADDLE · LEG DRIVE · DIVE' },
      how: { zh: '鋼架雪車選手站著起跑，一隻手放在雪橇上，穿帶釘的鞋，推著雪橇衝刺（BBSA：推約 65 公尺，在 50 公尺處計時）。雪橇放在冰道的起跑槽裡。IJSPT 把起跑分成：預備、衝刺、轉換、最高速和上車，整個過程大約 14 至 18 步。上車時雙手越過鞍座，外側的腿用力把身體推上去，頭朝前、肚子朝下趴在雪橇上。IBSF 規則：只允許頭朝前、趴著駕駛；計時開始後選手不能離開雪橇；雪橇沒有把手，也沒有推動輔助。',
        en: 'A skeleton athlete starts from standing, with one hand on the sled and spiked shoes on, and sprints while pushing (BBSA: the push runs up to 65 m with timing at 50 m). The sled is placed in the start grooves of the track. The IJSPT article splits the start into block, drive, transition, maximum speed and load, about 14 to 18 steps in all. At the load the hands cross over the saddle, the outside leg drives the body on, and the athlete lands head first and face down on the sled. IBSF rules: only head-first prone driving is allowed; once timing has started the athlete may not lose contact with the sled; the sled has no handles and no pushing aids.' },
      mistakes: { zh: '一手放太高、推不到力；太早撲上去（還沒跑夠速度）；落下時手臂夾在鞍座裡（手臂要在鞍座外面）。', en: 'The pushing hand too high to push well; diving too early, before top speed; the arms caught inside the saddle on landing (arms must be outside it).' },
      practice: { zh: '先練衝刺和推雪橇；撲上去的動作先在軟墊或慢速雪橇上練。', en: 'First sprints and sled pushes; practise the dive on a soft mat or a slow sled.' },
      use: { zh: '起跑是整趟成績的第一步；先把動作練穩，再練速度。', en: 'The start is the first step of the whole run; get it steady first, then fast.' },
      bars: [['爆發力', 'Power', 95], ['速度', 'Speed', 92], ['協調', 'Coordination', 88], ['時機', 'Timing', 90]] },

    { id: 'lie6', n: 6, zh: '鋼架雪車：趴姿與轉向', py: 'Skeleton: Lying Face Down and Steering', en: 'Skeleton Steering',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '頸、肩、核心、膝', en: 'Neck, shoulders, core, knees' },
      equip: { zh: '鋼架雪車', en: 'Skeleton sled' }, dose: { zh: '在教練指導下慢慢學，每次只練一個動作', en: 'With a coach, one move at a time' },
      tags: { zh: ['趴低、放鬆', '體重和膝肩轉向'], en: ['Low and relaxed', 'Steer with weight, knee, shoulder'] },
      note: { zh: '趴低 · 手在鞍外 · 移體重 · 壓肩或膝 · 腳尖點冰', en: 'LOW · ARMS OUTSIDE · SHIFT WEIGHT · SHOULDER OR KNEE · TOE TAP' },
      how: { zh: '選手頭朝前、肚子朝下趴在雪橇上。BBSA 說：雙腳和頭伸出雪橇外面，下巴離冰只有幾公分；下巴離冰只有幾公分；最高時速可到 140 公里，承受高達 5 倍重力。IBSF 規定：手臂必須在鞍座的外面，沒有把手；過終點時選手的頭盔要碰到光線，選手必須在雪橇上。轉向靠：把體重移向要轉的方向、用膝蓋或肩膀壓雪橇的一個角，或用腳尖在冰上輕點（BBSA）；連頭的動作都會改變氣流。右上角的俯視圖畫出向右轉：體重和壓力放在右邊。',
        en: 'The athlete lies head first, face down. BBSA says the feet and head hang over the ends of the sled and the chin is only centimetres from the ice; in fast bends top speed can reach 140 km/h with up to 5 G. IBSF rules: the arms must be outside the saddle, there are no handles, and at the finish the athlete\'s helmet must break the beam with the athlete on the sled. Steering (BBSA): shift your weight towards the turn, press a knee or shoulder on one corner of the sled, or tap a toe on the ice; even head movement changes the airflow. The top-view box shows a right turn: weight and pressure on the right.' },
      mistakes: { zh: '轉彎動作太大（雪橇會左右晃）；肩膀和手臂緊繃；頭抬太高增加風阻。', en: 'Big steering moves (the sled swings); tense shoulders and arms; a head held too high, adding drag.' },
      practice: { zh: '先在靜止的雪橇上趴好，檢查頭、手、腳的位置；轉向動作在慢速賽道上練。', en: 'Lie on a standing sled first and check head, hands and feet; practise steering on a slow track.' },
      use: { zh: '高速時只有很小的動作才能讓雪橇留在最快的線上。', en: 'At speed only tiny moves keep the sled on the fastest line.' },
      bars: [['精準', 'Precision', 92], ['放鬆', 'Relaxation', 85], ['核心', 'Core', 85], ['勇氣', 'Nerve', 95]] }
  ];

  w.BOBSKEL = { LIST: LIST, makeClip: makeClip };
})(window);
