'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronIcon } from './icons';

function ArrowButton({ dir, side, onClick }: { dir: 1 | -1; side: 'left' | 'right'; onClick: () => void }) {
  return (
    <button
      aria-label={dir === 1 ? 'Scroll right' : 'Scroll left'}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      style={{
        position: 'absolute',
        top: 24,
        bottom: 112,
        [side]: 0,
        zIndex: 8,
        width: 56,
        border: 'none',
        cursor: 'pointer',
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: side === 'left' ? 'flex-start' : 'flex-end',
        padding: '0 14px',
        background: `linear-gradient(${side === 'left' ? '90deg' : '270deg'}, rgba(10,10,11,.9), rgba(10,10,11,0))`,
      }}
    >
      <ChevronIcon dir={dir} size={26} />
    </button>
  );
}

/** A titled, horizontally-scrolling carousel. Arrows show on hover, and only
 *  in directions there's actually more to scroll. */
export default function Row({ title, children }: { title: string; children: React.ReactNode }) {
  const rail = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const update = () => {
    const r = rail.current;
    if (!r) return;
    setCanLeft(r.scrollLeft > 4);
    setCanRight(r.scrollLeft + r.clientWidth < r.scrollWidth - 4);
  };

  useEffect(() => {
    const r = rail.current;
    if (!r) return;
    update();
    r.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(r);
    return () => { r.removeEventListener('scroll', update); ro.disconnect(); };
  });

  const nudge = (dir: 1 | -1) => {
    const r = rail.current;
    if (r) r.scrollBy({ left: dir * Math.max(560, r.clientWidth * 0.85), behavior: 'smooth' });
  };

  return (
    <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} style={{ position: 'relative', marginBottom: 6 }}>
      <h2 style={{ font: "700 22px 'Archivo',sans-serif", color: '#f4f4f5', margin: 0, padding: '0 48px' }}>{title}</h2>
      <div style={{ position: 'relative' }}>
        {hovered && canLeft && <ArrowButton dir={-1} side="left" onClick={() => nudge(-1)} />}
        {hovered && canRight && <ArrowButton dir={1} side="right" onClick={() => nudge(1)} />}
        <div ref={rail} className="no-scrollbar" style={{ display: 'flex', gap: 15, overflowX: 'auto', overflowY: 'hidden', padding: '24px 48px 112px' }}>
          {children}
        </div>
      </div>
    </div>
  );
}
