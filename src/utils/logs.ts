import type { DailyLog } from '../types';

export function emptyLog(date: string): DailyLog {
  return { date, isPeriod: false, flow: null, mood: null, cramps: 0, water: 0, vrat: false, notes: '' };
}

/** A log with nothing recorded is not worth storing. */
export function isLogEmpty(log: DailyLog): boolean {
  return (
    !log.isPeriod &&
    log.flow === null &&
    log.mood === null &&
    log.cramps === 0 &&
    log.water === 0 &&
    !log.vrat &&
    log.notes.trim() === ''
  );
}
