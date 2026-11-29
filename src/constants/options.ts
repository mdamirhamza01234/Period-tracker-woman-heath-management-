import type { Flow, Mood } from '../types';

export const FLOW_OPTIONS: { id: Flow; emoji: string }[] = [
  { id: 'light', emoji: '💧' },
  { id: 'medium', emoji: '🩸' },
  { id: 'heavy', emoji: '🌊' },
];

export const MOOD_OPTIONS: { id: Mood; emoji: string }[] = [
  { id: 'happy', emoji: '😊' },
  { id: 'calm', emoji: '😌' },
  { id: 'sad', emoji: '😢' },
  { id: 'irritable', emoji: '😠' },
  { id: 'anxious', emoji: '😰' },
  { id: 'tired', emoji: '😴' },
];

export const CRAMP_OPTIONS: { level: number; id: 'none' | 'mild' | 'moderate' | 'severe'; emoji: string }[] = [
  { level: 0, id: 'none', emoji: '🙂' },
  { level: 1, id: 'mild', emoji: '😕' },
  { level: 2, id: 'moderate', emoji: '😣' },
  { level: 3, id: 'severe', emoji: '😭' },
];

export const WATER_TARGET = 8;

export const REMEDY_IDS = ['cramps', 'bloating', 'energy', 'mood', 'vrat'] as const;
export type RemedyId = (typeof REMEDY_IDS)[number];

export const REMEDY_EMOJI: Record<RemedyId, string> = {
  cramps: '🫖',
  bloating: '🌿',
  energy: '🍯',
  mood: '🧘',
  vrat: '🪔',
};

/** Hex values matching the Tailwind classes used elsewhere (needed for SVG). */
export const COLORS = {
  rose50: '#fff1f2',
  rose100: '#ffe4e6',
  rose200: '#fecdd3',
  rose400: '#fb7185',
  rose500: '#f43f5e',
  violet200: '#ddd6fe',
  violet400: '#a78bfa',
  stone800: '#292524',
  white: '#ffffff',
} as const;
