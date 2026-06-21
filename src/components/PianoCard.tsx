'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { RollFace } from './SongFace';
import MuteButton from './MuteButton';
import { PlayIcon, InfoIcon, PlusIcon, CheckIcon } from './icons';
import { difficultyColors, fmtTime } from '@/lib/format';
import { useApp } from './Providers';
import type { Song } from '@/lib/types';

export default function PianoCard({ song }: { song: Song }) {
  const router = useRouter();
  const { activeId, play, stop, toggleSaved } = useApp();
  const [hovered, setHovered] = useState(false);
  const dc = difficultyColors(song.difficulty);
  const pct = Math.round(song.progress * 100);
  const practiced = song.progress > 0;
  const learnedUntil = practiced ? song.progress * song.durationSec : undefined;

  useEffect(() => {
    if (hovered) play(song, { until: learnedUntil });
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
        border: `1px solid ${hovered ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.07)'}`,
        transition: 'transform .3s cubic-bezier(.2,.7,.2,1),box-shadow .3s,border-color .3s',
        transform: hovered ? 'scale(1.05) translateY(-4px)' : 'none',
        boxShadow: hovered ? '0 22px 50px rgba(0,0,0,.62)' : 'none',
        zIndex: hovered ? 6 : 1,
        fontFamily: "'Hanken Grotesk',sans-serif",
      }}
    >
      <RollFace song={song} live={hovered} keyboardHeight={26} lookAhead={4} until={learnedUntil} />

      {/* top badges */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: '10px 11px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', pointerEvents: 'none' }}>
        <span style={{ font: "600 10px/1 'Hanken Grotesk',sans-serif", letterSpacing: '.05em', textTransform: 'uppercase', padding: '4px 8px', borderRadius: 5, color: dc.color, background: dc.bg }}>{song.difficulty}</span>
        <span style={{ font: "600 11px/1 'Hanken Grotesk',sans-serif", color: '#e6e6ea', padding: '4px 7px', borderRadius: 5, background: 'rgba(0,0,0,.5)', opacity: hovered ? 0 : 1, transition: 'opacity .2s' }}>{fmtTime(song.durationSec)}</span>
      </div>

      {/* mute (on hover) */}
      {hovered && <MuteButton size={30} style={{ position: 'absolute', top: 9, right: 9 }} />}

      {/* compact hover bar — kept low so it doesn't cover the roll */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          padding: '20px 11px 11px',
          opacity: hovered ? 1 : 0,
          transition: 'opacity .25s',
          background: 'linear-gradient(0deg,rgba(6,7,9,.96) 30%,rgba(6,7,9,0))',
          pointerEvents: hovered ? 'auto' : 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ font: "800 13px/1.1 'Archivo',sans-serif", color: '#f4f4f5', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{song.title}</div>
            <div style={{ font: "500 11px 'Hanken Grotesk',sans-serif", color: '#9a9aa2', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {song.genre} · {song.keySig}{practiced ? ` · ${pct}% learned` : ''}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, flex: '0 0 auto' }}>
            <button onClick={(e) => { e.stopPropagation(); open(); }} title="Practice" style={iconBtn('#f4f4f5', '#0a0a0b')}>
              <PlayIcon size={12} color="#0a0a0b" />
            </button>
            <button onClick={(e) => { e.stopPropagation(); toggleSaved(song.id); }} title={song.saved ? 'Saved' : 'Save'} style={iconBtn()}>
              {song.saved ? <CheckIcon size={13} color="oklch(0.82 0.15 152)" /> : <PlusIcon size={13} />}
            </button>
            <button onClick={(e) => { e.stopPropagation(); open(); }} title="Details" style={iconBtn()}>
              <InfoIcon size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* learned progress (only if practiced) */}
      {practiced && (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, background: 'rgba(255,255,255,.14)', zIndex: 5 }}>
          <div style={{ height: '100%', width: `${pct}%`, background: 'oklch(0.82 0.15 152)', boxShadow: '0 0 8px oklch(0.8 0.16 152 / .7)' }} />
        </div>
      )}
    </div>
  );
}

function iconBtn(bg = 'rgba(255,255,255,.12)', color = '#f4f4f5'): React.CSSProperties {
  return {
    width: 28,
    height: 28,
    borderRadius: '50%',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: bg,
    border: bg.startsWith('rgba') ? '1.5px solid rgba(255,255,255,.35)' : 'none',
    color,
  };
}
