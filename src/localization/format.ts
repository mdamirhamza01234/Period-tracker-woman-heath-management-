import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { parseISO } from '../utils/dates';

/** Date formatting that follows the app language (no dependency on device Intl data). */
export function useDateFormat() {
  const { t } = useTranslation();

  const months = useCallback((): string[] => t('calendar.months', { returnObjects: true }) as unknown as string[], [t]);
  const monthsShort = useCallback(
    (): string[] => t('calendar.monthsShort', { returnObjects: true }) as unknown as string[],
    [t],
  );

  /** "29 Nov" */
  const short = useCallback(
    (iso: string): string => {
      const d = parseISO(iso);
      return `${d.getDate()} ${monthsShort()[d.getMonth()] ?? ''}`;
    },
    [monthsShort],
  );

  /** "29 November 2026" */
  const long = useCallback(
    (iso: string): string => {
      const d = parseISO(iso);
      return `${d.getDate()} ${months()[d.getMonth()] ?? ''} ${d.getFullYear()}`;
    },
    [months],
  );

  const monthName = useCallback((month: number): string => months()[month] ?? '', [months]);

  return { short, long, monthName };
}
