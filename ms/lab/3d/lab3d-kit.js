/* KungfuTutor 3D Lab — sports equipment for the Olympic sports, drawn in code (no model files).
 *
 * Sizes are the governing bodies' rule sizes in metres (FIFA, FIBA, FIVB, IHF, ITF, BWF, ITTF, WSF, MLB/WBSC, MCC, FIH,
 * World Lacrosse, World Rugby, World Archery, FIE, World Athletics, FIG) — where a rule gives a range, the middle of it.
 * Where the rules set no size (a hockey stick's length, a surfboard, a skateboard), a common adult size is used and the
 * note says "typical".
 *
 * How each piece is placed (so a lesson can put it in a hand or on the floor):
 *   ball      centre at the origin
 *   held      the grip (where the top hand holds it) at the origin, the piece running up +Y from there,
 *             its face / string bed facing +Z
 *   floor     standing on the floor (y = 0), centred on x and z, its length along +X
 *
 *   import { KIT_LIST, makeKit } from './lab3d-kit.js';
 *   var g = makeKit(THREE, 'tennis-racket');   // a THREE.Group
 */
export var KIT_LIST = [
  // ---- balls ----
  { id: 'football', kind: 'ball', sports: 'Football', note: 'size 5: circumference 68–70 cm' },
  { id: 'basketball', kind: 'ball', sports: 'Basketball', note: 'size 7: circumference 74.9–78 cm' },
  { id: 'volleyball', kind: 'ball', sports: 'Volleyball', note: 'circumference 65–67 cm' },
  { id: 'handball', kind: 'ball', sports: 'Handball', note: 'men size 3: circumference 58–60 cm' },
  { id: 'water-polo-ball', kind: 'ball', sports: 'Water polo', note: 'men size 5: circumference 68–71 cm' },
  { id: 'tennis-ball', kind: 'ball', sports: 'Tennis', note: 'diameter 6.54–6.86 cm' },
  { id: 'table-tennis-ball', kind: 'ball', sports: 'Table tennis', note: 'diameter 40 mm' },
  { id: 'squash-ball', kind: 'ball', sports: 'Squash', note: 'diameter 39.5–40.5 mm' },
  { id: 'baseball', kind: 'ball', sports: 'Baseball', note: 'circumference 9–9¼ in (22.9–23.5 cm)' },
  { id: 'softball', kind: 'ball', sports: 'Softball', note: 'circumference 11⅞–12⅛ in (30.2–30.8 cm)' },
  { id: 'cricket-ball', kind: 'ball', sports: 'Cricket', note: "men's: circumference 22.4–22.9 cm" },
  { id: 'hockey-ball', kind: 'ball', sports: 'Field hockey', note: 'circumference 22.4–23.5 cm' },
  { id: 'lacrosse-ball', kind: 'ball', sports: 'Lacrosse', note: 'circumference 19.7–20.3 cm' },
  { id: 'rugby-ball', kind: 'ball', sports: 'Rugby sevens', note: 'size 5: 28–30 cm long, 58–62 cm round the middle' },
  { id: 'flag-football', kind: 'ball', sports: 'Flag football', note: 'adult ball: about 28 cm long, 53 cm round the middle (typical)' },
  { id: 'shuttlecock', kind: 'ball', sports: 'Badminton', note: '16 feathers 62–70 mm, tip 58–68 mm across, cork base 25–28 mm' },
  // ---- held ----
  { id: 'tennis-racket', kind: 'held', sports: 'Tennis', note: 'at most 73.7 cm long, 31.7 cm wide; head 29.2 cm across (typical)' },
  { id: 'badminton-racket', kind: 'held', sports: 'Badminton', note: 'at most 68 cm long, 23 cm wide' },
  { id: 'squash-racket', kind: 'held', sports: 'Squash', note: 'at most 68.6 cm long, 21.5 cm wide' },
  { id: 'table-tennis-bat', kind: 'held', sports: 'Table tennis', note: 'blade about 15 × 16 cm, handle 10 cm (typical; the rules set no size)' },
  { id: 'baseball-bat', kind: 'held', sports: 'Baseball', note: 'at most 42 in (1.07 m) long, 2.61 in (6.6 cm) thick; 84 cm used (typical adult)' },
  { id: 'softball-bat', kind: 'held', sports: 'Softball', note: 'at most 34 in (86.4 cm) long, 2¼ in (5.7 cm) thick' },
  { id: 'cricket-bat', kind: 'held', sports: 'Cricket', note: 'at most 96.5 cm long, 10.8 cm wide, 6.7 cm deep' },
  { id: 'hockey-stick', kind: 'held', sports: 'Field hockey', note: '93 cm long (typical adult 36.5 in); passes a 51 mm ring' },
  { id: 'lacrosse-stick', kind: 'held', sports: 'Lacrosse', note: "men's attack stick 40–42 in (1.02–1.07 m); head 6½–10 in across" },
  { id: 'recurve-bow', kind: 'held', sports: 'Archery', note: 'Olympic recurve about 68 in (1.73 m) (typical); arrow about 75 cm' },
  { id: 'air-pistol', kind: 'held', sports: 'Shooting', note: '10 m air pistol: about 35 cm long (typical); barrel ahead (+Y), sights on top (+Z)' },
  { id: 'air-rifle', kind: 'held', sports: 'Shooting', note: '10 m air rifle: about 1.1 m long (typical); barrel ahead (+Y), stock behind the grip' },
  { id: 'shotgun', kind: 'held', sports: 'Shooting (trap / skeet)', note: 'over-and-under, about 1.2 m long (typical); barrel ahead (+Y)' },
  { id: 'epee', kind: 'held', sports: 'Fencing', note: 'at most 110 cm long, blade 90 cm, bell guard 13.5 cm across' },
  { id: 'foil', kind: 'held', sports: 'Fencing', note: 'at most 110 cm long, blade 90 cm, bell guard 12 cm across' },
  { id: 'sabre', kind: 'held', sports: 'Fencing', note: 'at most 105 cm long, blade 88 cm, guard 15 × 14 cm' },
  { id: 'javelin', kind: 'held', sports: 'Athletics', note: "men's 2.60–2.70 m; held at the cord grip, near the balance point" },
  { id: 'discus', kind: 'ball', sports: 'Athletics', note: "men's 219–221 mm across, 44–46 mm thick at the middle" },
  { id: 'shot', kind: 'ball', sports: 'Athletics', note: "men's 7.26 kg: 110–130 mm across" },
  { id: 'hammer', kind: 'held', sports: 'Athletics', note: "men's: 1.175–1.215 m long, head 110–130 mm across" },
  { id: 'pole-vault-pole', kind: 'held', sports: 'Athletics', note: 'no size rule; 4.6 m used (typical)' },
  { id: 'relay-baton', kind: 'held', sports: 'Athletics', note: '28–30 cm long, 4 cm across' },
  { id: 'kayak-paddle', kind: 'held', sports: 'Canoe sprint', note: 'about 2.15 m long (typical), blades at both ends' },
  { id: 'canoe-paddle', kind: 'held', sports: 'Canoe sprint (C1)', note: 'about 1.55 m long (typical), one blade, T grip' },
  // ---- floor ----
  { id: 'hurdle', kind: 'floor', sports: 'Athletics', note: "men's 110 m hurdle: 1.067 m high, 1.18–1.20 m wide" },
  { id: 'football-goal', kind: 'floor', sports: 'Football', note: '7.32 m wide, 2.44 m high (inside)' },
  { id: 'basketball-hoop', kind: 'floor', sports: 'Basketball', note: 'ring 3.05 m up, 45 cm across; board 1.80 × 1.05 m' },
  { id: 'handball-goal', kind: 'floor', sports: 'Handball', note: '3 m wide, 2 m high (inside)' },
  { id: 'volleyball-net', kind: 'floor', sports: 'Volleyball', note: 'men 2.43 m high at the top (women 2.24), 1 m deep, 9.5 m long' },
  { id: 'tennis-net', kind: 'floor', sports: 'Tennis', note: '0.914 m in the middle, 1.07 m at the posts; 12.8 m between posts (doubles)' },
  { id: 'badminton-net', kind: 'floor', sports: 'Badminton', note: '1.524 m in the middle, 1.55 m at the posts, 0.76 m deep, 6.1 m long' },
  { id: 'table-tennis-table', kind: 'floor', sports: 'Table tennis', note: '2.74 × 1.525 m, top 76 cm up; net 15.25 cm high' },
  { id: 'archery-target', kind: 'floor', sports: 'Archery', note: '122 cm face (70 m), 10 rings; centre 1.30 m up' },
  { id: 'rings', kind: 'floor', sports: 'Gymnastics', note: 'rings 2.80 m above the floor, 50 cm apart; 18 cm inside' },
  { id: 'parallel-bars', kind: 'floor', sports: 'Gymnastics', note: 'rails 2.00 m up, 3.50 m long, 42–52 cm apart' },
  { id: 'high-bar', kind: 'floor', sports: 'Gymnastics', note: 'bar 2.80 m up, 2.40 m long, 2.8 cm thick' },
  { id: 'uneven-bars', kind: 'floor', sports: 'Gymnastics', note: 'bars 2.50 m and 1.70 m up, 2.40 m long' },
  { id: 'balance-beam', kind: 'floor', sports: 'Gymnastics', note: '5 m long, 10 cm wide, top 1.25 m up' },
  { id: 'pommel-horse', kind: 'floor', sports: 'Gymnastics', note: 'top 1.15 m up, 1.60 m long, 35 cm wide; pommels 12 cm high, 40–45 cm apart' },
  { id: 'vault-table', kind: 'floor', sports: 'Gymnastics', note: 'top 1.35 m up (women 1.25), 1.20 m long, 0.95 m wide' },
  { id: 'climbing-panel', kind: 'floor', sports: 'Sport climbing', note: 'the same panel with no holds: a lesson adds its own' },
  { id: 'climbing-wall', kind: 'floor', sports: 'Sport climbing', note: 'a 3 m wide, 4 m high panel with holds (the real wall is 15 m)' },
  { id: 'skateboard', kind: 'floor', sports: 'Skateboarding', note: '81 cm long, 20 cm wide (typical)' },
  { id: 'surfboard', kind: 'floor', sports: 'Surfing', note: 'shortboard 1.83 m long, 48 cm wide (typical)' },
  { id: 'bicycle', kind: 'floor', sports: 'Cycling (road / track)', note: '700c wheels, 67 cm across with the tyre; frame 1.0 m wheelbase (typical)' },
  { id: 'kayak', kind: 'floor', sports: 'Canoe sprint (K1)', note: 'at most 5.20 m long (typical 0.45 m wide)' },
  { id: 'single-scull', kind: 'floor', sports: 'Rowing', note: 'about 8.2 m long, 0.3 m wide (typical); oars about 2.9 m' },
  { id: 'barbell-olympic', kind: 'floor', sports: 'Weightlifting', note: "men's bar 2.20 m long, 28 mm grip; discs 45 cm across" }
];

export function makeKit(THREE, id) {
  var M = {}, g = new THREE.Group();
  function mat(c, r, m) { return M[c + r + m] || (M[c + r + m] = new THREE.MeshStandardMaterial({ color: c, roughness: r === undefined ? 0.6 : r, metalness: m || 0 })); }
  function add(geo, c, r, m) { var o = new THREE.Mesh(geo, mat(c, r, m)); o.castShadow = o.receiveShadow = true; g.add(o); return o; }
  function ball(r, c, rough) { return add(new THREE.SphereGeometry(r, 32, 20), c, rough); }
  function box(sx, sy, sz, c, x, y, z, rough, metal) { var o = add(new THREE.BoxGeometry(sx, sy, sz), c, rough, metal); o.position.set(x || 0, y || 0, z || 0); return o; }
  function rod(a, b, r, c, rough, metal) {                    // a round bar from point a to point b ([x, y, z])
    var A = new THREE.Vector3().fromArray(a), B = new THREE.Vector3().fromArray(b), d = B.clone().sub(A), L = d.length();
    var o = add(new THREE.CylinderGeometry(r, r, L, 16), c, rough, metal);
    o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return o;
  }
  function ring(R, r, c, rough, metal) { return add(new THREE.TorusGeometry(R, r, 10, 48), c, rough, metal); }
  function disc(R, h, c, rough, metal) { return add(new THREE.CylinderGeometry(R, R, h, 40), c, rough, metal); }
  function lathe(pts, c, rough, metal) { return add(new THREE.LatheGeometry(pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 40), c, rough, metal); }
  function net(w, h, c, step) {                               // a flat net in the x-y plane, w wide and h high, centred on x
    var pts = [], s = step || 0.1, x, y;
    for (x = -w / 2; x <= w / 2 + 1e-6; x += s) pts.push(x, 0, 0, x, h, 0);
    for (y = 0; y <= h + 1e-6; y += s) pts.push(-w / 2, y, 0, w / 2, y, 0);
    var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    var l = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: c || '#F4F4F0', transparent: true, opacity: 0.75 })); g.add(l); return l;
  }
  function frameHead(len, wid, cx, ry, c, string) {           // an oval racket head (len along y, wid along x) round (0, cy)
    var o = add(new THREE.TorusGeometry(1, 0.012 / Math.max(len, wid) * 2, 8, 48), c, 0.4);
    o.scale.set(wid / 2, len / 2, 1); o.position.y = cx;
    var s = add(new THREE.CircleGeometry(1, 40), string || '#E8E4D8', 0.9); s.scale.set(wid / 2 - 0.005, len / 2 - 0.005, 1); s.position.y = cx;
    s.material = s.material.clone(); s.material.transparent = true; s.material.opacity = 0.35; s.material.side = THREE.DoubleSide;
    return o;
  }
  function racket(total, headLen, headW, frameC, gripC) {      // grip end at y = -0.06 (the hand holds 6 cm up from the butt)
    var y0 = -0.06, throatTop = total - headLen + y0;
    rod([0, y0, 0], [0, y0 + 0.19, 0], 0.016, gripC || '#1B1D22', 0.9);
    rod([0, y0 + 0.19, 0], [0, throatTop, 0], 0.009, frameC, 0.4);
    rod([0, throatTop - 0.06, 0], [-headW * 0.3, throatTop + 0.02, 0], 0.008, frameC, 0.4);
    rod([0, throatTop - 0.06, 0], [headW * 0.3, throatTop + 0.02, 0], 0.008, frameC, 0.4);
    frameHead(headLen, headW, throatTop + headLen / 2, 0, frameC);
  }
  function seam(r, c) { var t = ring(r * 1.002, r * 0.03, c, 0.8); t.rotation.x = Math.PI / 2; return t; }
  var C = Math.PI * 2, k;

  switch (id) {
    // ---------------- balls ----------------
    case 'football': ball(0.69 / C, '#F7F7F2', 0.55); var pent = add(new THREE.IcosahedronGeometry(0.69 / C * 1.004, 0), '#1E2128', 0.6); pent.material = pent.material.clone(); pent.material.wireframe = true; break;
    case 'basketball': ball(0.765 / C, '#D2691E', 0.85); seam(0.765 / C, '#1B1B1B'); var s2 = seam(0.765 / C, '#1B1B1B'); s2.rotation.set(0, Math.PI / 2, 0); break;
    case 'volleyball': ball(0.66 / C, '#F4F1E6', 0.6); seam(0.66 / C, '#1F5FBF'); var v2 = seam(0.66 / C, '#F2C230'); v2.rotation.set(0, Math.PI / 2, 0); break;
    case 'handball': ball(0.59 / C, '#E8E3D3', 0.7); seam(0.59 / C, '#C8102E'); break;
    case 'water-polo-ball': ball(0.695 / C, '#F2C230', 0.7); seam(0.695 / C, '#1F5FBF'); break;
    case 'tennis-ball': ball(0.067 / 2, '#D7E84B', 0.95); seam(0.067 / 2, '#F4F4F0'); break;
    case 'table-tennis-ball': ball(0.02, '#F7F7F2', 0.4); break;
    case 'squash-ball': ball(0.02, '#16181D', 0.8); break;
    case 'baseball': ball(0.232 / C, '#F4F1E8', 0.7); seam(0.232 / C, '#C8102E'); break;
    case 'softball': ball(0.305 / C, '#E6EE5A', 0.75); seam(0.305 / C, '#C8102E'); break;
    case 'cricket-ball': ball(0.2265 / C, '#8E1B1B', 0.35); seam(0.2265 / C, '#F0E6D2'); break;
    case 'hockey-ball': ball(0.2295 / C, '#F7F7F2', 0.5); break;
    case 'lacrosse-ball': ball(0.20 / C, '#F7F7F2', 0.6); break;
    case 'rugby-ball': k = ball(1, '#F4F1E6', 0.75); k.scale.set(0.6 / C, 0.145, 0.6 / C); break;          // long axis along y
    case 'flag-football': k = ball(1, '#7A3B1D', 0.75); k.scale.set(0.53 / C, 0.14, 0.53 / C); rod([0.002, -0.05, 0.53 / C], [0.002, 0.05, 0.53 / C], 0.004, '#F4F1E6'); break;
    case 'shuttlecock':                                         // cork base at the origin, the feathers opening upwards
      k = ball(0.013, '#F4F1E6', 0.8); k.scale.y = 0.9;
      lathe([[0.012, 0.004], [0.016, 0.02], [0.032, 0.068], [0.031, 0.07], [0.0145, 0.02], [0.011, 0.006]], '#FBFBF8', 0.9).material.side = THREE.DoubleSide;
      break;
    case 'discus': lathe([[0.001, -0.0225], [0.025, -0.0225], [0.11, -0.006], [0.11, 0.006], [0.025, 0.0225], [0.001, 0.0225]], '#8D96A0', 0.35, 0.6); break;
    case 'shot': ball(0.06, '#6E747C', 0.4, 0.7); break;

    // ---------------- held (grip at the origin, up +Y, face +Z) ----------------
    case 'tennis-racket': racket(0.686, 0.33, 0.27, '#1E2A44'); break;
    case 'badminton-racket': racket(0.665, 0.24, 0.20, '#C8102E'); break;
    case 'squash-racket': racket(0.686, 0.27, 0.21, '#2E7D32'); break;
    case 'table-tennis-bat':
      rod([0, -0.05, 0], [0, 0.05, 0], 0.013, '#C8A26B', 0.7);
      k = disc(1, 0.006, '#C8102E', 0.9); k.scale.set(0.075, 1, 0.08); k.rotation.x = Math.PI / 2; k.position.set(0, 0.13, 0.003);
      k = disc(1, 0.006, '#16181D', 0.9); k.scale.set(0.075, 1, 0.08); k.rotation.x = Math.PI / 2; k.position.set(0, 0.13, -0.003);
      break;
    case 'baseball-bat': lathe([[0.0001, -0.08], [0.03, -0.08], [0.03, -0.072], [0.013, -0.06], [0.0125, 0.25], [0.025, 0.48], [0.033, 0.68], [0.033, 0.75], [0.0001, 0.76]], '#C59A6A', 0.6); break;
    case 'softball-bat': lathe([[0.0001, -0.08], [0.028, -0.08], [0.028, -0.072], [0.012, -0.06], [0.012, 0.22], [0.0285, 0.45], [0.0285, 0.77], [0.0001, 0.78]], '#3A3F49', 0.35, 0.6); break;
    case 'cricket-bat':                                       // handle 32 cm, blade 56 cm, the face towards +Z
      rod([0, -0.08, 0], [0, 0.24, 0], 0.017, '#1B1D22', 0.9);
      k = box(0.108, 0.56, 0.04, '#E2C792', 0, 0.52, 0, 0.7); k = box(0.06, 0.3, 0.03, '#D9BD86', 0, 0.62, -0.03, 0.7);
      break;
    case 'hockey-stick':                                      // 93 cm, hook at the bottom: held upside down from the top (grip at the top end)
      rod([0, 0, 0], [0, -0.82, 0], 0.016, '#16181D', 0.5);
      k = add(new THREE.TorusGeometry(0.05, 0.016, 10, 24, Math.PI), '#16181D', 0.5); k.position.set(0.05, -0.82, 0); k.rotation.z = Math.PI;
      rod([0, 0, 0], [0, -0.18, 0], 0.018, '#C8102E', 0.9);
      break;
    case 'lacrosse-stick':
      rod([0, -0.06, 0], [0, 0.78, 0], 0.0145, '#9AA0A8', 0.35, 0.6);
      k = add(new THREE.TorusGeometry(1, 0.008, 8, 40), '#F4F4F0', 0.5); k.scale.set(0.09, 0.15, 1); k.position.y = 0.93;
      k = add(new THREE.CircleGeometry(1, 30), '#F4F4F0', 0.9); k.scale.set(0.085, 0.145, 1); k.position.set(0, 0.93, -0.01);
      k.material = k.material.clone(); k.material.transparent = true; k.material.opacity = 0.35; k.material.side = THREE.DoubleSide;
      break;
    case 'recurve-bow': {                                     // the grip at the origin, limbs up and down, string towards -Z (the archer)
      var pts = [];
      for (var i = 0; i <= 24; i++) { var t = i / 24 * 2 - 1, y = t * 0.86, z = 0.05 * (1 - t * t) - 0.06 * Math.pow(Math.abs(t), 6); pts.push(new THREE.Vector3(0, y, z)); }
      var curve = new THREE.CatmullRomCurve3(pts); add(new THREE.TubeGeometry(curve, 48, 0.012, 8), '#1E2A44', 0.4);
      box(0.03, 0.16, 0.05, '#16181D', 0, 0, 0.03, 0.6);
      rod([0, 0.86, -0.01], [0, -0.86, -0.01], 0.0015, '#F4F4F0', 0.9).name = 'string';
      rod([0, 0.01, 0.05], [0, 0.01, 0.8], 0.0036, '#C8C8C8', 0.4, 0.5).name = 'arrow';      // the arrow on the rest, pointing ahead (+Z)
      break;
    }
    case 'air-pistol':                                        // the grip at the origin, barrel ahead (+Y), sights on top (+Z)
      k = box(0.032, 0.06, 0.13, '#5B3A1E', 0, -0.015, -0.04, 0.7); k.rotation.x = -0.25;   // wooden grip, raked back, below the barrel line
      box(0.03, 0.2, 0.045, '#2A2D33', 0, 0.06, 0.045, 0.4, 0.6);                   // body, starting just behind the hand
      rod([0, 0.16, 0.05], [0, 0.3, 0.05], 0.008, '#16181D', 0.3, 0.8);             // barrel
      box(0.012, 0.012, 0.02, '#16181D', 0, 0.29, 0.078); box(0.03, 0.012, 0.02, '#16181D', 0, -0.03, 0.075);
      box(0.006, 0.05, 0.04, '#16181D', 0, 0.035, -0.005);                          // trigger guard
      break;
    case 'air-rifle': case 'shotgun': {                       // the pistol grip at the origin, barrel ahead (+Y), stock back to the shoulder (-Y)
      var sg2 = id === 'shotgun', wood = sg2 ? '#6B4423' : '#2B4A7A', bt = sg2 ? -0.3 : -0.27;   // butt about 27–30 cm behind the grip
      box(0.04, -bt, 0.07, wood, 0, bt / 2, -0.02, 0.6);                             // stock
      box(0.04, 0.03, 0.15, '#16181D', 0, bt, -0.04, 0.7);                           // butt plate
      box(0.035, 0.05, 0.09, wood, 0, 0, -0.04, 0.6);                               // pistol grip
      box(0.04, 0.3, 0.05, sg2 ? '#9AA0A8' : '#2A2D33', 0, 0.14, 0.02, 0.4, 0.6);   // action
      if (sg2) { rod([0, 0.28, 0.035], [0, 0.98, 0.035], 0.011, '#1B1D22', 0.3, 0.8); rod([0, 0.28, 0.012], [0, 0.98, 0.012], 0.011, '#1B1D22', 0.3, 0.8); box(0.04, 0.3, 0.035, wood, 0, 0.4, -0.012, 0.6); }
      else { rod([0, 0.28, 0.03], [0, 0.82, 0.03], 0.01, '#1B1D22', 0.3, 0.8); box(0.04, 0.34, 0.04, wood, 0, 0.4, 0, 0.6); box(0.02, 0.06, 0.04, '#16181D', 0, 0.06, 0.07); rod([0, 0.8, 0.05], [0, 0.84, 0.05], 0.012, '#16181D'); }
      break;
    }
    case 'epee': case 'foil': case 'sabre': {
      var blade = id === 'sabre' ? 0.88 : 0.9, guardR = id === 'epee' ? 0.0675 : id === 'foil' ? 0.06 : 0.07;
      rod([0, -0.1, 0], [0, 0.02, 0], 0.013, '#1B1D22', 0.8);                    // grip and pommel
      k = add(new THREE.SphereGeometry(guardR, 24, 12, 0, C, 0, Math.PI / 2.4), '#C9CDD3', 0.3, 0.8); k.position.y = 0.06; k.rotation.x = Math.PI;
      if (id === 'sabre') rod([0, -0.1, 0.03], [0, 0.04, 0.06], 0.004, '#C9CDD3', 0.3, 0.8);
      rod([0, 0.06, 0], [0, 0.06 + blade, 0], id === 'epee' ? 0.004 : 0.0032, '#D7DADF', 0.25, 0.9);
      break;
    }
    case 'javelin':                                           // grip cord at the origin; metal tip ahead (+Y) 1.10 m, tail 1.55 m behind
      rod([0, -1.55, 0], [0, 1.0, 0], 0.014, '#C9CDD3', 0.35, 0.7); lathe([[0.0001, 1.15], [0.014, 1.0], [0.0001, 1.0]], '#5C6370', 0.3, 0.8);
      rod([0, -0.08, 0], [0, 0.08, 0], 0.017, '#1B1D22', 0.9);
      break;
    case 'hammer':                                            // handle at the origin, wire down -Y to the head
      k = ring(0.06, 0.008, '#1B1D22', 0.8); k.position.y = 0.02;
      rod([0, -0.04, 0], [0, -1.08, 0], 0.0016, '#9AA0A8', 0.3, 0.8);
      k = ball(0.06, '#6E747C', 0.4, 0.7); k.position.y = -1.14;
      break;
    case 'pole-vault-pole': rod([0, -0.5, 0], [0, 4.1, 0], 0.02, '#F2C230', 0.4); rod([0, -0.1, 0], [0, 0.3, 0], 0.021, '#16181D', 0.9); break;
    case 'relay-baton': rod([0, -0.15, 0], [0, 0.15, 0], 0.02, '#C8102E', 0.4, 0.5); break;
    case 'kayak-paddle':                                      // held in the middle; blades at ±1.07 m, turned against each other
      rod([0, -0.98, 0], [0, 0.98, 0], 0.016, '#16181D', 0.5);
      k = box(0.17, 0.48, 0.008, '#F2C230', 0, 0.86, 0, 0.5); k = box(0.17, 0.48, 0.008, '#F2C230', 0, -0.86, 0, 0.5); k.rotation.y = Math.PI / 3;
      break;
    case 'canoe-paddle':                                      // top hand on the T grip at the origin, blade at the bottom
      box(0.12, 0.025, 0.03, '#16181D', 0, 0, 0, 0.6); rod([0, 0, 0], [0, -1.1, 0], 0.016, '#16181D', 0.5); box(0.22, 0.48, 0.01, '#C8102E', 0, -1.3, 0, 0.5);
      break;

    // ---------------- floor (y = 0 is the floor, length along +X) ----------------
    case 'hurdle':
      rod([-0.6, 0, 0], [-0.6, 1.0, 0], 0.015, '#F4F4F0', 0.5); rod([0.6, 0, 0], [0.6, 1.0, 0], 0.015, '#F4F4F0', 0.5);
      rod([-0.6, 0.01, 0], [-0.6, 0.01, -0.7], 0.015, '#9AA0A8', 0.4, 0.5); rod([0.6, 0.01, 0], [0.6, 0.01, -0.7], 0.015, '#9AA0A8', 0.4, 0.5);
      for (k = 0; k < 5; k++) box(1.19, 0.014, 0.012, k % 2 ? '#16181D' : '#F4F4F0', 0, 1.004 + k * 0.014, 0, 0.6);
      break;
    case 'football-goal':
      rod([-3.72, 0, 0], [-3.72, 2.48, 0], 0.06, '#F7F7F2', 0.4); rod([3.72, 0, 0], [3.72, 2.48, 0], 0.06, '#F7F7F2', 0.4); rod([-3.78, 2.48, 0], [3.78, 2.48, 0], 0.06, '#F7F7F2', 0.4);
      k = net(7.44, 2.48, '#E8E8E8', 0.12); k.position.z = -2; k = net(2, 2.48, '#E8E8E8', 0.12); k.rotation.y = Math.PI / 2; k.position.set(-3.72, 0, -1); k = net(2, 2.48, '#E8E8E8', 0.12); k.rotation.y = Math.PI / 2; k.position.set(3.72, 0, -1);
      break;
    case 'basketball-hoop':
      rod([0, 0, -1.6], [0, 3.4, -1.6], 0.08, '#1E2A44', 0.5); rod([0, 3.4, -1.6], [0, 3.4, -1.2], 0.06, '#1E2A44', 0.5);
      k = box(1.8, 1.05, 0.03, '#F7F7F2', 0, 3.35, -1.2, 0.3); k.material = k.material.clone(); k.material.transparent = true; k.material.opacity = 0.6;
      k = ring(0.225 + 0.009, 0.009, '#E2561B', 0.4, 0.4); k.rotation.x = Math.PI / 2; k.position.set(0, 3.05, -1.2 + 0.15 + 0.234);
      k = add(new THREE.CylinderGeometry(0.234, 0.15, 0.42, 24, 1, true), '#F4F4F0', 0.9); k.position.set(0, 3.05 - 0.21, -1.2 + 0.15 + 0.234); k.material = k.material.clone(); k.material.wireframe = true;
      break;
    case 'handball-goal':
      for (k = 0; k < 2; k++) rod([k ? 1.54 : -1.54, 0, 0], [k ? 1.54 : -1.54, 2.08, 0], 0.04, '#C8102E', 0.5);
      rod([-1.58, 2.04, 0], [1.58, 2.04, 0], 0.04, '#C8102E', 0.5);
      k = net(3.08, 2.08, '#E8E8E8', 0.1); k.position.z = -0.8;
      break;
    case 'volleyball-net':
      rod([-4.75, 0, 0], [-4.75, 2.55, 0], 0.04, '#9AA0A8', 0.4, 0.5); rod([4.75, 0, 0], [4.75, 2.55, 0], 0.04, '#9AA0A8', 0.4, 0.5);
      k = net(9.5, 1.0, '#16181D', 0.1); k.position.y = 1.43; box(9.5, 0.07, 0.01, '#F7F7F2', 0, 2.43 - 0.035, 0.002, 0.8);
      break;
    case 'tennis-net':
      rod([-6.4, 0, 0], [-6.4, 1.07, 0], 0.04, '#2E4A2E', 0.5); rod([6.4, 0, 0], [6.4, 1.07, 0], 0.04, '#2E4A2E', 0.5);
      k = net(12.8, 0.914, '#16181D', 0.08);
      for (k = 0; k < 16; k++) { var xa = -6.4 + k * 0.8, ya = 0.914 + 0.156 * Math.pow(Math.abs(xa) / 6.4, 2), xb = xa + 0.8, yb = 0.914 + 0.156 * Math.pow(Math.abs(xb) / 6.4, 2); rod([xa, ya, 0], [xb, yb, 0], 0.025, '#F7F7F2', 0.8); }
      break;
    case 'badminton-net':
      rod([-3.05, 0, 0], [-3.05, 1.55, 0], 0.02, '#9AA0A8', 0.4, 0.5); rod([3.05, 0, 0], [3.05, 1.55, 0], 0.02, '#9AA0A8', 0.4, 0.5);
      k = net(6.1, 0.76, '#16181D', 0.06); k.position.y = 1.524 - 0.76; box(6.1, 0.075, 0.01, '#F7F7F2', 0, 1.524 - 0.037, 0.002, 0.8);
      break;
    case 'table-tennis-table':
      box(2.74, 0.025, 1.525, '#1E4E8C', 0, 0.76 - 0.0125, 0, 0.5);
      box(2.74, 0.004, 0.02, '#F7F7F2', 0, 0.762, 0.7525, 0.5); box(2.74, 0.004, 0.02, '#F7F7F2', 0, 0.762, -0.7525, 0.5); box(0.003, 0.004, 1.525, '#F7F7F2', 0, 0.762, 0, 0.5);
      for (k = 0; k < 4; k++) rod([(k & 1 ? 1 : -1) * 1.2, 0, (k & 2 ? 1 : -1) * 0.6], [(k & 1 ? 1 : -1) * 1.2, 0.735, (k & 2 ? 1 : -1) * 0.6], 0.025, '#16181D', 0.5);
      k = net(1.83, 0.1525, '#16181D', 0.02); k.rotation.y = Math.PI / 2; k.position.y = 0.76;
      break;
    case 'archery-target': {
      var cols = ['#F7F7F2', '#F7F7F2', '#16181D', '#16181D', '#1F6FD1', '#1F6FD1', '#D92D20', '#D92D20', '#F2C230', '#F2C230'];
      for (k = 0; k < 10; k++) { var face = disc(0.61 * (10 - k) / 10, 0.004 + k * 0.001, cols[k], 0.8); face.rotation.x = Math.PI / 2; face.position.set(0, 1.3, 0.02 + k * 0.001); }
      k = disc(0.66, 0.2, '#B8A07A', 0.95); k.rotation.x = Math.PI / 2; k.position.set(0, 1.3, -0.09);
      rod([-0.4, 0, -0.5], [-0.3, 1.9, -0.1], 0.03, '#8A6D3B', 0.9); rod([0.4, 0, -0.5], [0.3, 1.9, -0.1], 0.03, '#8A6D3B', 0.9);
      break;
    }
    case 'rings':
      rod([-1.4, 0, 0], [-1.4, 5.75, 0], 0.05, '#9AA0A8', 0.4, 0.5); rod([1.4, 0, 0], [1.4, 5.75, 0], 0.05, '#9AA0A8', 0.4, 0.5); rod([-1.45, 5.75, 0], [1.45, 5.75, 0], 0.05, '#9AA0A8', 0.4, 0.5);
      for (k = -1; k <= 1; k += 2) { rod([k * 0.25, 5.75, 0], [k * 0.25, 2.98, 0], 0.006, '#C8A26B', 0.9); var rg = ring(0.09 + 0.014, 0.014, '#C59A6A', 0.5); rg.position.set(k * 0.25, 2.80 + 0.09 + 0.014, 0); }
      break;
    case 'parallel-bars':
      for (k = -1; k <= 1; k += 2) {
        rod([-1.75, 2.0, k * 0.235], [1.75, 2.0, k * 0.235], 0.025, '#C59A6A', 0.5);
        rod([-1.1, 0, k * 0.235], [-1.1, 1.98, k * 0.235], 0.03, '#9AA0A8', 0.4, 0.5); rod([1.1, 0, k * 0.235], [1.1, 1.98, k * 0.235], 0.03, '#9AA0A8', 0.4, 0.5);
      }
      box(2.6, 0.04, 1.4, '#1E2A44', 0, 0.02, 0, 0.8);
      break;
    case 'high-bar':
      rod([-1.2, 2.8, 0], [1.2, 2.8, 0], 0.014, '#C9CDD3', 0.25, 0.9);
      for (k = -1; k <= 1; k += 2) { rod([k * 1.2, 0, 0], [k * 1.2, 2.82, 0], 0.035, '#9AA0A8', 0.4, 0.5); rod([k * 1.2, 2.6, 0], [k * 1.2, 0, 1.6], 0.006, '#5C6370', 0.4, 0.7); rod([k * 1.2, 2.6, 0], [k * 1.2, 0, -1.6], 0.006, '#5C6370', 0.4, 0.7); }
      break;
    case 'uneven-bars':
      rod([-1.2, 2.5, -0.8], [1.2, 2.5, -0.8], 0.02, '#C59A6A', 0.5); rod([-1.2, 1.7, 0.8], [1.2, 1.7, 0.8], 0.02, '#C59A6A', 0.5);
      for (k = -1; k <= 1; k += 2) { rod([k * 1.2, 0, -0.8], [k * 1.2, 2.5, -0.8], 0.03, '#9AA0A8', 0.4, 0.5); rod([k * 1.2, 0, 0.8], [k * 1.2, 1.7, 0.8], 0.03, '#9AA0A8', 0.4, 0.5); rod([k * 1.2, 0.05, -1.4], [k * 1.2, 0.05, 1.4], 0.03, '#9AA0A8', 0.4, 0.5); }
      break;
    case 'balance-beam':
      box(5, 0.16, 0.1, '#D9C9A8', 0, 1.25 - 0.08, 0, 0.9);
      for (k = -1; k <= 1; k += 2) { rod([k * 1.8, 0, 0], [k * 1.8, 1.09, 0], 0.035, '#9AA0A8', 0.4, 0.5); rod([k * 1.8, 0.02, -0.4], [k * 1.8, 0.02, 0.4], 0.03, '#9AA0A8', 0.4, 0.5); }
      break;
    case 'pommel-horse':
      k = box(1.6, 0.3, 0.35, '#7A4A2A', 0, 1.15 - 0.15, 0, 0.8);
      for (k = -1; k <= 1; k += 2) { rod([k * 0.215, 1.15, -0.1], [k * 0.215, 1.27, -0.1], 0.015, '#C59A6A', 0.5); rod([k * 0.215, 1.15, 0.1], [k * 0.215, 1.27, 0.1], 0.015, '#C59A6A', 0.5); rod([k * 0.215, 1.27, -0.1], [k * 0.215, 1.27, 0.1], 0.016, '#C59A6A', 0.5); }
      for (k = -1; k <= 1; k += 2) { rod([k * 0.5, 0, 0], [k * 0.5, 0.85, 0], 0.04, '#9AA0A8', 0.4, 0.5); rod([k * 0.5, 0.02, -0.45], [k * 0.5, 0.02, 0.45], 0.035, '#9AA0A8', 0.4, 0.5); }
      break;
    case 'vault-table':
      k = box(1.2, 0.2, 0.95, '#1E2A44', 0, 1.35 - 0.1, 0, 0.8);
      rod([0, 0, 0], [0, 1.15, 0], 0.07, '#9AA0A8', 0.4, 0.5); box(1.0, 0.05, 0.9, '#9AA0A8', 0, 0.025, 0, 0.4, 0.5);
      break;
    case 'climbing-panel': box(3, 4, 0.12, '#6B7A8F', 0, 2, -0.06, 0.9); break;
    case 'climbing-wall': {
      box(3, 4, 0.12, '#6B7A8F', 0, 2, -0.06, 0.9);
      var holdC = ['#D92D20', '#F2C230', '#1F6FD1', '#2E7D32', '#E2561B'];
      for (k = 0; k < 22; k++) { var hx = ((k * 37) % 25) / 25 * 2.6 - 1.3, hy = 0.3 + (k / 22) * 3.5, h = ball(0.035 + (k % 3) * 0.01, holdC[k % 5], 0.8); h.scale.z = 0.6; h.position.set(hx, hy, 0.015); }
      break;
    }
    case 'skateboard':
      k = box(0.81, 0.012, 0.2, '#16181D', 0, 0.09, 0, 0.9);
      for (k = -1; k <= 1; k += 2) { box(0.05, 0.03, 0.15, '#9AA0A8', k * 0.28, 0.065, 0, 0.4, 0.6); for (var w2 = -1; w2 <= 1; w2 += 2) { var wh = disc(0.027, 0.032, '#F4F1E6', 0.6); wh.rotation.x = Math.PI / 2; wh.position.set(k * 0.28, 0.027, w2 * 0.085); } }
      break;
    case 'surfboard': { var sb = ball(1, '#F4F1E6', 0.4); sb.scale.set(0.915, 0.03, 0.24); sb.position.y = 0.03; rod([0.8, 0.0, 0], [0.88, -0.11, 0], 0.012, '#16181D', 0.5); break; }
    case 'bicycle': {
      var wR = 0.335;
      for (k = -1; k <= 1; k += 2) { var tyre = ring(wR - 0.012, 0.012, '#16181D', 0.9); tyre.position.set(k * 0.5, wR, 0); var rim = ring(wR - 0.03, 0.008, '#9AA0A8', 0.3, 0.8); rim.position.set(k * 0.5, wR, 0); }
      var BB = [0.08, 0.27, 0], ST = [-0.05, 0.86, 0], HT = [0.42, 0.82, 0], HB = [0.45, 0.66, 0];
      rod([-0.5, wR, 0], BB, 0.012, '#C8102E', 0.4); rod([-0.5, wR, 0], ST, 0.011, '#C8102E', 0.4); rod(BB, ST, 0.016, '#C8102E', 0.4);
      rod(ST, HT, 0.016, '#C8102E', 0.4); rod(BB, HB, 0.018, '#C8102E', 0.4); rod(HB, [0.5, wR, 0], 0.013, '#C8102E', 0.4); rod(HB, HT, 0.016, '#C8102E', 0.4);
      rod(ST, [-0.07, 0.95, 0], 0.012, '#16181D', 0.5); box(0.26, 0.03, 0.09, '#16181D', -0.08, 0.965, 0, 0.7);
      rod(HT, [0.5, 0.9, 0], 0.012, '#9AA0A8', 0.4, 0.6); rod([0.5, 0.9, -0.21], [0.5, 0.9, 0.21], 0.012, '#16181D', 0.7);
      k = disc(0.1, 0.01, '#9AA0A8', 0.3, 0.8); k.rotation.x = Math.PI / 2; k.position.set(BB[0], BB[1], 0.05);
      break;
    }
    case 'kayak': { var ky = ball(1, '#D92D20', 0.35); ky.scale.set(2.6, 0.12, 0.225); ky.position.y = 0.06; k = ball(1, '#16181D', 0.6); k.scale.set(0.38, 0.05, 0.17); k.position.set(-0.2, 0.15, 0); break; }
    case 'single-scull': {
      var sc = ball(1, '#F4F1E6', 0.35); sc.scale.set(4.1, 0.08, 0.15); sc.position.y = 0.04;
      box(0.5, 0.03, 0.3, '#9AA0A8', 0, 0.16, 0, 0.4, 0.6);
      for (k = -1; k <= 1; k += 2) { rod([0.1, 0.25, 0], [0.1, 0.3, k * 0.8], 0.012, '#9AA0A8', 0.4, 0.6); rod([0.1, 0.3, k * 0.8 - k * 0.88], [0.1, 0.05, k * 0.8 + k * 2.0], 0.017, '#16181D', 0.5); box(0.05, 0.22, 0.46, '#2E7D32', 0.1, 0.02, k * 0.8 + k * 2.1, 0.5); }
      break;
    }
    case 'barbell-olympic':
      rod([-1.1, 0.225, 0], [1.1, 0.225, 0], 0.014, '#C9CDD3', 0.25, 0.9);
      for (k = -1; k <= 1; k += 2) { rod([k * 0.67, 0.225, 0], [k * 1.08, 0.225, 0], 0.025, '#C9CDD3', 0.25, 0.9); var pl = disc(0.225, 0.06, '#D92D20', 0.7); pl.rotation.z = Math.PI / 2; pl.position.set(k * 0.73, 0.225, 0); }
      break;
    default: return null;
  }
  g.name = id;
  return g;
}
