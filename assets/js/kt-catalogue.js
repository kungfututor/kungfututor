/* KungfuTutor home page: "the whole world of movement" — every martial art, sport and body activity we plan to teach.
 * The list comes from assets/js/kt-catalogue-data.js (built by engine/catalogue_build.py); the Olympic status and the world / regional
 * championships come from assets/js/kt-catalogue-info.js (built by engine/catalogue_info.py — only facts with a named source).
 * Click an entry for its card: Olympic status, governing body, championships, sources and (when we have it) the lesson.
 * Group headings are translated (KT.pick); entry names and championship names keep their official international spelling.
 * Draft cards (assets/js/kt-cards.js, built by engine/catalogue_cards.py): for entries without a lesson yet, a short card written by AI
 * from a named source page and checked by computer only. It is always shown as a draft, with the link to the page it was written from.
 */
(function (w, d) {
  'use strict';
  var C = w.KT_CATALOGUE, INFO = w.KT_CATALOGUE_INFO || {}, root = d.getElementById('world-body');
  if (!C || !root || !w.KT) return;
  var KT = w.KT, state = { part: 0, ready: false, q: '', show: 'all', sort: 'list' };

  function T(t) { return KT.pick(t.zh || undefined, t.en); }
  function el(tag, cls, text) { var e = d.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function fold(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function keyOf(it) { return it[0].toLowerCase().trim(); }
  function infoOf(it) { return INFO[keyOf(it)] || null; }
  function isOly(i) { return !!(i && i.o && (i.o.s || i.o.w)); }
  function hasWorld(i) { return !!(i && i.w && i.w.length); }
  // draft cards: one per entry, found by group + sub-group + name + detail (the same name can sit in two groups)
  var CARDS = w.KT_CARDS || {}, CARD_TR = w.KT_CARDS_TR || {}, nCards = 0;
  C.parts.forEach(function (P) { P.groups.forEach(function (g) { g.subs.forEach(function (s) { s.items.forEach(function (it) {
    it._k = [g.title.en, s.title ? s.title.en : '', it[0], it[1]].join('|'); if (cardOf(it)) nCards++; }); }); }); });
  function cardOf(it) { return it[2] ? null : CARDS[it._k] || null; }
  function cardText(en) { var v = CARD_TR[en]; return typeof v === 'string' && v ? v : en; }
  function count(g) { var n = 0, r = 0, o = 0; g.subs.forEach(function (s) { s.items.forEach(function (it) { n++; if (it[2]) r++; if (isOly(infoOf(it))) o++; }); }); return { n: n, r: r, o: o }; }

  var SHOWS = [['all', '全部', 'Everything'], ['olympic', '奧運項目', 'Olympic sports'], ['summer', '夏季奧運', 'Summer Olympics'], ['winter', '冬季奧運', 'Winter Olympics'],
    ['para', '帕運項目', 'Paralympic sports'], ['world', '有世界錦標賽', 'With a world championship'], ['regional', '有區域錦標賽', 'With regional championships']]
    .concat(nCards ? [['card', '有草稿卡片', 'With a draft card']] : []);
  var SORTS = [['list', '原清單順序', 'As listed'], ['az', '字母順序', 'A to Z'], ['oly', '奧運項目優先', 'Olympic sports first']];

  function pass(it) {
    if (state.ready && !it[2]) return false;
    var i = infoOf(it);
    switch (state.show) {
      case 'olympic': return isOly(i);
      case 'summer': return !!(i && i.o && i.o.s);
      case 'winter': return !!(i && i.o && i.o.w);
      case 'para': return !!(i && i.p);
      case 'world': return hasWorld(i);
      case 'regional': return !!(i && i.r && i.r.length);
      case 'card': return !!cardOf(it);
    }
    return true;
  }
  function order(items) {
    var a = items.slice();
    if (state.sort === 'az') a.sort(function (x, y) { return fold(x[0]).localeCompare(fold(y[0])); });
    else if (state.sort === 'oly') a = a.map(function (x, k) { return [x, k]; }).sort(function (p, q) { var po = isOly(infoOf(p[0])) ? 0 : 1, qo = isOly(infoOf(q[0])) ? 0 : 1; return po - qo || p[1] - q[1]; }).map(function (p) { return p[0]; });
    return a;
  }

  function badge(i) {
    if (!i) return '';
    var t = [];
    if (i.o && i.o.s) t.push(i.o.la && !i.o.p24 ? KT.pick('奧運 2028', 'Olympic 2028') : KT.pick('奧運', 'Olympic'));
    else if (i.o && i.o.w) t.push(KT.pick('冬奧', 'Winter Olympic'));
    if (i.p) t.push(KT.pick('帕運', 'Paralympic'));
    return t.join(' · ');
  }

  function chip(it, crumb) {
    var i = infoOf(it), b = el('button', 'ci' + (it[2] ? ' ready' : ' soon') + (isOly(i) ? ' oly' : '')); b.type = 'button';
    b.appendChild(el('b', null, it[0]));
    if (it[1]) b.appendChild(el('small', null, it[1]));
    var bd = badge(i); if (bd) b.appendChild(el('span', 'bd', bd));
    if (hasWorld(i)) b.appendChild(el('span', 'bd w', KT.pick('世界錦標賽', 'World championship')));
    if (cardOf(it)) b.appendChild(el('span', 'bd d', KT.pick('草稿卡片', 'Draft card')));
    if (crumb) b.appendChild(el('em', null, crumb));
    b.addEventListener('click', function () { openCard(it); });
    return b;
  }

  function line(box, label, text) { var p = el('p', 'cl'); p.appendChild(el('b', null, label + ' ')); p.appendChild(d.createTextNode(text)); box.appendChild(p); }
  function draftCard(box, c) {
    var v = el('div', 'draft');
    v.appendChild(el('p', 'dl', KT.pick('草稿卡片：由 AI 根據下方來源撰寫，只通過電腦檢查，尚未經專人審核。', 'Draft card: written by AI from the source below and checked by computer only. Not yet reviewed by a person.')));
    line(v, KT.pick('這是什麼：', 'What it is:'), cardText(c.w));
    if (c.o) line(v, KT.pick('起源：', 'Origin:'), cardText(c.o));
    line(v, KT.pick('重點：', 'Key idea:'), cardText(c.k));
    if (c.s) line(v, KT.pick('安全：', 'Safety:'), cardText(c.s));
    var p = el('p', 'cl src'); p.appendChild(el('b', null, KT.pick('撰寫依據：', 'Written from:') + ' '));
    var a = el('a', null, c.t + ' (' + c.u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] + ')'); a.href = c.u; a.target = '_blank'; a.rel = 'noopener'; p.appendChild(a); v.appendChild(p);
    if (c.m) v.appendChild(el('p', 'cs', KT.fmt(KT.pick('這一項列出多個名稱；這張卡片只根據「{t}」頁面撰寫。', 'This entry lists several names; this card was written from the page "{t}" only.'), { t: c.t })));
    box.appendChild(v);
  }
  function openCard(it) {
    var dlg = d.getElementById('world-card'), box = d.getElementById('world-card-body'), i = infoOf(it);
    box.textContent = '';
    box.appendChild(el('h3', null, it[0]));
    if (it[1]) box.appendChild(el('p', 'cd', it[1]));
    if (it[2]) { var a = el('a', 'btn btn-sage cl-btn', KT.pick('開始上課 →', 'Open the lesson →')); a.href = it[2]; box.appendChild(a); }
    else box.appendChild(el('p', 'cs', KT.pick('課程即將推出。', 'Lesson coming soon.')));
    var dc = cardOf(it); if (dc) draftCard(box, dc);
    if (i) {
      var o = i.o && (i.o.s || i.o.w) ? (i.o.w ? KT.pick('冬季奧運項目', 'Winter Olympic sport') : (i.o.la && !i.o.p24 ? KT.pick('夏季奧運項目（2028 年洛杉磯新增）', 'Summer Olympic sport (new for Los Angeles 2028)') : KT.pick('夏季奧運項目', 'Summer Olympic sport'))) + (i.on ? ' — ' + i.on : '')
        : (i.o && i.o.f ? KT.pick('曾是奧運項目：', 'Was an Olympic sport: ') + i.o.f : KT.pick('目前不是奧運項目', 'Not an Olympic sport'));
      line(box, KT.pick('奧運：', 'Olympics:'), o);
      if (i.p) line(box, KT.pick('帕運：', 'Paralympics:'), KT.pick('是', 'Yes'));
      if (i.f) line(box, KT.pick('國際組織：', 'Governing body:'), i.f);
      if (i.w && i.w.length) line(box, KT.pick('世界錦標賽：', 'World championships:'), i.w.map(function (x) { return x.n + (x.t ? ' (' + x.t + ')' : ''); }).join('; '));
      else line(box, KT.pick('世界錦標賽：', 'World championships:'), KT.pick('尚未查證到（沒有錦標賽也會照樣製作課程）', 'none verified yet (it is still on our build list)'));
      if (i.r && i.r.length) line(box, KT.pick('區域錦標賽：', 'Regional championships:'), i.r.map(function (x) { return x.n; }).join('; '));
      if (i.s && i.s.length) {
        var p = el('p', 'cl src'); p.appendChild(el('b', null, KT.pick('資料來源：', 'Sources:') + ' '));
        i.s.slice(0, 5).forEach(function (u, k) { var l = el('a', null, u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]); l.href = u; l.target = '_blank'; l.rel = 'noopener'; if (k) p.appendChild(d.createTextNode(' · ')); p.appendChild(l); });
        box.appendChild(p);
      }
      if (i.c === 'partly') box.appendChild(el('p', 'cs', KT.pick('部分資料來自次要來源，仍待官方確認。', 'Partly from secondary sources — still to be confirmed with the official body.')));
    } else {
      box.appendChild(el('p', 'cs', KT.pick('這一項的奧運身分與錦標賽資料尚未整理。', 'Olympic status and championships for this entry are not researched yet.')));
    }
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  }

  function fillGroup(box, g) {
    var sig = [state.ready, state.show, state.sort, KT.getLang()].join('|');
    if (box.getAttribute('data-done') === sig) return;
    box.textContent = ''; box.setAttribute('data-done', sig);
    g.subs.forEach(function (s) {
      var items = order(s.items.filter(pass));
      if (!items.length) return;
      if (s.title) box.appendChild(el('h4', null, T(s.title)));
      var row = el('div', 'chips'); items.forEach(function (it) { row.appendChild(chip(it)); }); box.appendChild(row);
    });
  }

  function renderGroups(list) {
    var wide = state.show !== 'all', parts = wide ? C.parts : [C.parts[state.part]], shown = 0;
    parts.forEach(function (P) {
      var added = 0, head = null;
      if (wide) { head = el('h3', 'ph', T(P.title)); list.appendChild(head); }
      P.groups.forEach(function (g) {
        var c = count(g), n = 0; g.subs.forEach(function (s) { s.items.forEach(function (it) { if (pass(it)) n++; }); });
        if (!n) return; shown++; added++;
        var det = el('details', 'grp'), sum = el('summary');
        sum.appendChild(el('span', 'gl', g.letter)); sum.appendChild(el('span', 'gt', T(g.title)));
        var txt = KT.fmt(KT.pick('{n} 項 · {r} 項有課', '{n} entries · {r} ready'), { n: c.n, r: c.r });
        if (c.o) txt += ' · ' + KT.fmt(KT.pick('{o} 項奧運', '{o} Olympic'), { o: c.o });
        sum.appendChild(el('span', 'gc', txt));
        det.appendChild(sum);
        var body = el('div', 'gb'); det.appendChild(body);
        det.addEventListener('toggle', function () { if (det.open) fillGroup(body, g); });
        list.appendChild(det);
        if (wide || state.ready) { det.open = true; fillGroup(body, g); }
      });
      if (head && !added) list.removeChild(head);
    });
    if (!shown) list.appendChild(el('p', 'none', KT.pick('這個篩選條件下沒有項目。', 'Nothing matches that filter.')));
  }

  function renderSearch(list) {
    var q = fold(state.q.trim()), hits = [], cap = 240, total = 0;
    C.parts.forEach(function (P) {
      P.groups.forEach(function (g) {
        g.subs.forEach(function (s) {
          s.items.forEach(function (it) {
            if (!pass(it)) return;
            var i = infoOf(it), extra = i ? (i.f || '') + ' ' + (i.w || []).map(function (x) { return x.n; }).join(' ') + ' ' + (i.r || []).map(function (x) { return x.n; }).join(' ') : '';
            if (fold(it[0] + ' ' + it[1] + ' ' + g.title.en + ' ' + (s.title ? s.title.en : '') + ' ' + extra).indexOf(q) < 0) return;
            total++; if (hits.length < cap) hits.push([it, g]);
          });
        });
      });
    });
    list.appendChild(el('p', 'found', KT.fmt(KT.pick('找到 {n} 項', '{n} found'), { n: total }) + (total > cap ? KT.fmt(KT.pick('（顯示前 {c} 項）', ' (showing the first {c})'), { c: cap }) : '')));
    var row = el('div', 'chips');
    var arr = state.sort === 'az' ? hits.sort(function (x, y) { return fold(x[0][0]).localeCompare(fold(y[0][0])); }) : state.sort === 'oly' ? hits.map(function (h, k) { return [h, k]; }).sort(function (p, q) { return (isOly(infoOf(p[0][0])) ? 0 : 1) - (isOly(infoOf(q[0][0])) ? 0 : 1) || p[1] - q[1]; }).map(function (p) { return p[0]; }) : hits;
    arr.forEach(function (h) { row.appendChild(chip(h[0], T(h[1].title))); }); list.appendChild(row);
  }

  function fillSelect(sel, opts, cur) {
    sel.textContent = '';
    opts.forEach(function (o) { var e = el('option', null, KT.pick(o[1], o[2])); e.value = o[0]; if (o[0] === cur) e.selected = true; sel.appendChild(e); });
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
    var tot = 0, rdy = 0, oly = 0, wc = 0; C.parts.forEach(function (P) { P.groups.forEach(function (g) { g.subs.forEach(function (s) { s.items.forEach(function (it) { tot++; if (it[2]) rdy++; var i = infoOf(it); if (isOly(i)) oly++; if (hasWorld(i)) wc++; }); }); }); });
    d.getElementById('world-count').textContent = KT.fmt(KT.pick('{n} 項已列出 · {r} 項有課程 · {o} 項奧運 · {c} 項有世界錦標賽', '{n} listed · {r} with lessons · {o} Olympic · {c} with a world championship'), { n: tot, r: rdy, o: oly, c: wc })
      + (nCards ? KT.fmt(KT.pick(' · {d} 項有草稿卡片', ' · {d} with a draft card'), { d: nCards }) : '');
    var rb = d.getElementById('world-ready'); rb.setAttribute('aria-pressed', state.ready ? 'true' : 'false');
    d.getElementById('world-q').placeholder = KT.pick('搜尋任何武術、運動、活動或錦標賽…', 'Search any martial art, sport, activity or championship…');
    fillSelect(d.getElementById('world-show'), SHOWS, state.show); fillSelect(d.getElementById('world-sort'), SORTS, state.sort);
  }

  d.getElementById('world-q').addEventListener('input', function (e) { state.q = e.target.value; render(); });
  d.getElementById('world-ready').addEventListener('click', function () { state.ready = !state.ready; render(); });
  d.getElementById('world-show').addEventListener('change', function (e) { state.show = e.target.value; render(); });
  d.getElementById('world-sort').addEventListener('change', function (e) { state.sort = e.target.value; render(); });
  d.getElementById('world-card-close').addEventListener('click', function () { d.getElementById('world-card').close(); });
  d.getElementById('world-card').addEventListener('click', function (e) { if (e.target === this) this.close(); });
  render(); KT.onLang(render);
})(window, document);
