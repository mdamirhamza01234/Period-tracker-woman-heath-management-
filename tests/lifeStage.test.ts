import assert from 'node:assert/strict';
import { test } from 'node:test';
import { babySizeForWeek } from '../src/constants/babySizes';
import { parseExtras } from '../src/context/extrasParse';
import {
  cycleSpread,
  dueDateFromLmp,
  fertilityOn,
  nearestOvulation,
  pregnancyProgress,
  trimesterOfWeek,
  upcomingOvulation,
  weeklyCounts,
} from '../src/utils/lifeStage';

test('due date is LMP + 280 days', () => {
  assert.equal(dueDateFromLmp('2026-01-01'), '2026-10-08');
});

test('pregnancy progress: weeks, days, countdown and trimester', () => {
  const p = pregnancyProgress('2026-10-08', '2026-03-28'); // 86 days after LMP = 12w2d
  assert.equal(p.daysPregnant, 86);
  assert.equal(p.weeks, 12);
  assert.equal(p.extraDays, 2);
  assert.equal(p.daysLeft, 194);
  assert.equal(p.currentWeek, 13);
  assert.equal(p.trimester, 1);
  assert.equal(p.overdue, false);
});

test('pregnancy progress handles due today and overdue', () => {
  const due = pregnancyProgress('2026-10-08', '2026-10-08');
  assert.equal(due.daysLeft, 0);
  assert.equal(due.percent, 100);
  assert.equal(due.currentWeek, 40);
  const late = pregnancyProgress('2026-10-08', '2026-10-11');
  assert.equal(late.daysLeft, -3);
  assert.equal(late.overdue, true);
  assert.equal(late.currentWeek, 40);
});

test('trimester boundaries', () => {
  assert.deepEqual([1, 13, 14, 27, 28, 40].map(trimesterOfWeek), [1, 1, 2, 2, 3, 3]);
});

test('baby size clamps to known weeks', () => {
  assert.equal(babySizeForWeek(0).week, 1);
  assert.equal(babySizeForWeek(20).en, 'Kela (banana)');
  assert.equal(babySizeForWeek(44).week, 40);
});

test('fertility level around ovulation (cycle 28)', () => {
  const o = '2026-06-15';
  assert.equal(fertilityOn('2026-06-15', o, 28), 'peak');
  assert.equal(fertilityOn('2026-06-13', o, 28), 'peak');
  assert.equal(fertilityOn('2026-06-11', o, 28), 'high');
  assert.equal(fertilityOn('2026-06-16', o, 28), 'high');
  assert.equal(fertilityOn('2026-06-18', o, 28), 'low');
  assert.equal(fertilityOn('2026-06-05', o, 28), 'low');
  // next cycle's window is recognised too
  assert.equal(fertilityOn('2026-07-13', o, 28), 'peak');
});

test('nearest / upcoming ovulation roll by whole cycles', () => {
  assert.equal(nearestOvulation('2026-07-12', '2026-06-15', 28), '2026-07-13');
  assert.equal(upcomingOvulation('2026-06-15', 28, '2026-06-10'), '2026-06-15');
  assert.equal(upcomingOvulation('2026-06-15', 28, '2026-06-16'), '2026-06-15'); // yesterday still shown
  assert.equal(upcomingOvulation('2026-06-15', 28, '2026-06-20'), '2026-07-13');
});

test('weekly counts bucket the last 8 weeks, newest last', () => {
  const today = '2026-06-30';
  const counts = weeklyCounts(['2026-06-30', '2026-06-24', '2026-06-23', '2026-05-06', '2026-05-05', '2026-07-01'], today, 8);
  assert.equal(counts.length, 8);
  assert.equal(counts[7], 2); // today + 6 days ago
  assert.equal(counts[6], 1); // 7 days ago
  assert.equal(counts[0], 1); // 55 days ago
  assert.equal(counts.reduce((a, b) => a + b, 0), 4); // 56 days ago and future dates ignored
});

test('cycle spread', () => {
  assert.equal(cycleSpread([]), null);
  assert.deepEqual(cycleSpread([28, 35, 31]), { min: 28, max: 35, spread: 7, avg: 31.3 });
});

test('parseExtras survives garbage and keeps valid entries', () => {
  assert.deepEqual(parseExtras(null).stripTests, []);
  assert.equal(parseExtras('not json').dueDate, null);
  const e = parseExtras(
    JSON.stringify({
      dueDate: '2026-10-08',
      stripTests: [{ date: '2026-06-01', result: 'positive' }, { date: 'bad', result: 'positive' }, { date: '2026-06-02', result: 'maybe' }],
      hotFlashes: [{ id: 'a', date: '2026-06-01', severity: 2, slot: 'night' }, { id: 'b', date: '2026-06-01', severity: 9, slot: 'night' }],
      symptoms: { '2026-06-01': ['cramps', 5], nope: ['x'] },
    }),
  );
  assert.equal(e.dueDate, '2026-10-08');
  assert.equal(e.stripTests.length, 1);
  assert.equal(e.hotFlashes.length, 1);
  assert.deepEqual(e.symptoms, { '2026-06-01': ['cramps'] });
});
