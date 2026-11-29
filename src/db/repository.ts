import type { AppSettings, DailyLog, Flow, LanguageCode, Mood } from '../types';
import { SUPPORTED_LANGUAGES } from '../constants/languages';
import { isValidISO } from '../utils/dates';
import { getDb } from './database';

// ───────────── settings ─────────────

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'en',
  cycleLength: 28,
  periodLength: 5,
  onboarded: false,
  biometricEnabled: false,
};

export const CYCLE_LENGTH_RANGE = { min: 20, max: 45 } as const;
export const PERIOD_LENGTH_RANGE = { min: 2, max: 10 } as const;

function toInt(value: string | undefined, fallback: number, min: number, max: number): number {
  const n = Number.parseInt(value ?? '', 10);
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export async function loadSettings(): Promise<AppSettings> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ key: string; value: string }>('SELECT key, value FROM settings');
  const map = new Map(rows.map((r) => [r.key, r.value]));
  const language = map.get('language') as LanguageCode | undefined;
  return {
    language: language && SUPPORTED_LANGUAGES.includes(language) ? language : DEFAULT_SETTINGS.language,
    cycleLength: toInt(map.get('cycleLength'), DEFAULT_SETTINGS.cycleLength, CYCLE_LENGTH_RANGE.min, CYCLE_LENGTH_RANGE.max),
    periodLength: toInt(map.get('periodLength'), DEFAULT_SETTINGS.periodLength, PERIOD_LENGTH_RANGE.min, PERIOD_LENGTH_RANGE.max),
    onboarded: map.get('onboarded') === '1',
    biometricEnabled: map.get('biometricEnabled') === '1',
  };
}

export async function saveSettings(partial: Partial<AppSettings>): Promise<void> {
  const db = await getDb();
  const entries: [string, string][] = [];
  if (partial.language !== undefined) entries.push(['language', partial.language]);
  if (partial.cycleLength !== undefined) entries.push(['cycleLength', String(partial.cycleLength)]);
  if (partial.periodLength !== undefined) entries.push(['periodLength', String(partial.periodLength)]);
  if (partial.onboarded !== undefined) entries.push(['onboarded', partial.onboarded ? '1' : '0']);
  if (partial.biometricEnabled !== undefined) entries.push(['biometricEnabled', partial.biometricEnabled ? '1' : '0']);
  if (entries.length === 0) return;
  await db.withTransactionAsync(async () => {
    for (const [key, value] of entries) {
      await db.runAsync(
        'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
        [key, value],
      );
    }
  });
}

// ───────────── daily logs ─────────────

interface LogRow {
  date: string;
  is_period: number;
  flow: string | null;
  mood: string | null;
  cramps: number;
  water: number;
  vrat: number;
  notes: string;
}

const FLOWS: readonly string[] = ['light', 'medium', 'heavy'];
const MOODS: readonly string[] = ['happy', 'calm', 'sad', 'irritable', 'anxious', 'tired'];

function rowToLog(row: LogRow): DailyLog {
  return {
    date: row.date,
    isPeriod: row.is_period === 1,
    flow: row.flow && FLOWS.includes(row.flow) ? (row.flow as Flow) : null,
    mood: row.mood && MOODS.includes(row.mood) ? (row.mood as Mood) : null,
    cramps: Math.min(3, Math.max(0, row.cramps | 0)),
    water: Math.min(30, Math.max(0, row.water | 0)),
    vrat: row.vrat === 1,
    notes: row.notes ?? '',
  };
}

export async function getAllLogs(): Promise<DailyLog[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<LogRow>('SELECT * FROM daily_logs ORDER BY date ASC');
  return rows.filter((r) => isValidISO(r.date)).map(rowToLog);
}

export async function upsertLog(log: DailyLog): Promise<void> {
  if (!isValidISO(log.date)) throw new Error(`Invalid date: ${log.date}`);
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO daily_logs (date, is_period, flow, mood, cramps, water, vrat, notes, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(date) DO UPDATE SET
       is_period = excluded.is_period,
       flow = excluded.flow,
       mood = excluded.mood,
       cramps = excluded.cramps,
       water = excluded.water,
       vrat = excluded.vrat,
       notes = excluded.notes,
       updated_at = excluded.updated_at`,
    [
      log.date,
      log.isPeriod ? 1 : 0,
      log.flow,
      log.mood,
      log.cramps,
      log.water,
      log.vrat ? 1 : 0,
      log.notes,
      Date.now(),
    ],
  );
}

export async function upsertLogs(logs: DailyLog[]): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    for (const log of logs) await upsertLog(log);
  });
}

export async function deleteLog(date: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM daily_logs WHERE date = ?', [date]);
}

export async function deleteAllData(): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.execAsync('DELETE FROM daily_logs; DELETE FROM settings;');
  });
}
