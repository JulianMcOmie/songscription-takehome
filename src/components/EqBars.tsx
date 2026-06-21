import React from 'react';

interface EqBarsProps {
  color?: string;
  height?: number;
  count?: number;
}

const DELAYS = [-0.1, -0.42, -0.66, -0.28];

/** Animated "now playing" equalizer bars. */
export default function EqBars({ color = 'oklch(0.8 0.16 245)', height = 15, count = 4 }: EqBarsProps) {
  return (
    <div style={{ display: 'flex', gap: 2.5, alignItems: 'flex-end', height }}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            width: 3,
            height: '100%',
            background: color,
            borderRadius: 2,
            transformOrigin: 'bottom',
            animation: 'pr-eq 0.85s ease-in-out infinite',
            animationDelay: `${DELAYS[i % DELAYS.length]}s`,
          }}
        />
      ))}
    </div>
  );
}
