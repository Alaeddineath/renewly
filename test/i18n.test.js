'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const I = require('../i18n.js');
const C = require('../core.js');

function keys(obj, prefix = '') {
  return Object.keys(obj).flatMap((k) => {
    const v = obj[k];
    const isPlural = v && typeof v === 'object' && 'other' in v;
    return v && typeof v === 'object' && !isPlural ? keys(v, prefix + k + '.') : [prefix + k];
  });
}

test('every language has every string', () => {
  const en = keys(I.STRINGS.en).sort();
  for (const lang of ['fr', 'ar']) {
    assert.deepEqual(keys(I.STRINGS[lang]).sort(), en, lang);
  }
});

test('every category and sample has a name in every language', () => {
  for (const lang of Object.keys(I.LANGS)) {
    for (const c of C.CATEGORIES) assert.ok(I.STRINGS[lang].cat[c], lang + ' ' + c);
  }
});

test('placeholders match between languages', () => {
  const ph = (s) => (String(s).match(/\{\w+\}/g) || []).sort().join();
  const en = I.make('en');
  for (const lang of ['fr', 'ar']) {
    for (const k of keys(I.STRINGS.en)) {
      const a = k.split('.').reduce((o, p) => o[p], I.STRINGS.en);
      const b = k.split('.').reduce((o, p) => o[p], I.STRINGS[lang]);
      if (typeof a === 'string') assert.equal(ph(b), ph(a), lang + ' ' + k);
    }
  }
  assert.equal(en.t('deleted', { name: 'Music' }), 'Music deleted.');
});

test('plural forms', () => {
  const en = I.make('en'), fr = I.make('fr'), ar = I.make('ar');
  assert.equal(en.relDays(0), 'today');
  assert.equal(en.relDays(1), 'tomorrow');
  assert.equal(en.relDays(5), 'in 5 days');
  assert.equal(fr.relDays(5), 'dans 5 jours');
  assert.equal(ar.relDays(2), 'بعد يومين');
  assert.equal(ar.relDays(5), 'بعد 5 أيام');
  assert.equal(ar.relDays(11), 'بعد 11 يومًا');
  assert.equal(ar.relDays(100), 'بعد 100 يوم');
  assert.equal(en.t('remindDays', { n: 1 }), '1 day before');
  assert.equal(fr.t('restored', { n: 3 }), '3 abonnements restaurés.');
});

test('billing cycles in words', () => {
  const en = I.make('en'), fr = I.make('fr'), ar = I.make('ar');
  assert.equal(en.cycle({ every: 1, unit: 'month' }), '/ month');
  assert.equal(en.cycle({ every: 3, unit: 'month' }), 'every 3 months');
  assert.equal(fr.cycle({ every: 2, unit: 'week' }), 'toutes les 2 semaines');
  assert.equal(fr.cycle({ every: 6, unit: 'month' }), 'tous les 6 mois');
  assert.equal(ar.cycle({ every: 1, unit: 'year' }), '/ سنة');
  assert.equal(ar.cycle({ every: 2, unit: 'month' }), 'كل شهرين');
  assert.equal(ar.cycle({ every: 3, unit: 'month' }), 'كل 3 أشهر');
});

test('formatting and language detection', () => {
  const en = I.make('en'), ar = I.make('ar');
  assert.match(en.money(9.5, 'USD'), /\$9\.50/);
  assert.match(ar.money(1200, 'DZD'), /1[,٬.  ]?200/);
  assert.equal(en.date('2026-12-16'), 'Dec 16, 2026');
  assert.equal(en.weekdays()[0], 'Mon');
  assert.equal(I.detect(['de-DE', 'fr-FR']), 'fr');
  assert.equal(I.detect(['ar-DZ']), 'ar');
  assert.equal(I.detect([]), 'en');
  assert.equal(I.make('xx').lang, 'en');
});

test('money drops cents on whole amounts and big totals', () => {
  const en = I.make('en');
  assert.equal(en.money(1200, 'USD'), '$1,200');
  assert.equal(en.money(1234.56, 'USD'), '$1,235');
  assert.equal(en.money(15, 'USD'), '$15');
  assert.equal(en.money(9.99, 'USD'), '$9.99');
  assert.equal(en.money(9.5, 'USD'), '$9.50');
});
