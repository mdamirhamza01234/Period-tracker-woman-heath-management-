export type LanguageCode = 'en' | 'hi' | 'bn' | 'mr' | 'ta' | 'te';

export type Flow = 'light' | 'medium' | 'heavy';
export type Mood = 'happy' | 'calm' | 'sad' | 'irritable' | 'anxious' | 'tired';
export type Phase = 'menstrual' | 'follicular' | 'fertile' | 'ovulation' | 'luteal' | 'late';
export type MarkKind = 'period' | 'predictedPeriod' | 'ovulation' | 'fertile';
export type Regularity = 'regular' | 'irregular' | 'unknown';

/** One day of tracking. `date` is a local calendar date: YYYY-MM-DD. */
export interface DailyLog {
  date: string;
  isPeriod: boolean;
  flow: Flow | null;
  mood: Mood | null;
  /** 0 = none, 1 = mild, 2 = moderate, 3 = severe */
  cramps: number;
  /** glasses of water */
  water: number;
  /** Vrat / fasting day */
  vrat: boolean;
  notes: string;
}

/** A run of consecutive period days. */
export interface Period {
  start: string;
  end: string;
  length: number;
}

export interface CycleRecord {
  start: string;
  periodEnd: string;
  periodLength: number;
  /** Days until the next period started; null for the most recent cycle. */
  cycleLength: number | null;
}

export interface CycleStats {
  cycleLength: number;
  periodLength: number;
  shortest: number | null;
  longest: number | null;
  /** Valid, recent cycle lengths used for the average. */
  lengths: number[];
  regularity: Regularity;
  usingDefaults: boolean;
}

export interface Prediction {
  lastStart: string;
  /** 1 = first day of the current cycle */
  cycleDay: number;
  cycleLength: number;
  nextStart: string;
  /** Negative when the period is late. */
  daysUntilNext: number;
  isLate: boolean;
  daysLate: number;
  ovulation: string;
  fertileStart: string;
  fertileEnd: string;
  inPeriod: boolean;
  fertileNow: boolean;
  /** Days until the fertile window starts (0 or negative when already started/past). */
  daysToFertile: number;
  phase: Phase;
}

export type DayMarks = Map<string, MarkKind>;

export interface AppSettings {
  language: LanguageCode;
  cycleLength: number;
  periodLength: number;
  onboarded: boolean;
  biometricEnabled: boolean;
}
