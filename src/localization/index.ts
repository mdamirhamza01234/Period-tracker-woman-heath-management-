import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'expo-localization';

import type { LanguageCode } from '../types';
import { SUPPORTED_LANGUAGES } from '../constants/languages';
import { bn } from './locales/bn';
import { en } from './locales/en';
import { hi } from './locales/hi';
import { mr } from './locales/mr';
import { ta } from './locales/ta';
import { te } from './locales/te';
import { menuEn, menuHi } from './menuStrings';

export function isSupportedLanguage(code: string | null | undefined): code is LanguageCode {
  return !!code && (SUPPORTED_LANGUAGES as readonly string[]).includes(code);
}

/** Best match between the phone's language and ours; falls back to English. */
export function detectDeviceLanguage(): LanguageCode {
  try {
    const code = getLocales()[0]?.languageCode;
    return isSupportedLanguage(code) ? code : 'en';
  } catch {
    return 'en';
  }
}

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en, menu: menuEn },
    hi: { translation: hi, menu: menuHi },
    bn: { translation: bn },
    mr: { translation: mr },
    ta: { translation: ta },
    te: { translation: te },
  },
  lng: detectDeviceLanguage(),
  fallbackLng: 'en',
  ns: ['translation', 'menu'],
  defaultNS: 'translation',
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
});

export default i18n;
