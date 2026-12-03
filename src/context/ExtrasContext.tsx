import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { loadKV, saveKV } from '../db/repository';
import type { HotFlash, StripResult } from '../utils/lifeStage';
import { EMPTY_EXTRAS, EXTRAS_KEY, parseExtras, type ExtrasData } from './extrasParse';
import { useSettings } from './SettingsContext';

export { EMPTY_EXTRAS, parseExtras, type ExtrasData };

interface ExtrasContextValue {
  extras: ExtrasData;
  setDueDate: (date: string | null) => void;
  addStripTest: (date: string, result: StripResult) => void;
  removeStripTest: (date: string) => void;
  addHotFlash: (flash: Omit<HotFlash, 'id'>) => void;
  removeHotFlash: (id: string) => void;
  toggleSymptom: (date: string, id: string) => void;
}

const ExtrasContext = createContext<ExtrasContextValue | null>(null);

export function ExtrasProvider({ children }: { children: React.ReactNode }) {
  const { settings } = useSettings();
  const [extras, setExtras] = useState<ExtrasData>(EMPTY_EXTRAS);
  const latest = useRef<ExtrasData>(EMPTY_EXTRAS);
  const loaded = useRef(false);

  const commit = useCallback((next: ExtrasData) => {
    latest.current = next;
    setExtras(next);
    saveKV(EXTRAS_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  useEffect(() => {
    let alive = true;
    loadKV(EXTRAS_KEY)
      .then((raw) => {
        if (!alive) return;
        loaded.current = true;
        // Don't clobber edits made while loading.
        if (latest.current === EMPTY_EXTRAS) {
          latest.current = parseExtras(raw);
          setExtras(latest.current);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  // "Delete all data" wipes these too.
  useEffect(() => {
    if (!settings.onboarded) {
      latest.current = EMPTY_EXTRAS;
      setExtras(EMPTY_EXTRAS);
    }
  }, [settings.onboarded]);

  const value = useMemo<ExtrasContextValue>(
    () => ({
      extras,
      setDueDate: (dueDate) => commit({ ...latest.current, dueDate }),
      addStripTest: (date, result) =>
        commit({
          ...latest.current,
          // one result per day — logging again replaces it
          stripTests: [...latest.current.stripTests.filter((s) => s.date !== date), { date, result }].sort((a, b) =>
            a.date < b.date ? -1 : 1,
          ),
        }),
      removeStripTest: (date) => commit({ ...latest.current, stripTests: latest.current.stripTests.filter((s) => s.date !== date) }),
      addHotFlash: (flash) =>
        commit({
          ...latest.current,
          hotFlashes: [...latest.current.hotFlashes, { ...flash, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}` }],
        }),
      removeHotFlash: (id) => commit({ ...latest.current, hotFlashes: latest.current.hotFlashes.filter((h) => h.id !== id) }),
      toggleSymptom: (date, id) => {
        const current = latest.current.symptoms[date] ?? [];
        const nextIds = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
        const symptoms = { ...latest.current.symptoms };
        if (nextIds.length) symptoms[date] = nextIds;
        else delete symptoms[date];
        commit({ ...latest.current, symptoms });
      },
    }),
    [extras, commit],
  );

  return <ExtrasContext.Provider value={value}>{children}</ExtrasContext.Provider>;
}

export function useExtras(): ExtrasContextValue {
  const ctx = useContext(ExtrasContext);
  if (!ctx) throw new Error('useExtras must be used inside <ExtrasProvider>');
  return ctx;
}
