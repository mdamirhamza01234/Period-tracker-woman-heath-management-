import type { LanguageCode } from '../types';

export const SUPPORTED_LANGUAGES: readonly LanguageCode[] = ['en', 'hi', 'bn', 'mr', 'ta', 'te'];

/** Each language is shown in its own script so people can always find theirs. */
export const LANGUAGE_NAMES: Record<LanguageCode, { native: string; english: string }> = {
  en: { native: 'English', english: 'English' },
  hi: { native: 'हिन्दी', english: 'Hindi' },
  bn: { native: 'বাংলা', english: 'Bengali' },
  mr: { native: 'मराठी', english: 'Marathi' },
  ta: { native: 'தமிழ்', english: 'Tamil' },
  te: { native: 'తెలుగు', english: 'Telugu' },
};
