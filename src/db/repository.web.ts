/**
 * Web version of the data layer: everything is kept in the browser's localStorage
 * (same API as repository.ts, which uses SQLite on phones).
 */
import type { AppSettings, DailyLog, Flow, Mood } from '../types';
import { isValidISO } from '../utils/dates';
import { CYCLE_LENGTH_RANGE, DEFAULT_SETTINGS, PERIOD_LENGTH_RANGE, parseSettings, settingsToEntries } from './defaults';

export { CYCLE_LENGTH_RANGE, DEFAULT_SETTINGS, PERIOD_LENGTH_RANGE };

const SETTINGS_KEY = 'period-tracker:settings';
const LOGS_KEY = 'period-tracker:logs';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** Writes can fail (private mode, full storage) — let the error reach the UI. */
function write(key: string, value: unknown): void {
  window.localStorage.setItem(key, JSON.stringify(value));
}

export async function loadSettings(): Promise<AppSettings> {
  const stored = read<Record<string, string>>(SETTINGS_KEY, {});
  return parseSettings(new Map(Object.entries(stored)));
}

export async function saveSettings(partial: Partial<AppSettings>): Promise<void> {
  const entries = settingsToEntries(partial);
  if (entries.length === 0) return;
  const stored = read<Record<string, string>>(SETTINGS_KEY, {});
  for (const [key, value] of entries) stored[key] = value;
  write(SETTINGS_KEY, stored);
}

const FLOWS: readonly string[] = ['light', 'medium', 'heavy'];
const MOODS: readonly string[] = ['happy', 'calm', 'sad', 'irritable', 'anxious', 'tired'];

function sanitize(raw: Partial<DailyLog> | null | undefined): DailyLog | null {
  if (!raw || !isValidISO(raw.date)) return null;
  return {
    date: raw.date,
    isPeriod: raw.isPeriod === true,
    flow: raw.flow && FLOWS.includes(raw.flow) ? (raw.flow as Flow) : null,
    mood: raw.mood && MOODS.includes(raw.mood) ? (raw.mood as Mood) : null,
    cramps: Math.min(3, Math.max(0, Number(raw.cramps) | 0)),
    water: Math.min(30, Math.max(0, Number(raw.water) | 0)),
    vrat: raw.vrat === true,
    notes: typeof raw.notes === 'string' ? raw.notes : '',
  };
}

function readLogs(): Record<string, DailyLog> {
  return read<Record<string, DailyLog>>(LOGS_KEY, {});
}

export async function getAllLogs(): Promise<DailyLog[]> {
  return Object.values(readLogs())
    .map((l) => sanitize(l))
    .filter((l): l is DailyLog => l !== null)
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

export async function upsertLog(log: DailyLog): Promise<void> {
  if (!isValidISO(log.date)) throw new Error(`Invalid date: ${log.date}`);
  const logs = readLogs();
  logs[log.date] = log;
  write(LOGS_KEY, logs);
}

export async function upsertLogs(newLogs: DailyLog[]): Promise<void> {
  const logs = readLogs();
  for (const log of newLogs) {
    if (!isValidISO(log.date)) throw new Error(`Invalid date: ${log.date}`);
    logs[log.date] = log;
  }
  write(LOGS_KEY, logs);
}

export async function deleteLog(date: string): Promise<void> {
  const logs = readLogs();
  delete logs[date];
  write(LOGS_KEY, logs);
}

export async function deleteAllData(): Promise<void> {
  window.localStorage.removeItem(LOGS_KEY);
  window.localStorage.removeItem(SETTINGS_KEY);
  window.localStorage.removeItem('period-tracker:kv');
}

// Key/value helpers for the extra life-stage data (mode, pregnancy, strip tests, …).
const KV_KEY = 'period-tracker:kv';

export async function loadKV(key: string): Promise<string | null> {
  return read<Record<string, string>>(KV_KEY, {})[key] ?? null;
}

export async function saveKV(key: string, value: string): Promise<void> {
  const all = read<Record<string, string>>(KV_KEY, {});
  all[key] = value;
  write(KV_KEY, all);
}
