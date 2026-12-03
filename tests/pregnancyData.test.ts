import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PREGNANCY_MONTHS, PREGNANCY_TRIMESTERS, PREGNANCY_WEEKS, getWeek, monthsOfTrimester, weeksOfMonth } from '../src/screens/pregnancy/pregnancyData';

test('has exactly weeks 1..40 in order', () => {
  assert.equal(PREGNANCY_WEEKS.length, 40);
  PREGNANCY_WEEKS.forEach((w, i) => assert.equal(w.weekNumber, i + 1));
});

test('every week has complete English and Hindi text (no placeholders)', () => {
  const devanagari = /[ऀ-ॿ]/;
  for (const w of PREGNANCY_WEEKS) {
    for (const field of [w.organDevelopment, w.phenomena, w.motherChanges, w.babySizeAlternative]) {
      assert.ok(field.en.trim().length >= 3, `week ${w.weekNumber} en too short`);
      assert.ok(devanagari.test(field.hi), `week ${w.weekNumber} hi missing`);
      assert.ok(!/lorem|todo|tbd|placeholder/i.test(field.en + field.hi), `week ${w.weekNumber} placeholder text`);
    }
    for (const f of [w.organDevelopment, w.phenomena, w.motherChanges]) assert.ok(f.en.length >= 80, `week ${w.weekNumber} detail`);
    assert.ok(w.babySizeAlternative.emoji.length > 0);
  }
});

test('months and trimesters line up and cover every week once', () => {
  assert.equal(PREGNANCY_MONTHS.length, 9);
  const seen = PREGNANCY_MONTHS.flatMap((m) => weeksOfMonth(m.month).map((w) => w.weekNumber));
  assert.deepEqual(seen, Array.from({ length: 40 }, (_, i) => i + 1));
  for (const w of PREGNANCY_WEEKS) {
    const m = PREGNANCY_MONTHS[w.month - 1];
    assert.ok(w.weekNumber >= m.fromWeek && w.weekNumber <= m.toWeek);
    assert.equal(w.trimester, m.trimester);
  }
  assert.deepEqual(PREGNANCY_TRIMESTERS.map((t) => [t.fromWeek, t.toWeek]), [[1, 13], [14, 27], [28, 40]]);
  assert.deepEqual(monthsOfTrimester(2).map((m) => m.month), [4, 5, 6]);
  assert.equal(getWeek(13).trimester, 1);
  assert.equal(getWeek(14).trimester, 2);
  assert.equal(getWeek(28).trimester, 3);
});

test('sex-determination note is present (PCPNDT) and Indian size analogies are used', () => {
  assert.match(getWeek(14).phenomena.en, /PCPNDT/);
  assert.match(getWeek(4).babySizeAlternative.en, /rai ka dana/i);
  assert.match(getWeek(40).babySizeAlternative.en, /kaddu/i);
  assert.match(getWeek(20).babySizeAlternative.en, /kela/i);
  assert.match(getWeek(12).babySizeAlternative.en, /nimbu/i);
});
