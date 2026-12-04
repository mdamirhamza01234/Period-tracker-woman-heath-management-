/**
 * Average baby length and weight per week (rounded figures from common antenatal growth charts).
 * Length is crown-to-rump up to week 19 and crown-to-heel from week 20. Weeks 1–3 have no baby yet.
 * Real babies vary, so the UI always says "about".
 */
export interface BabyMetrics {
  lengthCm: number;
  /** null = under 1 gram */
  weightG: number | null;
}

const LENGTH: Record<number, number> = {
  4: 0.1, 5: 0.3, 6: 0.6, 7: 1.3, 8: 1.6, 9: 2.3, 10: 3.1, 11: 4.1, 12: 5.4, 13: 7.4,
  14: 8.7, 15: 10.1, 16: 11.6, 17: 13, 18: 14.2, 19: 15.3, 20: 25.6, 21: 26.7, 22: 27.8, 23: 28.9,
  24: 30, 25: 34.6, 26: 35.6, 27: 36.6, 28: 37.6, 29: 38.6, 30: 39.9, 31: 41.1, 32: 42.4, 33: 43.7,
  34: 45, 35: 46.2, 36: 47.4, 37: 48.6, 38: 49.8, 39: 50.7, 40: 51.2,
};

const WEIGHT: Record<number, number | null> = {
  4: null, 5: null, 6: null, 7: null, 8: 1, 9: 2, 10: 4, 11: 7, 12: 14, 13: 23,
  14: 43, 15: 70, 16: 100, 17: 140, 18: 190, 19: 240, 20: 300, 21: 360, 22: 430, 23: 501,
  24: 600, 25: 660, 26: 760, 27: 875, 28: 1005, 29: 1153, 30: 1319, 31: 1502, 32: 1702, 33: 1918,
  34: 2146, 35: 2383, 36: 2622, 37: 2859, 38: 3083, 39: 3288, 40: 3462,
};

/** null for weeks 1–3 (before the embryo exists). */
export function babyMetricsForWeek(week: number): BabyMetrics | null {
  const w = Math.min(40, Math.max(1, Math.floor(week)));
  if (w < 4) return null;
  return { lengthCm: LENGTH[w], weightG: WEIGHT[w] };
}

/** "7.4 cm", "1.6 cm", "2 mm" for very small embryos. */
export function formatLength(cm: number, lang: 'en' | 'hi'): string {
  if (cm < 1) {
    const mm = Math.round(cm * 10);
    return lang === 'hi' ? `${mm} मिमी` : `${mm} mm`;
  }
  return lang === 'hi' ? `${cm} सेमी` : `${cm} cm`;
}

/** "23 g", "1.3 kg", "under 1 g". */
export function formatWeight(g: number | null, lang: 'en' | 'hi'): string {
  if (g === null) return lang === 'hi' ? '1 ग्राम से कम' : 'under 1 g';
  if (g >= 1000) {
    const kg = Math.round(g / 100) / 10;
    return lang === 'hi' ? `${kg} किलो` : `${kg} kg`;
  }
  return lang === 'hi' ? `${g} ग्राम` : `${g} g`;
}
