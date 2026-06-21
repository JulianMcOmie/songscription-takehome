'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { RollFace } from './SongFace';
import MuteButton from './MuteButton';
import { PlayIcon, InfoIcon, PlusIcon, CheckIcon } from './icons';
import { difficultyColors, fmtTime, previewWindow } from '@/lib/format';
import { useApp } from './Providers';
import type { Song } from '@/lib/types';

export default function PianoCard({ song }: { song: Song }) {
  const router = useRouter();
  const { activeId, play, stop, toggleSaved } = useApp();
  const [hovered, setHovered] = useState(false);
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

  useEffect(() => {
    if (hovered) play(song, { from, until });
    else if (activeId === song.id) stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hovered]);

  useEffect(() => {
    return () => { if (activeId === song.id) stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const open = () => router.push(`/song/${song.id}`);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={open}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        borderRadius: 9,
        overflow: 'hidden',
        cursor: 'pointer',
        background: '#0d1110',
        border: `1px solid ${hovered ? 'rgba(255,255,255,.18)' : 'rgba(255,255,255,.07)'}`,
        transition: 'transform .3s cubic-bezier(.2,.7,.2,1),box-shadow .3s,border-color .3s',
        transform: hovered ? 'scale(1.22) translateY(-8px)' : 'none',
        boxShadow: hovered ? '0 30px 70px rgba(0,0,0,.75)' : 'none',
        zIndex: hovered ? 6 : 1,
        fontFamily: "'Hanken Grotesk',sans-serif",
      }}
    >
      {/* roll area — shrinks to make room for the info panel on hover */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: hovered ? '46%' : 0, overflow: 'hidden', transition: 'bottom .28s ease' }}>
        <RollFace song={song} live={hovered} keyboardHeight={hovered ? 22 : 26} lookAhead={4} startAt={from} until={until} onTime={onTime} syncToAudio={activeId === song.id} />

        {/* difficulty + length */}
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

      {/* info panel — a distinct section beneath the roll (Netflix-style) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: '46%',
          padding: '8px 11px',
          background: '#101216',
          borderTop: '1px solid rgba(255,255,255,.08)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 5,
          overflow: 'hidden',
          opacity: hovered ? 1 : 0,
          transition: 'opacity .2s ease .06s',
          pointerEvents: hovered ? 'auto' : 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button onClick={(e) => { e.stopPropagation(); open(); }} title="Practice" style={btn('#f4f4f5', '#0a0a0b')}>
            <PlayIcon size={11} color="#0a0a0b" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); toggleSaved(song.id); }} title={song.saved ? 'Saved' : 'Save'} style={btn()}>
            {song.saved ? <CheckIcon size={12} color="oklch(0.82 0.15 245)" /> : <PlusIcon size={12} />}
          </button>
          <button onClick={(e) => { e.stopPropagation(); open(); }} title="Details" style={btn()}>
            <InfoIcon size={12} />
          </button>
          <span style={{ marginLeft: 'auto', font: "700 10.5px 'Hanken Grotesk',sans-serif", color: practiced ? 'oklch(0.85 0.15 245)' : '#7d7d85' }}>
            {practiced ? `${pct}% learned` : 'New'}
          </span>
        </div>
        <div style={{ font: "800 12.5px/1.1 'Archivo',sans-serif", color: '#f4f4f5', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{song.title}</div>
        <div style={{ font: "500 10.5px 'Hanken Grotesk',sans-serif", color: '#9a9aa2', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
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
