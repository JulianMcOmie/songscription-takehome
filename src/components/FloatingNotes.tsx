'use client';

import React from 'react';
import { useApp } from './Providers';

const CYAN = 'rgba(120,225,255,0.9)';
const MAGENTA = 'rgba(245,150,255,0.9)';
const BLUE = 'rgba(120,190,255,0.9)';

// fixed pixel positions (anchored top-left) so resizing just clips them
// rather than reflowing the notes around
const NOTES = [
  { x: 96, y: 180, size: 34, glyph: '♪', c: CYAN, dur: 7, delay: 0 },
  { x: 224, y: 560, size: 26, glyph: '♫', c: BLUE, dur: 9, delay: 1.2 },
  { x: 368, y: 320, size: 40, glyph: '♩', c: MAGENTA, dur: 8, delay: 0.5 },
  { x: 528, y: 700, size: 28, glyph: '♬', c: CYAN, dur: 10, delay: 2 },
  { x: 720, y: 130, size: 32, glyph: '♪', c: BLUE, dur: 8.5, delay: 0.9 },
  { x: 848, y: 640, size: 36, glyph: '♫', c: MAGENTA, dur: 7.5, delay: 1.6 },
  { x: 1024, y: 270, size: 26, glyph: '♬', c: CYAN, dur: 9.5, delay: 0.3 },
  { x: 1152, y: 720, size: 38, glyph: '♩', c: BLUE, dur: 8, delay: 2.4 },
  { x: 1296, y: 160, size: 30, glyph: '♪', c: MAGENTA, dur: 10.5, delay: 1 },
  { x: 1424, y: 520, size: 34, glyph: '♫', c: CYAN, dur: 9, delay: 0.7 },
  { x: 1560, y: 300, size: 24, glyph: '♩', c: BLUE, dur: 7, delay: 1.9 },
  { x: 624, y: 440, size: 28, glyph: '♬', c: CYAN, dur: 11, delay: 2.6 },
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
            left: `${n.x}px`,
            top: `${n.y}px`,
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
