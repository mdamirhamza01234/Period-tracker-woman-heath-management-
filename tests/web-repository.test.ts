import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// Minimal localStorage so the web data layer can run under Node.
const store = new Map<string, string>();
(globalThis as any).window = {
  localStorage: {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => void store.set(k, String(v)),
    removeItem: (k: string) => void store.delete(k),
  },
};

import * as repo from '../src/db/repository.web';
import { emptyLog } from '../src/utils/logs';

beforeEach(() => store.clear());

test('settings: defaults, save, reload and clamping', async () => {
  assert.deepEqual(await repo.loadSettings(), repo.DEFAULT_SETTINGS);
  await repo.saveSettings({ language: 'hi', cycleLength: 31, onboarded: true });
  const s = await repo.loadSettings();
  assert.equal(s.language, 'hi');
  assert.equal(s.cycleLength, 31);
  assert.equal(s.onboarded, true);
  assert.equal(s.periodLength, 5);
  store.set('period-tracker:settings', JSON.stringify({ cycleLength: '999', language: 'xx' }));
  const bad = await repo.loadSettings();
  assert.equal(bad.cycleLength, 45);
  assert.equal(bad.language, 'en');
});

test('logs: upsert, sorted read, delete, delete all', async () => {
  await repo.upsertLog({ ...emptyLog('2026-11-02'), water: 3 });
  await repo.upsertLogs([{ ...emptyLog('2026-11-01'), isPeriod: true, flow: 'light' }]);
  await repo.upsertLog({ ...emptyLog('2026-11-02'), water: 5, vrat: true });
  const logs = await repo.getAllLogs();
  assert.deepEqual(logs.map((l) => l.date), ['2026-11-01', '2026-11-02']);
  assert.equal(logs[1].water, 5);
  assert.equal(logs[1].vrat, true);
  await repo.deleteLog('2026-11-01');
  assert.equal((await repo.getAllLogs()).length, 1);
  await repo.deleteAllData();
  assert.equal((await repo.getAllLogs()).length, 0);
});

test('logs: corrupted storage is ignored, invalid dates rejected', async () => {
  store.set('period-tracker:logs', '{not json');
  assert.deepEqual(await repo.getAllLogs(), []);
  store.set('period-tracker:logs', JSON.stringify({ x: { date: 'nope' }, '2026-11-01': { date: '2026-11-01', water: 99, flow: 'bogus' } }));
  const logs = await repo.getAllLogs();
  assert.equal(logs.length, 1);
  assert.equal(logs[0].water, 30);
  assert.equal(logs[0].flow, null);
  await assert.rejects(repo.upsertLog({ ...emptyLog('2026-02-30') }));
});
