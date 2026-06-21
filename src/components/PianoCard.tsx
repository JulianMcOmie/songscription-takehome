'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { RollFace } from './SongFace';
import MuteButton from './MuteButton';
import { PlayIcon, InfoIcon, PlusIcon, CheckIcon } from './icons';
import { difficultyColors, fmtTime, previewWindow } from '@/lib/format';
import { useApp } from './Providers';
import type { Song } from '@/lib/types';

const HOVER_DELAY = 400;

export default function PianoCard({ song }: { song: Song }) {
  const router = useRouter();
  const { activeId, play, stop, toggleSaved } = useApp();
  const [hovered, setHovered] = useState(false);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dc = difficultyColors(song.difficulty);
  const pct = Math.round(Math.max(0, Math.min(song.progress, 1)) * 100);
  const practiced = song.progress > 0;
  const { from, until } = previewWindow(song);

  const playheadRef = useRef<HTMLDivElement>(null);
  const onTime = useCallback(
    (t: number) => {
      const el = playheadRef.current;
      if (el) el.style.left = `${Math.min(100, (t / song.durationSec) * 100)}%`;
    },
    [song.durationSec],
  );

  const enter = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setHovered(true), HOVER_DELAY);
  };
  const leave = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    setHovered(false);
  };

  useEffect(() => {
    if (hovered) play(song, { from, until });
    else if (activeId === song.id) stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hovered]);

  useEffect(() => {
    return () => {
      if (hoverTimer.current) clearTimeout(hoverTimer.current);
      if (activeId === song.id) stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const open = () => router.push(`/song/${song.id}`);

  return (
    <div
      onMouseEnter={enter}
      onMouseLeave={leave}
      onClick={open}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        cursor: 'pointer',
        zIndex: hovered ? 20 : 1,
        transformOrigin: 'center top',
        transform: hovered ? 'scale(1.08)' : 'none',
        transition: 'transform .28s cubic-bezier(.2,.7,.2,1)',
        fontFamily: "'Hanken Grotesk',sans-serif",
      }}
    >
      {/* roll (the full card face — never squished) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          overflow: 'hidden',
          background: '#0d1110',
          borderRadius: hovered ? '9px 9px 0 0' : 9,
          border: `1px solid ${hovered ? 'rgba(255,255,255,.18)' : 'rgba(255,255,255,.07)'}`,
          borderBottom: hovered ? 'none' : undefined,
          boxShadow: hovered ? '0 24px 50px rgba(0,0,0,.6)' : 'none',
          transition: 'border-color .2s',
        }}
      >
        <RollFace song={song} live={hovered} keyboardHeight={26} lookAhead={4} startAt={from} until={until} onTime={onTime} syncToAudio={activeId === song.id} />

        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: '10px 11px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', pointerEvents: 'none' }}>
          <span style={{ font: "600 10px/1 'Hanken Grotesk',sans-serif", letterSpacing: '.05em', textTransform: 'uppercase', padding: '4px 8px', borderRadius: 5, color: dc.color, background: dc.bg }}>{song.difficulty}</span>
          <span style={{ font: "600 11px/1 'Hanken Grotesk',sans-serif", color: '#e6e6ea', padding: '4px 7px', borderRadius: 5, background: 'rgba(0,0,0,.5)', opacity: hovered ? 0 : 1, transition: 'opacity .2s' }}>{fmtTime(song.durationSec)}</span>
        </div>

        {hovered && <MuteButton size={28} style={{ position: 'absolute', top: 9, right: 9 }} />}

        {/* timeline: learned fill (always) + playhead (on hover) */}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 4, background: 'rgba(255,255,255,.16)', zIndex: 5 }}>
          {practiced && <div style={{ height: '100%', width: `${pct}%`, background: 'oklch(0.62 0.13 245)' }} />}
          <div ref={playheadRef} style={{ position: 'absolute', top: -2, width: 3, height: 8, borderRadius: 2, background: 'oklch(0.9 0.15 245)', boxShadow: '0 0 8px oklch(0.85 0.16 245)', transform: 'translateX(-50%)', opacity: hovered ? 1 : 0, transition: 'opacity .2s' }} />
        </div>
      </div>

      {/* info panel — added BELOW the roll on hover (doesn't squish the roll) */}
      <div
        style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          height: 88,
          padding: '10px 12px',
          background: '#101216',
          border: '1px solid rgba(255,255,255,.18)',
          borderTop: 'none',
          borderRadius: '0 0 9px 9px',
          boxShadow: '0 24px 50px rgba(0,0,0,.6)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 7,
          overflow: 'hidden',
          opacity: hovered ? 1 : 0,
          transition: 'opacity .2s ease .04s',
          pointerEvents: hovered ? 'auto' : 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <button onClick={(e) => { e.stopPropagation(); open(); }} title="Practice" style={btn('#f4f4f5', '#0a0a0b')}>
            <PlayIcon size={12} color="#0a0a0b" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); toggleSaved(song.id); }} title={song.saved ? 'Saved' : 'Save'} style={btn()}>
            {song.saved ? <CheckIcon size={13} color="oklch(0.82 0.15 245)" /> : <PlusIcon size={13} />}
          </button>
          <button onClick={(e) => { e.stopPropagation(); open(); }} title="Details" style={btn()}>
            <InfoIcon size={13} />
          </button>
          <span style={{ marginLeft: 'auto', font: "700 11px 'Hanken Grotesk',sans-serif", color: practiced ? 'oklch(0.85 0.15 245)' : '#7d7d85' }}>
            {practiced ? `${pct}% learned` : 'New'}
          </span>
        </div>
        <div style={{ font: "800 13px/1.1 'Archivo',sans-serif", color: '#f4f4f5', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{song.title}</div>
        <div style={{ font: "500 11px 'Hanken Grotesk',sans-serif", color: '#9a9aa2', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {song.composer || 'Unknown'} · {song.keySig}
        </div>
      </div>
    </div>
  );
}

function btn(bg = 'rgba(255,255,255,.12)', color = '#f4f4f5'): React.CSSProperties {
  return {
    width: 28,
    height: 28,
    borderRadius: '50%',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: bg,
    border: bg.startsWith('rgba') ? '1.5px solid rgba(255,255,255,.4)' : 'none',
    color,
  };
}
