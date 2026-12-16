'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const IO = require('../io.js');

const good = {
  id: 'abc', name: 'Music', amount: 4.99, currency: 'eur', cycle: { every: 1, unit: 'month' },
  start: '2026-01-31', category: 'music', color: '#FF006E', remindDays: 2, notes: 'family plan'
};

test('sanitizeSub keeps good data and cleans the rest', () => {
  const s = IO.sanitizeSub(good);
  assert.equal(s.currency, 'EUR');
  assert.equal(s.color, '#ff006e');
  assert.equal(s.trial, false);
  assert.equal(IO.sanitizeSub(Object.assign({}, good, { category: 'nope', color: 'red' })).category, 'other');
  assert.equal(IO.sanitizeSub(Object.assign({}, good, { remindDays: 99 })).remindDays, 30);
  assert.equal(IO.sanitizeSub(Object.assign({}, good, { name: '  <b>x</b>\u0007 ' })).name, '<b>x</b>');
  assert.equal(IO.sanitizeSub(Object.assign({}, good, { endDate: '2025-01-01' })).endDate, undefined);
});

test('sanitizeSub rejects unusable records', () => {
  for (const bad of [null, 'x', {}, Object.assign({}, good, { name: '' }), Object.assign({}, good, { amount: -1 }),
    Object.assign({}, good, { amount: 'abc' }), Object.assign({}, good, { currency: 'EU' }),
    Object.assign({}, good, { cycle: { every: 0, unit: 'month' } }), Object.assign({}, good, { cycle: { every: 1, unit: 'hour' } }),
    Object.assign({}, good, { start: '2026-02-30' })]) {
    assert.equal(IO.sanitizeSub(bad), null);
  }
});

test('backup round trip', () => {
  const s = IO.sanitizeSub(good);
  const text = IO.toBackup([s], { base: 'DZD', rates: { EUR: 150 } }, new Date('2026-12-16T10:00:00Z'));
  const back = IO.fromBackup(text, { base: 'USD', rates: {} });
  assert.deepEqual(back.subs, [s]);
  assert.deepEqual(back.settings, { base: 'DZD', rates: { EUR: 150 } });
  assert.equal(back.skipped, 0);
});

test('backup import skips bad rows, fixes duplicate ids and refuses other files', () => {
  const text = JSON.stringify({ format: 'renewly-backup', version: 1, settings: { base: '??', rates: { EUR: -3, USD: 'x', GBP: 1.3 } },
    subscriptions: [good, good, { name: 'broken' }] });
  const back = IO.fromBackup(text, { base: 'USD', rates: {} });
  assert.equal(back.subs.length, 2);
  assert.notEqual(back.subs[0].id, back.subs[1].id);
  assert.equal(back.skipped, 1);
  assert.deepEqual(back.settings, { base: 'USD', rates: { GBP: 1.3 } });
  assert.throws(() => IO.fromBackup('not json', {}), { code: 'invalid' });
  assert.throws(() => IO.fromBackup('{"a":1}', {}), { code: 'invalid' });
  assert.throws(() => IO.fromBackup('{"format":"renewly-backup","version":9,"subscriptions":[]}', {}), { code: 'newer' });
});

test('CSV escapes quotes, separators and formulas', () => {
  const s = IO.sanitizeSub(Object.assign({}, good, { name: '=HYPERLINK("x")', notes: 'a, "b"' }));
  const csv = IO.toCSV([s], { base: 'EUR', rates: {} }, '2026-12-16');
  const lines = csv.trim().split('\r\n');
  assert.equal(lines[0].split(',')[8], 'monthly_EUR');
  assert.ok(lines[1].startsWith('"\'=HYPERLINK(""x"")",4.99,EUR,1,month,music,2026-01-31,2026-12-31,4.99,59.88,active,"a, ""b"""'));
});

test('rrule matches the app for long months and leap days', () => {
  const base = IO.sanitizeSub(good);
  assert.equal(IO.rrule(base), 'FREQ=MONTHLY;INTERVAL=1;BYMONTHDAY=28,29,30,31;BYSETPOS=-1');
  assert.equal(IO.rrule(Object.assign({}, base, { start: '2026-01-30' })), 'FREQ=MONTHLY;INTERVAL=1;BYMONTHDAY=28,29,30;BYSETPOS=-1');
  assert.equal(IO.rrule(Object.assign({}, base, { start: '2026-01-15', cycle: { every: 3, unit: 'month' } })), 'FREQ=MONTHLY;INTERVAL=3');
  assert.equal(IO.rrule(Object.assign({}, base, { start: '2028-02-29', cycle: { every: 1, unit: 'year' } })),
    'FREQ=YEARLY;INTERVAL=1;BYMONTH=2;BYMONTHDAY=28,29;BYSETPOS=-1');
  assert.equal(IO.rrule(Object.assign({}, base, { cycle: { every: 2, unit: 'week' }, endDate: '2027-06-01' })),
    'FREQ=WEEKLY;INTERVAL=2;UNTIL=20270601');
});

test('ICS file is well formed', () => {
  const s = IO.sanitizeSub(Object.assign({}, good, { name: 'Music; family, plan' }));
  const paused = IO.sanitizeSub(Object.assign({}, good, { id: 'p', paused: true }));
  const ics = IO.toICS([s, paused], {
    now: new Date('2026-12-16T10:00:00Z'),
    title: (x) => x.name + ' renews',
    description: (x) => 'A very long description that keeps going and going so that the line must be folded at seventy five octets: ' + x.name
  });
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n'));
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 1);
  assert.ok(ics.includes('SUMMARY:Music\\; family\\, plan renews'));
  assert.ok(ics.includes('DTSTART;VALUE=DATE:20260131\r\n'));
  assert.ok(ics.includes('TRIGGER:-P2D'));
  assert.ok(ics.includes('DTSTAMP:20261216T100000Z'));
  for (const line of ics.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, line);
});

test('fold never splits a multi-byte character', () => {
  const line = 'SUMMARY:' + 'اشتراك '.repeat(20);
  const folded = IO.fold(line);
  assert.equal(folded.split('\r\n ').join(''), line);
  for (const part of folded.split('\r\n')) assert.ok(Buffer.byteLength(part) <= 75);
});
