import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import i18n, { isSupportedLanguage } from '../localization';
import type { AppSettings, DailyLog, LanguageCode } from '../types';
import {
  CYCLE_LENGTH_RANGE,
  DEFAULT_SETTINGS,
  PERIOD_LENGTH_RANGE,
  deleteAllData,
  loadSettings,
  saveSettings,
  upsertLogs,
} from '../db/repository';
import { addDays, clamp, isValidISO, todayISO } from '../utils/dates';
import { emptyLog } from '../utils/logs';

interface OnboardingInput {
  language: LanguageCode;
  cycleLength: number;
  periodLength: number;
  lastPeriodStart: string;
}

interface SettingsContextValue {
  settings: AppSettings;
  loading: boolean;
  error: Error | null;
  reload: () => Promise<void>;
  updateSettings: (partial: Partial<AppSettings>) => Promise<void>;
  setLanguage: (language: LanguageCode) => Promise<void>;
  completeOnboarding: (input: OnboardingInput) => Promise<void>;
  resetAllData: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const loaded = await loadSettings();
      setSettings(loaded);
      // Only override the device-detected language once the user has picked one.
      if (loaded.onboarded && isSupportedLanguage(loaded.language)) {
        await i18n.changeLanguage(loaded.language);
      }
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const updateSettings = useCallback(async (partial: Partial<AppSettings>) => {
    const clean: Partial<AppSettings> = { ...partial };
    if (clean.cycleLength !== undefined) {
      clean.cycleLength = clamp(Math.round(clean.cycleLength), CYCLE_LENGTH_RANGE.min, CYCLE_LENGTH_RANGE.max);
    }
    if (clean.periodLength !== undefined) {
      clean.periodLength = clamp(Math.round(clean.periodLength), PERIOD_LENGTH_RANGE.min, PERIOD_LENGTH_RANGE.max);
    }
    await saveSettings(clean);
    setSettings((prev) => ({ ...prev, ...clean }));
  }, []);

  const setLanguage = useCallback(
    async (language: LanguageCode) => {
      await i18n.changeLanguage(language);
      await updateSettings({ language });
    },
    [updateSettings],
  );

  const completeOnboarding = useCallback(
    async (input: OnboardingInput) => {
      const today = todayISO();
      if (!isValidISO(input.lastPeriodStart) || input.lastPeriodStart > today) {
        throw new Error('Invalid last period date');
      }
      // Seed the period days so predictions work straight away.
      const seeded: DailyLog[] = [];
      for (let i = 0; i < input.periodLength; i++) {
        const date = addDays(input.lastPeriodStart, i);
        if (date > today) break;
        seeded.push({ ...emptyLog(date), isPeriod: true });
      }
      await upsertLogs(seeded);
      await updateSettings({
        language: input.language,
        cycleLength: input.cycleLength,
        periodLength: input.periodLength,
        onboarded: true,
      });
    },
    [updateSettings],
  );

  const resetAllData = useCallback(async () => {
    await deleteAllData();
    setSettings({ ...DEFAULT_SETTINGS, language: settings.language });
  }, [settings.language]);

  const value = useMemo<SettingsContextValue>(
    () => ({ settings, loading, error, reload, updateSettings, setLanguage, completeOnboarding, resetAllData }),
    [settings, loading, error, reload, updateSettings, setLanguage, completeOnboarding, resetAllData],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside <SettingsProvider>');
  return ctx;
}
