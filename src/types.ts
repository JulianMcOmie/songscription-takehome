export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface Song {
  id: number;
  title: string;
  composer: string;
  genre: string;
  difficulty: Difficulty;
  /** total length in seconds */
  lengthSec: number;
  bpm: number;
  keySig: string;
  /** practice progress, 0–1 */
  progress: number;
  recommended: boolean;
  /** >0 places the song in "Continue practicing" (lower = earlier) */
  continueOrder: number;
  /** seed for the deterministic piano-roll art */
  seed: number;
}
