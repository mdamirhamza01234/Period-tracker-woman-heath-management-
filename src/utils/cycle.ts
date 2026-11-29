import type {
  CycleRecord,
  CycleStats,
  DailyLog,
  DayMarks,
  MarkKind,
  Period,
  Phase,
  Prediction,
} from '../types';
import { addDays, diffDays } from './dates';

/** Typical luteal phase: ovulation happens ~14 days before the next period. */
export const LUTEAL_LENGTH = 14;
export const FERTILE_DAYS_BEFORE_OVULATION = 5;
export const FERTILE_DAYS_AFTER_OVULATION = 1;
/** Cycle lengths outside this range are treated as missed logging, not real cycles. */
export const MIN_VALID_CYCLE = 15;
export const MAX_VALID_CYCLE = 60;
/** Period days further apart than this belong to different periods. */
export const PERIOD_GAP_DAYS = 5;
export const CYCLES_FOR_AVERAGE = 6;

const MARK_PRIORITY: Record<MarkKind, number> = {
  period: 4,
  predictedPeriod: 3,
  ovulation: 2,
  fertile: 1,
};

/** Group logged period days into periods (runs of nearby days). */
export function derivePeriods(logs: DailyLog[]): Period[] {
  const days = logs
    .filter((l) => l.isPeriod)
    .map((l) => l.date)
    .sort();
  const periods: Period[] = [];
  for (const day of days) {
    const last = periods[periods.length - 1];
    if (last && diffDays(day, last.end) <= PERIOD_GAP_DAYS) {
      last.end = day;
      last.length = diffDays(day, last.start) + 1;
    } else {
      periods.push({ start: day, end: day, length: 1 });
    }
  }
  return periods;
}

export function buildCycleRecords(periods: Period[]): CycleRecord[] {
  return periods.map((p, i) => {
    const next = periods[i + 1];
    return {
      start: p.start,
      periodEnd: p.end,
      periodLength: p.length,
      cycleLength: next ? diffDays(next.start, p.start) : null,
    };
  });
}

function average(nums: number[]): number {
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

export function computeStats(
  periods: Period[],
  defaults: { cycleLength: number; periodLength: number },
  today: string,
): CycleStats {
  const lengths: number[] = [];
  for (let i = 1; i < periods.length; i++) {
    const len = diffDays(periods[i].start, periods[i - 1].start);
    if (len >= MIN_VALID_CYCLE && len <= MAX_VALID_CYCLE) lengths.push(len);
  }
  const recent = lengths.slice(-CYCLES_FOR_AVERAGE);

  // The latest period may still be going on, so its length is not final yet.
  const last = periods[periods.length - 1];
  const lastIsFinished = last ? diffDays(today, last.end) > 2 : false;
  const finished = lastIsFinished ? periods : periods.slice(0, -1);
  const periodLens = finished
    .slice(-CYCLES_FOR_AVERAGE)
    .map((p) => p.length)
    .filter((n) => n >= 1 && n <= 12);

  let regularity: CycleStats['regularity'] = 'unknown';
  if (recent.length >= 3) {
    const spread = Math.max(...recent) - Math.min(...recent);
    regularity = spread <= 7 ? 'regular' : 'irregular';
  }

  return {
    cycleLength: recent.length ? Math.round(average(recent)) : defaults.cycleLength,
    periodLength: periodLens.length ? Math.round(average(periodLens)) : defaults.periodLength,
    shortest: recent.length ? Math.min(...recent) : null,
    longest: recent.length ? Math.max(...recent) : null,
    lengths: recent,
    regularity,
    usingDefaults: recent.length === 0,
  };
}

export function predict(periods: Period[], stats: CycleStats, today: string): Prediction | null {
  const last = periods[periods.length - 1];
  if (!last) return null;

  const cycleDay = Math.max(1, diffDays(today, last.start) + 1);
  const nextStart = addDays(last.start, stats.cycleLength);
  const daysUntilNext = diffDays(nextStart, today);
  const ovulation = addDays(nextStart, -LUTEAL_LENGTH);
  const fertileStart = addDays(ovulation, -FERTILE_DAYS_BEFORE_OVULATION);
  const fertileEnd = addDays(ovulation, FERTILE_DAYS_AFTER_OVULATION);

  const isLate = daysUntilNext < 0;
  const inPeriod =
    today >= last.start &&
    (today <= last.end || (cycleDay <= stats.periodLength && diffDays(today, last.end) <= 1));

  const fertileNow = !isLate && !inPeriod && today >= fertileStart && today <= fertileEnd;

  let phase: Phase;
  if (inPeriod) phase = 'menstrual';
  else if (isLate) phase = 'late';
  else if (fertileNow) phase = today === ovulation ? 'ovulation' : 'fertile';
  else if (today < fertileStart) phase = 'follicular';
  else phase = 'luteal';

  return {
    lastStart: last.start,
    cycleDay,
    cycleLength: stats.cycleLength,
    nextStart,
    daysUntilNext,
    isLate,
    daysLate: isLate ? -daysUntilNext : 0,
    ovulation,
    fertileStart,
    fertileEnd,
    inPeriod,
    fertileNow,
    daysToFertile: diffDays(fertileStart, today),
    phase,
  };
}

/**
 * Colour-coding for a calendar range: logged periods, predicted periods and the
 * estimated fertile window / ovulation day (past cycles and projected ones).
 */
export function buildMarks(
  periods: Period[],
  stats: CycleStats,
  range: { from: string; to: string },
  today: string,
): DayMarks {
  const marks: DayMarks = new Map();
  const put = (date: string, kind: MarkKind) => {
    if (date < range.from || date > range.to) return;
    const existing = marks.get(date);
    if (!existing || MARK_PRIORITY[kind] > MARK_PRIORITY[existing]) marks.set(date, kind);
  };
  const putRange = (from: string, to: string, kind: MarkKind) => {
    const start = from < range.from ? range.from : from;
    const end = to > range.to ? range.to : to;
    for (let d = start; d <= end; d = addDays(d, 1)) put(d, kind);
  };

  if (periods.length === 0) return marks;
  const last = periods[periods.length - 1];

  for (const p of periods) putRange(p.start, p.end, 'period');

  // Rest of the current period, if it is probably still going on.
  const expectedEnd = addDays(last.start, stats.periodLength - 1);
  if (expectedEnd > last.end) putRange(addDays(last.end, 1) > today ? addDays(last.end, 1) : today, expectedEnd, 'predictedPeriod');

  // Cycle boundaries: logged starts, then projected starts.
  const unshiftedNext = addDays(last.start, stats.cycleLength);
  let projected = unshiftedNext < today ? today : unshiftedNext; // late → "any day now"
  const projectedStarts: string[] = [];
  const horizon = addDays(range.to, stats.cycleLength);
  for (let guard = 0; projected <= horizon && guard < 48; guard++) {
    projectedStarts.push(projected);
    projected = addDays(projected, stats.cycleLength);
  }

  for (const s of projectedStarts) putRange(s, addDays(s, stats.periodLength - 1), 'predictedPeriod');

  const fertileFor = (nextCycleStart: string) => {
    const ov = addDays(nextCycleStart, -LUTEAL_LENGTH);
    putRange(
      addDays(ov, -FERTILE_DAYS_BEFORE_OVULATION),
      addDays(ov, FERTILE_DAYS_AFTER_OVULATION),
      'fertile',
    );
    put(ov, 'ovulation');
  };

  for (let i = 0; i < periods.length - 1; i++) fertileFor(periods[i + 1].start);
  fertileFor(unshiftedNext); // current cycle
  for (const s of projectedStarts) fertileFor(addDays(s, stats.cycleLength));

  return marks;
}

// ───────────────────────── report helpers ─────────────────────────

export interface CycleSummary {
  record: CycleRecord;
  flowDays: { light: number; medium: number; heavy: number };
  avgCramps: number | null;
  topMood: string | null;
  avgWater: number | null;
  vratDays: number;
  notes: { date: string; text: string }[];
  loggedDays: number;
}

/** Summarise what was logged during one cycle (from its start up to the day before the next). */
export function summarizeCycle(record: CycleRecord, logs: DailyLog[], today: string): CycleSummary {
  const end = record.cycleLength !== null ? addDays(record.start, record.cycleLength - 1) : today;
  const inCycle = logs.filter((l) => l.date >= record.start && l.date <= end);

  const flowDays = { light: 0, medium: 0, heavy: 0 };
  const moods = new Map<string, number>();
  const cramps: number[] = [];
  const water: number[] = [];
  let vratDays = 0;
  const notes: { date: string; text: string }[] = [];

  for (const l of inCycle) {
    if (l.flow) flowDays[l.flow] += 1;
    if (l.mood) moods.set(l.mood, (moods.get(l.mood) ?? 0) + 1);
    if (l.cramps > 0) cramps.push(l.cramps);
    if (l.water > 0) water.push(l.water);
    if (l.vrat) vratDays += 1;
    if (l.notes.trim()) notes.push({ date: l.date, text: l.notes.trim() });
  }

  let topMood: string | null = null;
  let topCount = 0;
  for (const [mood, count] of moods) {
    if (count > topCount) {
      topMood = mood;
      topCount = count;
    }
  }

  return {
    record,
    flowDays,
    avgCramps: cramps.length ? Math.round(average(cramps) * 10) / 10 : null,
    topMood,
    avgWater: water.length ? Math.round(average(water) * 10) / 10 : null,
    vratDays,
    notes,
    loggedDays: inCycle.length,
  };
}
