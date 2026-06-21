export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

/** a single parsed MIDI note, in seconds (matches @tonejs/midi's Note fields) */
export interface ParsedNote {
  midi: number;
  time: number;
  duration: number;
  velocity: number;
}

/** the persisted catalogue record (one per uploaded song) */
export interface Song {
  id: string;
  title: string;
  composer: string;
  genre: string;
  difficulty: Difficulty;
  durationSec: number;
  bpm: number;
  keySig: string;
  description: string;
  createdAt: number;
  /** epoch ms of last practice, or null if never practiced */
  lastPracticedAt: number | null;
  /** fraction of the song learned, 0–1 */
  progress: number;
  saved: boolean;

  // ---- derived analysis (computed from the MIDI at upload) ----
  noteCount: number;
  pitchRange: [number, number];
  /** number of non-empty tracks ~ hands/voices */
  handCount: number;

  /** denormalized notes for fast roll rendering + audio (sorted by time) */
  notes: ParsedNote[];
}
