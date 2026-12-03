/**
 * "Your baby is about the size of…" — now backed by the full pregnancy guide data
 * (src/screens/pregnancy/pregnancyData.ts), so both screens always agree.
 */
import { PREGNANCY_WEEKS, getWeek } from '../screens/pregnancy/pregnancyData';

export interface BabySize {
  week: number;
  emoji: string;
  en: string;
  hi: string;
}

export const FIRST_SIZE_WEEK = 1;
export const LAST_SIZE_WEEK = PREGNANCY_WEEKS.length;

/** Size comparison for a week (clamped to 1–40). */
export function babySizeForWeek(week: number): BabySize {
  const w = getWeek(week);
  return { week: w.weekNumber, ...w.babySizeAlternative };
}
