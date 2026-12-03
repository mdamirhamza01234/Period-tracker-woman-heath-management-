/**
 * Pure helpers behind the menu screens (pregnancy, ovulation, peri-menopause).
 * No React / native imports so they can be unit-tested with plain Node.
 */
import { addDays, clamp, diffDays } from './dates';

export const PREGNANCY_DAYS = 280;

export type Trimester = 1 | 2 | 3;

export const TRIMESTERS: readonly { id: Trimester; from: number; to: number }[] = [
  { id: 1, from: 1, to: 13 },
  { id: 2, from: 14, to: 27 },
  { id: 3, from: 28, to: 40 },
];

/** Naegele's rule: due date = first day of last period + 280 days. */
export function dueDateFromLmp(lmp: string): string {
  return addDays(lmp, PREGNANCY_DAYS);
}

export function trimesterOfWeek(week: number): Trimester {
  return week < 14 ? 1 : week < 28 ? 2 : 3;
}

export interface PregnancyProgress {
  /** Days since the (estimated) last period, 0..300. */
  daysPregnant: number;
  /** Completed weeks, e.g. 12 for "12 weeks 3 days". */
  weeks: number;
  extraDays: number;
  /** Days until the due date; negative once overdue. */
  daysLeft: number;
  /** The week being lived right now (completed weeks + 1), capped at 40. */
  currentWeek: number;
  trimester: Trimester;
  /** 0..100 */
  percent: number;
  overdue: boolean;
}

export function pregnancyProgress(dueDate: string, today: string): PregnancyProgress {
  const daysLeft = diffDays(dueDate, today);
  const daysPregnant = clamp(PREGNANCY_DAYS - daysLeft, 0, PREGNANCY_DAYS + 20);
  const weeks = Math.floor(daysPregnant / 7);
  const currentWeek = clamp(weeks + 1, 1, 40);
  return {
    daysPregnant,
    weeks,
    extraDays: daysPregnant % 7,
    daysLeft,
    currentWeek,
    trimester: trimesterOfWeek(currentWeek),
    percent: Math.round(clamp(daysPregnant / PREGNANCY_DAYS, 0, 1) * 100),
    overdue: daysLeft < 0,
  };
}

// ---------------------------------------------------------------------------------------------
// Ovulation

export type FertilityLevel = 'low' | 'high' | 'peak';

/**
 * Ovulation day closest to `date`, found by stepping the predicted ovulation forwards or
 * backwards by whole cycles.
 */
export function nearestOvulation(date: string, ovulation: string, cycleLength: number): string {
  const len = Math.max(15, cycleLength);
  let o = ovulation;
  for (let i = 0; i < 60 && diffDays(date, o) > len / 2; i++) o = addDays(o, len);
  for (let i = 0; i < 60 && diffDays(date, o) < -len / 2; i++) o = addDays(o, -len);
  return o;
}

/** The next ovulation day, from yesterday onwards (so "ovulation was yesterday" can still be shown). */
export function upcomingOvulation(ovulation: string, cycleLength: number, today: string): string {
  const len = Math.max(15, cycleLength);
  let o = ovulation;
  for (let i = 0; i < 60 && diffDays(o, today) < -1; i++) o = addDays(o, len);
  for (let i = 0; i < 60 && diffDays(o, today) >= len; i++) o = addDays(o, -len);
  return o;
}

/**
 * Chance of conception on `date`, from its distance to ovulation:
 * the two days before ovulation and ovulation day are the peak; the rest of the fertile
 * window (−5 … +1 days) is high; everything else is low.
 */
export function fertilityOn(date: string, ovulation: string, cycleLength: number): FertilityLevel {
  const d = diffDays(date, nearestOvulation(date, ovulation, cycleLength));
  if (d >= -2 && d <= 0) return 'peak';
  if (d >= -5 && d <= 1) return 'high';
  return 'low';
}

export type StripResult = 'negative' | 'faint' | 'positive';

export interface StripTest {
  date: string;
  result: StripResult;
}

export function isStripResult(value: unknown): value is StripResult {
  return value === 'negative' || value === 'faint' || value === 'positive';
}

// ---------------------------------------------------------------------------------------------
// Peri-menopause

export interface HotFlash {
  id: string;
  date: string;
  /** 1 = mild, 2 = moderate, 3 = severe */
  severity: 1 | 2 | 3;
  slot: 'morning' | 'afternoon' | 'evening' | 'night';
}

/** Number of events per week for the last `weeks` weeks, oldest first, newest (this week) last. */
export function weeklyCounts(dates: string[], today: string, weeks = 8): number[] {
  const out = new Array<number>(weeks).fill(0);
  for (const date of dates) {
    const ago = diffDays(today, date);
    if (ago < 0 || ago >= weeks * 7) continue;
    out[weeks - 1 - Math.floor(ago / 7)]++;
  }
  return out;
}

export function average(nums: readonly number[]): number {
  return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
}

/**
 * How much cycle lengths bounce around. In peri-menopause a spread above ~7 days between
 * the shortest and longest recent cycle is a common sign of changing cycles.
 */
export function cycleSpread(lengths: readonly number[]): { min: number; max: number; spread: number; avg: number } | null {
  if (lengths.length === 0) return null;
  const min = Math.min(...lengths);
  const max = Math.max(...lengths);
  return { min, max, spread: max - min, avg: Math.round(average(lengths) * 10) / 10 };
}
