import * as Tone from 'tone';
import type { ParsedNote } from './types';

// A single global player so only one song is ever audible at a time.
// The visual roll reads `getTime()` to stay perfectly in sync with the audio.

let synth: Tone.PolySynth | null = null;
let part: Tone.Part | null = null;
let activeId: string | null = null;
let muted = false;
const listeners = new Set<() => void>();

async function ensure() {
  await Tone.start();
  if (!synth) {
    const reverb = new Tone.Reverb({ decay: 2.6, wet: 0.16 }).toDestination();
    synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.006, decay: 0.32, sustain: 0.22, release: 1.1 },
      volume: -9,
    }).connect(reverb);
  }
  Tone.getDestination().mute = muted;
}

/** resume the audio context (must be called from a user gesture) */
export async function unlock(): Promise<void> {
  await Tone.start();
}

export function setMuted(value: boolean): void {
  muted = value;
  Tone.getDestination().mute = value;
  notify();
}

export function isMuted(): boolean {
  return muted;
}

function notify() {
  listeners.forEach((l) => l());
}

export function onAudioChange(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export interface PlayOpts {
  from?: number;
  /** loop window end; preview loops [0, until] */
  until?: number;
  loop?: boolean;
}

export async function playSong(id: string, notes: ParsedNote[], opts: PlayOpts = {}): Promise<void> {
  await ensure();
  stopSong();
  activeId = id;

  const end = opts.until ?? notes.reduce((m, n) => Math.max(m, n.time + n.duration), 0);

  part = new Tone.Part((time, n: ParsedNote) => {
    synth!.triggerAttackRelease(Tone.Frequency(n.midi, 'midi').toFrequency(), n.duration, time, n.velocity);
  }, notes.map((n) => [n.time, n] as [number, ParsedNote])).start(0);
  part.loop = opts.loop ?? true;
  part.loopStart = 0;
  part.loopEnd = Math.max(end, 0.5);

  Tone.Transport.seconds = opts.from ?? 0;
  Tone.Transport.start();
  notify();
}

export function stopSong(): void {
  if (part) {
    part.stop();
    part.dispose();
    part = null;
  }
  Tone.Transport.stop();
  Tone.Transport.cancel();
  if (activeId !== null) {
    activeId = null;
    notify();
  }
}

/** current transport time in seconds (unbounded; callers modulo by the loop window) */
export function getTime(): number {
  return Tone.Transport.seconds;
}

export function getActiveId(): string | null {
  return activeId;
}
