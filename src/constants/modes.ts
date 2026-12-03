/** The five "life-stage" modes reachable from the hamburger menu. */
export const MODE_IDS = ['period', 'ovulation', 'pregnancy', 'perimenopause', 'symptoms'] as const;
export type ModeId = (typeof MODE_IDS)[number];

export const DEFAULT_MODE: ModeId = 'period';

export const MODE_EMOJI: Record<ModeId, string> = {
  period: '🗓️',
  ovulation: '🧪',
  pregnancy: '🤰',
  perimenopause: '🌡️',
  symptoms: '😣',
};

export function isModeId(value: unknown): value is ModeId {
  return typeof value === 'string' && (MODE_IDS as readonly string[]).includes(value);
}

/** Colours that re-skin the app for each mode (hex, so they work in style props and SVG). */
export interface ModeTheme {
  /** Screen background. */
  bg: string;
  /** Buttons, active tab, highlights. Dark enough for white text (WCAG AA). */
  accent: string;
  /** Pastel fill used by the drawer cards and widgets. */
  soft: string;
  /** Card / divider border. */
  border: string;
  /** Strong text on `soft` backgrounds. */
  ink: string;
}

export const MODE_THEMES: Record<ModeId, ModeTheme> = {
  period: { bg: '#fff1f2', accent: '#e11d48', soft: '#ffc9d6', border: '#ffe4e6', ink: '#881337' },
  ovulation: { bg: '#f0fdfa', accent: '#0f766e', soft: '#cfe8e1', border: '#ccfbf1', ink: '#134e4a' },
  pregnancy: { bg: '#fffbeb', accent: '#b45309', soft: '#ffdca3', border: '#fde68a', ink: '#78350f' },
  perimenopause: { bg: '#f5f3ff', accent: '#6d28d9', soft: '#dccfff', border: '#ddd6fe', ink: '#4c1d95' },
  symptoms: { bg: '#eff6ff', accent: '#1d4ed8', soft: '#d3dfff', border: '#bfdbfe', ink: '#1e3a8a' },
};

export const MODE_ROUTE = (id: ModeId) => `/menu/${id}` as const;
