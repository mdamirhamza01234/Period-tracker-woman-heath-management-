import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays,
  diffDays,
  isValidISO,
  monthMatrix,
  parseISO,
  toISO,
} from '../src/utils/dates';
import {
  buildCycleRecords,
  buildMarks,
  computeStats,
  derivePeriods,
  predict,
  summarizeCycle,
} from '../src/utils/cycle';
import { emptyLog, isLogEmpty } from '../src/utils/logs';
import type { DailyLog } from '../src/types';

const periodLog = (date: string, extra: Partial<DailyLog> = {}): DailyLog => ({
  ...emptyLog(date),
  isPeriod: true,
  flow: 'medium',
  ...extra,
});

/** Period of `len` days starting on `start`. */
const periodDays = (start: string, len: number) =>
  Array.from({ length: len }, (_, i) => periodLog(addDays(start, i)));

const DEFAULTS = { cycleLength: 28, periodLength: 5 };

test('date helpers: add/diff across month, year and leap day', () => {
  assert.equal(addDays('2026-01-31', 1), '2026-02-01');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
  assert.equal(diffDays('2026-03-01', '2026-02-01'), 28);
  assert.equal(diffDays('2026-02-01', '2026-03-01'), -28);
  assert.equal(toISO(parseISO('2026-11-29')), '2026-11-29');
});

test('isValidISO rejects impossible dates', () => {
  assert.equal(isValidISO('2026-02-30'), false);
  assert.equal(isValidISO('2026-13-01'), false);
  assert.equal(isValidISO('26-1-1'), false);
  assert.equal(isValidISO(undefined), false);
  assert.equal(isValidISO('2026-02-28'), true);
});

test('monthMatrix pads to full weeks, Sunday first', () => {
  // 1 Nov 2026 is a Sunday.
  const weeks = monthMatrix(2026, 10);
  assert.equal(weeks[0][0], '2026-11-01');
  assert.ok(weeks.every((w) => w.length === 7));
  assert.equal(weeks.flat().filter(Boolean).length, 30);
  // Feb 2026 starts on a Sunday and has 28 days → exactly 4 weeks.
  assert.equal(monthMatrix(2026, 1).length, 4);
});

test('derivePeriods groups consecutive days and splits cycles', () => {
  const logs = [...periodDays('2026-08-01', 5), ...periodDays('2026-08-29', 4), ...periodDays('2026-09-26', 6)];
  const periods = derivePeriods(logs);
  assert.equal(periods.length, 3);
  assert.deepEqual(periods[0], { start: '2026-08-01', end: '2026-08-05', length: 5 });
  assert.equal(periods[1].length, 4);
  assert.equal(periods[2].length, 6);
});

test('derivePeriods bridges a short gap inside one period', () => {
  const logs = [periodLog('2026-08-01'), periodLog('2026-08-02'), periodLog('2026-08-05')];
  const periods = derivePeriods(logs);
  assert.equal(periods.length, 1);
  assert.equal(periods[0].length, 5);
});

test('derivePeriods ignores days that are not period days', () => {
  const logs = [emptyLog('2026-08-01'), { ...emptyLog('2026-08-02'), flow: 'light' as const }];
  assert.equal(derivePeriods(logs).length, 0);
});

test('stats fall back to defaults with fewer than two periods', () => {
  const stats = computeStats(derivePeriods(periodDays('2026-11-20', 3)), DEFAULTS, '2026-11-29');
  assert.equal(stats.cycleLength, 28); // no complete cycle yet → default
  assert.equal(stats.periodLength, 3); // one finished period is the best evidence for length
  const ongoing = computeStats(derivePeriods(periodDays('2026-11-27', 3)), DEFAULTS, '2026-11-29');
  assert.equal(ongoing.periodLength, 5); // still bleeding → length not final, use default
  assert.equal(stats.usingDefaults, true);
  assert.equal(stats.regularity, 'unknown');
});

test('stats average real cycle lengths and detect regularity', () => {
  // cycles of 28, 30, 29 days
  const logs = [
    ...periodDays('2026-06-01', 5),
    ...periodDays('2026-06-29', 5),
    ...periodDays('2026-07-29', 5),
    ...periodDays('2026-08-27', 5),
  ];
  const stats = computeStats(derivePeriods(logs), DEFAULTS, '2026-11-29');
  assert.deepEqual(stats.lengths, [28, 30, 29]);
  assert.equal(stats.cycleLength, 29);
  assert.equal(stats.shortest, 28);
  assert.equal(stats.longest, 30);
  assert.equal(stats.regularity, 'regular');
  assert.equal(stats.usingDefaults, false);
});

test('stats flag irregular cycles (spread > 7 days)', () => {
  const logs = [
    ...periodDays('2026-01-01', 4),
    ...periodDays('2026-01-25', 4), // 24
    ...periodDays('2026-03-01', 4), // 35
    ...periodDays('2026-03-26', 4), // 25
  ];
  const stats = computeStats(derivePeriods(logs), DEFAULTS, '2026-11-29');
  assert.equal(stats.regularity, 'irregular');
});

test('stats ignore implausible gaps (missed logging)', () => {
  const logs = [...periodDays('2026-01-01', 5), ...periodDays('2026-06-01', 5)]; // 151 days
  const stats = computeStats(derivePeriods(logs), DEFAULTS, '2026-11-29');
  assert.equal(stats.cycleLength, 28);
  assert.equal(stats.usingDefaults, true);
});

test('period length excludes a period that is still ongoing', () => {
  const logs = [...periodDays('2026-10-01', 6), ...periodDays('2026-10-29', 2)];
  const finished = computeStats(derivePeriods(logs), DEFAULTS, '2026-11-29');
  assert.equal(finished.periodLength, Math.round((6 + 2) / 2));
  const ongoing = computeStats(derivePeriods(logs), DEFAULTS, '2026-10-30');
  assert.equal(ongoing.periodLength, 6);
});

test('predict: mid-cycle follicular phase', () => {
  const periods = derivePeriods(periodDays('2026-11-20', 5));
  const stats = computeStats(periods, DEFAULTS, '2026-11-29');
  const p = predict(periods, stats, '2026-11-29')!;
  assert.equal(p.cycleDay, 10);
  assert.equal(p.nextStart, '2026-12-18');
  assert.equal(p.daysUntilNext, 19);
  assert.equal(p.ovulation, '2026-12-04');
  assert.equal(p.fertileStart, '2026-11-29');
  assert.equal(p.fertileEnd, '2026-12-05');
  assert.equal(p.phase, 'fertile');
  assert.equal(p.fertileNow, true);
  assert.equal(p.isLate, false);
});

test('predict: phases across a 28-day cycle', () => {
  const periods = derivePeriods(periodDays('2026-11-01', 5));
  const stats = computeStats(periods, DEFAULTS, '2026-11-29');
  const phaseOn = (d: string) => predict(periods, stats, d)!.phase;
  assert.equal(phaseOn('2026-11-01'), 'menstrual');
  assert.equal(phaseOn('2026-11-05'), 'menstrual');
  assert.equal(phaseOn('2026-11-08'), 'follicular');
  assert.equal(phaseOn('2026-11-10'), 'fertile'); // ov = 11-15, window 11-10..11-16
  assert.equal(phaseOn('2026-11-15'), 'ovulation');
  assert.equal(phaseOn('2026-11-17'), 'luteal');
  assert.equal(phaseOn('2026-11-28'), 'luteal');
  assert.equal(phaseOn('2026-11-29'), 'luteal'); // due today, not late yet
  assert.equal(phaseOn('2026-11-30'), 'late');
});

test('predict: late period', () => {
  const periods = derivePeriods(periodDays('2026-10-01', 5));
  const stats = computeStats(periods, DEFAULTS, '2026-11-05');
  const p = predict(periods, stats, '2026-11-05')!;
  assert.equal(p.nextStart, '2026-10-29');
  assert.equal(p.isLate, true);
  assert.equal(p.daysLate, 7);
  assert.equal(p.phase, 'late');
  assert.equal(p.fertileNow, false);
});

test('predict: period day on the day the next period is due is not late', () => {
  const periods = derivePeriods(periodDays('2026-10-01', 5));
  const stats = computeStats(periods, DEFAULTS, '2026-10-29');
  const p = predict(periods, stats, '2026-10-29')!;
  assert.equal(p.daysUntilNext, 0);
  assert.equal(p.isLate, false);
});

test('predict: first day of period logged today is treated as ongoing period', () => {
  const periods = derivePeriods([periodLog('2026-11-29')]);
  const stats = computeStats(periods, DEFAULTS, '2026-11-29');
  assert.equal(predict(periods, stats, '2026-11-29')!.phase, 'menstrual');
  // next day, not logged yet, still within expected period length
  assert.equal(predict(periods, stats, '2026-11-30')!.phase, 'menstrual');
  // after the expected length it is no longer a period day
  assert.notEqual(predict(periods, stats, '2026-12-05')!.phase, 'menstrual');
});

test('predict returns null without any period', () => {
  const stats = computeStats([], DEFAULTS, '2026-11-29');
  assert.equal(predict([], stats, '2026-11-29'), null);
});

test('buildMarks: logged, predicted, fertile and ovulation days', () => {
  const periods = derivePeriods(periodDays('2026-11-01', 5));
  const stats = computeStats(periods, DEFAULTS, '2026-11-10');
  const marks = buildMarks(periods, stats, { from: '2026-11-01', to: '2026-12-31' }, '2026-11-10');
  assert.equal(marks.get('2026-11-01'), 'period');
  assert.equal(marks.get('2026-11-05'), 'period');
  assert.equal(marks.get('2026-11-15'), 'ovulation');
  assert.equal(marks.get('2026-11-12'), 'fertile');
  assert.equal(marks.get('2026-11-20'), undefined);
  // next period predicted on 11-29 for 5 days
  assert.equal(marks.get('2026-11-29'), 'predictedPeriod');
  assert.equal(marks.get('2026-12-03'), 'predictedPeriod');
  assert.equal(marks.get('2026-12-04'), undefined);
  // following cycle ovulation: next-next start 12-27 - 14 = 12-13
  assert.equal(marks.get('2026-12-13'), 'ovulation');
});

test('buildMarks never marks outside the requested range', () => {
  const periods = derivePeriods(periodDays('2026-11-01', 5));
  const stats = computeStats(periods, DEFAULTS, '2026-11-10');
  const marks = buildMarks(periods, stats, { from: '2026-11-10', to: '2026-11-20' }, '2026-11-10');
  for (const date of marks.keys()) assert.ok(date >= '2026-11-10' && date <= '2026-11-20', date);
});

test('buildMarks: late period is projected from today, not the past', () => {
  const periods = derivePeriods(periodDays('2026-10-01', 5));
  const stats = computeStats(periods, DEFAULTS, '2026-11-05');
  const marks = buildMarks(periods, stats, { from: '2026-10-25', to: '2026-11-20' }, '2026-11-05');
  assert.equal(marks.get('2026-10-29'), undefined); // missed predicted date is not shown as a period
  assert.equal(marks.get('2026-11-05'), 'predictedPeriod');
});

test('buildMarks: remaining days of an ongoing period are predicted', () => {
  const periods = derivePeriods(periodDays('2026-11-27', 3)); // 27, 28, 29 logged
  const stats = computeStats(periods, DEFAULTS, '2026-11-29');
  const marks = buildMarks(periods, stats, { from: '2026-11-25', to: '2026-12-10' }, '2026-11-29');
  assert.equal(marks.get('2026-11-29'), 'period');
  assert.equal(marks.get('2026-11-30'), 'predictedPeriod');
  assert.equal(marks.get('2026-12-01'), 'predictedPeriod');
  assert.equal(marks.get('2026-12-02'), undefined);
});

test('buildMarks with no data is empty', () => {
  const stats = computeStats([], DEFAULTS, '2026-11-29');
  assert.equal(buildMarks([], stats, { from: '2026-11-01', to: '2026-11-30' }, '2026-11-29').size, 0);
});

test('buildCycleRecords + summarizeCycle', () => {
  const logs: DailyLog[] = [
    periodLog('2026-10-01', { flow: 'heavy', cramps: 3, mood: 'tired', water: 4 }),
    periodLog('2026-10-02', { flow: 'medium', cramps: 1, mood: 'tired', water: 6, vrat: true }),
    periodLog('2026-10-03', { flow: 'light', mood: 'calm', notes: 'headache' }),
    ...periodDays('2026-10-29', 3),
  ];
  const records = buildCycleRecords(derivePeriods(logs));
  assert.equal(records.length, 2);
  assert.equal(records[0].cycleLength, 28);
  assert.equal(records[1].cycleLength, null);
  const s = summarizeCycle(records[0], logs, '2026-11-29');
  assert.deepEqual(s.flowDays, { light: 1, medium: 1, heavy: 1 });
  assert.equal(s.avgCramps, 2);
  assert.equal(s.topMood, 'tired');
  assert.equal(s.avgWater, 5);
  assert.equal(s.vratDays, 1);
  assert.deepEqual(s.notes, [{ date: '2026-10-03', text: 'headache' }]);
  // the next cycle's logs are not mixed in
  assert.equal(s.loggedDays, 3);
});

test('isLogEmpty', () => {
  assert.equal(isLogEmpty(emptyLog('2026-11-29')), true);
  assert.equal(isLogEmpty({ ...emptyLog('2026-11-29'), water: 1 }), false);
  assert.equal(isLogEmpty({ ...emptyLog('2026-11-29'), notes: '   ' }), true);
  assert.equal(isLogEmpty({ ...emptyLog('2026-11-29'), vrat: true }), false);
});
