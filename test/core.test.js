'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');

const sub = (o) => Object.assign({
  id: 'x', name: 'Plan', amount: 10, currency: 'USD',
  cycle: { every: 1, unit: 'month' }, start: '2026-01-15', category: 'other', remindDays: 0
}, o);

const usd = { base: 'USD', rates: { EUR: 1.1, DZD: 0.0074 } };

test('date helpers', () => {
  assert.equal(C.isValidDate('2028-02-29'), true);
  assert.equal(C.isValidDate('2027-02-29'), false);
  assert.equal(C.isValidDate('2026-13-01'), false);
  assert.equal(C.isValidDate('26-01-01'), false);
  assert.equal(C.isValidDate(null), false);
  assert.equal(C.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(C.diffDays('2026-03-01', '2026-03-31'), 30);
  assert.equal(C.fromDay(C.toDay('2026-07-04')), '2026-07-04');
  assert.equal(C.todayISO(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
});

test('addMonths keeps the day or uses the last day of the month', () => {
  assert.equal(C.addMonths('2026-01-31', 1), '2026-02-28');
  assert.equal(C.addMonths('2028-01-31', 1), '2028-02-29');
  assert.equal(C.addMonths('2026-01-31', 2), '2026-03-31');
  assert.equal(C.addMonths('2026-11-30', 3), '2027-02-28');
  assert.equal(C.addMonths('2026-03-15', -3), '2025-12-15');
});

test('monthly plan on the 31st comes back on the 31st', () => {
  const s = sub({ start: '2026-01-31' });
  assert.deepEqual([0, 1, 2, 3].map((k) => C.occurrence(s, k)),
    ['2026-01-31', '2026-02-28', '2026-03-31', '2026-04-30']);
  assert.equal(C.nextRenewal(s, '2026-03-01'), '2026-03-31');
  assert.equal(C.nextRenewal(s, '2026-02-28'), '2026-02-28');
});

test('next renewal for every unit', () => {
  assert.equal(C.nextRenewal(sub({ start: '2026-01-15' }), '2026-12-16'), '2027-01-15');
  assert.equal(C.nextRenewal(sub({ start: '2026-01-15' }), '2026-12-15'), '2026-12-15');
  assert.equal(C.nextRenewal(sub({ start: '2026-12-20' }), '2026-12-16'), '2026-12-20');
  assert.equal(C.nextRenewal(sub({ cycle: { every: 1, unit: 'week' }, start: '2026-12-01' }), '2026-12-16'), '2026-12-22');
  assert.equal(C.nextRenewal(sub({ cycle: { every: 2, unit: 'week' }, start: '2026-12-01' }), '2026-12-16'), '2026-12-29');
  assert.equal(C.nextRenewal(sub({ cycle: { every: 10, unit: 'day' }, start: '2026-12-01' }), '2026-12-16'), '2026-12-21');
  assert.equal(C.nextRenewal(sub({ cycle: { every: 3, unit: 'month' }, start: '2026-02-10' }), '2026-12-16'), '2027-02-10');
  assert.equal(C.nextRenewal(sub({ cycle: { every: 1, unit: 'year' }, start: '2024-02-29' }), '2026-12-16'), '2027-02-28');
  assert.equal(C.nextRenewal(sub({ cycle: { every: 1, unit: 'year' }, start: '2024-02-29' }), '2027-03-01'), '2028-02-29');
});

test('paused and ended plans have no next renewal', () => {
  assert.equal(C.nextRenewal(sub({ paused: true }), '2026-12-16'), null);
  assert.equal(C.nextRenewal(sub({ endDate: '2026-12-10' }), '2026-12-16'), null);
  assert.equal(C.nextRenewal(sub({ endDate: '2027-01-15' }), '2026-12-16'), '2027-01-15');
});

test('cycle progress', () => {
  const s = sub({ start: '2026-11-01', cycle: { every: 10, unit: 'day' } });
  assert.equal(C.previousRenewal(s, '2026-11-06'), '2026-11-01');
  assert.equal(C.cycleProgress(s, '2026-11-06'), 0.5);
  assert.equal(C.cycleProgress(s, '2026-11-11'), 1);
  assert.equal(C.cycleProgress(sub({ start: '2027-01-01' }), '2026-12-16'), 0);
});

test('charges between two dates', () => {
  const s = sub({ cycle: { every: 1, unit: 'week' }, start: '2026-12-01' });
  assert.deepEqual(C.chargesBetween(s, '2026-12-01', '2026-12-22'),
    ['2026-12-01', '2026-12-08', '2026-12-15', '2026-12-22']);
  assert.deepEqual(C.chargesBetween(sub({ endDate: '2026-03-01' }), '2026-01-01', '2026-12-31'),
    ['2026-01-15', '2026-02-15']);
  assert.deepEqual(C.chargesBetween(s, '2026-12-10', '2026-12-01'), []);
});

test('costs are normalised to a month and converted', () => {
  assert.equal(C.monthlyAmount(sub({ amount: 120, cycle: { every: 1, unit: 'year' } })), 10);
  assert.equal(C.monthlyAmount(sub({ amount: 30, cycle: { every: 3, unit: 'month' } })), 10);
  assert.ok(Math.abs(C.monthlyAmount(sub({ amount: 7, cycle: { every: 1, unit: 'week' } })) - 30.436875) < 1e-9);
  assert.equal(C.convert(10, 'EUR', usd), 11);
  assert.equal(C.convert(10, 'USD', usd), 10);
  assert.equal(C.convert(10, 'GBP', usd), null);
  assert.equal(C.monthlyCost(sub({ amount: 10, currency: 'GBP' }), usd), null);
});

test('totals, upcoming and categories', () => {
  const subs = [
    sub({ id: 'a', name: 'Video', amount: 15, category: 'streaming', start: '2026-01-20' }),
    sub({ id: 'b', name: 'Cloud', amount: 120, currency: 'EUR', category: 'cloud', cycle: { every: 1, unit: 'year' }, start: '2026-03-01' }),
    sub({ id: 'c', name: 'Old', amount: 50, endDate: '2026-06-01' }),
    sub({ id: 'd', name: 'Pause', amount: 50, paused: true }),
    sub({ id: 'e', name: 'Pounds', amount: 5, currency: 'GBP', start: '2026-01-17' })
  ];
  const t = C.totals(subs, usd, '2026-12-16');
  assert.equal(t.count, 3);
  assert.equal(t.monthly, 26); // 15 + 120*1.1/12
  assert.equal(t.yearly, 312);
  assert.equal(t.next30, 15); // Video on Dec 20, Cloud not until March
  assert.deepEqual(t.missingRates, ['GBP']);

  const up = C.upcoming(subs, '2026-12-16', 7);
  assert.deepEqual(up.map((u) => [u.sub.id, u.daysLeft]), [['e', 1], ['a', 4]]);

  const cats = C.byCategory(subs, usd, '2026-12-16');
  assert.deepEqual(cats.map((c) => c.category), ['streaming', 'cloud']);
  assert.ok(Math.abs(cats[0].share - 15 / 26) < 1e-9);
});

test('alerts honour the reminder window and flag trials', () => {
  const subs = [
    sub({ id: 'r', start: '2026-01-18', remindDays: 3 }),
    sub({ id: 'n', start: '2026-01-18', remindDays: 1 }),
    sub({ id: 't', start: '2026-12-18', trial: true, remindDays: 0 }),
    sub({ id: 't2', start: '2026-11-18', trial: true, remindDays: 0 })
  ];
  const a = C.alerts(subs, '2026-12-16');
  assert.deepEqual(a.map((x) => [x.sub.id, x.trial]), [['r', false], ['t', true]]);
});

test('month calendar groups charges by day', () => {
  const subs = [
    sub({ id: 'a', amount: 10, start: '2026-01-31' }),
    sub({ id: 'b', amount: 4, cycle: { every: 1, unit: 'week' }, start: '2026-02-02' })
  ];
  const cal = C.monthCalendar(subs, usd, 2026, 2);
  assert.equal(cal.to, '2026-02-28');
  assert.deepEqual(Object.keys(cal.days).sort(), ['2026-02-02', '2026-02-09', '2026-02-16', '2026-02-23', '2026-02-28']);
  assert.equal(cal.total, 26);
});
