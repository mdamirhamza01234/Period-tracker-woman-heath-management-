import { isValidISO } from '../utils/dates';
import { isStripResult, type HotFlash, type StripTest } from '../utils/lifeStage';

/** Everything the menu screens track beyond the daily period log. */
export interface ExtrasData {
  /** Estimated due date (YYYY-MM-DD) or null when pregnancy tracking has not been set up. */
  dueDate: string | null;
  stripTests: StripTest[];
  hotFlashes: HotFlash[];
  /** date → symptom ids ticked on that day */
  symptoms: Record<string, string[]>;
}

export const EMPTY_EXTRAS: ExtrasData = { dueDate: null, stripTests: [], hotFlashes: [], symptoms: {} };

export const EXTRAS_KEY = 'extras';
const SLOTS = ['morning', 'afternoon', 'evening', 'night'];

/** Defensive parse: stored JSON may be old, partial or hand-edited. */
export function parseExtras(raw: string | null): ExtrasData {
  if (!raw) return EMPTY_EXTRAS;
  try {
    const j = JSON.parse(raw) as Partial<ExtrasData>;
    const symptoms: Record<string, string[]> = {};
    for (const [date, ids] of Object.entries(j.symptoms ?? {})) {
      if (isValidISO(date) && Array.isArray(ids)) symptoms[date] = ids.filter((x): x is string => typeof x === 'string');
    }
    return {
      dueDate: isValidISO(j.dueDate) ? j.dueDate : null,
      stripTests: (j.stripTests ?? []).filter((s): s is StripTest => !!s && isValidISO(s.date) && isStripResult(s.result)),
      hotFlashes: (j.hotFlashes ?? []).filter(
        (h): h is HotFlash =>
          !!h && typeof h.id === 'string' && isValidISO(h.date) && [1, 2, 3].includes(h.severity) && SLOTS.includes(h.slot),
      ),
      symptoms,
    };
  } catch {
    return EMPTY_EXTRAS;
  }
}
