import React, { useRef } from 'react';
import { ChevronIcon } from './icons';

function ArrowButton({ dir, onClick }: { dir: 1 | -1; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: 34,
        height: 34,
        borderRadius: '50%',
        border: 'none',
        cursor: 'pointer',
        background: 'rgba(255,255,255,.08)',
        color: '#dcdce0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <ChevronIcon dir={dir} />
    </button>
  );
}

/** A titled, horizontally-scrolling carousel of cards (Netflix-style row). */
export default function Row({ title, children }: { title: string; children: React.ReactNode }) {
  const railRef = useRef<HTMLDivElement>(null);

  const nudge = (dir: 1 | -1) => {
    const rail = railRef.current;
    if (rail) rail.scrollBy({ left: dir * Math.max(560, rail.clientWidth * 0.85), behavior: 'smooth' });
  };

  return (
    <div style={{ marginBottom: 6 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 48px' }}>
        <h2 style={{ font: "700 22px 'Archivo',sans-serif", color: '#f4f4f5', margin: 0 }}>{title}</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <ArrowButton dir={-1} onClick={() => nudge(-1)} />
          <ArrowButton dir={1} onClick={() => nudge(1)} />
        </div>
      </div>
      <div
        ref={railRef}
        className="no-scrollbar"
        style={{
          display: 'flex',
          gap: 15,
          overflowX: 'auto',
          padding: '24px 48px 30px',
          scrollSnapType: 'x mandatory',
        }}
      >
        {children}
      </div>
    </div>
  );
}
