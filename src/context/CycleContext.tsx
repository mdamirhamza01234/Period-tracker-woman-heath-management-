import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import type { CycleRecord, DailyLog, Period, CycleStats, Prediction } from '../types';
import { deleteLog, getAllLogs, upsertLog } from '../db/repository';
import { buildCycleRecords, computeStats, derivePeriods, predict } from '../utils/cycle';
import { todayISO } from '../utils/dates';
import { isLogEmpty } from '../utils/logs';
import { useSettings } from './SettingsContext';

interface CycleContextValue {
  today: string;
  logs: DailyLog[];
  logsByDate: Map<string, DailyLog>;
  periods: Period[];
  cycles: CycleRecord[];
  stats: CycleStats;
  prediction: Prediction | null;
  loading: boolean;
  error: Error | null;
  reload: () => Promise<void>;
  /** Saves a log, or removes it when nothing is recorded. */
  saveLog: (log: DailyLog) => Promise<void>;
  removeLog: (date: string) => Promise<void>;
}

const CycleContext = createContext<CycleContextValue | null>(null);

function sortedInsert(logs: DailyLog[], log: DailyLog): DailyLog[] {
  const without = logs.filter((l) => l.date !== log.date);
  without.push(log);
  return without.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

export function CycleProvider({ children }: { children: React.ReactNode }) {
  const { settings, loading: settingsLoading } = useSettings();
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [today, setToday] = useState(todayISO());

  // Keep "today" right when the app is reopened on a new day.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') setToday(todayISO());
    });
    return () => sub.remove();
  }, []);

  const reload = useCallback(async () => {
    setError(null);
    try {
      setLogs(await getAllLogs());
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
    } finally {
      setLoading(false);
    }
  }, []);

  // Reload when settings finish loading, and again after onboarding / a data reset.
  useEffect(() => {
    if (!settingsLoading) void reload();
  }, [settingsLoading, settings.onboarded, reload]);

  const saveLog = useCallback(async (log: DailyLog) => {
    if (isLogEmpty(log)) {
      await deleteLog(log.date);
      setLogs((prev) => prev.filter((l) => l.date !== log.date));
      return;
    }
    await upsertLog(log);
    setLogs((prev) => sortedInsert(prev, log));
  }, []);

  const removeLog = useCallback(async (date: string) => {
    await deleteLog(date);
    setLogs((prev) => prev.filter((l) => l.date !== date));
  }, []);

  const logsByDate = useMemo(() => new Map(logs.map((l) => [l.date, l])), [logs]);
  const periods = useMemo(() => derivePeriods(logs), [logs]);
  const cycles = useMemo(() => buildCycleRecords(periods), [periods]);
  const stats = useMemo(
    () => computeStats(periods, { cycleLength: settings.cycleLength, periodLength: settings.periodLength }, today),
    [periods, settings.cycleLength, settings.periodLength, today],
  );
  const prediction = useMemo(() => predict(periods, stats, today), [periods, stats, today]);

  const value = useMemo<CycleContextValue>(
    () => ({ today, logs, logsByDate, periods, cycles, stats, prediction, loading, error, reload, saveLog, removeLog }),
    [today, logs, logsByDate, periods, cycles, stats, prediction, loading, error, reload, saveLog, removeLog],
  );

  return <CycleContext.Provider value={value}>{children}</CycleContext.Provider>;
}

export function useCycle(): CycleContextValue {
  const ctx = useContext(CycleContext);
  if (!ctx) throw new Error('useCycle must be used inside <CycleProvider>');
  return ctx;
}
