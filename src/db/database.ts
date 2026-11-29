import * as SQLite from 'expo-sqlite';

const DB_NAME = 'period-tracker.db';
const SCHEMA_VERSION = 1;

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function openAndMigrate(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync(DB_NAME);
  await db.execAsync('PRAGMA journal_mode = WAL;');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;

  if (current < 1) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS settings (
          key   TEXT PRIMARY KEY NOT NULL,
          value TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS daily_logs (
          date       TEXT PRIMARY KEY NOT NULL,
          is_period  INTEGER NOT NULL DEFAULT 0,
          flow       TEXT,
          mood       TEXT,
          cramps     INTEGER NOT NULL DEFAULT 0,
          water      INTEGER NOT NULL DEFAULT 0,
          vrat       INTEGER NOT NULL DEFAULT 0,
          notes      TEXT NOT NULL DEFAULT '',
          updated_at INTEGER NOT NULL DEFAULT 0
        );
        CREATE INDEX IF NOT EXISTS idx_daily_logs_period ON daily_logs (is_period, date);
      `);
    });
  }
  // Future migrations: add `if (current < 2) { ... }` blocks above, then bump SCHEMA_VERSION.
  if (current !== SCHEMA_VERSION) {
    await db.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION};`);
  }
  return db;
}

/** Opens (once) and returns the local SQLite database. Safe to call repeatedly. */
export function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = openAndMigrate().catch((error) => {
      dbPromise = null; // allow a retry after a failure
      throw error;
    });
  }
  return dbPromise;
}
