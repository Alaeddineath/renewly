/* Renewly core: date maths, costs and totals.
 * Pure functions, no DOM. Works in the browser (window.RenewlyCore) and in Node (require).
 *
 * Dates are plain "YYYY-MM-DD" strings and are handled as whole days in UTC,
 * so a renewal never moves because of time zones or daylight saving.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RenewlyCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DAY_MS = 86400000;
  var UNITS = ['day', 'week', 'month', 'year'];
  var DAYS_PER_YEAR = 365.2425;

  var CATEGORIES = [
    'streaming', 'music', 'software', 'cloud', 'gaming', 'news',
    'fitness', 'education', 'phone', 'internet', 'utilities',
    'housing', 'insurance', 'transport', 'other'
  ];

  var CURRENCIES = [
    'USD', 'EUR', 'GBP', 'DZD', 'MAD', 'TND', 'EGP', 'SAR', 'AED',
    'QAR', 'TRY', 'CAD', 'CHF', 'JPY', 'CNY', 'INR', 'BRL', 'AUD'
  ];

  /* ---------- days ---------- */

  function isValidDate(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var p = s.split('-').map(Number);
    if (p[0] < 1900 || p[0] > 2999 || p[1] < 1 || p[1] > 12) return false;
    return p[2] >= 1 && p[2] <= daysInMonth(p[0], p[1]);
  }

  function daysInMonth(y, m) { // m: 1..12
    return new Date(Date.UTC(y, m, 0)).getUTCDate();
  }

  function toDay(s) { // "YYYY-MM-DD" -> whole days since 1970-01-01
    var p = s.split('-').map(Number);
    return Math.round(Date.UTC(p[0], p[1] - 1, p[2]) / DAY_MS);
  }

  function fromDay(n) {
    var d = new Date(n * DAY_MS);
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function todayISO(now) {
    var d = now || new Date();
    // The user's own calendar day, not UTC's.
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function addDays(s, n) { return fromDay(toDay(s) + n); }

  function diffDays(a, b) { return toDay(b) - toDay(a); } // b - a

  /* Add months, keeping the original day when the month has it, else the
   * month's last day. Always counted from the anchor, so a plan that starts
   * on the 31st comes back on the 31st after a short month. */
  function addMonths(s, months) {
    var p = s.split('-').map(Number);
    var idx = p[0] * 12 + (p[1] - 1) + months;
    var y = Math.floor(idx / 12);
    var m = idx - y * 12 + 1;
    var d = Math.min(p[2], daysInMonth(y, m));
    return y + '-' + pad(m) + '-' + pad(d);
  }

  /* ---------- renewals ---------- */

  function stepMonths(cycle) {
    if (cycle.unit === 'month') return cycle.every;
    if (cycle.unit === 'year') return cycle.every * 12;
    return 0;
  }

  function stepDays(cycle) {
    if (cycle.unit === 'day') return cycle.every;
    if (cycle.unit === 'week') return cycle.every * 7;
    return 0;
  }

  /* The k-th charge date (k = 0 is the first charge). */
  function occurrence(sub, k) {
    var sd = stepDays(sub.cycle);
    if (sd) return addDays(sub.start, k * sd);
    return addMonths(sub.start, k * stepMonths(sub.cycle));
  }

  /* Index of the first charge on or after `day` (may be 0). */
  function firstIndexOnOrAfter(sub, day) {
    if (day <= sub.start) return 0;
    var sd = stepDays(sub.cycle);
    if (sd) return Math.ceil(diffDays(sub.start, day) / sd);
    var sm = stepMonths(sub.cycle);
    var a = sub.start.split('-').map(Number);
    var b = day.split('-').map(Number);
    var monthsBetween = (b[0] - a[0]) * 12 + (b[1] - a[1]);
    var k = Math.max(0, Math.floor(monthsBetween / sm) - 1);
    while (occurrence(sub, k) < day) k++;
    return k;
  }

  function isActiveOn(sub, day) {
    if (sub.paused) return false;
    if (sub.endDate && day > sub.endDate) return false;
    return true;
  }

  /* Next charge on or after `today`, or null if the plan has ended or is paused. */
  function nextRenewal(sub, today) {
    if (sub.paused) return null;
    var d = occurrence(sub, firstIndexOnOrAfter(sub, today));
    if (sub.endDate && d > sub.endDate) return null;
    return d;
  }

  /* The charge before the next one (for "how far into this cycle"). */
  function previousRenewal(sub, today) {
    var k = firstIndexOnOrAfter(sub, today);
    if (occurrence(sub, k) === today) return today;
    return k > 0 ? occurrence(sub, k - 1) : null;
  }

  /* Share of the current cycle already used, 0..1. */
  function cycleProgress(sub, today) {
    var next = nextRenewal(sub, today);
    var prev = previousRenewal(sub, today);
    if (!next || !prev) return 0;
    if (next === prev) return 1;
    var total = diffDays(prev, next);
    return total > 0 ? Math.min(1, Math.max(0, diffDays(prev, today) / total)) : 0;
  }

  /* Every charge date from `from` to `to`, both included. */
  function chargesBetween(sub, from, to) {
    var out = [];
    if (sub.paused || to < from) return out;
    var k = firstIndexOnOrAfter(sub, from);
    for (var guard = 0; guard < 4000; guard++) {
      var d = occurrence(sub, k++);
      if (d > to) break;
      if (sub.endDate && d > sub.endDate) break;
      out.push(d);
    }
    return out;
  }

  /* ---------- money ---------- */

  /* Convert to the base currency. rates[X] = how many base units one X is worth.
   * Returns null when a rate is missing, so the UI can ask for it. */
  function convert(amount, currency, settings) {
    if (currency === settings.base) return amount;
    var r = settings.rates && settings.rates[currency];
    if (!(r > 0)) return null;
    return amount * r;
  }

  function perYearFactor(cycle) {
    switch (cycle.unit) {
      case 'day': return DAYS_PER_YEAR / cycle.every;
      case 'week': return DAYS_PER_YEAR / 7 / cycle.every;
      case 'month': return 12 / cycle.every;
      case 'year': return 1 / cycle.every;
    }
    return 0;
  }

  /* Average cost per month in the sub's own currency. */
  function monthlyAmount(sub) {
    return sub.amount * perYearFactor(sub.cycle) / 12;
  }

  function monthlyCost(sub, settings) {
    var v = convert(sub.amount, sub.currency, settings);
    return v === null ? null : v * perYearFactor(sub.cycle) / 12;
  }

  function round2(x) { return Math.round(x * 100) / 100; }

  /* Totals for active plans, in the base currency. */
  function totals(subs, settings, today) {
    var monthly = 0, count = 0, missing = {};
    subs.forEach(function (s) {
      if (!isActiveOn(s, today)) return;
      count++;
      var m = monthlyCost(s, settings);
      if (m === null) missing[s.currency] = true;
      else monthly += m;
    });
    var next30 = spendBetween(subs, settings, today, addDays(today, 29));
    return {
      monthly: round2(monthly),
      yearly: round2(monthly * 12),
      daily: round2(monthly * 12 / DAYS_PER_YEAR),
      next30: next30.total,
      count: count,
      missingRates: Object.keys(missing).concat(next30.missing.filter(function (c) { return !missing[c]; })).sort()
    };
  }

  /* Real charges that fall between two dates (not an average). */
  function spendBetween(subs, settings, from, to) {
    var total = 0, missing = {}, items = [];
    subs.forEach(function (s) {
      chargesBetween(s, from, to).forEach(function (d) {
        var v = convert(s.amount, s.currency, settings);
        items.push({ sub: s, date: d, base: v });
        if (v === null) missing[s.currency] = true; else total += v;
      });
    });
    items.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.sub.name.localeCompare(b.sub.name); });
    return { total: round2(total), items: items, missing: Object.keys(missing) };
  }

  /* Next charges within `days` days, soonest first. */
  function upcoming(subs, today, days) {
    var end = addDays(today, days);
    var out = [];
    subs.forEach(function (s) {
      var d = nextRenewal(s, today);
      if (d && d <= end) out.push({ sub: s, date: d, daysLeft: diffDays(today, d) });
    });
    out.sort(function (a, b) { return a.daysLeft - b.daysLeft || a.sub.name.localeCompare(b.sub.name); });
    return out;
  }

  /* Plans to warn about now: renewal within the plan's own reminder window,
   * with free trials (first charge still ahead) flagged. */
  function alerts(subs, today) {
    var out = [];
    subs.forEach(function (s) {
      var d = nextRenewal(s, today);
      if (!d) return;
      var left = diffDays(today, d);
      var trialEnding = !!s.trial && d === s.start;
      var windowDays = Math.max(s.remindDays || 0, trialEnding ? 3 : 0);
      if (left <= windowDays) out.push({ sub: s, date: d, daysLeft: left, trial: trialEnding });
    });
    out.sort(function (a, b) { return a.daysLeft - b.daysLeft; });
    return out;
  }

  /* Monthly cost per category, biggest first. */
  function byCategory(subs, settings, today) {
    var map = {};
    subs.forEach(function (s) {
      if (!isActiveOn(s, today)) return;
      var m = monthlyCost(s, settings);
      if (m === null) return;
      var c = CATEGORIES.indexOf(s.category) >= 0 ? s.category : 'other';
      map[c] = (map[c] || 0) + m;
    });
    var total = 0;
    Object.keys(map).forEach(function (k) { total += map[k]; });
    return Object.keys(map).map(function (k) {
      return { category: k, monthly: round2(map[k]), share: total ? map[k] / total : 0 };
    }).sort(function (a, b) { return b.monthly - a.monthly; });
  }

  /* Charges per day for one calendar month: { "YYYY-MM-DD": [{sub, base}] } */
  function monthCalendar(subs, settings, year, month) {
    var from = year + '-' + pad(month) + '-01';
    var to = year + '-' + pad(month) + '-' + pad(daysInMonth(year, month));
    var res = spendBetween(subs, settings, from, to);
    var days = {};
    res.items.forEach(function (it) { (days[it.date] = days[it.date] || []).push(it); });
    return { from: from, to: to, days: days, total: res.total, missing: res.missing };
  }

  return {
    UNITS: UNITS, CATEGORIES: CATEGORIES, CURRENCIES: CURRENCIES,
    isValidDate: isValidDate, daysInMonth: daysInMonth, toDay: toDay, fromDay: fromDay,
    todayISO: todayISO, addDays: addDays, diffDays: diffDays, addMonths: addMonths,
    occurrence: occurrence, nextRenewal: nextRenewal, previousRenewal: previousRenewal,
    cycleProgress: cycleProgress, chargesBetween: chargesBetween, isActiveOn: isActiveOn,
    convert: convert, perYearFactor: perYearFactor, monthlyAmount: monthlyAmount,
    monthlyCost: monthlyCost, totals: totals, spendBetween: spendBetween,
    upcoming: upcoming, alerts: alerts, byCategory: byCategory, monthCalendar: monthCalendar
  };
});
