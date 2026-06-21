import type { Difficulty, Song } from '../types';

// id, title, composer, genre, difficulty, lengthSec, bpm, keySig, progress, recommended, continueOrder
type Row = [
  number,
  string,
  string,
  string,
  Difficulty,
  number,
  number,
  string,
  number,
  0 | 1,
  number,
];

const RAW: Row[] = [
  [1, 'Clair de Lune', 'Claude Debussy', 'Classical', 'Advanced', 302, 66, 'D♭ major', 0.42, 1, 1],
  [2, 'Gymnopédie No. 1', 'Erik Satie', 'Classical', 'Beginner', 198, 60, 'D major', 0.78, 1, 4],
  [3, 'Nocturne Op. 9 No. 2', 'Frédéric Chopin', 'Classical', 'Advanced', 270, 76, 'E♭ major', 0, 1, 0],
  [4, 'Prelude in C', 'J. S. Bach', 'Classical', 'Intermediate', 144, 72, 'C major', 0.15, 0, 3],
  [5, 'First Snow', 'You', 'Contemporary', 'Beginner', 168, 80, 'A minor', 0.55, 0, 2],
  [6, 'Paper Boats', 'You', 'Folk', 'Beginner', 156, 84, 'G major', 0.9, 0, 5],
  [7, 'Midnight Cassette', 'You', 'Lo-fi', 'Beginner', 185, 78, 'F major', 0, 0, 0],
  [8, 'River Drift', 'You', 'Lo-fi', 'Beginner', 170, 82, 'C major', 0, 0, 0],
  [9, 'Autumn Leaves', 'Joseph Kosma', 'Jazz', 'Intermediate', 252, 120, 'G minor', 0, 1, 0],
  [10, 'Blue Hour', 'You', 'Jazz', 'Advanced', 264, 96, 'B♭ major', 0, 1, 0],
  [11, 'Neon Skyline', 'You', 'Pop', 'Intermediate', 222, 112, 'E major', 0, 1, 0],
  [12, 'Three-Quarter Heart', 'You', 'Pop', 'Beginner', 198, 90, 'C major', 0, 0, 0],
  [13, 'Crystal Caverns', 'You', 'Game', 'Intermediate', 210, 104, 'D minor', 0, 0, 0],
  [14, 'Hometown Theme', 'You', 'Game', 'Beginner', 162, 88, 'F major', 0, 0, 0],
  [15, 'Glass Pavilion', 'You', 'Contemporary', 'Intermediate', 234, 72, 'A major', 0, 1, 0],
  [16, 'Storm Étude', 'You', 'Classical', 'Advanced', 288, 132, 'C♯ minor', 0, 1, 0],
  [17, 'Sunday Morning Blues', 'You', 'Blues', 'Intermediate', 216, 100, 'E major', 0, 0, 0],
  [18, 'Reverie No. 2', 'You', 'Contemporary', 'Advanced', 276, 70, 'F♯ minor', 0, 1, 0],
];

export const SONGS: Song[] = RAW.map(
  ([id, title, composer, genre, difficulty, lengthSec, bpm, keySig, progress, recommended, continueOrder]) => ({
    id,
    title,
    composer,
    genre,
    difficulty,
    lengthSec,
    bpm,
    keySig,
    progress,
    recommended: !!recommended,
    continueOrder,
    seed: id * 131 + 7,
  }),
);

export const GENRES = ['Classical', 'Jazz', 'Pop', 'Lo-fi', 'Game', 'Contemporary', 'Blues', 'Folk'];

export type LengthBucket = 'Short' | 'Medium' | 'Long';

export function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export function lengthBucket(sec: number): LengthBucket {
  return sec < 180 ? 'Short' : sec <= 270 ? 'Medium' : 'Long';
}

export interface DifficultyColor {
  color: string;
  bg: string;
}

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
