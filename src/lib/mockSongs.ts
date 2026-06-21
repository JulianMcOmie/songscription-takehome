import type { Song, ParsedNote } from './types';
import { GENRES, KEYS, DIFFICULTIES } from './format';

// small seeded PRNG so each generated song is stable for a given index
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ADJ = ['Crimson', 'Velvet', 'Midnight', 'Golden', 'Silent', 'Electric', 'Frozen', 'Lunar', 'Crystal', 'Hidden', 'Wandering', 'Scarlet', 'Azure', 'Emerald', 'Faded', 'Distant', 'Gentle', 'Restless', 'Ember', 'Hollow', 'Sapphire', 'Northern', 'Quiet', 'Wild', 'Paper', 'Neon', 'Marble', 'Amber'];
const NOUN = ['Reverie', 'Sonata', 'Nocturne', 'Waltz', 'Prelude', 'Echoes', 'Horizon', 'Cascade', 'Lullaby', 'Voyage', 'Mirage', 'Serenade', 'Daydream', 'Rhapsody', 'Interlude', 'Étude', 'Fantasy', 'Meridian', 'Aria', 'Pulse', 'Drift', 'Bloom', 'Tide', 'Whisper', 'Cadence', 'Ember', 'Vigil', 'Lament'];
const COMPOSERS = ['You', 'A. Rivera', 'M. Tanaka', 'L. Novak', 'J. Okafor', 'S. Bergström', 'C. Mendes', 'D. Petrov', 'N. Haddad', 'E. Larsen', 'You', 'You', 'R. Castellanos'];

const MAJOR = [0, 2, 4, 5, 7, 9, 11];

function mockNotes(r: () => number, durationSec: number): ParsedNote[] {
  const notes: ParsedNote[] = [];
  const root = 48 + Math.floor(r() * 7);
  const beat = 0.3 + r() * 0.3;
  let t = 0;
  while (t < durationSec && notes.length < 28) {
    const midi = root + MAJOR[Math.floor(r() * MAJOR.length)] + Math.floor(r() * 3) * 12;
    const dur = beat * (1 + Math.floor(r() * 2));
    notes.push({ midi, time: t, duration: Math.min(dur, durationSec - t), velocity: 0.6 + r() * 0.3 });
    if (r() < 0.22) notes.push({ midi: midi + (r() < 0.5 ? 4 : 7), time: t, duration: dur, velocity: 0.55 + r() * 0.3 });
    t += beat * (1 + Math.floor(r() * 2));
  }
  return notes;
}

function pick<T>(r: () => number, arr: T[]): T {
  return arr[Math.floor(r() * arr.length)];
}

/** generate `count` fully-mocked songs (random notes + metadata) */
export function generateMockSongs(count: number): Song[] {
  const now = Date.now();
  const out: Song[] = [];
  for (let i = 0; i < count; i++) {
    const r = rng(i * 2654435761 + 12345);
    const durationSec = 45 + Math.floor(r() * 300);
    const notes = mockNotes(r, durationSec);
    const pitches = notes.map((n) => n.midi);
    const lo = pitches.length ? Math.min(...pitches) : 60;
    const hi = pitches.length ? Math.max(...pitches) : 72;
    const realDur = notes.reduce((m, n) => Math.max(m, n.time + n.duration), durationSec);

    const practiced = r() < 0.45;
    const progress = practiced ? Math.round((0.05 + r() * 0.9) * 100) / 100 : 0;

    out.push({
      id: `mock-${i}-${Math.floor(r() * 1e6)}`,
      title: `${pick(r, ADJ)} ${pick(r, NOUN)}`,
      composer: pick(r, COMPOSERS),
      genre: pick(r, GENRES),
      difficulty: pick(r, DIFFICULTIES),
      durationSec: realDur,
      bpm: 60 + Math.floor(r() * 100),
      keySig: pick(r, KEYS),
      description: 'A generated demo piece for testing the catalogue at scale.',
      createdAt: now - i * 3_600_000,
      lastPracticedAt: practiced ? now - Math.floor(r() * 30) * 86_400_000 : null,
      progress,
      saved: r() < 0.18,
      noteCount: notes.length,
      pitchRange: [lo, hi],
      handCount: 1 + (r() < 0.5 ? 1 : 0),
      notes,
    });
  }
  return out;
}
