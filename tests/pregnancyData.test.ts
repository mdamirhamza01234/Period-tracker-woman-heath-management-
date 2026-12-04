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

import { babyMetricsForWeek, formatLength, formatWeight } from '../src/screens/pregnancy/babyMetrics';
import { babySvg } from '../src/screens/pregnancy/babySvg';

test('every week has a valid, distinct SVG illustration', () => {
  const seen = new Set<string>();
  for (let w = 1; w <= 40; w++) {
    const svg = babySvg(w, 200);
    assert.match(svg, /^<svg [^>]*viewBox="0 0 240 240"/);
    assert.ok(svg.trimEnd().endsWith('</svg>'));
    assert.ok(!/NaN|undefined|Infinity/.test(svg), `week ${w} has a bad number`);
    assert.equal((svg.match(/<g[ >]/g) ?? []).length, (svg.match(/<\/g>/g) ?? []).length, `week ${w} unbalanced <g>`);
    seen.add(svg);
  }
  assert.equal(seen.size, 40);
});

test('baby metrics grow every week and format nicely', () => {
  assert.equal(babyMetricsForWeek(2), null);
  let prevLen = 0;
  let prevWeight = 0;
  for (let w = 4; w <= 40; w++) {
    const m = babyMetricsForWeek(w)!;
    assert.ok(m.lengthCm > prevLen, `length week ${w}`);
    assert.ok((m.weightG ?? 0) >= prevWeight, `weight week ${w}`);
    prevLen = m.lengthCm;
    prevWeight = m.weightG ?? 0;
  }
  assert.equal(formatLength(0.3, 'en'), '3 mm');
  assert.equal(formatLength(7.4, 'hi'), '7.4 सेमी');
  assert.equal(formatWeight(null, 'en'), 'under 1 g');
  assert.equal(formatWeight(3462, 'en'), '3.5 kg');
});
