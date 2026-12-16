/* Renewly app: state, views and events. */
(function () {
  'use strict';

  var C = window.RenewlyCore, IO = window.RenewlyIO, I18N = window.RenewlyI18n;
  var KEY = 'renewly.v1';

  var CAT_ICON = {
    streaming: '🎬', music: '🎧', software: '💻', cloud: '☁️', gaming: '🎮', news: '📰', fitness: '🏋️',
    education: '🎓', phone: '📱', internet: '🌐', utilities: '💡', housing: '🏠', insurance: '🛡️', transport: '🚗', other: '✨'
  };
  var CAT_COLOR = {
    streaming: '#e4572e', music: '#1db954', software: '#3a86ff', cloud: '#0ea5e9', gaming: '#8338ec', news: '#6c757d',
    fitness: '#f3a712', education: '#2a9d8f', phone: '#ff006e', internet: '#14b8a6', utilities: '#eab308', housing: '#a16207',
    insurance: '#475569', transport: '#ef4444', other: '#94a3b8'
  };

  /* Names only. Prices change too often to guess, so the user types them. */
  var PRESETS = [
    { name: 'Netflix', category: 'streaming', color: '#e4572e' },
    { name: 'Spotify', category: 'music', color: '#29bf12' },
    { name: 'YouTube Premium', category: 'streaming', color: '#ff006e' },
    { name: 'Disney+', category: 'streaming', color: '#3a86ff' },
    { name: 'Apple One', category: 'cloud', color: '#6c757d' },
    { name: 'Google One', category: 'cloud', color: '#0fa3b1' },
    { name: 'ChatGPT Plus', category: 'software', color: '#2a9d8f' },
    { name: 'Microsoft 365', category: 'software', color: '#f3a712', unit: 'year' },
    { name: 'Amazon Prime', category: 'streaming', color: '#0fa3b1' },
    { name: 'Xbox Game Pass', category: 'gaming', color: '#29bf12' },
    { name: 'PlayStation Plus', category: 'gaming', color: '#14213d' },
    { name: 'Duolingo', category: 'education', color: '#29bf12', unit: 'year' }
  ];

  /* Rough USD rates, only to give sample data believable numbers. */
  var SAMPLE_RATE = { USD: 1, EUR: 0.92, GBP: 0.79, DZD: 134, MAD: 10, TND: 3.1, EGP: 49, SAR: 3.75, AED: 3.67, QAR: 3.64,
    TRY: 34, CAD: 1.37, CHF: 0.88, JPY: 150, CNY: 7.2, INR: 84, BRL: 5.6, AUD: 1.5 };

  var REGION_CURRENCY = { DZ: 'DZD', MA: 'MAD', TN: 'TND', EG: 'EGP', SA: 'SAR', AE: 'AED', QA: 'QAR', TR: 'TRY', GB: 'GBP',
    CA: 'CAD', CH: 'CHF', JP: 'JPY', CN: 'CNY', IN: 'INR', BR: 'BRL', AU: 'AUD', US: 'USD',
    FR: 'EUR', DE: 'EUR', ES: 'EUR', IT: 'EUR', BE: 'EUR', NL: 'EUR', PT: 'EUR', IE: 'EUR', AT: 'EUR', FI: 'EUR', GR: 'EUR', LU: 'EUR' };

  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }

  function icon(id) { return '<svg aria-hidden="true"><use href="#i-' + id + '"/></svg>'; }

  /* ---------- state ---------- */

  function guessBase() {
    var langs = navigator.languages || [navigator.language || 'en'];
    for (var i = 0; i < langs.length; i++) {
      var m = /[-_]([A-Za-z]{2})\b/.exec(langs[i]);
      if (m && REGION_CURRENCY[m[1].toUpperCase()]) return REGION_CURRENCY[m[1].toUpperCase()];
    }
    return 'USD';
  }

  function load() {
    var raw = {};
    try { raw = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { raw = {}; }
    var s = raw.settings || {};
    var money = IO.sanitizeSettings(s, { base: guessBase(), rates: {} });
    var subs = Array.isArray(raw.subs) ? raw.subs.map(IO.sanitizeSub).filter(Boolean) : [];
    return {
      subs: subs,
      settings: {
        base: money.base, rates: money.rates,
        theme: ['auto', 'light', 'dark'].indexOf(s.theme) >= 0 ? s.theme : 'auto',
        lang: I18N.LANGS[s.lang] ? s.lang : I18N.detect(navigator.languages || [navigator.language]),
        notify: s.notify === true, lastNotified: typeof s.lastNotified === 'string' ? s.lastNotified : ''
      }
    };
  }

  var store = load();
  var ui = {
    view: 'overview', filter: 'all', sort: 'next', query: '',
    cal: null, calDay: null, editing: null, menuOpen: null
  };
  var L = I18N.make(store.settings.lang);

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* storage full or blocked */ }
  }

  function today() { return C.todayISO(); }

  function byId(id) { for (var i = 0; i < store.subs.length; i++) if (store.subs[i].id === id) return store.subs[i]; return null; }

  function status(s, day) {
    if (s.paused) return 'paused';
    if (s.endDate && s.endDate < day) return 'ended';
    if (s.endDate) return 'ends';
    if (s.trial && day <= s.start) return 'trial';
    return 'active';
  }

  /* ---------- formatting helpers ---------- */

  function base(x) { return x === null ? '—' : L.money(x, store.settings.base); }
  function price(s) { return L.money(s.amount, s.currency); }

  function initials(name) {
    var words = name.trim().split(/\s+/).filter(Boolean);
    var a = Array.from(words[0] || '?')[0] || '?';
    var b = words[1] ? (Array.from(words[1])[0] || '') : '';
    return (a + b).toUpperCase();
  }

  function avatar(s, size) {
    return '<span class="avatar' + (size ? ' ' + size : '') + '" style="background:' + esc(s.color) + '">' + esc(initials(s.name)) + '</span>';
  }

  function dateTile(iso, isToday) {
    return '<span class="date-tile' + (isToday ? ' today' : '') + '"><b>' + esc(L.date(iso, { day: 'numeric' })) + '</b><span>' +
      esc(L.date(iso, { month: 'short' })) + '</span></span>';
  }

  function relChip(days) {
    var cls = days === 0 ? 'now' : days <= 3 ? 'soon' : '';
    return '<span class="chip ' + cls + '">' + esc(L.relDays(days)) + '</span>';
  }

  /* ---------- static text ---------- */

  function applyStaticText() {
    var html = document.documentElement;
    html.lang = L.lang;
    html.dir = L.dir;
    $$('[data-i18n]').forEach(function (el) { el.textContent = L.t(el.dataset.i18n); });
    $$('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', L.t(el.dataset.i18nAria)); el.title = L.t(el.dataset.i18nAria); });
    document.title = 'Renewly · ' + L.t('navSubs');

    var sel = $('#langSelect');
    sel.innerHTML = Object.keys(I18N.LANGS).map(function (k) {
      return '<option value="' + k + '"' + (k === L.lang ? ' selected' : '') + '>' + I18N.LANGS[k].label + '</option>';
    }).join('');

    $('#keysHint').innerHTML = '<kbd>N</kbd> ' + esc(L.t('scAdd')) + ' <kbd>/</kbd> ' + esc(L.t('scSearch')) +
      ' <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> ' + esc(L.t('scViews'));

    // Form selects
    $('#f-currency').innerHTML = currencyOptions(store.settings.base);
    $('#f-category').innerHTML = C.CATEGORIES.map(function (c) {
      return '<option value="' + c + '">' + CAT_ICON[c] + '  ' + esc(L.t('cat.' + c)) + '</option>';
    }).join('');
    $('#f-remind').innerHTML = [0, 1, 2, 3, 5, 7, 14].map(function (n) {
      return '<option value="' + n + '">' + esc(n ? L.t('remindDays', { n: n }) : L.t('remindNone')) + '</option>';
    }).join('');
    updateUnitOptions();
    $('#swatches').innerHTML = IO.PALETTE.map(function (c, i) {
      return '<label style="color:' + c + '"><input type="radio" name="color" value="' + c + '"' + (i === 0 ? ' checked' : '') +
        ' aria-label="' + c + '"><span style="background:' + c + '"></span></label>';
    }).join('');
    $('#quickList').innerHTML = PRESETS.map(function (p, i) {
      return '<button type="button" data-preset="' + i + '"><span class="avatar xs" style="background:' + p.color + '">' +
        esc(initials(p.name)) + '</span>' + esc(p.name) + '</button>';
    }).join('');
    updateThemeButton();
  }

  function currencyOptions(selected) {
    var list = C.CURRENCIES.slice();
    if (list.indexOf(selected) < 0) list.unshift(selected);
    return list.map(function (c) { return '<option' + (c === selected ? ' selected' : '') + '>' + c + '</option>'; }).join('');
  }

  function updateUnitOptions() {
    var n = Math.max(1, parseInt($('#f-every').value, 10) || 1);
    var cur = $('#f-unit').value || 'month';
    $('#f-unit').innerHTML = C.UNITS.map(function (u) {
      return '<option value="' + u + '"' + (u === cur ? ' selected' : '') + '>' + esc(L.unitOption(u, n)) + '</option>';
    }).join('');
  }

  function isDark() {
    if (store.settings.theme === 'dark') return true;
    if (store.settings.theme === 'light') return false;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function applyTheme() {
    var t = store.settings.theme;
    if (t === 'auto') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = t;
    updateThemeButton();
  }

  function updateThemeButton() {
    var b = $('#themeBtn');
    if (b) b.innerHTML = icon(isDark() ? 'sun' : 'moon');
  }

  /* ---------- views ---------- */

  function render() {
    $$('.tab').forEach(function (b) {
      if (b.dataset.view === ui.view) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    ['overview', 'subs', 'calendar'].forEach(function (v) { $('#view-' + v).hidden = v !== ui.view; });
    if (ui.view === 'overview') renderOverview();
    else if (ui.view === 'subs') renderSubs();
    else renderCalendar();
  }

  function emptyState() {
    return '<div class="empty">' + emptyArt() + '<h2>' + esc(L.t('emptyTitle')) + '</h2><p>' + esc(L.t('emptyText')) + '</p>' +
      '<div class="acts"><button class="btn primary" data-act="add">' + icon('plus') + esc(L.t('emptyAdd')) + '</button>' +
      '<button class="btn" data-act="sample">' + esc(L.t('emptySample')) + '</button></div></div>';
  }

  function emptyArt() {
    return '<svg class="art" viewBox="0 0 220 150" aria-hidden="true">' +
      '<rect x="40" y="26" width="140" height="96" rx="16" fill="var(--surface-3)"/>' +
      '<rect x="56" y="18" width="140" height="96" rx="16" fill="var(--surface)" stroke="var(--line-strong)"/>' +
      '<rect x="72" y="36" width="28" height="28" rx="8" fill="#0f9b6e"/>' +
      '<rect x="110" y="40" width="64" height="8" rx="4" fill="var(--line-strong)"/>' +
      '<rect x="110" y="54" width="40" height="6" rx="3" fill="var(--line)"/>' +
      '<rect x="72" y="78" width="108" height="6" rx="3" fill="var(--surface-3)"/>' +
      '<rect x="72" y="78" width="62" height="6" rx="3" fill="#0ea5e9"/>' +
      '<circle cx="186" cy="24" r="16" fill="#0f9b6e"/><path d="M180 24l4 4 8-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';
  }

  function renderOverview() {
    var el = $('#view-overview');
    var day = today();
    if (!store.subs.length) {
      el.innerHTML = '<div class="view-head"><div><h1 id="h-overview">' + esc(L.t('navOverview')) + '</h1><p class="sub">' + esc(L.t('tagline')) + '</p></div></div>' + emptyState();
      return;
    }
    var t = C.totals(store.subs, store.settings, day);
    var inactive = store.subs.length - t.count;
    var html = '<div class="view-head"><div><h1 id="h-overview">' + esc(L.t('navOverview')) + '</h1><p class="sub">' +
      esc(L.date(day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })) + '</p></div></div>';

    html += '<div class="stats">' +
      '<div class="card stat hero"><p class="label">' + esc(L.t('perMonth')) + '</p><p class="value">' + esc(base(t.monthly)) + '</p>' +
      '<p class="foot-note">' + esc(L.t('perDay', { x: base(t.daily) })) + '</p></div>' +
      statCard('perYear', base(t.yearly), '', 'cal') +
      statCard('next30', base(t.next30), L.t('next30Hint'), 'bell') +
      statCard('activePlans', L.number(t.count, 0), inactive ? L.t('plansHint', { n: inactive }) : L.t('plansAllActive'), 'list') +
      '</div>';

    var alerts = C.alerts(store.subs, day);
    var alertHtml = alerts.map(function (a) {
      var msg = a.trial
        ? L.t('alertTrial', { name: a.sub.name, when: L.relDays(a.daysLeft), price: price(a.sub) })
        : L.t('alertRenew', { name: a.sub.name, when: L.relDays(a.daysLeft), price: price(a.sub) });
      return '<div class="alert' + (a.trial ? '' : ' info') + '"><span class="alert-ico">' + icon(a.trial ? 'gift' : 'bell') + '</span><p>' + esc(msg) +
        '</p><button class="btn small ghost" data-act="edit" data-id="' + esc(a.sub.id) + '">' + esc(L.t('edit')) + '</button></div>';
    }).join('');
    if (t.missingRates.length) {
      alertHtml += '<div class="alert"><span class="alert-ico">' + icon('swap') + '</span><p>' + esc(L.t('missingRates', { list: L.list(t.missingRates) })) +
        '</p><button class="btn small" data-act="rates">' + esc(L.t('setRates')) + '</button></div>';
    }
    if (alertHtml) html += '<div class="alerts">' + alertHtml + '</div>';

    // Coming up
    var up = C.upcoming(store.subs, day, 14);
    var upHtml = up.length ? '<ul class="timeline">' + up.map(function (u) {
      var isTrial = u.sub.trial && u.date === u.sub.start;
      return '<li><button class="tl-item" data-act="edit" data-id="' + esc(u.sub.id) + '">' + dateTile(u.date, u.daysLeft === 0) + avatar(u.sub) +
        '<span class="tl-main"><span class="nm">' + esc(u.sub.name) + '</span><span class="sm">' + esc(L.t('cat.' + u.sub.category)) +
        (isTrial ? ' · ' + esc(L.t('trial')) : '') + '</span></span>' +
        '<span class="tl-right"><span class="amt">' + esc(price(u.sub)) + '</span><br>' + relChip(u.daysLeft) + '</span></button></li>';
    }).join('') + '</ul>' : '<p class="empty-mini">' + esc(L.t('nothingSoon')) + '</p>';

    // Categories
    var cats = C.byCategory(store.subs, store.settings, day);
    var catHtml = cats.length ? donut(cats, t.monthly) : '<p class="empty-mini">—</p>';

    // Biggest
    var big = store.subs.filter(function (s) { return C.isActiveOn(s, day); })
      .map(function (s) { return { s: s, m: C.monthlyCost(s, store.settings) }; })
      .filter(function (x) { return x.m !== null; })
      .sort(function (a, b) { return b.m - a.m; }).slice(0, 5);
    var max = big.length ? big[0].m : 1;
    var bigHtml = big.length ? '<ul class="bars">' + big.map(function (x) {
      return '<li>' + avatar(x.s, 'sm') + '<div><div class="bar-row"><span class="nm">' + esc(x.s.name) + '</span><span class="amt">' +
        esc(base(x.m)) + ' ' + esc(L.t('perMonthShort')) + '</span></div><div class="bar"><i style="width:' + Math.max(4, x.m / max * 100).toFixed(1) +
        '%;background:' + esc(x.s.color) + '"></i></div></div></li>';
    }).join('') + '</ul>' : '<p class="empty-mini">—</p>';

    html += '<div class="grid-2">' +
      '<section class="card"><div class="card-head"><h2>' + esc(L.t('comingUp')) + '</h2><span class="meta">' + esc(L.t('next14')) + '</span></div>' + upHtml + '</section>' +
      '<div class="stack"><section class="card"><div class="card-head"><h2>' + esc(L.t('whereItGoes')) + '</h2></div>' + catHtml + '</section>' +
      '<section class="card"><div class="card-head"><h2>' + esc(L.t('biggest')) + '</h2><button class="link-btn" data-view-go="subs">' + esc(L.t('seeAll')) + '</button></div>' + bigHtml + '</section></div>' +
      '</div>';
    el.innerHTML = html;
  }

  function statCard(labelKey, value, note, ico) {
    return '<div class="card stat"><span class="icon-dot">' + icon(ico) + '</span><p class="label">' + esc(L.t(labelKey)) + '</p><p class="value">' + esc(value) + '</p>' +
      (note ? '<p class="foot-note">' + esc(note) + '</p>' : '') + '</div>';
  }

  function donut(cats, total) {
    var r = 70, circ = 2 * Math.PI * r, offset = 0, gap = cats.length > 1 ? 2 : 0;
    var rings = cats.map(function (c) {
      var len = Math.max(0, c.share * circ - gap);
      var seg = '<circle r="' + r + '" cx="85" cy="85" stroke="' + CAT_COLOR[c.category] + '" stroke-dasharray="' + len.toFixed(2) + ' ' + (circ - len).toFixed(2) +
        '" stroke-dashoffset="' + (-offset).toFixed(2) + '"><title>' + esc(L.t('cat.' + c.category)) + '</title></circle>';
      offset += c.share * circ;
      return seg;
    }).join('');
    var legend = cats.map(function (c) {
      return '<li><span class="sw" style="background:' + CAT_COLOR[c.category] + '"></span><span>' + CAT_ICON[c.category] + ' ' + esc(L.t('cat.' + c.category)) +
        '</span><span class="pct">' + esc(L.number(Math.round(c.share * 100), 0)) + '%</span></li>';
    }).join('');
    return '<div class="donut-wrap"><div class="donut"><svg viewBox="0 0 170 170" role="img" aria-label="' + esc(L.t('whereItGoes')) + '">' +
      '<circle r="' + r + '" cx="85" cy="85" stroke="var(--surface-3)"/>' + rings + '</svg>' +
      '<div class="center"><b>' + esc(base(total)) + '</b><span>' + esc(L.t('perMonthShort')) + '</span></div></div><ul class="legend">' + legend + '</ul></div>';
  }

  function renderSubs() {
    var el = $('#view-subs');
    var day = today();
    var head = '<div class="view-head"><div><h1>' + esc(L.t('navSubs')) + '</h1></div></div>';
    if (!store.subs.length) { el.innerHTML = head + emptyState(); return; }

    var counts = {};
    store.subs.forEach(function (s) { counts[s.category] = (counts[s.category] || 0) + 1; });
    if (ui.filter !== 'all' && !counts[ui.filter]) ui.filter = 'all';

    var q = ui.query.trim().toLowerCase();
    var list = store.subs.filter(function (s) {
      if (ui.filter !== 'all' && s.category !== ui.filter) return false;
      if (!q) return true;
      return (s.name + ' ' + (s.notes || '') + ' ' + L.t('cat.' + s.category)).toLowerCase().indexOf(q) >= 0;
    });
    var info = {};
    list.forEach(function (s) { info[s.id] = { next: C.nextRenewal(s, day), m: C.monthlyCost(s, store.settings), st: status(s, day) }; });
    list.sort(function (a, b) {
      var A = info[a.id], B = info[b.id];
      var ia = A.st === 'paused' || A.st === 'ended', ib = B.st === 'paused' || B.st === 'ended';
      if (ia !== ib) return ia ? 1 : -1;
      if (ui.sort === 'name') return a.name.localeCompare(b.name, L.locale);
      if (ui.sort === 'cost') return (B.m === null ? -1 : B.m) - (A.m === null ? -1 : A.m);
      if (A.next !== B.next) return !A.next ? 1 : !B.next ? -1 : A.next < B.next ? -1 : 1;
      return a.name.localeCompare(b.name, L.locale);
    });

    var html = head + '<div class="toolbar"><label class="search">' + icon('search') +
      '<input type="search" id="searchInput" placeholder="' + esc(L.t('search')) + '" aria-label="' + esc(L.t('search')) + '" value="' + esc(ui.query) + '"><kbd>/</kbd></label>' +
      '<select class="select-pill" id="sortSelect" aria-label="' + esc(L.t('sortBy')) + '">' +
      ['next', 'cost', 'name'].map(function (k) {
        return '<option value="' + k + '"' + (ui.sort === k ? ' selected' : '') + '>' + esc(L.t('sortBy')) + ': ' + esc(L.t('sort' + k.charAt(0).toUpperCase() + k.slice(1))) + '</option>';
      }).join('') + '</select></div>';

    html += '<div class="filters" role="toolbar">' +
      '<button class="filter" data-filter="all" aria-pressed="' + (ui.filter === 'all') + '">' + esc(L.t('all')) + ' <span class="count">' + store.subs.length + '</span></button>' +
      C.CATEGORIES.filter(function (c) { return counts[c]; }).map(function (c) {
        return '<button class="filter" data-filter="' + c + '" aria-pressed="' + (ui.filter === c) + '">' + CAT_ICON[c] + ' ' + esc(L.t('cat.' + c)) +
          ' <span class="count">' + counts[c] + '</span></button>';
      }).join('') + '</div>';

    if (!list.length) html += '<p class="empty-mini">' + esc(L.t('noMatch')) + '</p>';
    else html += '<div class="sub-grid">' + list.map(function (s) { return subCard(s, info[s.id], day); }).join('') + '</div>';
    el.innerHTML = html;
  }

  function subCard(s, inf, day) {
    var st = inf.st;
    var chip = '';
    if (st === 'paused') chip = '<span class="chip muted">' + esc(L.t('statusPaused')) + '</span>';
    else if (st === 'ended') chip = '<span class="chip muted">' + esc(L.t('statusEnded')) + '</span>';
    else if (st === 'ends') chip = '<span class="chip soon">' + esc(L.t('statusEnds', { date: L.date(s.endDate) })) + '</span>';
    else if (st === 'trial') chip = '<span class="chip trial">' + esc(L.t('trial')) + '</span>';
    var inactive = st === 'paused' || st === 'ended';
    var eq = (s.cycle.unit !== 'month' || s.cycle.every !== 1 || s.currency !== store.settings.base) && inf.m !== null
      ? '<span class="eq">' + esc(L.t('monthlyEq', { x: base(inf.m) })) + '</span>' : '';
    var next = inf.next
      ? '<div class="sub-next"><span>' + esc(L.t('nextOn', { date: L.date(inf.next, { day: 'numeric', month: 'short' }) })) + '</span>' + relChip(C.diffDays(day, inf.next)) + '</div>' +
        '<div class="progress" aria-hidden="true"><i style="width:' + (C.cycleProgress(s, day) * 100).toFixed(1) + '%;background:' + esc(s.color) + '"></i></div>'
      : '';
    return '<article class="sub-card' + (inactive ? ' inactive' : '') + '" data-id="' + esc(s.id) + '">' +
      '<div class="sub-top">' + avatar(s) + '<div style="min-width:0"><div class="sub-name">' + esc(s.name) + '</div><div class="sub-cat">' + CAT_ICON[s.category] + ' ' +
      esc(L.t('cat.' + s.category)) + '</div></div>' + menu(s, st) + '</div>' +
      '<div class="sub-price"><span class="amt">' + esc(price(s)) + '</span><span class="cyc">' + esc(L.cycle(s.cycle)) + '</span>' + eq + '</div>' +
      (chip ? '<div>' + chip + '</div>' : '') + next +
      (s.notes ? '<p class="sub-notes" title="' + esc(s.notes) + '">' + esc(s.notes) + '</p>' : '') +
      '</article>';
  }

  function menu(s, st) {
    var open = ui.menuOpen === s.id;
    var items = '<button data-act="edit" data-id="' + esc(s.id) + '" role="menuitem">' + icon('edit') + esc(L.t('edit')) + '</button>';
    if (st === 'paused') items += '<button data-act="resume" data-id="' + esc(s.id) + '" role="menuitem">' + icon('right') + esc(L.t('resume')) + '</button>';
    else if (st !== 'ended') items += '<button data-act="pause" data-id="' + esc(s.id) + '" role="menuitem">' + icon('pause') + esc(L.t('pause')) + '</button>';
    if (s.endDate) items += '<button data-act="reactivate" data-id="' + esc(s.id) + '" role="menuitem">' + icon('swap') + esc(L.t('reactivate')) + '</button>';
    else if (!s.paused) items += '<button data-act="cancelPlan" data-id="' + esc(s.id) + '" role="menuitem">' + icon('x') + esc(L.t('markCancelled')) + '</button>';
    items += '<hr><button class="danger" data-act="delete" data-id="' + esc(s.id) + '" role="menuitem">' + icon('x') + esc(L.t('delete')) + '</button>';
    return '<div class="menu-wrap"><button class="menu-btn" data-act="menu" data-id="' + esc(s.id) + '" aria-haspopup="menu" aria-expanded="' + open + '" aria-label="' +
      esc(L.t('actions', { name: s.name })) + '">' + icon('dots') + '</button>' + (open ? '<div class="menu" role="menu">' + items + '</div>' : '') + '</div>';
  }

  function renderCalendar() {
    var el = $('#view-calendar');
    var day = today();
    if (!ui.cal) { var p = day.split('-').map(Number); ui.cal = { y: p[0], m: p[1] }; }
    var y = ui.cal.y, m = ui.cal.m;
    var cal = C.monthCalendar(store.subs, store.settings, y, m);
    var first = y + '-' + (m < 10 ? '0' : '') + m + '-01';
    var title = L.date(first, { month: 'long', year: 'numeric' });
    if (!ui.calDay || ui.calDay.slice(0, 7) !== first.slice(0, 7)) ui.calDay = day.slice(0, 7) === first.slice(0, 7) ? day : null;

    var dow = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; // Monday = 0
    var start = C.addDays(first, -dow);
    var cells = '';
    for (var i = 0; i < 42; i++) {
      var d = C.addDays(start, i);
      if (i >= 35 && d.slice(0, 7) !== first.slice(0, 7)) break;
      var out = d.slice(0, 7) !== first.slice(0, 7);
      var items = out ? [] : (cal.days[d] || []);
      var sum = 0, miss = false;
      items.forEach(function (it) { if (it.base === null) miss = true; else sum += it.base; });
      var avs = items.slice(0, 3).map(function (it) { return avatar(it.sub, 'xs'); }).join('') + (items.length > 3 ? '<span class="more">+' + (items.length - 3) + '</span>' : '');
      cells += '<button class="cal-day' + (out ? ' out' : '') + (d === day ? ' is-today' : '') + (d === ui.calDay ? ' selected' : '') + (items.length ? ' has' : '') +
        '" data-day="' + d + '"' + (out ? ' tabindex="-1" aria-hidden="true"' : '') + ' aria-label="' + esc(L.date(d, { weekday: 'long', day: 'numeric', month: 'long' })) +
        (items.length ? ', ' + esc(base(sum)) : '') + '"><span class="dn">' + esc(L.date(d, { day: 'numeric' })) + '</span><span class="avs">' + avs + '</span>' +
        (items.length ? '<span class="dsum">' + esc(base(sum)) + (miss ? ' +' : '') + '</span>' : '') + '</button>';
    }

    var panel;
    if (ui.calDay) {
      var dayItems = cal.days[ui.calDay] || [];
      panel = '<h2>' + esc(L.t('chargesOn', { date: L.date(ui.calDay, { weekday: 'long', day: 'numeric', month: 'long' }) })) + '</h2>' +
        (dayItems.length ? '<ul class="day-list">' + dayItems.map(function (it) {
          return '<li>' + avatar(it.sub, 'sm') + '<div style="min-width:0"><div class="nm">' + esc(it.sub.name) + '</div><div class="sm">' + esc(L.cycle(it.sub.cycle)) +
            '</div></div><div class="amt">' + esc(price(it.sub)) + '</div></li>';
        }).join('') + '</ul>' : '<p class="empty-mini">' + esc(L.t('noCharges')) + '</p>');
    } else {
      panel = '<h2>' + esc(title) + '</h2><p class="empty-mini">' + esc(L.t('noCharges')) + '</p>';
    }

    el.innerHTML = '<div class="view-head"><div class="cal-nav">' +
      '<button class="icon-btn" data-act="calPrev" aria-label="' + esc(L.t('prevMonth')) + '">' + icon(L.dir === 'rtl' ? 'right' : 'left') + '</button>' +
      '<h1 class="cal-title" aria-live="polite">' + esc(title) + '</h1>' +
      '<button class="icon-btn" data-act="calNext" aria-label="' + esc(L.t('nextMonth')) + '">' + icon(L.dir === 'rtl' ? 'left' : 'right') + '</button>' +
      '<button class="btn small" data-act="calToday">' + esc(L.t('todayBtn')) + '</button></div>' +
      '<p class="cal-total">' + esc(L.t('monthTotal')) + ': <b>' + esc(base(cal.total)) + '</b></p></div>' +
      '<div class="cal-layout"><div class="card"><div class="cal-grid">' +
      L.weekdays().map(function (w) { return '<div class="cal-dow">' + esc(w) + '</div>'; }).join('') + cells +
      '</div></div><aside class="card day-panel" aria-live="polite">' + panel + '</aside></div>';
  }

  /* ---------- add / edit ---------- */

  function openForm(sub) {
    ui.editing = sub ? sub.id : null;
    var f = $('#subForm');
    f.reset();
    $$('.field.invalid', f).forEach(function (x) { x.classList.remove('invalid'); });
    $$('.err', f).forEach(function (x) { x.textContent = ''; });
    $('#subTitle').textContent = L.t(sub ? 'editTitle' : 'addTitle');
    $('#quickWrap').hidden = !!sub;
    $('#deleteInForm').hidden = !sub;
    var s = sub || { name: '', amount: '', currency: store.settings.base, cycle: { every: 1, unit: 'month' }, start: today(), category: 'other',
      color: IO.PALETTE[store.subs.length % IO.PALETTE.length], remindDays: 1, trial: false, notes: '' };
    $('#f-currency').innerHTML = currencyOptions(s.currency);
    $('#f-name').value = s.name;
    $('#f-amount').value = s.amount === '' ? '' : s.amount;
    $('#f-every').value = s.cycle.every;
    $('#f-unit').value = s.cycle.unit;
    updateUnitOptions();
    $('#f-start').value = s.start;
    $('#f-category').value = s.category;
    var sw = $('#swatches input[value="' + s.color + '"]');
    if (sw) sw.checked = true; else addCustomSwatch(s.color);
    $('#f-trial').checked = !!s.trial;
    $('#f-remind').value = String([0, 1, 2, 3, 5, 7, 14].indexOf(s.remindDays) >= 0 ? s.remindDays : 1);
    $('#f-end').value = s.endDate || '';
    $('#f-notes').value = s.notes || '';
    updatePreview();
    showDialog($('#subDialog'));
    setTimeout(function () { (sub ? $('#f-amount') : $('#f-name')).focus(); }, 30);
  }

  function addCustomSwatch(color) {
    var wrap = $('#swatches');
    var label = document.createElement('label');
    label.style.color = color;
    label.innerHTML = '<input type="radio" name="color" value="' + esc(color) + '" checked aria-label="' + esc(color) + '"><span style="background:' + esc(color) + '"></span>';
    wrap.appendChild(label);
  }

  function readForm() {
    var errors = {};
    var name = $('#f-name').value.trim();
    var amountStr = $('#f-amount').value.replace(',', '.');
    var amount = Number(amountStr);
    var every = Number($('#f-every').value);
    var start = $('#f-start').value;
    var end = $('#f-end').value;
    if (!name) errors.name = L.t('errName');
    if (amountStr === '' || !isFinite(amount) || amount < 0) errors.amount = L.t('errAmount');
    if (!(every >= 1 && every <= 366 && Math.round(every) === every)) errors.every = L.t('errEvery');
    if (!C.isValidDate(start)) errors.start = L.t('errDate');
    if (end && (!C.isValidDate(end) || (C.isValidDate(start) && end < start))) errors.end = L.t('errEnd');
    var color = ($('#swatches input:checked') || {}).value || IO.PALETTE[0];
    var raw = {
      id: ui.editing || IO.uid(), name: name, amount: amount, currency: $('#f-currency').value, cycle: { every: every, unit: $('#f-unit').value },
      start: start, category: $('#f-category').value, color: color, remindDays: Number($('#f-remind').value), trial: $('#f-trial').checked,
      notes: $('#f-notes').value, endDate: end || undefined
    };
    if (ui.editing) { var old = byId(ui.editing); if (old && old.paused) raw.paused = true; }
    return { errors: errors, sub: Object.keys(errors).length ? null : IO.sanitizeSub(raw) };
  }

  function showErrors(errors) {
    ['name', 'amount', 'every', 'start', 'end'].forEach(function (k) {
      var e = $('#e-' + k);
      e.textContent = errors[k] || '';
      e.closest('.field').classList.toggle('invalid', !!errors[k]);
    });
  }

  function updatePreview() {
    var r = readForm();
    var p = $('#preview');
    if (!r.sub) { p.innerHTML = ''; return; }
    var s = r.sub, day = today();
    var m = C.monthlyCost(s, store.settings);
    var next = C.nextRenewal(s, day);
    var parts = [];
    if (s.amount > 0) parts.push('<b>' + esc(m === null ? L.money(C.monthlyAmount(s), s.currency) : base(m)) + '</b> ' + esc(L.t('perMonthShort')) +
      ' · <b>' + esc(m === null ? L.money(C.monthlyAmount(s) * 12, s.currency) : base(m * 12)) + '</b> ' + esc(L.t('perYear').toLowerCase()));
    if (next) parts.push(esc(L.t('nextOn', { date: L.date(next) })) + ' (' + esc(L.relDays(C.diffDays(day, next))) + ')');
    p.innerHTML = parts.length ? icon('bell') + '<span>' + parts.join('<br>') + '</span>' : '';
  }

  function submitForm(e) {
    e.preventDefault();
    var r = readForm();
    showErrors(r.errors);
    if (!r.sub) { var bad = $('.field.invalid input', $('#subForm')); if (bad) bad.focus(); return; }
    var isNew = !ui.editing;
    if (isNew) store.subs.push(r.sub);
    else store.subs = store.subs.map(function (x) { return x.id === r.sub.id ? r.sub : x; });
    // A new currency without a rate is left for the user: the overview asks for a real rate.
    save();
    closeDialog($('#subDialog'));
    toast(isNew ? L.t('added', { name: r.sub.name }) : L.t('saved'));
    render();
  }

  /* ---------- actions ---------- */

  function removeSub(id) {
    var idx = -1;
    store.subs.forEach(function (s, i) { if (s.id === id) idx = i; });
    if (idx < 0) return;
    var removed = store.subs.splice(idx, 1)[0];
    save(); render();
    toast(L.t('deleted', { name: removed.name }), L.t('undo'), function () {
      store.subs.splice(Math.min(idx, store.subs.length), 0, removed);
      save(); render();
    });
  }

  function updateSub(id, fn) {
    var s = byId(id);
    if (!s) return null;
    fn(s);
    save(); render();
    return s;
  }

  function cancelPlan(id) {
    var s = byId(id);
    if (!s) return;
    var day = today();
    var next = C.nextRenewal(s, day);
    var end = next ? C.addDays(next, -1) : day;
    if (end < s.start) end = s.start;
    updateSub(id, function (x) { x.endDate = end; });
    toast(L.t('cancelledToast', { name: s.name, date: L.date(end) }), L.t('undo'), function () {
      updateSub(id, function (x) { delete x.endDate; });
    });
  }

  function loadSample() {
    var b = store.settings.base;
    var r = SAMPLE_RATE[b] || 1;
    var nice = function (usd) {
      var v = usd * r;
      if (v >= 1000) return Math.round(v / 50) * 50;
      if (v >= 100) return Math.round(v / 5) * 5;
      if (v >= 20) return Math.round(v);
      return Math.round(v * 100) / 100 - (v > 3 ? 0.01 : 0);
    };
    var day = today();
    var other = b === 'EUR' ? 'USD' : 'EUR';
    var mk = function (key, usd, cat, color, cycle, offset, extra) {
      var start = C.addDays(day, offset);
      return IO.sanitizeSub(Object.assign({
        id: IO.uid(), name: L.t('sample.' + key), amount: nice(usd), currency: b, cycle: cycle, start: start, category: cat,
        color: color, remindDays: 1
      }, extra || {}));
    };
    var M = { every: 1, unit: 'month' }, Y = { every: 1, unit: 'year' };
    store.subs = [
      mk('video', 15.49, 'streaming', '#e4572e', M, -27),
      mk('music', 10.99, 'music', '#29bf12', M, -12),
      mk('cloud', 2.99, 'cloud', '#0fa3b1', M, -29, { remindDays: 0 }),
      mk('gym', 39, 'fitness', '#f3a712', M, -20, { remindDays: 2 }),
      mk('phone', 25, 'phone', '#ff006e', M, -16),
      mk('internet', 45, 'internet', '#3a86ff', M, -5, { remindDays: 3 }),
      mk('news', 99, 'news', '#6c757d', Y, -300, { remindDays: 7 }),
      mk('insurance', 480, 'insurance', '#14213d', Y, -340, { remindDays: 14, notes: '' }),
      mk('course', 60, 'education', '#2a9d8f', { every: 3, unit: 'month' }, -70),
      mk('design', 12.99, 'software', '#8338ec', M, 3, { trial: true, remindDays: 0, currency: other, amount: Math.round(12.99 * (SAMPLE_RATE[other] || 1) * 100) / 100 })
    ].filter(Boolean);
    if (!(store.settings.rates[other] > 0)) {
      store.settings.rates[other] = Math.round(r / (SAMPLE_RATE[other] || 1) * 10000) / 10000;
    }
    save(); render();
  }

  /* ---------- settings ---------- */

  function renderSettings() {
    var s = store.settings;
    var used = {};
    store.subs.forEach(function (x) { if (x.currency !== s.base) used[x.currency] = true; });
    Object.keys(s.rates).forEach(function (c) { if (c !== s.base && used[c]) used[c] = true; });
    var curs = Object.keys(used).sort();
    var notifSupported = 'Notification' in window;
    var blocked = notifSupported && Notification.permission === 'denied';

    $('#settingsBody').innerHTML =
      '<section class="set-section"><h3>' + esc(L.t('theme')) + '</h3><div class="seg" role="group" aria-label="' + esc(L.t('theme')) + '">' +
      ['auto', 'light', 'dark'].map(function (t) {
        return '<button data-theme-set="' + t + '" aria-pressed="' + (s.theme === t) + '">' + esc(L.t('theme' + t.charAt(0).toUpperCase() + t.slice(1))) + '</button>';
      }).join('') + '</div></section>' +

      '<section class="set-section"><h3><label for="baseSelect">' + esc(L.t('baseCurrency')) + '</label></h3>' +
      '<select id="baseSelect" class="select-pill" style="justify-self:start">' + currencyOptions(s.base) + '</select>' +
      '<p class="hint" style="margin:0">' + esc(L.t('baseHint')) + '</p></section>' +

      '<section class="set-section" id="ratesSection"><h3>' + esc(L.t('rates')) + '</h3>' +
      (curs.length ? '<p class="hint" style="margin:0">' + esc(L.t('ratesHint', { base: s.base })) + '</p><div class="rate-list">' + curs.map(function (c) {
        var v = s.rates[c];
        return '<label class="rate-row"><span class="cur">1 ' + c + '</span><span class="eq">=</span><input type="number" min="0" step="any" inputmode="decimal" data-rate="' + c +
          '" value="' + (v > 0 ? v : '') + '" class="' + (v > 0 ? '' : 'missing') + '" aria-label="1 ' + c + ' = ? ' + esc(s.base) + '"><span class="base">' + esc(s.base) + '</span></label>';
      }).join('') + '</div>' : '<p class="hint" style="margin:0">' + esc(L.t('noRates')) + '</p>') + '</section>' +

      (notifSupported ? '<section class="set-section"><h3>' + esc(L.t('notifications')) + '</h3><div class="toggle-row"><label for="notifToggle">' + esc(L.t('notifLabel')) +
        '</label><span class="switch"><input type="checkbox" id="notifToggle"' + (s.notify && !blocked ? ' checked' : '') + (blocked ? ' disabled' : '') + '><span></span></span></div>' +
        (blocked ? '<p class="hint" style="margin:0">' + esc(L.t('notifBlocked')) + '</p>' : '') + '</section>' : '') +

      '<section class="set-section"><h3>' + esc(L.t('data')) + '</h3><div class="btn-grid">' +
      '<button class="btn" data-act="exportJson">' + icon('down') + esc(L.t('exportJson')) + '</button>' +
      '<button class="btn" data-act="importJson">' + icon('up') + esc(L.t('importJson')) + '</button>' +
      '<button class="btn" data-act="exportCsv">' + icon('down') + esc(L.t('exportCsv')) + '</button>' +
      '<button class="btn" data-act="exportIcs">' + icon('cal') + esc(L.t('exportIcs')) + '</button>' +
      '</div><p class="hint" style="margin:0">' + esc(L.t('icsHint')) + '</p>' +
      '<div class="btn-grid"><button class="btn" data-act="sample">' + esc(L.t('loadSample')) + '</button>' +
      '<button class="btn danger" data-act="erase">' + icon('x') + esc(L.t('erase')) + '</button></div></section>' +

      '<section class="set-section"><h3>' + esc(L.t('shortcuts')) + '</h3><p class="hint" style="margin:0;display:flex;flex-wrap:wrap;gap:10px">' +
      '<span><kbd>N</kbd> ' + esc(L.t('scAdd')) + '</span><span><kbd>/</kbd> ' + esc(L.t('scSearch')) + '</span><span><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> ' +
      esc(L.t('scViews')) + '</span><span><kbd>Esc</kbd> ' + esc(L.t('scClose')) + '</span></p><p class="hint" style="margin:0">' + icon('lock') + ' ' + esc(L.t('privacy')) + '</p></section>';
  }

  function openSettings(focusRates) {
    renderSettings();
    showDialog($('#settingsDialog'));
    if (focusRates) {
      var input = $('#ratesSection input.missing') || $('#ratesSection input');
      if (input) setTimeout(function () { input.focus(); input.scrollIntoView({ block: 'center' }); }, 40);
    }
  }

  function download(name, text, type) {
    var blob = new Blob([text], { type: type });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function exportIcs() {
    var text = IO.toICS(store.subs.filter(function (s) { return !s.paused && !(s.endDate && s.endDate < today()); }), {
      calendarName: L.t('icsCalendar'),
      title: function (s) { return L.t('icsTitle', { name: s.name, price: price(s) }); },
      description: function (s) { return L.t('icsDesc', { name: s.name, price: price(s), cycle: L.cycle(s.cycle) }); }
    });
    download('renewly.ics', text, 'text/calendar');
  }

  function importJson(file) {
    var reader = new FileReader();
    reader.onload = function () {
      var res;
      try { res = IO.fromBackup(String(reader.result), store.settings); }
      catch (e) { toast(L.t(e.code === 'newer' ? 'importNewer' : 'importInvalid')); return; }
      if (store.subs.length && !window.confirm(L.t('replaceConfirm', { n: store.subs.length }))) return;
      store.subs = res.subs;
      store.settings.base = res.settings.base;
      store.settings.rates = res.settings.rates;
      save();
      renderSettings(); render();
      toast(L.t('restored', { n: res.subs.length }) + (res.skipped ? ' ' + L.t('skipped', { n: res.skipped }) : ''));
    };
    reader.readAsText(file);
  }

  /* ---------- dialogs, toasts ---------- */

  function showDialog(d) {
    if (typeof d.showModal === 'function') { if (!d.open) d.showModal(); }
    else d.setAttribute('open', '');
  }
  function closeDialog(d) {
    if (typeof d.close === 'function') d.close(); else d.removeAttribute('open');
  }

  function toast(msg, actionLabel, action) {
    var wrap = $('#toasts');
    var el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = '<span>' + esc(msg) + '</span>' + (actionLabel ? '<button type="button">' + esc(actionLabel) + '</button>' : '');
    wrap.appendChild(el);
    var done = false;
    function hide() {
      if (done) return; done = true;
      el.classList.add('out');
      setTimeout(function () { el.remove(); }, 220);
    }
    if (actionLabel) el.querySelector('button').addEventListener('click', function () { hide(); action(); });
    setTimeout(hide, actionLabel ? 6500 : 3200);
    while (wrap.children.length > 3) wrap.firstChild.remove();
  }

  /* ---------- notifications ---------- */

  function maybeNotify() {
    var s = store.settings;
    if (!s.notify || !('Notification' in window) || Notification.permission !== 'granted') return;
    var day = today();
    if (s.lastNotified === day) return;
    var list = C.alerts(store.subs, day);
    if (!list.length) return;
    list.slice(0, 3).forEach(function (a) {
      var body = a.trial
        ? L.t('alertTrial', { name: a.sub.name, when: L.relDays(a.daysLeft), price: price(a.sub) })
        : L.t('alertRenew', { name: a.sub.name, when: L.relDays(a.daysLeft), price: price(a.sub) });
      try { new Notification('Renewly', { body: body, icon: 'icons/icon.svg', tag: 'renewly-' + a.sub.id + '-' + a.date }); } catch (e) { /* not allowed here */ }
    });
    s.lastNotified = day;
    save();
  }

  /* ---------- events ---------- */

  function setView(v) {
    ui.view = v; ui.menuOpen = null;
    render();
    try { history.replaceState(null, '', '#' + v); } catch (e) { /* file:// in some browsers */ }
  }

  function setLang(lang) {
    store.settings.lang = lang;
    L = I18N.make(lang);
    save();
    applyStaticText();
    render();
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    var tab = t.closest('[data-view]');
    if (tab && tab.classList.contains('tab')) { setView(tab.dataset.view); return; }
    var go = t.closest('[data-view-go]');
    if (go) { setView(go.dataset.viewGo); return; }

    var preset = t.closest('[data-preset]');
    if (preset) {
      var p = PRESETS[Number(preset.dataset.preset)];
      $('#f-name').value = p.name;
      $('#f-category').value = p.category;
      var sw = $('#swatches input[value="' + p.color + '"]'); if (sw) sw.checked = true;
      $('#f-unit').value = p.unit || 'month'; $('#f-every').value = 1; updateUnitOptions();
      updatePreview();
      $('#f-amount').focus();
      return;
    }

    var filter = t.closest('[data-filter]');
    if (filter) { ui.filter = filter.dataset.filter; renderSubs(); return; }

    var dayBtn = t.closest('[data-day]');
    if (dayBtn && !dayBtn.classList.contains('out')) { ui.calDay = dayBtn.dataset.day; renderCalendar(); var b = $('[data-day="' + ui.calDay + '"]'); if (b) b.focus(); return; }

    var themeSet = t.closest('[data-theme-set]');
    if (themeSet) { store.settings.theme = themeSet.dataset.themeSet; save(); applyTheme(); renderSettings(); return; }

    if (t.closest('[data-close]')) { closeDialog(t.closest('dialog')); return; }

    var act = t.closest('[data-act]');
    if (!act) {
      if (ui.menuOpen && !t.closest('.menu')) { ui.menuOpen = null; if (ui.view === 'subs') renderSubs(); }
      return;
    }
    var id = act.dataset.id;
    switch (act.dataset.act) {
      case 'add': openForm(null); break;
      case 'sample':
        if (store.subs.length && !window.confirm(L.t('sampleConfirm'))) return;
        loadSample(); closeDialog($('#settingsDialog')); break;
      case 'edit': ui.menuOpen = null; openForm(byId(id)); break;
      case 'menu':
        ui.menuOpen = ui.menuOpen === id ? null : id;
        renderSubs();
        if (ui.menuOpen) { var first = $('.menu button'); if (first) first.focus(); }
        break;
      case 'pause': ui.menuOpen = null; var ps = updateSub(id, function (x) { x.paused = true; }); if (ps) toast(L.t('pausedToast', { name: ps.name })); break;
      case 'resume': ui.menuOpen = null; var rs = updateSub(id, function (x) { x.paused = false; }); if (rs) toast(L.t('resumedToast', { name: rs.name })); break;
      case 'reactivate': ui.menuOpen = null; var ra = updateSub(id, function (x) { delete x.endDate; }); if (ra) toast(L.t('resumedToast', { name: ra.name })); break;
      case 'cancelPlan': ui.menuOpen = null; cancelPlan(id); break;
      case 'delete': ui.menuOpen = null; removeSub(id); break;
      case 'rates': openSettings(true); break;
      case 'calPrev': ui.cal.m--; if (ui.cal.m < 1) { ui.cal.m = 12; ui.cal.y--; } renderCalendar(); break;
      case 'calNext': ui.cal.m++; if (ui.cal.m > 12) { ui.cal.m = 1; ui.cal.y++; } renderCalendar(); break;
      case 'calToday': ui.cal = null; ui.calDay = null; renderCalendar(); break;
      case 'exportJson': download('renewly-backup-' + today() + '.json', IO.toBackup(store.subs, store.settings), 'application/json'); break;
      case 'importJson': $('#importFile').click(); break;
      case 'exportCsv': download('renewly-' + today() + '.csv', '﻿' + IO.toCSV(store.subs, store.settings, today()), 'text/csv'); break;
      case 'exportIcs': exportIcs(); break;
      case 'erase':
        if (!window.confirm(L.t('eraseConfirm'))) return;
        store.subs = []; store.settings.rates = {};
        save(); renderSettings(); render(); toast(L.t('erased'));
        break;
    }
  });

  $('#addBtn').addEventListener('click', function () { openForm(null); });
  $('#fab').addEventListener('click', function () { openForm(null); });
  $('#settingsBtn').addEventListener('click', function () { openSettings(false); });
  $('#themeBtn').addEventListener('click', function () {
    store.settings.theme = isDark() ? 'light' : 'dark';
    save(); applyTheme();
  });
  $('#langSelect').addEventListener('change', function (e) { setLang(e.target.value); });

  $('#subForm').addEventListener('submit', submitForm);
  $('#subForm').addEventListener('input', function (e) {
    if (e.target.id === 'f-every') updateUnitOptions();
    if (e.target.closest('.field.invalid')) showErrors(readForm().errors);
    updatePreview();
  });
  $('#subForm').addEventListener('change', updatePreview);
  $('#deleteInForm').addEventListener('click', function () {
    var id = ui.editing;
    closeDialog($('#subDialog'));
    if (id) removeSub(id);
  });

  document.addEventListener('input', function (e) {
    if (e.target.id === 'searchInput') {
      ui.query = e.target.value;
      var pos = e.target.selectionStart;
      renderSubs();
      var inp = $('#searchInput'); inp.focus(); try { inp.setSelectionRange(pos, pos); } catch (err) { /* type=search */ }
    }
    if (e.target.dataset && e.target.dataset.rate) {
      var c = e.target.dataset.rate, v = Number(e.target.value.replace(',', '.'));
      if (v > 0 && isFinite(v)) { store.settings.rates[c] = v; e.target.classList.remove('missing'); }
      else { delete store.settings.rates[c]; e.target.classList.add('missing'); }
      save(); render();
    }
  });

  document.addEventListener('change', function (e) {
    if (e.target.id === 'sortSelect') { ui.sort = e.target.value; renderSubs(); }
    if (e.target.id === 'baseSelect') {
      var old = store.settings.base, nb = e.target.value, r = store.settings.rates;
      // Re-express the known rates in the new main currency when we can.
      if (r[nb] > 0) {
        var k = r[nb], next = {};
        Object.keys(r).forEach(function (c) { if (c !== nb) next[c] = Math.round(r[c] / k * 1e6) / 1e6; });
        next[old] = Math.round(1 / k * 1e6) / 1e6;
        store.settings.rates = next;
      }
      store.settings.base = nb;
      $('#f-currency').innerHTML = currencyOptions(nb);
      save(); renderSettings(); render();
    }
    if (e.target.id === 'notifToggle') {
      var on = e.target.checked;
      if (on && Notification.permission !== 'granted') {
        Notification.requestPermission().then(function (p) {
          store.settings.notify = p === 'granted';
          save(); renderSettings();
          if (p === 'granted') { store.settings.lastNotified = ''; maybeNotify(); }
        });
      } else { store.settings.notify = on; save(); }
    }
    if (e.target.id === 'importFile' && e.target.files[0]) { importJson(e.target.files[0]); e.target.value = ''; }
  });

  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;
    var dialogOpen = $$('dialog[open]').length > 0;
    if (e.key === 'Escape' && ui.menuOpen) { var id = ui.menuOpen; ui.menuOpen = null; renderSubs(); var b = $('.menu-btn[data-id="' + id + '"]'); if (b) b.focus(); return; }
    if (typing || dialogOpen || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'n' || e.key === 'N') { e.preventDefault(); openForm(null); }
    else if (e.key === '/') { e.preventDefault(); if (ui.view !== 'subs') setView('subs'); var s = $('#searchInput'); if (s) s.focus(); }
    else if (e.key === '1') setView('overview');
    else if (e.key === '2') setView('subs');
    else if (e.key === '3') setView('calendar');
    else if (ui.view === 'calendar' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.target.closest('.cal-day')) {
      var forward = (e.key === 'ArrowRight') !== (L.dir === 'rtl');
      $('[data-act="' + (forward ? 'calNext' : 'calPrev') + '"]').click();
    }
  });

  // Keep the theme icon right when the system theme changes.
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    if (mq.addEventListener) mq.addEventListener('change', updateThemeButton);
  }

  // A new day while the tab is open: refresh relative dates.
  var lastDay = today();
  setInterval(function () { if (today() !== lastDay) { lastDay = today(); render(); } }, 60000);

  /* ---------- start ---------- */

  var hashView = (location.hash || '').slice(1);
  if (['overview', 'subs', 'calendar'].indexOf(hashView) >= 0) ui.view = hashView;
  applyTheme();
  applyStaticText();
  render();
  maybeNotify();

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      if (hadController) return;
      var w = reg.installing;
      if (w) w.addEventListener('statechange', function () { if (w.state === 'activated') toast(L.t('offlineReady')); });
    }).catch(function () { /* offline support is a bonus */ });
  }

  window.Renewly = { store: store, ui: ui, render: render, setLang: setLang, loadSample: loadSample };
})();
