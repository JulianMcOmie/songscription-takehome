import type { Difficulty, Song } from './types';

/**
 * Preview playback window: start ~10s before where the user left off (or the
 * start if there's less history), loop a 15s span, and return to that same start.
 */
export function previewWindow(song: Song): { from: number; until: number } {
  const leftOff = Math.max(0, Math.min(song.progress, 1)) * song.durationSec;
  const from = Math.max(0, leftOff - 10);
  const until = Math.min(from + 15, song.durationSec);
  return { from, until };
}

export const GENRES = ['Classical', 'Jazz', 'Pop', 'Lo-fi', 'Game', 'Contemporary', 'Blues', 'Folk'];

export const DIFFICULTIES: Difficulty[] = ['Beginner', 'Intermediate', 'Advanced'];

export const KEYS = [
  'C major', 'G major', 'D major', 'A major', 'E major', 'B major', 'F major',
  'B♭ major', 'E♭ major', 'A♭ major', 'D♭ major',
  'A minor', 'E minor', 'B minor', 'F♯ minor', 'C♯ minor', 'G minor', 'D minor', 'C minor',
];

export type LengthBucket = 'Short' | 'Medium' | 'Long';
export const LENGTH_BUCKETS: LengthBucket[] = ['Short', 'Medium', 'Long'];

/** strip any "… at NNN BPM" clause from older stored descriptions */
export function cleanDescription(d: string): string {
  return d.replace(/,?\s*at\s*\d+\s*BPM/i, '');
}

export function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export function lengthBucket(sec: number): LengthBucket {
  return sec < 180 ? 'Short' : sec <= 270 ? 'Medium' : 'Long';
}

export interface DifficultyColor {
  color: string;
  bg: string;
}

/** traffic-light difficulty colours (green → amber → red) */
export function difficultyColors(d: Difficulty): DifficultyColor {
  switch (d) {
    case 'Beginner':
      return { color: 'oklch(0.85 0.13 152)', bg: 'oklch(0.85 0.13 152 / 0.16)' };
    case 'Intermediate':
      return { color: 'oklch(0.85 0.12 85)', bg: 'oklch(0.85 0.12 85 / 0.16)' };
    case 'Advanced':
      return { color: 'oklch(0.73 0.17 25)', bg: 'oklch(0.73 0.17 25 / 0.18)' };
  }
}
