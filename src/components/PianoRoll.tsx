'use client';

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ParsedNote } from '@/lib/types';
import { getTime, isRunning } from '@/lib/audio';

const BLACK = new Set([1, 3, 6, 8, 10]);
const isBlack = (m: number) => BLACK.has(((m % 12) + 12) % 12);

const CYAN_FILL = 'linear-gradient(180deg,rgba(57,212,255,.34),rgba(57,212,255,.06))';
const MAGENTA_FILL = 'linear-gradient(180deg,rgba(232,77,255,.36),rgba(232,77,255,.07))';
const HIT_LINE =
  'linear-gradient(90deg,rgba(57,212,255,0),rgba(57,212,255,.7) 20%,rgba(232,77,255,.7) 80%,rgba(57,212,255,0))';

interface KeyLayout {
  midi: number;
  black: boolean;
  x: number; // %
  w: number; // %
}

/** keyboard range derived from the song, snapped to octaves with a min span */
function keyboardRange(notes: ParsedNote[]): [number, number] {
  let lo = Infinity, hi = -Infinity;
  for (const n of notes) {
    if (n.midi < lo) lo = n.midi;
    if (n.midi > hi) hi = n.midi;
  }
  if (!isFinite(lo)) return [48, 72];
  lo = Math.floor((lo - 1) / 12) * 12;
  hi = Math.ceil((hi + 1) / 12) * 12;
  if (hi - lo < 24) hi = lo + 24;
  return [lo, hi];
}

function buildKeys(lo: number, hi: number): KeyLayout[] {
  const whites: number[] = [];
  for (let m = lo; m <= hi; m++) if (!isBlack(m)) whites.push(m);
  const whiteW = 100 / whites.length;
  const blackW = whiteW * 0.62;
  const idx = new Map<number, number>();
  whites.forEach((m, i) => idx.set(m, i));
  const keys: KeyLayout[] = [];
  for (let m = lo; m <= hi; m++) {
    if (!isBlack(m)) keys.push({ midi: m, black: false, x: idx.get(m)! * whiteW, w: whiteW });
    else {
      const i = idx.get(m + 1);
      if (i == null) continue;
      keys.push({ midi: m, black: true, x: i * whiteW - blackW / 2, w: blackW });
    }
  }
  return keys;
}

export interface PianoRollProps {
  notes: ParsedNote[];
  /** advance the playhead (falling animation) */
  playing?: boolean;
  /** start position in seconds */
  startAt?: number;
  /** loop window end in seconds; the preview loops [0, until] */
  until?: number;
  keyboardHeight?: number;
  /** seconds of upcoming notes visible above the keyboard */
  lookAhead?: number;
  /** called each frame with the current playhead time (seconds) — imperative, no re-render */
  onTime?: (t: number) => void;
  /** when true, follow the audio engine's clock (so visuals stay in sync) */
  syncToAudio?: boolean;
  style?: React.CSSProperties;
}

export default function PianoRoll({
  notes,
  playing = false,
  startAt = 0,
  until,
  keyboardHeight = 30,
  lookAhead = 4,
  onTime,
  syncToAudio = false,
  style,
}: PianoRollProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const noteEls = useRef<(HTMLDivElement | null)[]>([]);
  const keyEls = useRef<Map<number, HTMLDivElement>>(new Map());
  const litRef = useRef<Set<number>>(new Set());
  const clockRef = useRef(startAt);
  const lastTsRef = useRef<number | null>(null);
  const rafRef = useRef(0);
  const [fallH, setFallH] = useState(0);

  const [lo, hi] = useMemo(() => keyboardRange(notes), [notes]);
  const keys = useMemo(() => buildKeys(lo, hi), [lo, hi]);
  const layout = useMemo(() => {
    const m = new Map<number, KeyLayout>();
    keys.forEach((k) => m.set(k.midi, k));
    return m;
  }, [keys]);

  const fullEnd = useMemo(() => notes.reduce((mx, n) => Math.max(mx, n.time + n.duration), 0), [notes]);
  const onTimeRef = useRef(onTime);
  onTimeRef.current = onTime;
  const syncRef = useRef(syncToAudio);
  syncRef.current = syncToAudio;

  // measure the fall area
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => setFallH(Math.max(el.clientHeight - keyboardHeight, 0));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [keyboardHeight]);

  const whiteKeys = useMemo(() => keys.filter((k) => !k.black), [keys]);
  const blackKeys = useMemo(() => keys.filter((k) => k.black), [keys]);

  useEffect(() => {
    if (fallH <= 0) return;
    const pps = fallH / lookAhead;
    const loopStart = startAt;
    const loopEnd = Math.max(until ?? fullEnd, startAt + 0.5);
    const span = Math.max(loopEnd - loopStart, 0.5);
    if (clockRef.current < loopStart || clockRef.current > loopEnd) clockRef.current = loopStart;

    const render = (t: number) => {
      // position falling notes (bottom edge reaches the hit line at note.time)
      for (let i = 0; i < notes.length; i++) {
        const el = noteEls.current[i];
        if (!el) continue;
        const n = notes[i];
        const h = Math.max(n.duration * pps, 4);
        const y = fallH - (n.time - t) * pps - h;
        if (y > fallH || y + h < 0) {
          el.style.opacity = '0';
        } else {
          el.style.opacity = '1';
          el.style.transform = `translate3d(0, ${y}px, 0)`;
          el.style.height = `${h}px`;
        }
      }

      // light keys for currently-sounding notes
      const lit = new Set<number>();
      for (const n of notes) if (t >= n.time && t < n.time + n.duration) lit.add(n.midi);
      const prev = litRef.current;
      if (lit.size !== prev.size || [...lit].some((m) => !prev.has(m))) {
        prev.forEach((m) => {
          if (!lit.has(m)) keyEls.current.get(m)?.classList.remove('pr-lit');
        });
        lit.forEach((m) => {
          if (!prev.has(m)) keyEls.current.get(m)?.classList.add('pr-lit');
        });
        litRef.current = lit;
      }

      onTimeRef.current?.(t);
    };

    // idle: render a single static frame, no continuous loop
    if (!playing) {
      render(clockRef.current);
      return;
    }

    const frame = (ts: number) => {
      if (lastTsRef.current == null) lastTsRef.current = ts;
      const dt = (ts - lastTsRef.current) / 1000;
      lastTsRef.current = ts;
      let c: number;
      if (syncRef.current && isRunning()) {
        // follow the audio clock exactly (already bounded to [loopStart, loopEnd])
        c = getTime();
      } else {
        c = clockRef.current + dt;
        if (c >= loopEnd) c = loopStart + ((c - loopStart) % span);
      }
      clockRef.current = c;
      render(c);
      rafRef.current = requestAnimationFrame(frame);
    };

    lastTsRef.current = null;
    rafRef.current = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafRef.current);
  }, [fallH, lookAhead, notes, playing, startAt, until, fullEnd]);

  // reset clock to the start position when (re)starting
  useEffect(() => {
    clockRef.current = startAt;
  }, [startAt, playing]);

  return (
    <div ref={rootRef} style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#0a0a0c', ...style }}>
      {/* falling-note area */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: keyboardHeight, overflow: 'hidden' }}>
        {whiteKeys.map((k) => (
          <div
            key={`lane-${k.midi}`}
            style={{ position: 'absolute', top: 0, bottom: 0, left: `${k.x}%`, width: 1, background: 'rgba(255,255,255,0.03)' }}
          />
        ))}
        <div ref={trackRef} style={{ position: 'absolute', inset: 0 }}>
          {notes.map((n, i) => {
            const k = layout.get(n.midi);
            if (!k) return null;
            const magenta = isBlack(n.midi);
            return (
              <div
                key={i}
                ref={(el) => { noteEls.current[i] = el; }}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: `${k.x}%`,
                  width: `${Math.max(k.w - 0.3, 0.6)}%`,
                  opacity: 0,
                  borderRadius: 4,
                  background: magenta ? MAGENTA_FILL : CYAN_FILL,
                  border: `1px solid ${magenta ? 'rgba(245,150,255,.8)' : 'rgba(120,225,255,.8)'}`,
                  boxShadow: `0 0 7px ${magenta ? 'rgba(232,77,255,.4)' : 'rgba(57,212,255,.42)'}`,
                  willChange: 'transform',
                }}
              />
            );
          })}
        </div>
        <div
          style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 2, background: HIT_LINE, boxShadow: '0 0 10px rgba(57,212,255,.55)' }}
        />
      </div>

      {/* keyboard */}
      {keyboardHeight > 0 && (
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: keyboardHeight }}>
          {whiteKeys.map((k) => (
            <div
              key={`w-${k.midi}`}
              ref={(el) => { if (el) keyEls.current.set(k.midi, el); }}
              className="pr-white-key"
              style={{ position: 'absolute', top: 0, bottom: 0, left: `${k.x}%`, width: `${k.w}%` }}
            />
          ))}
          {blackKeys.map((k) => (
            <div
              key={`b-${k.midi}`}
              ref={(el) => { if (el) keyEls.current.set(k.midi, el); }}
              className="pr-black-key"
              style={{ position: 'absolute', top: 0, height: '62%', left: `${k.x}%`, width: `${k.w}%`, zIndex: 2 }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
