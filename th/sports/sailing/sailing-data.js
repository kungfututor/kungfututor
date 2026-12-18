/* Sailing (Olympic dinghy and windsurf) — 6 lessons: hiking and sail trim (ILCA dinghy), the roll tack, the gybe, iQFOiL foil pumping,
 * the iQFOiL foil tack, and the start line (with a small plan view of the line).
 *
 * VIEW (read this first). A sailor hiking out over the side cannot be shown from the side of the boat (the lean points at the camera), so all
 * lessons are drawn from BEHIND the boat or board, looking forward, with the mannequin's front-view keys (hw / sw, torso lean t in the picture plane).
 *  - Dinghy lessons (1, 2, 3, 6): the stern of an ILCA-sized dinghy, the sailor on the windward (left) deck, the sail on the right. Wind comes from
 *    the left unless a lesson turns the boat. Because the sail is seen almost edge-on upwind it looks thin; it is drawn at its true angle
 *    (boom angle `bt` from the centreline: width = boom length x sin(bt)). The top of the mast and sail are above the picture.
 *  - Windsurf lessons (4, 5): the tail of an iQFOiL board, the sailor drawn in profile facing the rig, the foil below the board. The board's
 *    ride height `rh` shows the board lifting out of the water.
 *  - Lesson 6 also draws a small plan view (a map of the start line) in the top right corner (it does not mirror).
 * Fore-and-aft things (body weight forward / aft, the board's nose up or down) cannot be seen from behind: the lesson text says them.
 *
 * SOURCES OPENED (rule numbers are the federation's; technique wording is our own):
 *  - World Sailing, "The Racing Rules of Sailing 2025-2028" (rulebook PDF, copy hosted by svensksegling.se; sailing.org says the current edition
 *    is RRS 2025-2028): definitions Start, Tack, Port or Starboard, Zone; rule 10 (opposite tacks), 13 (while tacking), 14 (avoiding contact),
 *    26 (starting sequence 5-4-1-0 minutes), 30.1 (I flag rule), 40 (personal flotation devices), 42.1-42.3 (propulsion: pumping, rocking, ooching
 *    are prohibited in dinghies, with exceptions), Appendix B (windsurfing fleet racing: B2 rule 13 for boards, B4 rule 42: pumping and fanning the
 *    sail are permitted for boards).
 *  - World Sailing, "Technical Course for Coaches Level 3 - ILCA Trim" (media.sailing.org, Oct 2025): body trim light / medium / strong wind
 *    (forward and still in light wind, aft and hiking as it builds, legs straight, hips far out, chest high, never cleat the sail, tiller held behind
 *    the body, head scans the area), the common mistakes (bent legs when tired or a loose strap, hiking beyond your fitness).
 *  - ILCA class (ilcasailing.org): "Tacking a Laser" (entry, middle, exit; duck by shifting back then turning sideways; light wind delay the
 *    weight shift, strong wind stay flat; switch hands on the exit), "Tacking for Lasers" (sheet in block to block, slow steady luff, avoid stabbing
 *    the tiller, ease the sheet to help the bear away, exit heel balance), "Gybing" (plan the exit, start the turn with the body to windward, keep the
 *    sheet tight, let the rudder follow, flatten out), "Sail Faster with Less Hiking, Part 1".
 *  - International Sailing Academy "How to hike better and more efficiently" (knees as close to the gunwale as possible, strap set so the knees reach the edge
 *    with partial calf contact, loose strap risks hinging at the lower back).
 *  - Yachting Monthly "How to gybe safely and easily": boom hauled amidships, opposite helm early to stop a broach (keelboat article, used only for these two points).
 *  - Musto Skiff "Training: tacking" (carry speed, keep level; the helm steps across with the tiller behind the back, switches the sheet and tiller hand).
 *  - US Sailing "Understanding the Racing Rules of Sailing through 2028: START" and "Rules with Rocky: Starting Line Strategies": only the hull counts at the
 *    start, OCS, I flag rule, sail a small oval just below the line, starboard approach, stop in a safe place, avoid contact.
 *  - surf-magazin.de "Riding technique: correct pumping on fin and foil" (front foot in the front strap, weight centred and not leaning back, feet on the centre
 *    line, the rear arm does most of the work: pull the sail in, tighten, push out; unhook the harness; slightly downwind, 10-15 degrees; strokes get smaller and
 *    faster near gliding; once up, pump twice more) and "iQFOiL riding technique: the fast tack on the foil" (steps: speed, luff with the back foot central and unhook,
 *    drop the sail to the back, front hand forward, round the mast with the back foot planted, cross the hands at the boom head, new side: shift to the back and
 *    lean the sail over, drop down and find the straps).
 *  - World Sailing "2026 iQFOiL Class Rules" (sailing.org): foil mast 95 cm, front wing 900, tail wing 255, race boom 210-250 cm, sails 8.0 m2 (men) and 7.3 m2 (women),
 *    2 to 8 foot straps, harness allowed. World Sailing news 13 Nov 2025 "LA28 kicks off with kites": the ten LA28 events and their boats.
 *  - US Sailing one-design profile of the ILCA: length overall 4.23 m, beam 1.37 m, ILCA 6 mast 5.86 m, ILCA 7 mast 6.46 m.
 *
 * Not confirmed and so not stated: board dimensions of the iQFOiL come from the Starboard sheet via search (220 x 95 cm) and are NOT in the text; the real boom
 * length of the ILCA and the real sail outlines; hull freeboard and cockpit heights. They are drawn to look right and are marked as assumptions in the report.
 * Scale: 0.0095 m per figure unit (the boat is 144 units wide = 1.37 m; mannequin 180 units).
 */
(function (w) {
  'use strict';
  var KF = w.KTFigure, S = KF.S, C = S.col, D2R = Math.PI / 180;
  function cap(zh, en) { return { zh: zh, en: en }; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function pick(zh, en) { return (w.KT && w.KT.pick) ? w.KT.pick(zh, en) : en; }
  function ring(c, r, op, sc) { return op > 0.02 ? S.circle(c, r * sc, 'none', C.red, 1.6, ' opacity="' + (Math.round(op * 100) / 100) + '"') : ''; }

  var GY = 214;                                   // the water line
  var DARK = '#3A3F4E', GREY = '#8F95A3', WATER = '#4A90D9';
  function waterSvg(gy, ph) {
    var pp = [], i;
    for (i = 0; i <= 42; i++) { var xx = i * 10; pp.push({ x: xx, y: gy + Math.sin(xx * 0.045 + (ph || 0) * 12.566) * 1.5 }); }
    return S.poly(pp.concat([{ x: 420, y: 262 }, { x: 0, y: 262 }, pp[0]]), WATER, 1.6, WATER, ' fill-opacity="0.2"');
  }

  /* ======================= DINGHY (seen from behind) ======================= */
  var BX = 150, LB = 215;                         // boat centre (world x), boom length drawn (assumption)
  function WP(u, v, hl) { var a = (hl || 0) * D2R; return { x: BX + u * Math.cos(a) + v * Math.sin(a), y: GY - (v * Math.cos(a) - u * Math.sin(a)) }; }
  /* the sailor in the boat frame: u across the boat (+ = right), v = height above the water; hs = sheet hand, ht = tiller-extension hand,
     sf = 1 when the near hand (hN) holds the sheet, 0 when the far hand does; hl = heel (+ = mast top to the right); bt = boom angle (+ = sail on the right) */
  function SA(o, ex) {
    var hl = o.hl || 0, P = function (a) { return WP(a[0], a[1], hl); }, hp = P(o.hip), sf = o.sf == null ? 1 : o.sf;
    return m({
      x: hp.x, y: hp.y, t: o.t + hl, h: -0.5 * o.t, face: 1, sw: 11, hw: 7,
      hN: P(sf ? o.hs : o.ht), hF: P(sf ? o.ht : o.hs), fN: P(o.fn || [-4, 24]), fF: P(o.ff || [6, 24]), kbN: 1, kbF: 1,
      wN: 0, wF: 0, hsN: 'grip', hsF: 'grip', hl: hl, bt: o.bt, sf: sf, mf: 0, mh: 0, ms: 0
    }, ex || {});
  }
  function mirD(o) {                              // the same pose on the other side of the boat
    var q = {}, k; for (k in o) q[k] = o[k];
    q.hip = [-o.hip[0], o.hip[1]]; q.t = -o.t; q.hs = [-o.hs[0], o.hs[1]]; q.ht = [-o.ht[0], o.ht[1]]; q.hl = -(o.hl || 0); q.bt = -o.bt;
    if (o.fn) q.fn = [-o.ff[0], o.ff[1]]; if (o.ff) q.ff = [-o.fn[0], o.fn[1]];
    return q;
  }
  var HK_L = { hip: [-46, 40], t: -6, hs: [-26, 84], ht: [-34, 64], hl: 2, bt: 20, fn: [-6, 24], ff: [4, 24] };
  var HK_M = { hip: [-62, 43], t: -22, hs: [-46, 84], ht: [-54, 66], hl: 1, bt: 16, fn: [-4, 24], ff: [6, 24] };
  var HK_S = { hip: [-78, 44], t: -36, hs: [-66, 80], ht: [-74, 66], hl: 0, bt: 12, fn: [2, 24], ff: [10, 24] };

  /* 1. hiking and sail trim */
  function hikeClip() {
    return [
      { d: 900, p: SA(HK_L), c: cap('微風：坐在甲板內側，膝蓋彎曲、腳在固定帶下，船保持平', 'Light wind: sit in, knees bent, feet under the strap, boat kept flat') },
      { d: 900, p: SA(HK_M, { mf: 1 }), c: cap('風漸大：身體往外移，腳固定在帶子下', 'As the wind builds, move your weight out, feet held by the strap') },
      { d: 900, p: SA(HK_S, { ms: 1 }), c: cap('強風：臀部盡量往外、雙腿伸直、胸口抬高', 'Strong wind: hips as far out as you can, legs straight, chest high') },
      { d: 700, p: SA(m(HK_S, { hl: 7, bt: 34, hs: [-60, 84] }), { mh: 1 }), c: cap('陣風來了：船開始向下風側傾，立刻放鬆主帆繩', 'A gust: the boat starts to tip to leeward, so ease the sheet at once') },
      { d: 800, p: SA(m(HK_S, { hl: 0, bt: 22, hs: [-62, 82] }), { mh: 1 }), c: cap('船回到平，再慢慢收帆，絕對不要把繩子卡死', 'The boat comes flat again, then sheet back in; never cleat the sheet') },
      { d: 700, p: SA(HK_S), c: cap('手握繩、舵柄在身後、眼睛一直掃視四周', 'Sheet in hand, tiller behind the body, eyes scanning all round') }
    ];
  }

  /* 2. the roll tack */
  var TK_B = { hip: [-60, 42], t: -12, hs: [-44, 88], ht: [-28, 68], hl: 5, bt: 9, fn: [-4, 24], ff: [6, 24] };
  var TK_C = { hip: [-22, 56], t: 70, hs: [14, 62], ht: [6, 54], hl: 4, bt: 3, fn: [-8, 24], ff: [14, 24] };
  var TK_D = { hip: [26, 46], t: 50, hs: [50, 76], ht: [44, 62], hl: 7, bt: -6, fn: [-2, 24], ff: [14, 24] };
  var TK_E = { hip: [66, 43], t: 30, hs: [52, 82], ht: [58, 66], hl: 3, bt: -11, fn: [-6, 24], ff: [4, 24] };
  function tackClip() {
    return [
      { d: 800, p: SA(HK_S, { mh: 1 }), c: cap('出發：貼風前進，主帆繩收到位，身體壓舷', 'Start: close-hauled, sheet in, body hiking out') },
      { d: 800, p: SA(TK_B, { mh: 1 }), c: cap('坐起來、停止壓舷，把舵柄往外推，船頭慢慢迎風', 'Sit up, stop hiking and push the tiller away; the bow comes up slowly') },
      { d: 700, p: SA(TK_C, { ms: 1 }), c: cap('船頭正對風、帆在抖：身體壓低、轉成側身鑽過帆桁，不要往前撲', 'Head to wind, sail flapping: stay low and turn sideways under the boom, do not lunge forward') },
      { d: 700, p: SA(TK_D, { ms: 1 }), c: cap('帆桁過去了：重心移到新的上風側，快速通過', 'The boom has crossed: move your weight to the new windward side, quickly') },
      { d: 800, p: SA(TK_E, { mh: 1 }), c: cap('坐到新的一邊，開始把船壓平', 'Sit out on the new side and start to flatten the boat') },
      { d: 900, p: SA(m(mirD(HK_S), { sf: 0 }), { mh: 1 }), c: cap('把船壓平；換手：掌舵的手接主帆繩，原本拉繩的手接舵柄', 'Flatten the boat, then switch hands: the steering hand takes the sheet, the sheet hand takes the tiller') }
    ];
  }

  /* 3. the gybe */
  var GY_A = { hip: [-56, 42], t: -16, hs: [-32, 82], ht: [-40, 64], hl: 0, bt: 72, fn: [-6, 24], ff: [4, 24] };
  var GY_B = { hip: [-66, 43], t: -26, hs: [-44, 82], ht: [-50, 64], hl: -8, bt: 68, fn: [-6, 24], ff: [4, 24] };
  var GY_C = { hip: [-50, 41], t: -12, hs: [-28, 84], ht: [-34, 66], hl: -6, bt: 36, fn: [-6, 24], ff: [4, 24] };
  var GY_D = { hip: [-18, 46], t: 70, hs: [14, 56], ht: [6, 50], hl: -3, bt: 0, fn: [-2, 24], ff: [8, 24] };
  var GY_E = { hip: [36, 40], t: 40, hs: [56, 70], ht: [48, 58], hl: 3, bt: -42, fn: [2, 24], ff: [12, 24] };
  var GY_F = { hip: [60, 42], t: 22, hs: [40, 80], ht: [46, 62], hl: 0, bt: -70, fn: [-6, 24], ff: [4, 24] };
  function gybeClip() {
    return [
      { d: 900, p: SA(GY_A, { mf: 1 }), c: cap('順風行駛：帆放到外側，身體坐在上風側', 'Running downwind: sail let out, body on the windward side') },
      { d: 800, p: SA(GY_B, { ms: 1 }), c: cap('先用身體：重心壓向上風側，讓船側傾並開始轉向', 'Start with the body: weight to windward rolls the boat and begins the turn') },
      { d: 800, p: SA(GY_C, { mh: 1 }), c: cap('船轉的時候快速把主帆繩收緊，繩子才不會纏到船尾', 'Pull the sheet in fast as the boat turns so it cannot wrap round the transom') },
      { d: 700, p: SA(GY_D, { ms: 1 }), c: cap('帆桁到船中央：身體壓低、頭在帆桁下面', 'The boom is amidships: stay low, head under the boom') },
      { d: 800, p: SA(GY_E, { mh: 1 }), c: cap('帆桁翻到另一邊：身體跟著移到新的上風側', 'The boom flips over: your weight follows to the new windward side') },
      { d: 900, p: SA(GY_F, { mf: 1 }), c: cap('把船壓平、放出主帆繩，舵不要多動', 'Level the boat, let the sheet out, keep the rudder movement small') }
    ];
  }

  /* 6. the start line (dinghy seen from behind + the plan view) */
  var ST = { mx: 300, my: 140, mg: 90, mc: 300, mi: 0, mk: 1 };
  function startClip() {
    return [
      { d: 1000, p: SA(HK_L, m(ST, { mf: 1 })), c: cap('5 分鐘：預告信號。留在起航線附近，在線下方繞小圈', '5 minutes: the warning signal. Stay near the line and sail a small oval just below it') },
      { d: 900, p: SA(HK_M, m(ST, { mx: 350, my: 136, mg: 45, mc: 240, mi: 1 })), c: cap('4 分鐘：準備信號（有 I 旗時，最後一分鐘要特別小心）', '4 minutes: the preparatory flag goes up (if it is flag I, the last minute is special)') },
      { d: 900, p: SA(HK_M, m(ST, { mx: 345, my: 128, mg: 270, mc: 150, mi: 1 })), c: cap('繼續在線下方活動，保持距離，避免碰撞', 'Keep working below the line, keep your distance and avoid contact') },
      { d: 900, p: SA(HK_M, m(ST, { mx: 372, my: 118, mg: 270, mc: 60, mi: 1 }), { mh: 1 }), c: cap('1 分鐘：準備旗降下。選擇沿著起航線走的右舷航線（風從右邊吹來）', '1 minute: the flag comes down. Take a starboard approach along the line') },
      { d: 900, p: SA(HK_S, m(ST, { mx: 335, my: 112, mg: 300, mc: 10, mi: 1 }), { mh: 1 }), c: cap('最後 10 秒：收緊主帆、用力壓舷加速，但不要過線', 'Last 10 seconds: sheet in, hike hard and accelerate, but stay below the line') },
      { d: 1000, p: SA(HK_S, m(ST, { mx: 324, my: 102, mg: 315, mc: 0, mi: 1 }), { ms: 1 }), c: cap('0：起航信號。信號後船殼越過起航線才算起航', '0: the starting signal. You start when your hull crosses the line after it') }
    ];
  }

  /* ======================= WINDSURF (the tail of an iQFOiL board) ======================= */
  var GYW = 192, WB = 175, LBW = 230, MASTL = 100;           // board centre x, race boom length (class rules 210-250 cm), foil mast 95 cm
  /* o: hu, hh  hip across and height above the deck; t lean (+ = to the right); bt boom angle (+ = sail to the right); rl rig lean (+ = mast top to the LEFT = windward);
     rk rig height factor; sN, sF = where the rear / front hand holds the boom (distance from the mast); fu = [near foot u, far foot u]; rh = ride height */
  function boomPt(o, s) {
    var a = (o.bt || 0) * D2R, r = (o.rl || 0) * D2R, yb = (o.yb || 125) * (o.rk || 1), x = s * Math.sin(a);
    return [x * Math.cos(r) - yb * Math.sin(r) + (o.mu || 0), x * Math.sin(r) + yb * Math.cos(r) + 19];
  }
  function WS(o, ex) {
    var rh = o.rh || 0, fc = o.fc == null ? 1 : o.fc, hx = WB + o.hu;
    // the engine mirrors a turned-round (face -1) figure about the hip, so its targets are written mirrored about the hip here
    var P = function (a) { var x = WB + a[0]; return { x: fc < 0 ? 2 * hx - x : x, y: GYW - (a[1] + rh) }; };
    var hN = boomPt(o, o.sN), hF = boomPt(o, o.sF), fu = o.fu || [-12, -2];
    return m({
      x: hx, y: GYW - (rh + 19 + o.hh), t: fc * o.t, h: -0.45 * fc * o.t, face: fc, sw: 0, hw: 0,
      hN: P(hN), hF: P(hF), fN: P([fu[0], 19]), fF: P([fu[1], 19]), kbN: 1, kbF: 1,
      wN: 0, wF: 0, hsN: 'grip', hsF: 'grip', rh: rh, bt: o.bt, rl: o.rl, rk: o.rk || 1, mu: o.mu || 0, yb: o.yb || 125, mf: 0, mh: 0, ms: 0
    }, ex || {});
  }
  function mirW(o) {
    var q = {}, k; for (k in o) q[k] = o[k];
    q.fc = -(o.fc == null ? 1 : o.fc); q.hu = -o.hu; q.t = -o.t; q.bt = -o.bt; q.rl = -o.rl; if (o.mu) q.mu = -o.mu; if (o.fu) q.fu = [-o.fu[1], -o.fu[0]];
    return q;
  }
  var PW = { hu: -16, hh: 80, t: -10, bt: 20, rl: 8, sN: 130, sF: 70, rh: 0 };
  function pumpClip() {
    return [
      { d: 1000, p: WS(PW, { mf: 1 }), c: cap('站穩：雙腳在板的中線上，前腳在前腳帶裡，重心在板中央，不要向後倒', 'Stand with both feet on the centre line, front foot in the front strap, weight centred, not leaning back') },
      { d: 700, p: WS(m(PW, { bt: 9, hh: 70, t: -6, sN: 130 }), { mh: 1 }), c: cap('後手把帆拉進來（先解開腰帶鉤）', 'The back hand pulls the sail in (harness unhooked first)') },
      { d: 700, p: WS(m(PW, { bt: 26, hh: 84, t: -14, rh: 6 }), { mh: 1 }), c: cap('再把帆推出去，同時雙腿蹬直，把板往前推', 'Then push the sail out while the legs straighten and drive the board forward') },
      { d: 600, p: WS(m(PW, { bt: 14, hh: 72, t: -8, rh: 14 }), { mh: 1 }), c: cap('下一次：動作越來越小、越來越快，板開始離水', 'Again: the strokes get smaller and faster and the board starts to lift') },
      { d: 600, p: WS(m(PW, { bt: 24, hh: 84, t: -14, rh: 26 }), { mh: 1 }), c: cap('水翼把板托起，前腳帶重壓在前翼上', 'The foil lifts the board; front foot presses on the front wing') },
      { d: 800, p: WS(m(PW, { bt: 20, hh: 80, t: -10, rh: 38 }), { ms: 1 }), c: cap('飛起來之後再多搖兩下，水翼才有足夠的速度', 'Once flying, pump twice more so the foil keeps enough speed') }
    ];
  }

  /* 5. the foil tack */
  var FT1 = { hu: -16, hh: 80, t: -10, bt: 20, rl: 8, sN: 130, sF: 70, rh: 38 };
  var FT2 = { hu: -10, hh: 76, t: -6, bt: 8, rl: 6, sN: 130, sF: 70, rh: 36, fu: [-4, 2] };
  var FT3 = { hu: -2, hh: 68, t: 6, bt: 5, rl: 0, sN: 40, sF: 28, rh: 34, rk: 0.82, yb: 118, fu: [-2, 4] };
  var FT4 = { hu: 12, hh: 66, t: 22, bt: 0, rl: 0, sN: 50, sF: 36, rh: 30, rk: 0.82, yb: 118, fu: [-2, 8], mu: 0 };
  var FT5 = { fc: -1, hu: 18, hh: 76, t: 12, bt: -14, rl: -10, sN: 130, sF: 70, rh: 28, fu: [4, 14] };
  function ftackClip() {
    return [
      { d: 900, p: WS(FT1, { mf: 1 }), c: cap('先貼風飛行，速度要夠', 'Start upwind, flying, with plenty of speed') },
      { d: 800, p: WS(FT2, { mf: 1 }), c: cap('迎風轉：後腳放在板中央、解開腰帶鉤、把板頭轉向風', 'Luff: back foot in the middle, unhook, turn the board up into the wind') },
      { d: 800, p: WS(FT3, { mh: 1 }), c: cap('把帆放低到板的後方，重心留在水翼上方；前手滑到帆桁前端', 'Drop the sail to the back of the board to keep your weight over the foil; slide the front hand to the front of the boom') },
      { d: 800, p: WS(FT4, { mh: 1 }), c: cap('快速繞過桅桿，後腳盡量留在原處；在帆桁頭交叉雙手', 'Move quickly round the mast, back foot planted as long as possible; cross the hands at the boom head') },
      { d: 800, p: WS(FT5, { mh: 1 }), c: cap('到了新的一邊：馬上移到板後方、把帆往上風側壓', 'On the new side: shift quickly to the back of the board and lean the sail over') },
      { d: 900, p: WS(mirW(FT1), { mf: 1 }), c: cap('蹲低、找到腳帶，在新的航向繼續飛行', 'Drop down, find the straps and fly on the new tack') }
    ];
  }

  /* ======================= the clip ======================= */
  function makeClip(s, view, level, lang) {
    var wind = s.id === 'pump' || s.id === 'ftack';
    var F = s.id === 'tack' ? tackClip() : s.id === 'gybe' ? gybeClip() : s.id === 'start' ? startClip() : s.id === 'pump' ? pumpClip() : s.id === 'ftack' ? ftackClip() : hikeClip();
    var scale = wind ? 0.85 : 1.0, cx = 210;
    return {
      scale: scale,
      base: wind ? { x: WB, y: GYW - 100, rh: 0, bt: 20, rl: 8, rk: 1, mu: 0, yb: 125, mf: 0, mh: 0, ms: 0, face: 1, lift: 0, sw: 0, hw: 0 }
        : { x: BX, y: GY - 40, hl: 0, bt: 15, sf: 1, mf: 0, mh: 0, ms: 0, mx: 300, my: 100, mg: 90, mc: 300, mi: 0, mk: 0, face: 1, lift: 0, sw: 11, hw: 7 },
      cx: cx, ground: false, advance: 0, labelAt: [330, 30], still: 0.3, frames: F,
      props: function (J, c) { return wind ? windProps(J, c, cx) : dinghyProps(J, c, cx, s.id === 'start'); }
    };
  }

  function dinghyProps(J, c, cx, isStart) {
    var sc = c.scale, gy = c.gy, p = c.pose, back = '', fr = '', hud = '';
    function X(u, v) { var q = WP(u, v, p.hl); return { x: cx + (q.x - cx) * sc, y: gy + (q.y - gy) * sc }; }
    // the hull seen from behind: a shallow bowl, the rear deck on top, the rudder under the transom
    back += S.poly([X(-72, 30), X(-70, 22), X(-60, 6), X(-40, -6), X(-14, -11), X(14, -11), X(40, -6), X(60, 6), X(70, 22), X(72, 30), X(-72, 30)], DARK, 1.8, '#EEF1F6');
    back += S.line(X(-72, 30), X(72, 30), DARK, 3) + S.line(X(-62, 18), X(62, 18), '#C9CDD6', 1.2);
    back += S.line(X(0, -11), X(0, -60), '#8A6A3A', 3.4);
    // mast, boom and sail: the sail is a flat sheet turned by the boom angle, so from behind its width is (chord x sin(angle))
    var bt = Math.sin((p.bt || 0) * D2R), top = 330, pts = [X(0, 70)], v;
    for (v = 70; v <= top; v += 52) pts.push(X(LB * (1 - (v - 70) / (top - 70) * 0.8) * bt, v));
    pts.push(X(0, top)); pts.push(X(0, 70));
    back += S.poly(pts, '#B9BDC8', 1.4, '#FFFFFF', ' fill-opacity="0.92"');
    for (v = 110; v <= 270; v += 55) back += S.line(X(0, v), X(LB * (1 - (v - 70) / (top - 70) * 0.8) * bt, v), '#D9DCE3', 1);
    back += S.line(X(0, 36), X(0, top), DARK, 3.2) + S.line(X(0, 70), X(LB * bt, 72), DARK, 3.6);
    // the mainsheet runs boom block -> deck block -> the sheet hand; the tiller extension runs from the rudder head to the other hand
    var hs = (p.sf || 0) >= 0.5 ? J.hN : J.hF, ht = (p.sf || 0) >= 0.5 ? J.hF : J.hN;
    back += S.line(X(LB * 0.6 * bt, 71), X(8, 34), '#8A6A3A', 1.4) + S.line(X(8, 34), hs, '#8A6A3A', 1.4);
    // the hiking strap over the feet
    back += S.poly([X(-14, 20), X(-10, 29), X(14, 29), X(18, 20)], '#8A6A3A', 1.6);
    fr += S.line(X(0, 42), ht, '#5D6475', 2.4) + S.circle(X(0, 42), 2.2 * sc, '#fff', DARK, 1.2);
    fr += ring(X(2, 26), 16, p.mf, sc) + ring(hs, 13, p.mh, sc) + ring(J.hip, 15, p.ms, sc);
    fr += waterSvg(gy, c.phase);
    // the wind arrow
    fr += S.line({ x: 24, y: 44 }, { x: 70, y: 44 }, C.ink, 2) + S.poly([{ x: 62, y: 39 }, { x: 70, y: 44 }, { x: 62, y: 49 }], C.ink, 2) + S.text(24, 34, pick('風', 'WIND'), { size: 10, fill: C.ink });
    if (isStart && p.mk > 0.5) hud += mapSvg(p);
    return { back: back, front: fr, hud: hud };
  }

  /* the small plan view of the start line (screen coordinates; the page does not mirror it) */
  function mapSvg(p) {
    var g = '', X0 = 262, Y0 = 52, W = 152, H = 118, L0 = 292, L1 = 392, LY = 104;
    g += S.rect(X0, Y0, W, H, '#FFFFFF', '#C9CDD6', 1.2, ' fill-opacity="0.94"');
    g += S.text(X0 + W / 2, Y0 + 12, pick('起航線（俯視）', 'START LINE (FROM ABOVE)'), { size: 8.5, anchor: 'middle', fill: GREY, ls: '0.04em' });
    g += S.line({ x: L0, y: LY }, { x: L1, y: LY }, C.ink, 2.4);
    g += S.circle({ x: L0, y: LY }, 4, '#F6A93B', DARK, 1.2) + S.rect(L1 - 7, LY - 4, 14, 8, '#E8ECF2', DARK, 1.2);
    g += S.text(L0, LY - 8, pick('旗標', 'PIN'), { size: 7.5, anchor: 'middle', fill: GREY }) + S.text(L1, LY - 8, pick('裁判船', 'COMMITTEE'), { size: 7.5, anchor: 'middle', fill: GREY });
    g += S.text(X0 + 6, LY - 20, pick('航道側', 'COURSE SIDE'), { size: 7.5, fill: GREY }) + S.text(X0 + 6, LY + 30, pick('起航前一側', 'PRE-START SIDE'), { size: 7.5, fill: GREY });
    g += S.line({ x: X0 + W - 14, y: Y0 + 20 }, { x: X0 + W - 14, y: Y0 + 38 }, C.ink, 1.6) + S.poly([{ x: X0 + W - 18, y: Y0 + 32 }, { x: X0 + W - 14, y: Y0 + 38 }, { x: X0 + W - 10, y: Y0 + 32 }], C.ink, 1.6) + S.text(X0 + W - 22, Y0 + 32, pick('風', 'WIND'), { size: 8, anchor: 'end', fill: C.ink });
    // the boat: a small hull with a sail line, heading mh (0 = up the page)
    var a = (p.mg || 0) * D2R, bx = p.mx, by = p.my + 6, f = { x: Math.sin(a), y: -Math.cos(a) }, n = { x: -f.y, y: f.x };
    var bow = { x: bx + f.x * 13, y: by + f.y * 13 }, st = { x: bx - f.x * 13, y: by - f.y * 13 };
    g += S.poly([bow, { x: bx + n.x * 5, y: by + n.y * 5 }, st, { x: bx - n.x * 5, y: by - n.y * 5 }, bow], DARK, 1.4, '#EEF1F6');
    g += S.line({ x: bx + f.x * 2, y: by + f.y * 2 }, { x: bx - f.x * 11 + n.x * 7, y: by - f.y * 11 + n.y * 7 }, '#9AA0AE', 2.4);
    // the clock and the flag
    var sec = Math.round(p.mc || 0), mm = Math.floor(sec / 60), ss = sec % 60;
    g += S.text(X0 + W - 8, Y0 + H - 8, mm + ':' + (ss < 10 ? '0' : '') + ss, { size: 15, anchor: 'end', fill: C.red });
    if (p.mi > 0.5) g += S.rect(X0 + 6, Y0 + H - 26, 16, 16, '#F6D23B', DARK, 1.2) + S.circle({ x: X0 + 14, y: Y0 + H - 18 }, 3.6, DARK) + S.text(X0 + 26, Y0 + H - 14, pick('I 旗', 'FLAG I'), { size: 8.5, fill: GREY });
    return g;
  }

  /* the board seen from behind, the foil below it, the rig leaning over */
  function windProps(J, c, cx) {
    var sc = c.scale, gy = c.gy + (GYW - GY) * c.scale, p = c.pose, back = '', fr = '', rh = p.rh || 0, rk = p.rk || 1;
    function X(u, h) { return { x: cx + (WB + u - cx) * sc, y: gy - (h + rh) * sc }; }
    function R(x, y) {                                   // a point of the rig (x across the rig plane, y up from the mast foot) -> picture
      var r = (p.rl || 0) * D2R, u = x * Math.cos(r) - y * Math.sin(r) + (p.mu || 0), h = x * Math.sin(r) + y * Math.cos(r) + 19;
      return X(u, h);
    }
    var bt = Math.sin((p.bt || 0) * D2R), yb = (p.yb || 125) * rk, top = 430 * rk;
    function chord(y) { return y < 125 * rk ? 205 + (y / (125 * rk)) * 30 : 235 - (y - 125 * rk) / (430 * rk - 125 * rk) * 150; }
    var sp = [R(0, 32 * rk), R(chord(32 * rk) * bt, 32 * rk), R(chord(yb) * bt, yb)], yy;
    for (yy = yb + 60 * rk; yy <= top; yy += 60 * rk) sp.push(R(chord(yy) * bt, yy));
    sp.push(R(0, top)); sp.push(R(0, 32 * rk));
    back += S.poly(sp, '#B9BDC8', 1.4, '#FFFFFF', ' fill-opacity="0.92"');
    back += S.line(R(0, 0), R(0, top), DARK, 3.2) + S.line(R(0, yb), R(LBW * bt, yb), DARK, 3.6);
    // the foil: mast 95 cm, front wing, a small tail wing; the board on top
    back += S.line(X(0, 0), X(0, -MASTL), '#5D6475', 4) + S.line(X(-34, -MASTL), X(34, -MASTL), '#5D6475', 3.4) + S.line(X(-11, -MASTL + 4), X(11, -MASTL + 4), '#8F95A3', 2.4);
    back += S.poly([X(-50, 0), X(-50, 14), X(-44, 19), X(44, 19), X(50, 14), X(50, 0), X(40, -3), X(-40, -3), X(-50, 0)], DARK, 1.8, '#EEF1F6');
    back += S.line(X(-44, 19), X(44, 19), DARK, 2.4);
    back += S.poly([X(-22, 19), X(-18, 28), X(-6, 28), X(-2, 19)], '#8A6A3A', 1.8);
    fr += ring(X(-8, 26), 16, p.mf, sc) + ring(J.hN, 13, p.mh, sc) + ring(J.hip, 15, p.ms, sc);
    fr += waterSvg(gy, c.phase);
    fr += S.line({ x: 24, y: 44 }, { x: 70, y: 44 }, C.ink, 2) + S.poly([{ x: 62, y: 39 }, { x: 70, y: 44 }, { x: 62, y: 49 }], C.ink, 2) + S.text(24, 34, pick('風', 'WIND'), { size: 10, fill: C.ink });
    return { back: back, front: fr, hud: '' };
  }

  /* ======================= the six lessons ======================= */
  var LIST = [
    { id: 'hike', n: 1, zh: '壓舷與調帆', py: 'Ya Xian Yu Diao Fan', en: 'Hiking and Sail Trim',
      type: { zh: '基礎', en: 'Basics' }, muscles: { zh: '大腿前側、腹肌、核心', en: 'Quads, abs, core' },
      equip: { zh: '單人小帆船（ILCA 6 或 ILCA 7）', en: 'One-person dinghy (ILCA 6 or ILCA 7)' }, dose: { zh: '先短時間壓舷，逐步加長，不要超過體力', en: 'Short hikes first, build up slowly, never past what your fitness allows' },
      tags: { zh: ['雙腿伸直、臀部在外', '主帆繩絕不卡死'], en: ['Straight legs, hips out', 'Never cleat the sheet'] },
      note: { zh: '身體壓舷 · 船保持平 · 隨陣風放繩 · 眼睛掃視', en: 'HIKE OUT · KEEP IT FLAT · EASE IN GUSTS · EYES UP' },
      how: { zh: '壓舷就是坐在船邊、身體往外仰出水面，用你的重量抵住風對帆的推力，讓船保持平。世界帆船總會教練課程（ILCA 帆的調整）的原則：微風時身體靠前、靠近中插板並盡量不動；風漸大就往後移；風更大才開始壓舷。強風時用盡量往外的臀部把雙腿伸直，胸口盡量抬高，絕對不要把主帆繩卡在夾子裡，舵柄握在身體後面，頭一直掃視周圍。國際帆船學院另外提醒：膝蓋越靠近船舷槓桿越大；腳帶要調到膝蓋能到邊、小腿還能輕貼船舷。從船尾看，船的前後位置看不到，所以本課只畫左右的壓舷。',
        en: 'Hiking means sitting out on the edge of the boat and leaning back over the water so your weight stops the wind from tipping the boat over: the aim is to keep the boat flat. The World Sailing coaches\' course on ILCA trim says: in light wind sit forward near the daggerboard and stay still; move aft as the wind builds; start hiking as it gets stronger. In strong wind keep the legs straight by moving the hips as far out as you can, keep the chest as high as you can, never cleat the mainsheet, hold the tiller behind your body and keep looking around. The International Sailing Academy adds that knees closer to the edge give more leverage, and that the hiking strap should be set so the knees reach the edge while the calves still touch the cockpit rail. Seen from behind you cannot see forward and aft, so this lesson draws only the side-to-side part.' },
      mistakes: { zh: '累了或腳帶太鬆就彎腿；超過體力硬撐而失去專注；把主帆繩卡死，陣風來時船被推倒；腳帶太鬆時腰部折彎。', en: 'Bending the legs when tired or when the strap is loose; hiking harder than your fitness allows and losing concentration; cleating the sheet so a gust knocks the boat over; folding at the lower back when the strap is too loose.' },
      practice: { zh: '在輕風下練習：把重心慢慢往外移再收回來，陣風來時先放繩、船平了再收繩，每次只想一件事。', en: 'Practise in light wind: slowly move your weight out and back in, and in each gust ease the sheet first and sheet in when the boat is flat again, thinking about one thing at a time.' },
      use: { zh: '平的船最快：好的壓舷讓你在強風中穩穩把船壓平，這是逆風航行的基本功。', en: 'A flat boat is a fast boat: good hiking lets you hold the boat flat in strong wind, which is the base skill for sailing upwind.' },
      bars: [['腿部耐力', 'Leg endurance', 90], ['核心', 'Core', 88], ['平衡', 'Balance', 85], ['專注', 'Focus', 80]] },

    { id: 'tack', n: 2, zh: '迎風換舷（滾轉換舷）', py: 'Ying Feng Huan Xian', en: 'The Roll Tack',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '核心、腿、手臂', en: 'Core, legs, arms' },
      equip: { zh: '單人小帆船', en: 'One-person dinghy' }, dose: { zh: '3 組 × 5 次，每次都想著「停在迎風的時間要短」', en: '3 sets × 5 tacks, each time keeping the time head to wind short' },
      tags: { zh: ['側身鑽帆桁', '先轉向、再換手'], en: ['Duck sideways', 'Turn first, switch hands after'] },
      note: { zh: '收帆 · 推舵柄 · 鑽帆桁 · 壓平 · 換手', en: 'SHEET IN · TILLER AWAY · DUCK · FLATTEN · SWITCH HANDS' },
      how: { zh: '換舷就是讓船頭穿過風、換到另一邊。帆沒有風的時候船會變慢，所以目標是船頭正對風的時間越短越好（ILCA 協會文章）。從貼風航行開始，把主帆繩收到位，把舵柄往外推，讓船頭穩穩地迎風；平水時轉得慢而穩。船頭對風、帆開始抖時，轉向要加快一點，並把身體重心先往後、再轉成側身鑽過帆桁，不要往前撲。微風時可以晚一點移到新的一邊，讓船稍微傾斜來幫助轉向；強風時要很快過去、保持船平。到了新的一邊，把船壓平，再換手：掌舵的手接主帆繩、拉繩的手接舵柄（Musto Skiff 與 ILCA 文章），最後把主帆繩完全收進來。規則：帆船一過了風頭，就要避讓其他船，直到回到貼風航向（世界帆船總會競賽規則第 13 條）。',
        en: 'A tack turns the bow through the wind to the other side. The boat slows while the sail has no wind in it, so the aim is to spend as little time as possible head to wind (ILCA article). Start close-hauled with the sheet in, push the tiller away so the bow comes up, a slow, steady turn in flat water. When the boat is head to wind and the sail flaps, steer a little faster, shift your weight back first and then turn sideways to duck under the boom; do not lunge forward. In light wind you can delay moving across so the boat heels a bit and helps the turn; in strong wind cross quickly and keep it flat. On the new side flatten the boat and switch hands: the steering hand takes the mainsheet and the sheet hand takes the tiller (Musto Skiff and ILCA articles), then sheet in fully. The rule: after passing head to wind a boat must keep clear of other boats until she is close-hauled again (rule 13, Racing Rules of Sailing).' },
      mistakes: { zh: '船頭對風停太久；把舵柄用力往另一邊甩（會害船失速）；鑽帆桁時往前撲；強風時讓船傾倒；換舷後沒有把帆完全收進來。', en: 'Staying head to wind too long; stabbing the tiller across (it stalls the boat); ducking the boom by lunging forward; heeling the boat in strong wind; not sheeting in fully after the tack.' },
      practice: { zh: '先在輕風、平水中練「只轉向」，再加上身體移動，最後才加上換手。每次練完看一下船速有沒有掉很多。', en: 'In light wind and flat water first practise only the turn, then add the body movement, and add the hand switch last. After each tack check how much speed you lost.' },
      use: { zh: '比賽中每一次換舷都會損失速度；做得越快越乾淨，就越能把船速帶到下一段。', en: 'Every tack in a race costs speed; the quicker and cleaner you are, the more of it you carry into the next leg.' },
      bars: [['協調', 'Coordination', 90], ['時機', 'Timing', 92], ['平衡', 'Balance', 85], ['冷靜', 'Composure', 80]] },

    { id: 'gybe', n: 3, zh: '順風換舷', py: 'Shun Feng Huan Xian', en: 'The Gybe',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '核心、腿、手臂', en: 'Core, legs, arms' },
      equip: { zh: '單人小帆船', en: 'One-person dinghy' }, dose: { zh: '先在輕風中練 5 次，一次只改一個重點', en: '5 gybes in light wind first, changing one thing at a time' },
      tags: { zh: ['用身體開始轉向', '繩子要快收緊'], en: ['Start the turn with the body', 'Pull the sheet in fast'] },
      note: { zh: '想出口 · 重心向上風 · 快收繩 · 壓平', en: 'PLAN EXIT · WEIGHT TO WINDWARD · SHEET IN FAST · LEVEL OUT' },
      how: { zh: '順風換舷是船尾穿過風、帆從一邊翻到另一邊。ILCA 協會的做法：先想好出口，讓換完舷時船已經對著下一個標誌；用身體開始轉向，把重心壓向上風側，讓船側傾並轉過去；轉的時候要快速把主帆繩收緊，繩子才不會纏到船尾，不要用手腕彈繩；轉到一半風力增加時，用收放帆繩幫助轉向和加速；舵只做很小的動作，讓舵跟著船走；換完舷之後用身體把船壓平。另一篇帆船文章（Yachting Monthly）提醒：帆桁要先拉到船中央，並且及早反方向打舵，避免船失控側翻。',
        en: 'A gybe turns the stern through the wind so that the sail flips from one side to the other. The ILCA article: plan the exit so you finish heading for the next mark; start the turn with your body, shifting your weight to windward so the boat rolls and turns; pull the sheet in fast as the boat turns so it cannot wrap round the transom (do not flick it); in the second half, as the wind builds, use the sheet to help the boat turn and accelerate; keep rudder movements small and let the rudder follow the boat; then flatten the boat with your body. Another sailing article (Yachting Monthly) adds: haul the boom to the middle and put on opposite helm early so that the boat is not thrown over.' },
      mistakes: { zh: '船在換舷的瞬間繼續往下風轉（容易失控側翻）；主帆繩收得太慢、纏到船尾；用力打舵；頭沒有壓低而被帆桁打到。', en: 'Letting the boat keep turning away at the moment of the gybe (it can broach); sheeting in too slowly and wrapping the sheet round the transom; big rudder movements; not keeping your head down under the boom.' },
      practice: { zh: '先在輕風中練：只做「身體壓向上風側 + 收繩」，確定順序對了，再加上換邊的身體動作。', en: 'In light wind first practise only the weight to windward and the sheet in, make sure the order is right, then add the body movement across the boat.' },
      use: { zh: '每一次順風繞標都要換舷；順暢的換舷在比賽中可以省下好幾秒。', en: 'You gybe at every downwind mark; a smooth gybe can save several seconds in a race.' },
      bars: [['協調', 'Coordination', 90], ['時機', 'Timing', 90], ['冷靜', 'Composure', 85], ['平衡', 'Balance', 85]] },

    { id: 'pump', n: 4, zh: 'iQFOiL 搖帆起飛', py: 'iQFOiL Yao Fan', en: 'iQFOiL: Pumping',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '大腿、核心、手臂', en: 'Legs, core, arms' },
      equip: { zh: 'iQFOiL 板、水翼、帆', en: 'iQFOiL board, foil and sail' }, dose: { zh: '在輕風中練，每組 10 次搖帆，休息後再練', en: 'In light wind, sets of 10 pumps with a rest between' },
      tags: { zh: ['後手負責大部分', '腳在中線上'], en: ['Back arm does most of it', 'Feet on the centre line'] },
      note: { zh: '解鉤 · 後手拉推 · 腿蹬板 · 再搖兩下', en: 'UNHOOK · BACK HAND IN AND OUT · LEGS DRIVE · 2 MORE PUMPS' },
      how: { zh: 'iQFOiL 是奧運風帆板項目，板下有水翼：板子要有足夠的速度，水翼才會把板托出水面。風小時用「搖帆」（把帆一拉一推）加速起飛；世界帆船總會競賽規則附錄 B 允許風帆板搖帆。要點（surf-magazin 技術文章）：前腳先放在前腳帶裡，讓你能把更多重量壓在前翼上；雙腳放在板的中線上，重心在板中央，不要往後倒；後手負責大部分動作：把帆拉進來、收緊、再推出去；有足夠的風時要先把腰帶鉤解開；稍微朝下風航行（離風向大約 10 到 15 度）；接近起飛時動作越來越小、越來越快；起飛之後再多搖兩下，因為水翼需要最低速度才能留在空中。從船尾看不到板頭的上下，所以用板離水的高度來表示。',
        en: 'The iQFOiL is the Olympic windsurfing board with a foil under it: the board needs enough speed before the foil lifts it out of the water. In light wind you pump (pull the sail in and push it out) to get up to speed; the Racing Rules of Sailing, Appendix B, permit pumping on boards. Key points (surf-magazin technique article): start with the front foot already in the front strap so you can press more weight on the front wing; keep the feet on the centre line and the weight centred, not leaning back; the rear arm does most of the work: pull the sail in, tighten, push it out; unhook the harness when there is enough wind; sail slightly downwind, about 10 to 15 degrees off the wind; as you get near flying the strokes get smaller and faster; once up, pump twice more, because the foil needs a minimum speed to stay in the air. From behind you cannot see the nose of the board go up or down, so the picture shows the board rising out of the water.' },
      mistakes: { zh: '還掛著腰帶鉤就搖帆；只用手拉、不用腿蹬板；向後倒；把板往側面推而不是往前；後腳抬太久讓前腳把板壓下去。', en: 'Pumping while still hooked in; pulling with the arms and not driving the board with the legs; leaning back; pushing the board sideways instead of forward; keeping the back foot up too long.' },
      practice: { zh: '先在陸地的訓練架或穩定的板上練後手的「拉—收—推」，再在水上加入腿的動作。', en: 'First practise the back hand\'s pull, tighten, push on land or on a stable board, then add the leg drive on the water.' },
      use: { zh: '起航時和風弱時，搖帆讓你比對手更早飛起來；規則上風帆板可以搖帆，小艇則不行（規則 42）。', en: 'At the start and in light wind, pumping gets you flying sooner than the others; the rules allow it on boards but not in dinghies (rule 42).' },
      bars: [['腿部力量', 'Leg power', 90], ['協調', 'Coordination', 88], ['爆發力', 'Explosiveness', 85], ['平衡', 'Balance', 90]] },

    { id: 'ftack', n: 5, zh: 'iQFOiL 水翼換舷', py: 'iQFOiL Huan Xian', en: 'iQFOiL: Foil Tack',
      type: { zh: '技術', en: 'Technique' }, muscles: { zh: '核心、腿、手臂', en: 'Core, legs, arms' },
      equip: { zh: 'iQFOiL 板、水翼、帆', en: 'iQFOiL board, foil and sail' }, dose: { zh: '先在輕風慢速練，每次 5 次換舷', en: 'Slowly in light wind, 5 tacks at a time' },
      tags: { zh: ['速度夠才轉', '後腳留在原處'], en: ['Enough speed first', 'Keep the back foot planted'] },
      note: { zh: '速度 · 迎風 · 帆壓低 · 繞桅桿 · 找腳帶', en: 'SPEED · LUFF · SAIL LOW · ROUND THE MAST · FIND STRAPS' },
      how: { zh: '水翼換舷要在速度夠的時候做。步驟（surf-magazin 的 iQFOiL 技術文章）：先貼風、速度要足；迎風：後腳放在板中央、解開腰帶鉤、把板頭轉向風；板頭對著風以後，把帆放低到板的後方，讓重量留在水翼上；前手滑到帆桁前端；快速繞過桅桿，後腳盡量留在原處；在帆桁頭交叉雙手；到了新的一邊，快速移到板的後方、把帆往上風側壓；最後蹲低、找到腳帶。規則：風帆板的第 13 條在附錄 B 中改為「過風頭之後，要避讓其他板，直到帆再次鼓起」。從船尾看不到板頭的轉向，所以主要看帆和身體從一邊移到另一邊。',
        en: 'The foil tack is done when you have enough speed. The steps (surf-magazin iQFOiL technique article): get upwind with plenty of speed; luff: back foot in the middle of the board, unhook and angle the board up into the wind; once the nose points into the wind, drop the sail to the back of the board to keep your weight over the foil; slide the front hand to the front of the boom; move quickly round the mast, keeping the back foot planted as long as you can; cross the hands at the boom head; on the new side, shift quickly to the back of the board and lean the sail over; then drop down and find the foot straps. The rule: for boards, Appendix B changes rule 13 to say that after passing head to wind a board keeps clear of other boards until her sail has filled. From behind you cannot see the nose turn, so the picture shows the sail and the body moving from one side to the other.' },
      mistakes: { zh: '速度不夠就轉；後腳太早離開板中央；重心留在前面讓水翼掉下水；在新的一邊太慢找到腳帶。', en: 'Turning without enough speed; taking the back foot off the middle too early; leaving your weight forward so the foil drops; being slow to find the straps on the new side.' },
      practice: { zh: '先在輕風下練「只轉到迎風再轉回來」，再練完整換舷。', en: 'First practise only the luff and turning back, then the whole tack.' },
      use: { zh: '比賽中逆風段要一直換舷；乾淨的水翼換舷不會掉到水面，速度就不會損失。', en: 'You tack again and again on the upwind legs; a clean foil tack keeps you flying and keeps your speed.' },
      bars: [['協調', 'Coordination', 92], ['平衡', 'Balance', 90], ['時機', 'Timing', 90], ['冷靜', 'Composure', 82]] },

    { id: 'start', n: 6, zh: '起航線與倒數', py: 'Qi Hang Xian', en: 'The Start Line',
      type: { zh: '戰術', en: 'Tactics' }, muscles: { zh: '判斷力、專注', en: 'Judgement, focus' },
      equip: { zh: '小艇、手錶', en: 'A dinghy and a watch' }, dose: { zh: '用倒數計時在水上練每一個信號', en: 'Practise each signal on the water with a countdown' },
      tags: { zh: ['只算船殼過線', '1 分鐘內留在線下'], en: ['Only the hull counts', 'Stay below the line in the last minute'] },
      note: { zh: '5·4·1·0 分鐘 · 留在線下 · 信號後過線', en: '5-4-1-0 MIN · STAY BELOW THE LINE · CROSS AFTER THE SIGNAL' },
      how: { zh: '競賽規則的起航信號是 5、4、1、0 分鐘：5 分鐘預告信號、4 分鐘準備信號（P、I、Z、U 或黑旗）、1 分鐘準備旗降下並有一長聲、0 起航信號（規則 26）。船殼在起航信號之後，從起航前的一側越過起航線，才算起航；只有船殼有算，手或身體過線沒關係（規則「起航」的定義與美國帆船協會說明）。如果在起航信號時有任何船殼在航道側，要整個退回線後才能起航，否則被記為過線（OCS）。升 I 旗時，最後一分鐘內只要有船殼在航道側，就必須繞過起航線的一端再回來（規則 30.1）。美國帆船協會建議：留在線附近，在線下方繞小圈；右舷航線沿著線走，船有航權；停在安全、不要太近線的位置；永遠要避免碰撞。右舷船對左舷船有航權（規則 10）。',
        en: 'The starting signals are at 5, 4, 1 and 0 minutes: the warning signal at 5, the preparatory signal at 4 (flag P, I, Z, U or black), the preparatory flag removed with one long sound at 1, and the starting signal at 0 (rule 26). A boat starts when, after her starting signal, any part of her hull crosses the line from the pre-start side to the course side; only the hull counts, not a hand or a head (the definition Start and US Sailing\'s explanation). If any part of your hull is on the course side at the signal you must return completely behind the line, or you are scored OCS (on the course side). If flag I is up and any part of your hull is on the course side in the last minute, you must sail round an end of the line and back (rule 30.1). US Sailing advice: stay near the line and sail a small oval just below it; a starboard approach along the line gives you right of way; stop in a safe place not too close to the line; always avoid contact. A starboard-tack boat has right of way over a port-tack boat (rule 10).' },
      mistakes: { zh: '太早過線（OCS）；停在離線太近的地方被擠在中間；忘記有 I 旗；只顧著看線，沒有注意其他船。', en: 'Crossing too early (OCS); stopping too close to the line and getting boxed in; forgetting flag I is up; watching only the line and not the other boats.' },
      practice: { zh: '在水上用手錶練每個信號，把每個階段要做的事說出聲：5 分鐘繞圈、4 分鐘看旗、1 分鐘選航線、10 秒加速。', en: 'Practise each signal on the water with a watch and say aloud what you do at each stage: 5 minutes the oval, 4 minutes look at the flag, 1 minute choose your approach, 10 seconds accelerate.' },
      use: { zh: '好的起航讓你有乾淨的風、可以走自己的路線；這是整場比賽最重要的 1 分鐘之一。', en: 'A good start gives you clear wind and freedom to sail your own race; it is one of the most important minutes of the whole race.' },
      bars: [['判斷力', 'Judgement', 92], ['時機', 'Timing', 92], ['規則知識', 'Rules knowledge', 88], ['冷靜', 'Composure', 85]] }
  ];

  w.SAILING = { LIST: LIST, makeClip: makeClip };
})(window);
