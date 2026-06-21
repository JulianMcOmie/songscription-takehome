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

  const from = opts.from ?? 0;
  const fullEnd = notes.reduce((m, n) => Math.max(m, n.time + n.duration), 0);
  const end = Math.max(opts.until ?? fullEnd, from + 0.5);

  part = new Tone.Part((time, n: ParsedNote) => {
    synth!.triggerAttackRelease(Tone.Frequency(n.midi, 'midi').toFrequency(), n.duration, time, n.velocity);
  }, notes.map((n) => [n.time, n] as [number, ParsedNote])).start(0);
  part.loop = false;

  // loop the Transport itself so getTime() stays bounded to [from, end];
  // the visual roll reads getTime() to stay perfectly in sync
  Tone.Transport.loop = true;
  Tone.Transport.loopStart = from;
  Tone.Transport.loopEnd = end;
  Tone.Transport.seconds = from;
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
  Tone.Transport.loop = false;
  if (activeId !== null) {
    activeId = null;
    notify();
  }
}

/** current transport time in seconds (bounded to the loop window) */
export function getTime(): number {
  return Tone.Transport.seconds;
}

export function isRunning(): boolean {
  return Tone.Transport.state === 'started';
}

/** pause playback (e.g. when the tab is hidden), keeping the position */
export function pause(): void {
  if (Tone.Transport.state === 'started') Tone.Transport.pause();
}

/** resume from a pause if a song is loaded */
export function resume(): void {
  if (part && Tone.Transport.state === 'paused') Tone.Transport.start();
}

export function getActiveId(): string | null {
  return activeId;
}
