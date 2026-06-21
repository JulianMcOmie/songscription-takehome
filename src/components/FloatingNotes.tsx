'use client';

import React from 'react';
import { useApp } from './Providers';

const CYAN = { fill: 'rgba(57,212,255,.16)', border: 'rgba(120,225,255,.75)', glow: 'rgba(57,212,255,.4)' };
const MAGENTA = { fill: 'rgba(232,77,255,.16)', border: 'rgba(245,150,255,.75)', glow: 'rgba(232,77,255,.4)' };
const BLUE = { fill: 'rgba(7,159,252,.16)', border: 'rgba(120,190,255,.75)', glow: 'rgba(7,159,252,.4)' };

// deterministic scatter so it's stable across renders / SSR
const NOTES = [
  { left: 6, top: 18, w: 16, h: 46, c: CYAN, dur: 7, delay: 0 },
  { left: 14, top: 62, w: 14, h: 60, c: BLUE, dur: 9, delay: 1.2 },
  { left: 23, top: 34, w: 18, h: 38, c: MAGENTA, dur: 8, delay: 0.5 },
  { left: 32, top: 78, w: 13, h: 52, c: CYAN, dur: 10, delay: 2 },
  { left: 44, top: 12, w: 15, h: 64, c: BLUE, dur: 8.5, delay: 0.9 },
  { left: 52, top: 70, w: 17, h: 40, c: MAGENTA, dur: 7.5, delay: 1.6 },
  { left: 63, top: 28, w: 14, h: 56, c: CYAN, dur: 9.5, delay: 0.3 },
  { left: 71, top: 80, w: 16, h: 44, c: BLUE, dur: 8, delay: 2.4 },
  { left: 80, top: 16, w: 13, h: 58, c: MAGENTA, dur: 10.5, delay: 1 },
  { left: 88, top: 56, w: 15, h: 48, c: CYAN, dur: 9, delay: 0.7 },
  { left: 94, top: 30, w: 12, h: 40, c: BLUE, dur: 7, delay: 1.9 },
  { left: 38, top: 48, w: 14, h: 50, c: CYAN, dur: 11, delay: 2.6 },
];

export default function FloatingNotes() {
  const { activeId } = useApp();
  const playing = activeId !== null;

  return (
    <div className="fn-layer" aria-hidden>
      {NOTES.map((n, i) => (
        <span
          key={i}
          className="fn-note"
          style={{
            left: `${n.left}%`,
            top: `${n.top}%`,
            width: n.w,
            height: n.h,
            background: `linear-gradient(180deg, ${n.c.fill}, transparent)`,
            border: `1.5px solid ${n.c.border}`,
            boxShadow: `0 0 12px ${n.c.glow}`,
            animation: playing
              ? `fn-wiggle ${(n.dur * 0.45).toFixed(2)}s ease-in-out ${n.delay}s infinite`
              : `fn-float ${n.dur}s ease-in-out ${n.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
