/* KungfuTutor home page: "the whole world of movement" — every martial art, sport and body activity we plan to teach.
 * The list comes from assets/js/kt-catalogue-data.js (built by engine/catalogue_build.py). An entry with a lesson links to it;
 * the others are marked "coming soon". Group headings are translated (KT.pick); entry names keep their international spelling.
 */
(function (w, d) {
  'use strict';
  var C = w.KT_CATALOGUE, root = d.getElementById('world-body');
  if (!C || !root || !w.KT) return;
  var KT = w.KT, state = { part: 0, ready: false, q: '' };

  function T(t) { return KT.pick(t.zh || undefined, t.en); }
  function el(tag, cls, text) { var e = d.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function fold(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function count(g) { var n = 0, r = 0; g.subs.forEach(function (s) { s.items.forEach(function (it) { n++; if (it[2]) r++; }); }); return { n: n, r: r }; }

  function chip(it, crumb) {
    var a = it[2] ? el('a', 'ci ready') : el('span', 'ci soon');
    if (it[2]) a.href = it[2]; else a.title = KT.pick('即將推出', 'Coming soon');
    a.appendChild(el('b', null, it[0]));
    if (it[1]) a.appendChild(el('small', null, it[1]));
    if (crumb) a.appendChild(el('em', null, crumb));
    return a;
  }

  function fillGroup(box, g) {
    if (box.getAttribute('data-done') === state.ready + '|' + KT.getLang()) return;
    box.textContent = ''; box.setAttribute('data-done', state.ready + '|' + KT.getLang());
    g.subs.forEach(function (s) {
      var items = s.items.filter(function (it) { return !state.ready || it[2]; });
      if (!items.length) return;
      if (s.title) box.appendChild(el('h4', null, T(s.title)));
      var row = el('div', 'chips'); items.forEach(function (it) { row.appendChild(chip(it)); }); box.appendChild(row);
    });
  }

  function renderGroups(list) {
    var P = C.parts[state.part], shown = 0;
    P.groups.forEach(function (g) {
      var c = count(g); if (state.ready && !c.r) return; shown++;
      var det = el('details', 'grp'), sum = el('summary');
      sum.appendChild(el('span', 'gl', g.letter)); sum.appendChild(el('span', 'gt', T(g.title)));
      sum.appendChild(el('span', 'gc', KT.fmt(KT.pick('{n} 項 · {r} 項有課', '{n} entries · {r} ready'), { n: c.n, r: c.r })));
      det.appendChild(sum);
      var body = el('div', 'gb'); det.appendChild(body);
      det.addEventListener('toggle', function () { if (det.open) fillGroup(body, g); });
      det._g = g; det._body = body; list.appendChild(det);
    });
    if (!shown) list.appendChild(el('p', 'none', KT.pick('這一類還沒有完成的課程。', 'No finished lessons in this part yet.')));
  }

  function renderSearch(list) {
    var q = fold(state.q.trim()), hits = [], cap = 240, total = 0;
    C.parts.forEach(function (P) {
      P.groups.forEach(function (g) {
        g.subs.forEach(function (s) {
          s.items.forEach(function (it) {
            if (state.ready && !it[2]) return;
            if (fold(it[0] + ' ' + it[1] + ' ' + g.title.en + ' ' + (s.title ? s.title.en : '')).indexOf(q) < 0) return;
            total++; if (hits.length < cap) hits.push([it, g]);
          });
        });
      });
    });
    list.appendChild(el('p', 'found', KT.fmt(KT.pick('找到 {n} 項', '{n} found'), { n: total }) + (total > cap ? KT.fmt(KT.pick('（顯示前 {c} 項）', ' (showing the first {c})'), { c: cap }) : '')));
    var row = el('div', 'chips'); hits.forEach(function (h) { row.appendChild(chip(h[0], T(h[1].title))); }); list.appendChild(row);
  }

  function render() {
    var tabs = d.getElementById('world-tabs'), list = d.getElementById('world-list');
    tabs.textContent = '';
    C.parts.forEach(function (P, i) {
      var b = el('button', null, T(P.title)); b.type = 'button'; b.setAttribute('aria-pressed', !state.q && i === state.part ? 'true' : 'false');
      b.addEventListener('click', function () { state.part = i; state.q = ''; d.getElementById('world-q').value = ''; render(); });
      tabs.appendChild(b);
    });
    list.textContent = '';
    if (state.q.trim()) renderSearch(list); else renderGroups(list);
    var tot = 0, rdy = 0; C.parts.forEach(function (P) { P.groups.forEach(function (g) { var c = count(g); tot += c.n; rdy += c.r; }); });
    d.getElementById('world-count').textContent = KT.fmt(KT.pick('{n} 項已列出 · {r} 項有課程', '{n} listed · {r} with lessons'), { n: tot, r: rdy });
    var rb = d.getElementById('world-ready'); rb.setAttribute('aria-pressed', state.ready ? 'true' : 'false');
    var q = d.getElementById('world-q'); q.placeholder = KT.pick('搜尋任何武術、運動或活動…', 'Search any martial art, sport or activity…');
  }

  d.getElementById('world-q').addEventListener('input', function (e) { state.q = e.target.value; render(); });
  d.getElementById('world-ready').addEventListener('click', function () { state.ready = !state.ready; render(); });
  render(); KT.onLang(render);
})(window, document);
