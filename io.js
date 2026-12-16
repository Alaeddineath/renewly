/* Renewly import and export: JSON backup, CSV and calendar (.ics) files.
 * Pure functions, no DOM.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./core.js'));
  else root.RenewlyIO = factory(root.RenewlyCore);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';

  var FORMAT = 'renewly-backup';
  var VERSION = 1;
  var PALETTE = ['#e4572e', '#f3a712', '#29bf12', '#0fa3b1', '#3a86ff', '#8338ec', '#ff006e', '#6c757d', '#14213d', '#2a9d8f'];

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function str(v, max) {
    return typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max) : '';
  }

  /* Clean one subscription from untrusted input. Returns null when it can't be used. */
  function sanitizeSub(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var name = str(raw.name, 80);
    var amount = Number(raw.amount);
    var currency = str(raw.currency, 3).toUpperCase();
    var cyc = raw.cycle || {};
    var unit = C.UNITS.indexOf(cyc.unit) >= 0 ? cyc.unit : null;
    var every = Math.round(Number(cyc.every));
    if (!name || !isFinite(amount) || amount < 0 || amount > 1e9) return null;
    if (!/^[A-Z]{3}$/.test(currency) || !unit || !(every >= 1 && every <= 366)) return null;
    if (!C.isValidDate(raw.start)) return null;
    var sub = {
      id: str(raw.id, 40) || uid(),
      name: name,
      amount: Math.round(amount * 100) / 100,
      currency: currency,
      cycle: { every: every, unit: unit },
      start: raw.start,
      category: C.CATEGORIES.indexOf(raw.category) >= 0 ? raw.category : 'other',
      color: /^#[0-9a-fA-F]{6}$/.test(raw.color) ? raw.color.toLowerCase() : PALETTE[0],
      remindDays: Math.min(30, Math.max(0, Math.round(Number(raw.remindDays)) || 0)),
      trial: raw.trial === true,
      paused: raw.paused === true,
      notes: str(raw.notes, 500)
    };
    if (C.isValidDate(raw.endDate) && raw.endDate >= sub.start) sub.endDate = raw.endDate;
    return sub;
  }

  function sanitizeSettings(raw, fallback) {
    var out = { base: fallback.base, rates: {} };
    if (raw && typeof raw === 'object') {
      var b = str(raw.base, 3).toUpperCase();
      if (/^[A-Z]{3}$/.test(b)) out.base = b;
      var r = raw.rates;
      if (r && typeof r === 'object') {
        Object.keys(r).forEach(function (k) {
          var v = Number(r[k]);
          if (/^[A-Z]{3}$/.test(k) && isFinite(v) && v > 0 && v < 1e9) out.rates[k] = v;
        });
      }
    }
    return out;
  }

  function toBackup(subs, settings, now) {
    return JSON.stringify({
      format: FORMAT,
      version: VERSION,
      exportedAt: (now || new Date()).toISOString(),
      settings: { base: settings.base, rates: settings.rates },
      subscriptions: subs
    }, null, 2);
  }

  /* Read a backup. Throws an Error with code 'invalid' for anything that isn't one. */
  function fromBackup(text, fallbackSettings) {
    var data;
    try { data = JSON.parse(text); } catch (e) { throw codeError('invalid'); }
    if (!data || data.format !== FORMAT || !Array.isArray(data.subscriptions)) throw codeError('invalid');
    if (data.version > VERSION) throw codeError('newer');
    var seen = {}, subs = [], skipped = 0;
    data.subscriptions.forEach(function (raw) {
      var s = sanitizeSub(raw);
      if (!s) { skipped++; return; }
      if (seen[s.id]) s.id = uid();
      seen[s.id] = true;
      subs.push(s);
    });
    return { subs: subs, settings: sanitizeSettings(data.settings, fallbackSettings), skipped: skipped };
  }

  function codeError(code) { var e = new Error(code); e.code = code; return e; }

  /* ---------- CSV ---------- */

  function csvCell(v) {
    var s = v === undefined || v === null ? '' : String(v);
    // Keep spreadsheets from running a cell as a formula.
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return /[",\n\r;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function toCSV(subs, settings, today) {
    var head = ['name', 'amount', 'currency', 'every', 'unit', 'category', 'first_charge', 'next_charge',
      'monthly_' + settings.base, 'yearly_' + settings.base, 'status', 'notes'];
    var rows = subs.map(function (s) {
      var m = C.monthlyCost(s, settings);
      var status = s.paused ? 'paused' : (s.endDate && s.endDate < today ? 'ended' : (s.endDate ? 'cancelling' : 'active'));
      return [s.name, s.amount.toFixed(2), s.currency, s.cycle.every, s.cycle.unit, s.category, s.start,
        C.nextRenewal(s, today) || '', m === null ? '' : m.toFixed(2), m === null ? '' : (m * 12).toFixed(2),
        status, s.notes || ''];
    });
    return [head].concat(rows).map(function (r) { return r.map(csvCell).join(','); }).join('\r\n') + '\r\n';
  }

  /* ---------- iCalendar ---------- */

  function icsText(s) {
    return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  }

  // Fold lines longer than 75 octets (RFC 5545 3.1).
  function fold(line) {
    var bytes = new TextEncoder().encode(line);
    if (bytes.length <= 75) return line;
    var out = [], cur = '', curLen = 0, limit = 75;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      var code = line.charCodeAt(i);
      if (code >= 0xd800 && code <= 0xdbff && i + 1 < line.length) { ch += line[++i]; }
      var len = new TextEncoder().encode(ch).length;
      if (curLen + len > limit) { out.push(cur); cur = ' '; curLen = 1; limit = 75; }
      cur += ch; curLen += len;
    }
    out.push(cur);
    return out.join('\r\n');
  }

  /* The recurrence rule. Long months are handled with BYSETPOS so a plan
   * billed on the 31st lands on the last day of shorter months, as in the app. */
  function rrule(sub) {
    var c = sub.cycle;
    var day = Number(sub.start.slice(8, 10));
    var month = Number(sub.start.slice(5, 7));
    var parts;
    if (c.unit === 'day') parts = ['FREQ=DAILY', 'INTERVAL=' + c.every];
    else if (c.unit === 'week') parts = ['FREQ=WEEKLY', 'INTERVAL=' + c.every];
    else if (c.unit === 'month') {
      parts = ['FREQ=MONTHLY', 'INTERVAL=' + c.every];
      if (day > 28) {
        var list = [];
        for (var d = 28; d <= day; d++) list.push(d);
        parts.push('BYMONTHDAY=' + list.join(','), 'BYSETPOS=-1');
      }
    } else {
      parts = ['FREQ=YEARLY', 'INTERVAL=' + c.every];
      if (month === 2 && day === 29) parts.push('BYMONTH=2', 'BYMONTHDAY=28,29', 'BYSETPOS=-1');
    }
    if (sub.endDate) parts.push('UNTIL=' + sub.endDate.replace(/-/g, ''));
    return parts.join(';');
  }

  function stamp(now) {
    return now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  }

  /* opts.title(sub) and opts.description(sub) give the event's words in the user's language. */
  function toICS(subs, opts) {
    var now = opts.now || new Date();
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Renewly//Subscriptions//EN', 'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH', 'X-WR-CALNAME:' + icsText(opts.calendarName || 'Renewly')];
    subs.forEach(function (s) {
      if (s.paused) return;
      var start = s.start.replace(/-/g, '');
      lines.push('BEGIN:VEVENT',
        'UID:' + s.id + '@renewly.app',
        'DTSTAMP:' + stamp(now),
        'DTSTART;VALUE=DATE:' + start,
        'DTEND;VALUE=DATE:' + C.addDays(s.start, 1).replace(/-/g, ''),
        'RRULE:' + rrule(s),
        'SUMMARY:' + icsText(opts.title(s)),
        'DESCRIPTION:' + icsText(opts.description(s)),
        'TRANSP:TRANSPARENT');
      if (s.remindDays > 0) {
        lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsText(opts.title(s)),
          'TRIGGER:-P' + s.remindDays + 'D', 'END:VALARM');
      }
      lines.push('END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.map(fold).join('\r\n') + '\r\n';
  }

  return {
    PALETTE: PALETTE, uid: uid, sanitizeSub: sanitizeSub, sanitizeSettings: sanitizeSettings,
    toBackup: toBackup, fromBackup: fromBackup, toCSV: toCSV, toICS: toICS, rrule: rrule, fold: fold
  };
});
