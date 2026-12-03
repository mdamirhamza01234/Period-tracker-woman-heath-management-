import type { RemedyId } from './options';

export const SYMPTOM_IDS = [
  'cramps', 'bloating', 'mood', 'headache', 'fatigue', 'backache',
  'acne', 'nausea', 'tender', 'cravings', 'insomnia', 'hotflash',
] as const;
export type SymptomId = (typeof SYMPTOM_IDS)[number];

export const SYMPTOM_EMOJI: Record<SymptomId, string> = {
  cramps: '😣',
  bloating: '🎈',
  mood: '🎭',
  headache: '🤕',
  fatigue: '😴',
  backache: '🧍‍♀️',
  acne: '😖',
  nausea: '🤢',
  tender: '💗',
  cravings: '🍫',
  insomnia: '🌙',
  hotflash: '🔥',
};

/** Which home-remedy card matches a symptom (the card set already exists under insights.remedies). */
export const SYMPTOM_REMEDY: Partial<Record<SymptomId, RemedyId>> = {
  cramps: 'cramps',
  backache: 'cramps',
  bloating: 'bloating',
  nausea: 'bloating',
  fatigue: 'energy',
  insomnia: 'energy',
  mood: 'mood',
  headache: 'mood',
};
