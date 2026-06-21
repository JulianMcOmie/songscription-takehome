import { Midi } from '@tonejs/midi';
import type { Difficulty, ParsedNote } from './types';

export interface ParsedMidi {
  title: string;
  durationSec: number;
  bpm: number;
  keySig: string;
  difficulty: Difficulty;
  noteCount: number;
  pitchRange: [number, number];
  handCount: number;
  notes: ParsedNote[];
  description: string;
}

const PITCH_NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];

// Krumhansl–Schmuckler key profiles
const MAJOR_PROFILE = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const MINOR_PROFILE = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];

function correlate(hist: number[], profile: number[], shift: number): number {
  const n = 12;
  const meanH = hist.reduce((a, b) => a + b, 0) / n;
  const meanP = profile.reduce((a, b) => a + b, 0) / n;
  let num = 0, dh = 0, dp = 0;
  for (let i = 0; i < n; i++) {
    const h = hist[(i + shift) % n] - meanH;
    const p = profile[i] - meanP;
    num += h * p;
    dh += h * h;
    dp += p * p;
  }
  return dh && dp ? num / Math.sqrt(dh * dp) : 0;
}

/** estimate the key from a pitch-class histogram weighted by note duration */
function inferKey(notes: ParsedNote[]): string {
  const hist = new Array(12).fill(0);
  for (const n of notes) hist[((n.midi % 12) + 12) % 12] += n.duration;
  let best = { score: -Infinity, root: 0, major: true };
  for (let root = 0; root < 12; root++) {
    const maj = correlate(hist, MAJOR_PROFILE, root);
    const min = correlate(hist, MINOR_PROFILE, root);
    if (maj > best.score) best = { score: maj, root, major: true };
    if (min > best.score) best = { score: min, root, major: false };
  }
  return `${PITCH_NAMES[best.root]} ${best.major ? 'major' : 'minor'}`;
}

/** max number of simultaneously sounding notes */
function maxPolyphony(notes: ParsedNote[]): number {
  const ev: [number, number][] = [];
  for (const n of notes) {
    ev.push([n.time, 1]);
    ev.push([n.time + n.duration, -1]);
  }
  ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let cur = 0, max = 0;
  for (const [, d] of ev) {
    cur += d;
    if (cur > max) max = cur;
  }
  return max;
}

function scoreDifficulty(maxPoly: number, notesPerSec: number, semitoneRange: number, hands: number): Difficulty {
  // a small weighted score; tuned so the three samples land beginner→advanced
  let score = 0;
  score += maxPoly >= 4 ? 2 : maxPoly >= 2 ? 1 : 0;
  score += notesPerSec >= 5 ? 2 : notesPerSec >= 2.5 ? 1 : 0;
  score += semitoneRange >= 36 ? 2 : semitoneRange >= 18 ? 1 : 0;
  score += hands >= 2 ? 1 : 0;
  if (score >= 5) return 'Advanced';
  if (score >= 2) return 'Intermediate';
  return 'Beginner';
}

function prettifyFilename(filename: string): string {
  return filename
    .replace(/\.midi?$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function parseMidi(buf: ArrayBuffer, filename: string): ParsedMidi {
  const midi = new Midi(buf);

  const notes: ParsedNote[] = midi.tracks
    .flatMap((t) => t.notes)
    .map((n) => ({ midi: n.midi, time: n.time, duration: n.duration, velocity: n.velocity }))
    .sort((a, b) => a.time - b.time);

  if (notes.length === 0) throw new Error('This file has no playable notes.');

  const durationSec = midi.duration;
  const bpm = Math.round(midi.header.tempos[0]?.bpm ?? 120);
  const pitches = notes.map((n) => n.midi);
  const lo = Math.min(...pitches);
  const hi = Math.max(...pitches);

  const embeddedKey = midi.header.keySignatures[0];
  const keySig = embeddedKey?.key
    ? `${embeddedKey.key} ${embeddedKey.scale ?? 'major'}`
    : inferKey(notes);

  const maxPoly = maxPolyphony(notes);
  const notesPerSec = notes.length / Math.max(durationSec, 1);
  const handCount = midi.tracks.filter((t) => t.notes.length > 0).length;
  const difficulty = scoreDifficulty(maxPoly, notesPerSec, hi - lo, handCount);

  const title = (midi.name && midi.name.trim()) || prettifyFilename(filename);

  const octaves = ((hi - lo) / 12).toFixed(1);
  const description =
    `${difficulty} piece in ${keySig}, ${Math.round(durationSec)}s long at ${bpm} BPM. ` +
    `Spans ${octaves} octaves across ${handCount === 1 ? 'one hand' : `${handCount} hands`}, ` +
    `${maxPoly <= 1 ? 'single-note melody' : `up to ${maxPoly}-note chords`}.`;

  return {
    title,
    durationSec,
    bpm,
    keySig,
    difficulty,
    noteCount: notes.length,
    pitchRange: [lo, hi],
    handCount,
    notes,
    description,
  };
}
