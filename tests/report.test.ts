import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildReportHtml, escapeHtml, formatReportDate } from '../src/utils/reportHtml';
import { buildCycleRecords, computeStats, derivePeriods, summarizeCycle } from '../src/utils/cycle';
import { addDays } from '../src/utils/dates';
import { emptyLog } from '../src/utils/logs';
import type { DailyLog } from '../src/types';

const day = (date: string, extra: Partial<DailyLog> = {}): DailyLog => ({ ...emptyLog(date), isPeriod: true, flow: 'medium', ...extra });

test('escapeHtml neutralises markup in user notes', () => {
  assert.equal(escapeHtml(`<script>alert("x")</script> & 'y'`), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;y&#39;');
});

test('formatReportDate is English and zero-pad free', () => {
  assert.equal(formatReportDate('2026-03-07'), '7 Mar 2026');
});

test('report contains cycle rows, averages and escaped notes', () => {
  const logs: DailyLog[] = [
    day('2026-09-01', { notes: '<b>pain</b>', cramps: 3 }),
    day('2026-09-02'),
    day('2026-09-03'),
    day(addDays('2026-09-01', 28)),
    day(addDays('2026-09-01', 29)),
    day(addDays('2026-09-01', 56)),
  ];
  const periods = derivePeriods(logs);
  const stats = computeStats(periods, { cycleLength: 28, periodLength: 5 }, '2026-11-29');
  const summaries = buildCycleRecords(periods).map((c) => summarizeCycle(c, logs, '2026-11-29'));
  const html = buildReportHtml({ cycles: summaries, stats, generatedOn: '2026-11-29' });

  assert.match(html, /Menstrual Cycle Summary/);
  assert.match(html, /1 Sep 2026/);
  assert.match(html, /28 d/);
  assert.match(html, /ongoing/);
  assert.match(html, /&lt;b&gt;pain&lt;\/b&gt;/);
  assert.doesNotMatch(html, /<b>pain<\/b>/);
  assert.match(html, /Severe/);
});

test('report handles a single logged period without crashing', () => {
  const logs = [day('2026-11-20'), day('2026-11-21')];
  const periods = derivePeriods(logs);
  const stats = computeStats(periods, { cycleLength: 28, periodLength: 5 }, '2026-11-29');
  const html = buildReportHtml({
    cycles: buildCycleRecords(periods).map((c) => summarizeCycle(c, logs, '2026-11-29')),
    stats,
    generatedOn: '2026-11-29',
  });
  assert.match(html, /estimate/);
  assert.match(html, /Not enough completed cycles/);
});
