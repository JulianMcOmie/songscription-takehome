'use client';

import React from 'react';
import { useApp } from './Providers';

const CYAN = 'rgba(120,225,255,0.9)';
const MAGENTA = 'rgba(245,150,255,0.9)';
const BLUE = 'rgba(120,190,255,0.9)';

// deterministic scatter so it's stable across renders / SSR
const NOTES = [
  { left: 6, top: 20, size: 34, glyph: '♪', c: CYAN, dur: 7, delay: 0 },
  { left: 14, top: 64, size: 26, glyph: '♫', c: BLUE, dur: 9, delay: 1.2 },
  { left: 23, top: 36, size: 40, glyph: '♩', c: MAGENTA, dur: 8, delay: 0.5 },
  { left: 33, top: 80, size: 28, glyph: '♬', c: CYAN, dur: 10, delay: 2 },
  { left: 45, top: 14, size: 32, glyph: '♪', c: BLUE, dur: 8.5, delay: 0.9 },
  { left: 53, top: 72, size: 36, glyph: '♫', c: MAGENTA, dur: 7.5, delay: 1.6 },
  { left: 64, top: 30, size: 26, glyph: '♬', c: CYAN, dur: 9.5, delay: 0.3 },
  { left: 72, top: 82, size: 38, glyph: '♩', c: BLUE, dur: 8, delay: 2.4 },
  { left: 81, top: 18, size: 30, glyph: '♪', c: MAGENTA, dur: 10.5, delay: 1 },
  { left: 89, top: 58, size: 34, glyph: '♫', c: CYAN, dur: 9, delay: 0.7 },
  { left: 95, top: 32, size: 24, glyph: '♩', c: BLUE, dur: 7, delay: 1.9 },
  { left: 39, top: 50, size: 28, glyph: '♬', c: CYAN, dur: 11, delay: 2.6 },
];

export default function FloatingNotes() {
  const { activeId } = useApp();
  const playing = activeId !== null;

  return (
    <div className={`fn-layer${playing ? ' fn-playing' : ''}`} aria-hidden>
      {NOTES.map((n, i) => (
        <span
          key={i}
          className="fn-note"
          style={{
            left: `${n.left}%`,
            top: `${n.top}%`,
            fontSize: n.size,
            lineHeight: 1,
            color: n.c,
            textShadow: `0 0 10px ${n.c}`,
            // constant animation; only the amplitude (CSS vars) changes on play,
            // so toggling never restarts it (no teleport)
            animation: `fn-bob ${n.dur}s ease-in-out ${n.delay}s infinite`,
          }}
        >
          {n.glyph}
        </span>
      ))}
    </div>
  );
}
