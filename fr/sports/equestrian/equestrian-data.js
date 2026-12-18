/* Equestrian (Olympic) — 5 lessons: the walk seat, rising trot, the canter seat, the jumping position over a fence, the dressage halt and salute.
 * Olympic equestrian has three disciplines: dressage, eventing and jumping. Eventing's cross-country is not taught here (nothing about it was opened and sourced).
 *
 * SOURCES OPENED (rule numbers / technique points come from these; technique wording is our own):
 *  - NZ Equestrian, "Annex 12: Definitions of Paces and Movements" (nzequestrian.org.nz), which says its definitions are mostly taken from the FEI Dressage Rules:
 *    halt (attentive, engaged, motionless, straight and square, weight evenly on four legs, at least 3 seconds, halt kept throughout the salute, prepared by half-halts),
 *    walk (four-beat, equal intervals), trot (two-beat, diagonal pairs separated by a moment of suspension), canter (three-beat; right canter: left hind, then the
 *    diagonal pair left fore + right hind together, then right fore, then a moment of suspension), and section 18 "position of the athlete" (sit deep in the
 *    centre of the saddle, supple thighs, legs steady and stretched down, heels the lowest point, upper body tall and supple, hands carried steadily and close together
 *    with thumbs highest, a straight line from elbow through hand to the horse's mouth, elbows close to the body).
 *  - Montana State University Extension, "Horse Locomotion": walk 4 beats (left hind, left front, right hind, right front, no suspension), trot 2 beats (diagonal pairs,
 *    with suspension), canter 3 beats (right lead: left hind, right hind + left front, right front, then suspension).
 *  - USDF Connection, Sept 2017, "The importance of posting diagonals" (Cindy Sydnor): the rider's seat leaves the saddle as the horse's outside foreleg and inside
 *    hind leg leave the ground, and sits as the inside hind leg lands (rising trot).
 *  - Pony Club NSW, "Jumping Equitation Manual" (2020): ball of the foot on the stirrup, heel down just behind the girth, thighs flat, soft knee, flexible ankle, eyes up;
 *    two-point seat (seat bones out of the saddle, weight in the heels, upper body forward, shoulder-knee-toe line), three-point seat; hands above and slightly in front
 *    of the withers, thumbs on top, straight line elbow to bit; crest release; the upper body closes the angle over the jump with a flat back; hip in line with heel;
 *    common faults (leg too far forward or back, hands too high or low).
 *  - Equestrian Australia, "National Jumping Rules, effective 1 January 2026" (it prints the FEI Jumping Rules text in blue, and its own variations in grey), article 217
 *    Table A: first disobedience = 4 penalties, obstacle knocked down = 4 penalties, fall of horse and/or athlete = elimination, second disobedience = elimination
 *    (Australian competitions of 1.15 m and under have gentler own rules). Table C scores knockdowns in seconds. This is a national copy, not the FEI site itself.
 *  - TeamGB "Explained: Olympic equestrian" (three disciplines; jumping and dressage scoring).
 *  - howtodressage.com, "How to salute in dressage" (halt first, both reins into one hand, the free hand drops to the side, short nod). NOT a federation source: marked in the
 *    page text as general practice.
 *  - Horse body proportions, from search-result summaries of university extension pages (square body: body length about equal to height at the withers; neck and back about a
 *    third of body length each; warmbloods about 163-173 cm at the withers): used only to draw the horse, not stated as rules.
 *
 * NOT OPENED: the FEI's own website (inside.fei.org, fei.org) returned HTTP 403 to every request, so no FEI rulebook PDF was read directly. Fence heights and the dressage
 *  arena size are not stated for that reason. The salute wording comes from a non-federation page, see above.
 * ASSUMPTIONS (marked in the report): the horse's foot-fall timing is the textbook pattern but the stance lengths, stride lengths, body bob, the amount the rider rises
 *  in rising trot (about 10 units = 9.5 cm), the rocking of the rider's hips in canter, the 120 cm / 126-unit fence, the shape of the horse's legs (two bones plus a hoof), the
 *  foot angle in the stirrup (heel down, toes up 10 degrees), the wrist angle with thumb on top, and the stirrup length.
 * Scale: 0.0095 m per figure unit. Horse 168 units at the withers = 160 cm, body length (point of shoulder to buttock) about 180 units.
 */
(function (w) {
  'use strict';
  var KF = w.KTFigure, S = KF.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function pick(zh, en) { return (w.KT && w.KT.pick) ? w.KT.pick(zh, en) : en; }
  function ring(c, r, op, sc) { return op > 0.02 ? S.circle(c, r * sc, 'none', C.red, 1.6, ' opacity="' + (Math.round(op * 100) / 100) + '"') : ''; }

  var GY = 214, X0 = 200, CX = 205, SC = 0.75;      // ground line, horse centre (world x), picture centre, drawing scale
  var DARK = '#3A3F4E', BROWN = '#8A6A3A', COAT = '#EFE7DB', COATF = '#CDBFAB', MANE = '#3B2F2A';
  var CY = 120;                                      // the point the horse pitches about (body frame height)
  var LEG = ['RF', 'LF', 'RH', 'LH'];

  /* ---------- body frame -> world (u forward, h up): pitch about (0, CY), then the body's bob ---------- */
  function TR(u, h, st) {
    var a = (st.pitch || 0) * D2R, du = u, dh = h - CY;
    return { x: X0 + du * Math.cos(a) - dh * Math.sin(a), h: CY + du * Math.sin(a) + dh * Math.cos(a) + (st.bob || 0) };
  }
  function SP(q, sc, cx, gy) { return { x: cx + (q.x - cx) * sc, y: gy - q.h * sc }; }

  /* ---------- the foot-fall patterns: touchdown phase of each leg, stance share of the cycle, stride, lift ----------
     walk: left hind, left front, right hind, right front (Montana State; NZ Annex 12)
     trot: diagonal pairs (right fore + left hind, then left fore + right hind), a moment of suspension (duty 0.4 < 0.5)
     canter, right lead: left hind, then right hind + left fore together, then right fore, then suspension (duty 0.3, beats at 0, .25, .5) */
  var GAIT = {
    walk: { off: { LH: 0, LF: 0.25, RH: 0.5, RF: 0.75 }, duty: 0.6, D: 42, lift: 9, T: 2400, bob: 1.2, N: 20 },
    trot: { off: { RF: 0, LH: 0, LF: 0.5, RH: 0.5 }, duty: 0.4, D: 52, lift: 17, T: 1500, bob: 4, N: 20 },
    canter: { off: { LH: 0, RH: 0.25, LF: 0.25, RF: 0.5 }, duty: 0.3, D: 40, lift: 22, T: 1800, bob: 6, N: 20 }
  };
  var NEUT = { RF: 56, LF: 60, RH: -62, LH: -58 };   // the far legs are drawn a few units off so that the pairs can be told apart
  function footAt(g, leg, gp) {
    var G = GAIT[g], ph = (((gp - G.off[leg]) % 1) + 1) % 1, un = NEUT[leg], q, e;
    if (ph < G.duty) return { u: un + G.D / 2 - G.D * (ph / G.duty), h: 0 };
    q = (ph - G.duty) / (1 - G.duty); e = 0.5 - 0.5 * Math.cos(Math.PI * q);
    return { u: un - G.D / 2 + G.D * e, h: G.lift * Math.sin(Math.PI * q) };
  }
  function advanceOf(g) { return GAIT[g].D / GAIT[g].duty; }
  function bobAt(g, gp) {
    var G = GAIT[g];
    if (g === 'walk') return G.bob * Math.cos(4 * Math.PI * gp);
    if (g === 'trot') return -G.bob * Math.cos(4 * Math.PI * (gp - 0.2));
    return G.bob * Math.cos(2 * Math.PI * (gp - 0.9));
  }
  function horseKeys(g, gp) {
    var o = { s: gp * advanceOf(g), bob: bobAt(g, gp) }, i, f;
    for (i = 0; i < 4; i++) { f = footAt(g, LEG[i], gp); o[LEG[i] + 'u'] = f.u; o[LEG[i] + 'h'] = f.h; }
    return o;
  }
  var HSTAND = { s: 0, bob: 0, pitch: 0, nk: 0, RFu: 56, RFh: 0, LFu: 60, LFh: 0, RHu: -62, RHh: 0, LHu: -58, LHh: 0 };

  /* ---------- the rider: written in the horse's body frame, then moved with the horse ---------- */
  var ANK = [-2, 98];                                 // ankle in the stirrup (assumption: stirrup length)
  function RIDE(r, st) {
    var q = function (a) { var p = TR(a[0], a[1], st); return { x: p.x, y: GY - p.h }; };
    var pit = st.pitch || 0, hp = q(r.hip), ft = (r.ft == null ? 100 : r.ft) - pit;
    return {
      x: hp.x, y: hp.y, t: (r.t || 0) - pit, h: r.hd || 0, face: 1, sw: 0, hw: 0,
      hN: q(r.hn), hF: q(r.hf || r.hn), fN: q(r.an || ANK), fF: q([(r.an || ANK)[0] + 1, (r.an || ANK)[1] + 1]),
      kbN: 1, kbF: 1, ftN: ft, ftF: ft, wN: r.wn == null ? 0 : r.wn, wF: r.wf == null ? 0 : r.wf, hsN: r.hsn || 'grip', hsF: r.hsf || 'grip'
    };
  }
  var HAND = [27, 190];                               // the hands: above and in front of the saddle, in line with the bit
  function SEAT(st, o) {
    o = o || {};
    return RIDE({ hip: [o.hu == null ? -4 : o.hu, 170 + (o.hy || 0)], t: o.t == null ? 2 : o.t, hn: o.hn || HAND, hf: o.hf, an: o.an, hsn: o.hsn, hsf: o.hsf, hd: o.hd }, st);
  }

  /* ---------- the five lessons' frames ---------- */
  var BASE = m({ x: X0, y: GY - 170, t: 2, h: 0, face: 1, sw: 0, hw: 0, lift: 0, kbN: 1, kbF: 1, ftN: 100, ftF: 100, wN: 0, wF: 0, hsN: 'grip', hsF: 'grip',
    hN: { x: X0 + 27, y: GY - 190 }, hF: { x: X0 + 27, y: GY - 190 }, fN: { x: X0 - 2, y: GY - 98 }, fF: { x: X0 - 1, y: GY - 97 },
    fv: 0, mh: 0, ms: 0, mf: 0, mk: 0 }, HSTAND);

  function gaitFrames(g, nid) {
    var G = GAIT[g], N = G.N, F = [], i, gp, st, p, caps = nid.caps, nk, hu, t, hy;
    for (i = 0; i < N; i++) {
      gp = i / N; var hk = horseKeys(g, gp);
      nk = g === 'walk' ? 5 * Math.sin(2 * Math.PI * (gp - 0.1)) : g === 'trot' ? 1.5 * Math.sin(4 * Math.PI * gp) : 2 * Math.sin(2 * Math.PI * (gp - 0.3));
      st = { bob: hk.bob, pitch: g === 'canter' ? 2.5 * Math.sin(2 * Math.PI * (gp - 0.55)) : 0 };
      var hand = [HAND[0] + (g === 'walk' ? 2.2 * Math.sin(2 * Math.PI * (gp - 0.1)) : 0), HAND[1]], o = {};
      if (g === 'trot') {
        var rise = (gp >= 0.4) ? 10 * Math.sin(Math.PI * (gp - 0.4) / 0.6) : 0;
        o = { hu: -4 + rise * 0.3, hy: rise - (hk.bob), t: 2 + rise * 1.0 };
        o.hy = rise;
      } else if (g === 'canter') {
        o = { hu: -4 + 3 * Math.sin(2 * Math.PI * (gp - 0.25)), t: 5 + 4 * Math.sin(2 * Math.PI * (gp - 0.25)) };
      } else { o = { t: 2 }; }
      o.hn = hand;
      p = m(SEAT(st, o), hk, { nk: nk, pitch: st.pitch }, nid.ring && nid.ring[i] ? nid.ring[i] : {});
      F.push({ d: Math.round(G.T / N), e: 'lin', p: p, c: caps[i] || undefined });
    }
    return F;
  }
  var RS = { ms: 1 }, RH = { mh: 1 }, RF_ = { mf: 1 }, RK = { mk: 1 };
  function walkClip() {
    return gaitFrames('walk', {
      caps: { 0: cap('坐在馬鞍正中、坐深、上身挺直', 'Sit deep in the middle of the saddle, upper body tall'), 4: cap('腿自然下垂、腳跟是最低的部位', 'Legs long and steady, heel the lowest point'),
        8: cap('雙手靠近、拇指朝上、手肘貼身', 'Hands close together, thumbs on top, elbows near the body'), 12: cap('手跟著馬頭一點一點地前後', 'Hands follow the nodding head'),
        16: cap('眼睛看前方，四拍的節奏：左後、左前、右後、右前', 'Eyes ahead; four beats: left hind, left front, right hind, right front') },
      ring: { 0: RS, 4: RF_, 8: RH, 12: RH, 16: RK }
    });
  }
  function trotClip() {
    return gaitFrames('trot', {
      caps: { 0: cap('坐下：內側後腿落地時，臀部回到馬鞍', 'Sit: the seat comes back as the inside hind leg lands'), 4: cap('開始起身：外側前腿和內側後腿一起離地往前', 'Start to rise as the outside foreleg and inside hind leg leave the ground'),
        7: cap('起身最高：臀部只離開馬鞍一點點，重量在腳跟', 'Top of the rise: seat just clear of the saddle, weight in the heels'), 12: cap('慢慢回到馬鞍：腿保持不動，手保持穩定', 'Lower back to the saddle: legs stay still, hands steady'),
        16: cap('兩拍：斜對角的兩條腿一起走，中間有一瞬間四腿離地', 'Two beats: diagonal pairs of legs, with a moment of suspension between') },
      ring: { 0: RS, 4: RS, 7: RS, 12: RF_, 16: RH }
    });
  }
  function canterClip() {
    return gaitFrames('canter', {
      caps: { 0: cap('三拍：左後腿先落地', 'Three beats: the left hind leg lands first'), 5: cap('然後右後腿和左前腿一起落地', 'Then the right hind and left fore land together'),
        10: cap('最後右前腿落地', 'Then the right fore lands'), 17: cap('四腿同時離地的一瞬間（騰空）', 'A moment of suspension with all four feet in the air'),
        2: cap('坐在馬鞍裡，腰放鬆，跟著馬背一前一後地搖', 'Stay in the saddle, loose in the lower back, rock with the horse') },
      ring: { 0: RS, 2: RS, 5: RS, 10: RH, 17: RF_ }
    });
  }

  /* the jump: written by hand. s = how far the ground has moved; the fence is 330 - s units ahead of the horse's centre */
  var CTR = function (s) { var gp = (s - 190) / advanceOf('canter'); return m(horseKeys('canter', gp), { s: s }); };
  var JP = { fh: 126 };                               // fence height drawn (assumption: 120 cm)
  function JF(d, s, key, st, r, cp) { return { d: d, e: 'io', p: m(RIDE(r, st), HSTAND, key, { s: s, fv: 1, pitch: st.pitch || 0, bob: st.bob || 0 }, cp.ring || {}), c: cp.c }; }
  function jumpClip() {
    var F = [], st, r, k;
    // 1, 2: the canter, the rider in the light seat (two-point)
    st = { bob: CTR(0).bob, pitch: 0 };
    F.push({ d: 900, e: 'lin', p: m(RIDE({ hip: [-8, 176], t: 36, hn: [46, 194], an: [10, 106] }, st), CTR(0), { fv: 1, ms: 1 }), c: cap('接近：在輕坐姿，眼睛看著跳欄，保持節奏', 'Approach: in the light seat, eyes on the fence, keeping the rhythm') });
    st = { bob: CTR(100).bob, pitch: 0 };
    F.push({ d: 900, e: 'lin', p: m(RIDE({ hip: [-8, 176], t: 36, hn: [46, 194], an: [10, 106] }, st), CTR(100), { fv: 1, mf: 1 }), c: cap('臀部離開馬鞍、重量放在腳跟、肩膀–膝蓋–腳尖成一直線', 'Seat bones out of the saddle, weight in the heels, shoulder-knee-toe in one line') });
    // 3: take-off
    F.push(JF(550, 205, { RFu: 58, RFh: 54, LFu: 64, LFh: 50, RHu: -62, RHh: 0, LHu: -70, LHh: 0, nk: 4 }, { bob: 8, pitch: 15 },
      { hip: [-14, 182], t: 46, hn: [52, 196], an: [10, 106] }, { c: cap('起跳：馬的後腿推地，前腳離地；騎手上身前傾，不要比馬早跳起來', 'Take-off: the hind legs push, the forelegs leave the ground; the rider folds forward but does not jump ahead of the horse'), ring: { ms: 1 } }));
    // 4: rise
    F.push(JF(450, 268, { RFu: 56, RFh: 84, LFu: 64, LFh: 80, RHu: -74, RHh: 28, LHu: -86, LHh: 22, nk: -4 }, { bob: 40, pitch: 12 },
      { hip: [-16, 184], t: 48, hn: [58, 197], an: [10, 106] }, { c: cap('飛起：前腳折起，騎手手向前，讓馬頭頸有空間', 'In the air: the forelegs fold up, the hands go forward to give the horse its head and neck'), ring: { mh: 1 } }));
    // 5: apex
    F.push(JF(450, 330, { RFu: 66, RFh: 128, LFu: 72, LFh: 124, RHu: -58, RHh: 112, LHu: -70, LHh: 108, nk: -14 }, { bob: 76, pitch: 0 },
      { hip: [-18, 186], t: 52, hn: [62, 198], an: [10, 108] }, { c: cap('最高點：馬背拱起，騎手上身貼近、背平、手放在頸上（頸上放手）', 'Top of the jump: the horse arches its back; the rider\'s upper body closes the angle, back flat, hands on the neck (crest release)'), ring: { mh: 1 } }));
    // 6: descent
    F.push(JF(450, 392, { RFu: 90, RFh: 70, LFu: 82, LFh: 66, RHu: -50, RHh: 80, LHu: -62, LHh: 74, nk: -2 }, { bob: 40, pitch: -12 },
      { hip: [-16, 184], t: 44, hn: [54, 196], an: [10, 106] }, { c: cap('下降：前腳伸出準備落地，騎手保持平衡、腳跟下沉', 'Coming down: the forelegs reach out, the rider stays balanced with heels down'), ring: { mf: 1 } }));
    // 7: landing
    F.push(JF(550, 455, { RFu: 78, RFh: 0, LFu: 88, LFh: 22, RHu: -48, RHh: 40, LHu: -60, LHh: 34, nk: 8 }, { bob: 12, pitch: -10 },
      { hip: [-10, 180], t: 32, hn: [40, 192], an: [10, 106] }, { c: cap('落地：一隻前腳先著地，騎手慢慢收回上身、手回到韁繩', 'Landing: one foreleg lands first; the rider gradually brings the body back and the hands to the reins'), ring: { ms: 1 } }));
    // 8, 9: canter away
    st = { bob: CTR(550).bob, pitch: 0 };
    F.push({ d: 800, e: 'lin', p: m(RIDE({ hip: [-6, 172], t: 14, hn: [30, 190], an: [-2, 98] }, st), CTR(550), { fv: 1 }), c: cap('繼續跑：回到坐姿，保持三拍的節奏', 'Cantering on: back in the seat, keeping the three-beat rhythm') });
    st = { bob: CTR(640).bob, pitch: 0 };
    F.push({ d: 700, e: 'lin', p: m(RIDE({ hip: [-4, 170], t: 4, hn: HAND, an: [-2, 98] }, st), CTR(640), { fv: 1 }) });
    return F;
  }

  /* the halt and the salute: the horse stands still, only the rider moves */
  function haltClip() {
    var st = { bob: 0, pitch: 0 }, F = [], H = HAND, hold = [-2, 150];
    function f(d, o, c, extra) { return { d: d, e: 'io', p: m(SEAT(st, o), HSTAND, { fv: 0 }, extra || {}), c: c }; }
    F.push(f(1100, { hn: H }, cap('停下：馬站直、四腳站穩、重量平均；騎手雙手拿韁', 'Halt: the horse straight and square, weight even on four legs; the rider holds both reins'), { ms: 1 }));
    F.push(f(900, { hn: [H[0] - 4, H[1] - 2], hf: [H[0] - 4, H[1] - 2] }, cap('把兩條韁繩都交到左手（遠側的手）', 'Take both reins into the left (far) hand'), { mh: 1 }));
    F.push(f(900, { hn: [-6, 134], hf: [H[0] - 4, H[1] - 2], hsn: 'relaxed' }, cap('右手（近側）放鬆，垂在身邊', 'The right (near) hand drops straight down at the side'), { mh: 1 }));
    F.push(f(900, { hn: [-6, 134], hf: [H[0] - 4, H[1] - 2], hsn: 'relaxed', t: 8, hd: 24 }, cap('輕輕點頭致意；馬保持不動', 'A short nod; the horse stays still'), { mk: 1 }));
    F.push(f(900, { hn: [-6, 134], hf: [H[0] - 4, H[1] - 2], hsn: 'relaxed', t: 2, hd: 0 }, cap('抬起頭，眼睛看前方', 'Head up, eyes ahead'), { mk: 1 }));
    F.push(f(1000, { hn: H }, cap('右手回到韁繩，雙手拿韁，準備起步', 'The right hand takes the rein back; ready to move off'), { mh: 1 }));
    return F;
  }

  /* ======================= the clip ======================= */
  function makeClip(s, view, level, lang) {
    var id = s.id, F = id === 'trot' ? trotClip() : id === 'canter' ? canterClip() : id === 'jump' ? jumpClip() : id === 'halt' ? haltClip() : walkClip();
    var adv = id === 'walk' ? advanceOf('walk') : id === 'trot' ? advanceOf('trot') : id === 'canter' ? advanceOf('canter') : id === 'jump' ? 660 : 0;
    return { scale: id === 'jump' ? 0.58 : SC, base: BASE, cx: CX, ground: false, advance: adv, labelAt: [330, 30], still: 0.3, frames: F, props: function (J, c) { return horseProps(J, c, id); } };
  }

  /* ======================= drawing the horse ======================= */
  function ik2(b, t, L1, L2, pref) {
    var dx = t.x - b.x, dh = t.h - b.h, d0 = Math.sqrt(dx * dx + dh * dh) || 0.001, d = Math.min(L1 + L2 - 0.01, Math.max(Math.abs(L1 - L2) + 0.01, d0));
    var a0 = Math.atan2(dh, dx), al = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    var k1 = { x: b.x + L1 * Math.cos(a0 + al), h: b.h + L1 * Math.sin(a0 + al) }, k2 = { x: b.x + L1 * Math.cos(a0 - al), h: b.h + L1 * Math.sin(a0 - al) };
    var k = pref > 0 ? (k1.x >= k2.x ? k1 : k2) : (k1.x <= k2.x ? k1 : k2);
    return { k: k, f: { x: b.x + dx * d / d0, h: b.h + dh * d / d0 } };
  }

  function horseProps(J, c, id) {
    var sc = c.scale, gy = c.gy, p = c.pose, st = { bob: p.bob || 0, pitch: p.pitch || 0 }, back = '', fr = '', i;
    function T(u, h) { return SP(TR(u, h, st), sc, CX, gy); }
    function Wd(x, h) { return SP({ x: x, h: h }, sc, CX, gy); }
    // the ground and its moving marks (the ground moves back as the horse goes forward)
    var per = (id === 'jump') ? 66 : advanceOf(id === 'halt' ? 'walk' : id) / 2, off = ((((p.s || 0) % per) + per) % per), x;
    back += S.line({ x: 0, y: gy }, { x: 420, y: gy }, C.ink, 2.5);
    for (x = -off * sc; x < 440; x += per * sc) back += S.line({ x: x, y: gy + 5 }, { x: x - 6, y: gy + 12 }, '#B9BCC4', 1.5);
    // the fence (a vertical, seen from the side), only in the jumping lesson
    if (p.fv > 0.5) {
      var fu = 330 - (p.s || 0), fx = X0 + fu, fh = JP.fh, hh, k;
      back += S.line(Wd(fx, 0), Wd(fx, fh + 8), BROWN, 7 * sc);
      for (k = 0; k < 3; k++) { hh = 44 + k * 38; back += S.circle(Wd(fx, hh), 5 * sc, '#FFFFFF', C.red, 2); }
      back += S.line(Wd(fx - 9, 0), Wd(fx + 9, 0), BROWN, 4 * sc);
    }
    // the legs: far legs first (grey, behind the body), then the body, then the near legs
    var MT = { RF: [58, 94], LF: [62, 94], RH: [-60, 118], LH: [-56, 118] };
    function leg(nm, far) {
      var fore = nm.charAt(1) === 'F', mt = TR(MT[nm][0], MT[nm][1], st), ft = { x: X0 + (p[nm + 'u'] || 0), h: p[nm + 'h'] || 0 };
      var L1 = fore ? 45 : 60, L2 = fore ? 49 : 62, r = ik2(mt, ft, L1, L2, fore ? 1 : -1), col = far ? COATF : COAT, a = SP(mt, sc, CX, gy), kn = SP(r.k, sc, CX, gy), fo = SP(r.f, sc, CX, gy), g = '';
      var wU = (fore ? 10 : 12) * sc, wL = 6.5 * sc;
      g += S.line(a, kn, DARK, wU + 2.4, ' stroke-linecap="round"') + S.line(kn, fo, DARK, wL + 2.4, ' stroke-linecap="round"');
      g += S.line(a, kn, col, wU, ' stroke-linecap="round"') + S.line(kn, fo, col, wL, ' stroke-linecap="round"');
      g += S.poly([{ x: fo.x - 4.6 * sc, y: fo.y - 6 * sc }, { x: fo.x + 7 * sc, y: fo.y - 6 * sc }, { x: fo.x + 8.4 * sc, y: fo.y + 0.6 * sc }, { x: fo.x - 5.6 * sc, y: fo.y + 0.6 * sc }], MANE, 1, MANE);
      return g;
    }
    back += leg('LF', true) + leg('LH', true) + leg('RF', false) + leg('RH', false);
    // the body, neck and head in one outline (the neck points are turned by nk about the base of the neck)
    var nk = (p.nk || 0) * D2R, pv = { u: 62, h: 160 };
    function NK(u, h) { var du = u - pv.u, dh = h - pv.h; return T(pv.u + du * Math.cos(nk) - dh * Math.sin(nk), pv.h + du * Math.sin(nk) + dh * Math.cos(nk)); }
    var body = [T(30, 168), NK(52, 183), NK(78, 199), NK(98, 208), NK(106, 207), NK(114, 197), NK(125, 172), NK(132, 153), NK(131, 143), NK(121, 141), NK(108, 160), NK(100, 176), NK(97, 150),
      T(94, 132), T(88, 112), T(66, 96), T(44, 84), T(16, 80), T(-20, 84), T(-52, 92), T(-84, 114), T(-94, 142), T(-86, 162), T(-58, 168), T(-30, 163), T(0, 161)];
    back += S.poly(body, DARK, 1.8, COAT);
    // mane, ear, eye, bridle, tail
    back += S.poly([NK(34, 168), NK(52, 183), NK(78, 199), NK(98, 208)].map(function (q, j) { return q; }), MANE, 2.6, 'none');
    back += S.poly([NK(100, 207), NK(104, 220), NK(109, 206)], DARK, 1.2, MANE);
    back += S.circle(NK(113, 188), 2 * sc, DARK, DARK, 1) + S.line(NK(114, 197), NK(122, 148), BROWN, 1.4) + S.line(NK(106, 168), NK(122, 148), BROWN, 1.4);
    back += S.line(NK(126, 150), NK(130, 150), BROWN, 2);
    var sw = Math.sin((p.s || 0) * 0.05), tail = [T(-86, 162), T(-100 - 2 * sw, 140), T(-102 - 4 * sw, 112), T(-98 - 6 * sw, 92)];
    back += S.poly(tail, MANE, 3.4, 'none');
    // the saddle, girth and the near legs
    back += S.line(T(14, 132), T(16, 84), BROWN, 2);
    back += S.poly([T(-14, 163), T(-10, 134), T(20, 132), T(24, 163)], BROWN, 1.4, '#D9C3A0');
    back += S.poly([T(-26, 164), T(-22, 171), T(-2, 168), T(22, 172), T(28, 164)], BROWN, 1.4, '#C9A877');
    // the stirrup under the ball of the rider's foot, and its leather
    var bp = { x: J.aN.x + 0.7 * (J.tN.x - J.aN.x), y: J.aN.y + 0.7 * (J.tN.y - J.aN.y) + 1.2 * sc };
    back += S.line(T(4, 150), { x: bp.x, y: bp.y - 2 * sc }, BROWN, 1.6);
    back += S.poly([{ x: bp.x - 5.5 * sc, y: bp.y - 4 * sc }, { x: bp.x - 5.5 * sc, y: bp.y + 2 * sc }, { x: bp.x + 5.5 * sc, y: bp.y + 2 * sc }, { x: bp.x + 5.5 * sc, y: bp.y - 4 * sc }], DARK, 1.6, 'none');
    // the reins, from the rider's hand to the bit (front layer), and the red rings
    var bit = NK(122, 148);
    fr += S.line(J.hN, bit, '#6B5A45', 1.2);
    fr += ring(J.hip, 15, p.ms, sc / 0.75 * 0.75) + ring(J.hN, 13, p.mh, 1) + ring(J.aN, 13, p.mf, 1) + ring(J.head, 14, p.mk, 1);
    return { back: back, front: fr, hud: '' };
  }

  /* ======================= the five lessons ======================= */
  var LIST = [
    { id: 'walk', n: 1, zh: '步：基本坐姿', py: 'Bu: Ji Ben Zuo Zi', en: 'The Walk: the Basic Seat',
      type: { zh: '基礎', en: 'Basics' }, muscles: { zh: '核心、大腿內側、小腿', en: 'Core, inner thighs, calves' },
      equip: { zh: '馬、馬鞍、馬鐙、韁繩、頭盔', en: 'Horse, saddle, stirrups, reins, riding helmet' }, dose: { zh: '在教練的指導下，每次 10 至 15 分鐘', en: '10 to 15 minutes at a time with an instructor' },
      tags: { zh: ['坐深、腳跟下沉', '手跟著馬頭'], en: ['Sit deep, heels down', 'Hands follow the head'] },
      note: { zh: '坐深 · 腳跟下沉 · 手穩定 · 看前方', en: 'SIT DEEP · HEELS DOWN · STEADY HANDS · EYES AHEAD' },
      how: { zh: '步是四拍的步法，四條腿依序著地，中間沒有騰空：左後、左前、右後、右前（蒙大拿州立大學推廣資料）。騎手要坐在馬鞍正中，坐得深，大腿放鬆，腿自然往下伸，腳跟是最低的部位，上身挺直而柔軟，雙手靠近、拇指朝上，手肘到手到馬嘴成一直線，手肘貼身（紐西蘭馬術聯合會附錄 12，內容大部分取自國際馬術總會的馬場馬術規則）。馬走路時頭會一點一點地前後擺動，騎手的手要跟著它動，不要拉扯。腳掌踩在馬鐙上，腳跟下沉、腳尖不要向外撇，腳跟在馬鞍的後面一點（英式馬術的跳障手冊）。',
        en: 'The walk is a four-beat gait: the four feet land one at a time with no moment in the air: left hind, left front, right hind, right front (Montana State University Extension). The rider sits in the middle of the saddle, deep, with supple thighs and the legs stretched down; the heel is the lowest point; the upper body is tall and supple; the hands are close together with the thumbs on top; there is a straight line from the elbow through the hand to the horse\'s mouth, and the elbows stay near the body (NZ Equestrian Annex 12, which takes most of its text from the FEI Dressage Rules). In the walk the horse\'s head nods back and forth, and the hands must follow it and not pull. The ball of the foot rests on the stirrup with the heel down, just behind the girth (Pony Club NSW jumping manual).' },
      mistakes: { zh: '腿往前或往後縮；腳跟翹起；手跟不上馬頭而拉扯；彎腰駝背；低頭看馬。', en: 'Legs too far forward or back; heels up; hands not following the head and pulling; slouching; looking down at the horse.' },
      practice: { zh: '先在有人牽馬或繞圈的情況下練坐姿；唱出四拍的節奏；然後練習不抓馬鞍的平衡。', en: 'First practise the seat while someone leads the horse or on the lunge; count the four beats aloud; then practise balance without holding the saddle.' },
      use: { zh: '步的坐姿是所有騎術的基礎；坐得穩，後面的快步和跑步才學得會。', en: 'The walk seat is the base of all riding; a steady seat makes the trot and canter easy to learn.' },
      bars: [['平衡', 'Balance', 85], ['核心', 'Core', 75], ['放鬆', 'Relaxation', 90], ['專注', 'Focus', 70]] },

    { id: 'trot', n: 2, zh: '快步：輕快步', py: 'Kuai Bu: Qing Kuai Bu', en: 'Rising Trot',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '大腿、小腿、核心', en: 'Thighs, calves, core' },
      equip: { zh: '馬、馬鞍、馬鐙、韁繩、頭盔', en: 'Horse, saddle, stirrups, reins, riding helmet' }, dose: { zh: '先在圈子上練，每次 2 至 3 分鐘再休息', en: 'In a circle first, 2 to 3 minutes at a time with a rest' },
      tags: { zh: ['對角線起身', '回馬鞍時不要重壓'], en: ['Rise with the diagonal', 'Sit down softly'] },
      note: { zh: '起身 · 坐下 · 對的對角線 · 腿不動', en: 'RISE · SIT · THE RIGHT DIAGONAL · LEGS STILL' },
      how: { zh: '快步是兩拍的步法：斜對角的兩條腿一起走，兩對腿之間有一瞬間四腿離地（蒙大拿州立大學推廣資料；紐西蘭馬術聯合會附錄 12）。輕快步時騎手跟著節奏一起一坐：當馬的外側前腿和內側後腿離地往前時，騎手的臀部離開馬鞍；內側後腿落地時，臀部坐回去（美國馬場馬術聯合會，辛德納）。起身時是髖部往前上方送，不是用腳蹬起來；腿保持不動、腳跟下沉，手保持穩定。圖中馬在左圈上，近側（右側）前腿是外側腿。',
        en: 'The trot is a two-beat gait: the legs move in diagonal pairs, with a moment of suspension between the pairs (Montana State University Extension; NZ Equestrian Annex 12). In the rising trot the rider rises and sits with the rhythm: the seat leaves the saddle as the horse\'s outside foreleg and inside hind leg leave the ground, and sits as the inside hind leg lands (USDF Connection, Cindy Sydnor). The rider rises by sending the hips up and forward, not by standing in the stirrups; the legs stay still, the heels down and the hands steady. In the picture the horse is on the left rein, so the near (right) foreleg is the outside leg.' },
      mistakes: { zh: '用腳蹬鐙站起來；起得太高；坐下時重重地落在馬鞍上；手跟著身體上下動；腿往前或往後擺。', en: 'Standing up on the stirrups; rising too high; landing hard in the saddle; hands bobbing with the body; legs swinging forward or back.' },
      practice: { zh: '先在步裡練「起—坐」的動作；快步時喊出「起—坐」；沒有馬鐙時練習；每隔一段時間換對角線。', en: 'Practise the rise-and-sit in the walk first; say "up-down" in time with the trot; practise without stirrups; change diagonal every so often.' },
      use: { zh: '輕快步可以讓長時間的快步對騎手和馬都更舒服。', en: 'The rising trot makes long periods of trot more comfortable for both rider and horse.' },
      bars: [['節奏感', 'Rhythm', 90], ['平衡', 'Balance', 88], ['大腿力量', 'Thigh strength', 80], ['協調', 'Coordination', 85]] },

    { id: 'canter', n: 3, zh: '跑步：坐姿', py: 'Pao Bu: Zuo Zi', en: 'The Canter Seat',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '核心、下背、大腿', en: 'Core, lower back, thighs' },
      equip: { zh: '馬、馬鞍、馬鐙、韁繩、頭盔', en: 'Horse, saddle, stirrups, reins, riding helmet' }, dose: { zh: '在圍場裡短距離，一次不超過 5 分鐘', en: 'Short stretches in an arena, no more than 5 minutes at a time' },
      tags: { zh: ['坐深、跟著搖', '三拍加騰空'], en: ['Sit deep, follow the rock', 'Three beats plus suspension'] },
      note: { zh: '三拍 · 坐深 · 腰放鬆 · 手穩定', en: 'THREE BEATS · SIT DEEP · LOOSE BACK · STEADY HANDS' },
      how: { zh: '跑步是三拍的步法：以右腿領先（右跑步）時，順序是左後腿，然後右後腿和左前腿（斜對角）一起，然後右前腿，再有一瞬間四腿離地（蒙大拿州立大學推廣資料；紐西蘭馬術聯合會附錄 12）。騎手要坐在馬鞍裡，腰放鬆，讓髖部跟著馬的搖動一前一後，不要僵硬或往後倒；腿和手保持穩定（坐姿要點同附錄 12）。髖部搖動的幅度和上身的前後角度是示意，並非來自規則。',
        en: 'The canter is a three-beat gait: for the right lead the order is left hind, then the right hind and left fore together (a diagonal pair), then the right fore, followed by a moment of suspension with all four feet in the air (Montana State University Extension; NZ Equestrian Annex 12). The rider sits in the saddle with a loose lower back and lets the hips rock forward and back with the horse, not stiff and not leaning back; legs and hands stay steady (seat points from Annex 12). The size of the hip rock and the angle of the upper body are drawn to look right and are not from a rule.' },
      mistakes: { zh: '僵硬地抵抗馬的搖動；上身往後倒或往前縮；手跟著身體亂動；腿往前蹬。', en: 'Stiffly resisting the rocking; leaning back or tipping forward; hands moving with the body; legs pushed forward.' },
      practice: { zh: '先在快步裡練坐下不彈起來，再嘗試短距離的跑步；跑步中唱出三拍的節奏。', en: 'First learn to sit the trot without bouncing, then try short stretches of canter; count the three beats aloud.' },
      use: { zh: '穩定的跑步坐姿是跳障和越野的基礎。', en: 'A steady canter seat is the base for jumping and cross-country.' },
      bars: [['平衡', 'Balance', 90], ['核心', 'Core', 85], ['放鬆', 'Relaxation', 85], ['勇氣', 'Confidence', 75]] },

    { id: 'jump', n: 4, zh: '跳欄姿勢', py: 'Tiao Zhang: Tiao Lan Zi Shi', en: 'Jumping Position',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '大腿、小腿、核心', en: 'Thighs, calves, core' },
      equip: { zh: '馬、跳障馬鞍、較短的馬鐙、跳欄、頭盔', en: 'Horse, jumping saddle, shorter stirrups, a fence, riding helmet' }, dose: { zh: '先練輕坐姿，再過地上的桿，最後才過低的欄', en: 'Light seat first, then poles on the ground, then a low fence' },
      tags: { zh: ['肩膀–膝蓋–腳尖成一線', '頸上放手'], en: ['Shoulder-knee-toe line', 'Crest release'] },
      note: { zh: '輕坐姿 · 腳跟下 · 上身前傾 · 手放頸上', en: 'LIGHT SEAT · HEELS DOWN · FOLD FORWARD · HANDS ON THE NECK' },
      how: { zh: '跳欄時騎手用「輕坐姿」（也叫兩點姿勢）：臀部離開馬鞍、重量放在腳跟、上身前傾，肩膀–膝蓋–腳尖成一直線；手在馬鬐甲上方偏前、拇指朝上，手肘到馬嘴成一條線（英式馬術的跳障手冊）。越過欄時，騎手的上身向前合攏，背保持平，髖部與腳跟成一條線；手可以向前放在馬頸上，這叫「頸上放手」，讓馬有空間伸展頭頸。常見錯誤：腿太靠前或太靠後、手太高或太低、比馬早跳起來。欄的高度和規則細節：國際馬術總會網站無法開啟，所以這裡不寫欄高；澳洲馬術聯合會的 2026 年全國規則（引用國際馬術總會跳障規則）第 217 條表 A：第一次拒跳罰 4 分，欄桿被碰落罰 4 分，馬或騎手摔倒淘汰，第二次拒跳淘汰。',
        en: 'In the jump the rider uses the light seat (also called the two-point seat): seat bones out of the saddle, weight in the heels, upper body forward, shoulder-knee-toe in one line; the hands are above and a little in front of the withers, thumbs on top, with a straight line from elbow to the horse\'s mouth (Pony Club NSW jumping manual). Over the fence the rider\'s upper body closes the angle with the back flat and the hip in line with the heel; the hands can go forward onto the horse\'s neck (the crest release) to give it room to stretch its head and neck. Common faults: legs too far forward or back, hands too high or low, jumping ahead of the horse. Fence heights and detailed rules: the FEI website could not be opened, so no fence height is given here. Equestrian Australia\'s 2026 national rules (which print the FEI Jumping Rules text), article 217 Table A: a first refusal = 4 penalties, a knocked-down obstacle = 4 penalties, a fall of horse or rider = elimination, a second refusal = elimination.' },
      mistakes: { zh: '比馬早跳起來；腿往後滑；手拉馬嘴；落地時往前撲。', en: 'Jumping ahead of the horse; the leg sliding back; the hands pulling the horse\'s mouth; falling forward on landing.' },
      practice: { zh: '先在地上的桿子上練輕坐姿，再過十字桿，最後才過低的垂直欄；眼睛看著下一個要去的地方。', en: 'Practise the light seat over poles on the ground, then a cross-pole, then a low vertical; look at where you are going next.' },
      use: { zh: '好的跳欄姿勢讓馬可以自由地跳，也讓騎手在落地後保持平衡。', en: 'A good jumping position lets the horse jump freely and keeps the rider balanced on landing.' },
      bars: [['平衡', 'Balance', 92], ['時機', 'Timing', 88], ['腿部力量', 'Leg strength', 85], ['勇氣', 'Confidence', 80]] },

    { id: 'halt', n: 5, zh: '停止與致敬', py: 'Ma Chang Ma Shu: Ting Zhi Yu Zhi Jing', en: 'Halt and Salute',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '核心、肩膀', en: 'Core, shoulders' },
      equip: { zh: '馬、馬鞍、韁繩、頭盔', en: 'Horse, saddle, reins, riding helmet' }, dose: { zh: '先在步後停止練習，每次保持至少 3 秒', en: 'Practise halting from the walk, holding at least 3 seconds each time' },
      tags: { zh: ['站直、站方正', '先停再致敬'], en: ['Straight and square', 'Halt first, then salute'] },
      note: { zh: '站直站穩 · 兩條韁繩進左手 · 右手垂下 · 點頭', en: 'STRAIGHT AND SQUARE · BOTH REINS LEFT · RIGHT HAND DOWN · NOD' },
      how: { zh: '停止時馬要專注、有力地站著，不動，站直而且四隻腳站方正，重量平均分在四條腿上，至少保持三秒，之前用半停止來準備（紐西蘭馬術聯合會附錄 12）。致敬要在停止中完成，整個致敬期間馬都要保持停止（同附錄 12）。致敬的做法（出自一般馬場馬術教學網頁 howtodressage.com，不是聯合會的規則）：先停好，把兩條韁繩都拿在一隻手，另一隻手垂到身側，輕輕點頭，再抬起頭並把手放回韁繩上。',
        en: 'In the halt the horse is attentive and engaged, motionless, straight and square, with the weight evenly on all four legs, held for at least three seconds and prepared by half-halts (NZ Equestrian Annex 12). The salute is made in the halt, and the halt is kept throughout the salute (Annex 12). How the salute is done (from the general dressage teaching site howtodressage.com, not a federation rule): halt first, take both reins in one hand, let the other hand drop to the side, make a short nod, then lift the head and take the reins back in both hands.' },
      mistakes: { zh: '馬沒有站方正（一隻腳在外面）；致敬時馬向前走；點頭太大；手拉到馬嘴。', en: 'The horse not square (one foot out); the horse walking on during the salute; a big bow; the hands pulling the horse\'s mouth.' },
      practice: { zh: '先練把停止保持三秒；再練在停止中把兩條韁繩拿到一隻手，馬不動；最後加上點頭。', en: 'First hold the halt for three seconds; then practise taking both reins into one hand while the horse stands still; add the nod last.' },
      use: { zh: '馬場馬術的每一套比賽動作開始和結束都有停止和致敬。', en: 'Every dressage test begins and ends with a halt and a salute.' },
      bars: [['控制力', 'Control', 85], ['專注', 'Focus', 90], ['平衡', 'Balance', 80], ['禮儀', 'Etiquette', 85]] }
  ];

  w.EQUESTRIAN = { LIST: LIST, makeClip: makeClip };
})(window);
