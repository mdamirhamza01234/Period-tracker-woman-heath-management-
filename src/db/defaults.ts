import type { AppSettings, LanguageCode } from '../types';
import { SUPPORTED_LANGUAGES } from '../constants/languages';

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

/** Turns raw stored key/value pairs into validated settings. */
export function parseSettings(map: Map<string, string>): AppSettings {
  const language = map.get('language') as LanguageCode | undefined;
  return {
    language: language && SUPPORTED_LANGUAGES.includes(language) ? language : DEFAULT_SETTINGS.language,
    cycleLength: toInt(map.get('cycleLength'), DEFAULT_SETTINGS.cycleLength, CYCLE_LENGTH_RANGE.min, CYCLE_LENGTH_RANGE.max),
    periodLength: toInt(map.get('periodLength'), DEFAULT_SETTINGS.periodLength, PERIOD_LENGTH_RANGE.min, PERIOD_LENGTH_RANGE.max),
    onboarded: map.get('onboarded') === '1',
    biometricEnabled: map.get('biometricEnabled') === '1',
  };
}

/** Settings changes as [key, value] pairs ready to store. */
export function settingsToEntries(partial: Partial<AppSettings>): [string, string][] {
  const entries: [string, string][] = [];
  if (partial.language !== undefined) entries.push(['language', partial.language]);
  if (partial.cycleLength !== undefined) entries.push(['cycleLength', String(partial.cycleLength)]);
  if (partial.periodLength !== undefined) entries.push(['periodLength', String(partial.periodLength)]);
  if (partial.onboarded !== undefined) entries.push(['onboarded', partial.onboarded ? '1' : '0']);
  if (partial.biometricEnabled !== undefined) entries.push(['biometricEnabled', partial.biometricEnabled ? '1' : '0']);
  return entries;
}
