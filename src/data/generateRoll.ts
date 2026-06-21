/**
 * Deterministic piano-roll generator.
 *
 * Produces the data a `<PianoRoll>` renders: a set of falling notes (positioned
 * in a normalized 0–100 horizontal space and 0–1 vertical/time space) plus an
 * 88-key-style keyboard layout with a few keys flagged as "lit". Everything is
 * derived from a single integer `seed`, so the same song always yields the same
 * roll across reloads.
 */

export interface RollNote {
  /** left edge, % of width */
  x: number;
  /** width, % of width */
  w: number;
  /** top edge within a single pattern copy, 0–1 */
  y: number;
  /** height (note duration), fraction of a pattern copy */
  h: number;
  /** magenta accent note vs. the default cyan */
  magenta: boolean;
}

export interface RollKey {
  midi: number;
  black: boolean;
  /** left edge, % of width */
  x: number;
  /** width, % of width */
  w: number;
  /** rendered as currently sounding (neon glow) */
  lit: boolean;
}

export interface RollData {
  notes: RollNote[];
  keys: RollKey[];
}

export interface GenerateRollOptions {
  /** lowest MIDI note of the keyboard (default 48 = C3) */
  startMidi?: number;
  /** number of octaves spanned (default 3) */
  octaves?: number;
  /** vertical time-slots of generated melody per pattern copy (default 12) */
  slots?: number;
}

const BLACK = new Set([1, 3, 6, 8, 10]);
const isBlack = (m: number) => BLACK.has(((m % 12) + 12) % 12);

/** Small seeded LCG — fast and stable across browsers. */
function makeRng(seed: number): () => number {
  let s = (Math.imul(seed, 2654435761) >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

type BareKey = Omit<RollKey, 'lit'>;

/** Lay out white + black keys across a normalized 0–100 width. */
function buildKeyboard(startMidi: number, octaves: number): BareKey[] {
  const last = startMidi + octaves * 12;
  const whites: number[] = [];
  for (let m = startMidi; m <= last; m++) if (!isBlack(m)) whites.push(m);

  const whiteW = 100 / whites.length;
  const blackW = whiteW * 0.62;
  const whiteIndex = new Map<number, number>();
  whites.forEach((m, i) => whiteIndex.set(m, i));

  const keys: BareKey[] = [];
  for (let m = startMidi; m <= last; m++) {
    if (!isBlack(m)) {
      keys.push({ midi: m, black: false, x: whiteIndex.get(m)! * whiteW, w: whiteW });
    } else {
      // a black key sits just left of the next white key (m + 1)
      const i = whiteIndex.get(m + 1);
      if (i == null) continue;
      keys.push({ midi: m, black: true, x: i * whiteW - blackW / 2, w: blackW });
    }
  }
  return keys;
}

export function generateRoll(seed: number, options: GenerateRollOptions = {}): RollData {
  const { startMidi = 48, octaves = 3, slots = 12 } = options;
  const bareKeys = buildKeyboard(startMidi, octaves);
  const rnd = makeRng(seed);

  // melody: walk down the time-slots, 1–2 notes per slot (occasional chord)
  const notes: RollNote[] = [];
  for (let t = 0; t < slots; t++) {
    const count = 1 + (rnd() < 0.32 ? 1 : 0);
    for (let c = 0; c < count; c++) {
      const k = bareKeys[Math.floor(rnd() * bareKeys.length)];
      const dur = 0.55 + rnd() * 1.5;
      notes.push({
        x: k.x,
        w: k.w,
        y: t / slots,
        h: Math.min(dur / slots, (slots - t) / slots),
        magenta: rnd() < 0.27,
      });
    }
  }

  // light up a couple of white keys (magenta) and one black key (cyan)
  const whiteKeys = bareKeys.filter((k) => !k.black);
  const blackKeys = bareKeys.filter((k) => k.black);
  const litMidis = new Set<number>();
  litMidis.add(whiteKeys[Math.floor(rnd() * whiteKeys.length)].midi);
  litMidis.add(whiteKeys[Math.floor(rnd() * whiteKeys.length)].midi);
  if (blackKeys.length) litMidis.add(blackKeys[Math.floor(rnd() * blackKeys.length)].midi);

  const keys: RollKey[] = bareKeys.map((k) => ({ ...k, lit: litMidis.has(k.midi) }));

  return { notes, keys };
}
