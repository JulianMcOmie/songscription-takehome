import { parseMidi } from './midi';
import { makeSong } from './song';
import { putSong, songCount } from './db';

interface SeedSpec {
  file: string;
  title: string;
  composer: string;
  genre: string;
  progress: number;
  practicedDaysAgo: number | null;
  saved?: boolean;
}

const SEEDS: SeedSpec[] = [
  { file: 'beethoven-fur-elise.mid', title: 'Für Elise', composer: 'Ludwig van Beethoven', genre: 'Classical', progress: 0.83, practicedDaysAgo: 1 },
  { file: 'twinkle-twinkle.mid', title: 'Twinkle Twinkle Little Star', composer: 'Traditional', genre: 'Folk', progress: 0.8, practicedDaysAgo: 3, saved: true },
  { file: 'c-major-scale.mid', title: 'C Major Scale', composer: 'Warm-up', genre: 'Classical', progress: 0.15, practicedDaysAgo: 6 },
];

const DAY = 86_400_000;

/** populate the library from the bundled sample files on first run */
export async function seedIfEmpty(): Promise<void> {
  if ((await songCount()) > 0) return;
  const now = Date.now();

  for (let i = 0; i < SEEDS.length; i++) {
    const spec = SEEDS[i];
    try {
      const res = await fetch(`/samples/${spec.file}`);
      if (!res.ok) throw new Error(`fetch ${spec.file}: ${res.status}`);
      const buf = await res.arrayBuffer();
      const parsed = parseMidi(buf, spec.file);
      const song = makeSong(parsed, {
        title: spec.title,
        composer: spec.composer,
        genre: spec.genre,
        progress: spec.progress,
        saved: spec.saved ?? false,
        // stagger createdAt so "recently uploaded" ordering looks natural
        createdAt: now - (SEEDS.length - i) * DAY,
        lastPracticedAt: spec.practicedDaysAgo != null ? now - spec.practicedDaysAgo * DAY : null,
      });
      await putSong(song, buf);
    } catch (err) {
      console.error('[seed] failed for', spec.file, err);
    }
  }
}
