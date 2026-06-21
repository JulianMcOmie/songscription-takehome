import type { Song } from './types';
import type { ParsedMidi } from './midi';
import { GENRES } from './format';

function newId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `s_${Date.now()}_${Math.floor(Math.random() * 1e6)}`;
}

/** build a Song record from parsed MIDI; `overrides` carry mock/curated fields */
export function makeSong(parsed: ParsedMidi, overrides: Partial<Song> = {}): Song {
  return {
    id: newId(),
    title: parsed.title,
    composer: '',
    genre: GENRES[Math.floor(Math.random() * GENRES.length)],
    difficulty: parsed.difficulty,
    durationSec: parsed.durationSec,
    bpm: parsed.bpm,
    keySig: parsed.keySig,
    description: parsed.description,
    createdAt: Date.now(),
    lastPracticedAt: null,
    progress: 0,
    saved: false,
    noteCount: parsed.noteCount,
    pitchRange: parsed.pitchRange,
    handCount: parsed.handCount,
    notes: parsed.notes,
    ...overrides,
  };
}
