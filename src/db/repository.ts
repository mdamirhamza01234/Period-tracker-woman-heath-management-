import type { AppSettings, DailyLog, Flow, Mood } from '../types';
import { isValidISO } from '../utils/dates';
import { getDb } from './database';
import { CYCLE_LENGTH_RANGE, DEFAULT_SETTINGS, PERIOD_LENGTH_RANGE, parseSettings, settingsToEntries } from './defaults';

// ───────────── settings ─────────────

export { CYCLE_LENGTH_RANGE, DEFAULT_SETTINGS, PERIOD_LENGTH_RANGE };

export async function loadSettings(): Promise<AppSettings> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ key: string; value: string }>('SELECT key, value FROM settings');
  return parseSettings(new Map(rows.map((r) => [r.key, r.value])));
}

export async function saveSettings(partial: Partial<AppSettings>): Promise<void> {
  const entries = settingsToEntries(partial);
  if (entries.length === 0) return;
  const db = await getDb();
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

// Small key/value helpers for the extra life-stage data (mode, pregnancy, strip tests, …).
// They live in the same `settings` table under an "x:" prefix, which parseSettings ignores.
export async function loadKV(key: string): Promise<string | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', [`x:${key}`]);
  return row?.value ?? null;
}

export async function saveKV(key: string, value: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [`x:${key}`, value]);
}
