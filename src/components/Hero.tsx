'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { RollFace } from './SongFace';
import EqBars from './EqBars';
import MuteButton from './MuteButton';
import { PlayIcon, PlusIcon, InfoIcon, CheckIcon } from './icons';
import { difficultyColors, fmtTime, cleanDescription } from '@/lib/format';
import { useApp } from './Providers';
import type { Song } from '@/lib/types';

const DOT = <span style={{ width: 3, height: 3, borderRadius: '50%', background: '#6b6b73', display: 'inline-block' }} />;

export default function Hero({ song }: { song: Song }) {
  const router = useRouter();
  const { activeId, play, toggleSaved } = useApp();
  const dc = difficultyColors(song.difficulty);
  const pct = Math.round(song.progress * 100);
  const practiced = song.progress > 0;
  const [live, setLive] = useState(false);

  // Netflix-style: show the thumbnail, then auto-play the roll a beat later
  useEffect(() => {
    setLive(false);
    const t = setTimeout(() => {
      setLive(true);
      play(song);
    }, 1300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [song.id]);

  return (
    <div style={{ position: 'relative', minHeight: '86vh', width: '100%', display: 'flex', alignItems: 'stretch', gap: 44, padding: '96px 48px 40px' }}>
      {/* left: copy */}
      <div style={{ flex: '0 1 540px', minWidth: 300, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <EqBars color="oklch(0.82 0.15 152)" count={3} />
          <span style={{ font: "600 12.5px 'Hanken Grotesk',sans-serif", letterSpacing: '.22em', textTransform: 'uppercase', color: 'oklch(0.83 0.15 152)' }}>
            {song.lastPracticedAt ? 'Continue practicing' : 'Recommended for you'}
          </span>
        </div>

        <h1 style={{ font: "800 60px/0.98 'Archivo',sans-serif", letterSpacing: '-.02em', margin: 0, color: '#f6f6f7' }}>{song.title}</h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 26, flexWrap: 'wrap', font: "600 14px 'Hanken Grotesk',sans-serif", color: '#cdcdd2' }}>
          {practiced && (<><span style={{ color: 'oklch(0.85 0.15 152)', fontWeight: 700 }}>{pct}% learned</span>{DOT}</>)}
          <span style={{ padding: '3px 10px', borderRadius: 5, fontSize: 12, letterSpacing: '.04em', textTransform: 'uppercase', color: dc.color, background: dc.bg }}>{song.difficulty}</span>
          {DOT}<span>{song.genre}</span>
          {DOT}<span>{fmtTime(song.durationSec)}</span>
          {DOT}<span>{song.keySig}</span>
        </div>

        <p style={{ font: "400 16px/1.55 'Hanken Grotesk',sans-serif", color: '#b6b6bd', maxWidth: 540, margin: '24px 0 0', textWrap: 'pretty' }}>
          {cleanDescription(song.description)}
        </p>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 36, flexWrap: 'wrap' }}>
          <button onClick={() => router.push(`/song/${song.id}`)} style={{ display: 'flex', alignItems: 'center', gap: 9, border: 'none', cursor: 'pointer', background: '#f4f4f5', color: '#0a0a0b', font: "700 15px 'Hanken Grotesk',sans-serif", padding: '13px 26px', borderRadius: 8 }}>
            <PlayIcon size={17} color="#0a0a0b" /> {song.progress > 0 ? 'Resume practicing' : 'Start practicing'}
          </button>
          <button onClick={() => toggleSaved(song.id)} style={ghostBtn}>
            {song.saved ? <CheckIcon size={15} color="oklch(0.82 0.15 152)" /> : <PlusIcon size={15} />}
            {song.saved ? 'Saved' : 'My List'}
          </button>
          <button onClick={() => router.push(`/song/${song.id}`)} style={ghostBtn}>
            <InfoIcon size={16} /> Details
          </button>
        </div>
      </div>

      {/* right: the big card — thumbnail → playing roll */}
      <div style={{ flex: '1 1 0', minWidth: 0, display: 'flex' }}>
        <div style={{ position: 'relative', flex: 1, minHeight: 360, borderRadius: 16, overflow: 'hidden', background: '#0d1110', boxShadow: '0 30px 80px rgba(0,0,0,.55)' }}>
          <RollFace song={song} live={live} keyboardHeight={70} lookAhead={6} large />

          <MuteButton size={40} style={{ position: 'absolute', bottom: 16, right: 16, zIndex: 4 }} />

          {(live && activeId === song.id) && (
            <div style={{ position: 'absolute', top: 16, left: 16, display: 'flex', alignItems: 'center', gap: 9, padding: '7px 12px', borderRadius: 999, background: 'rgba(7,8,9,.55)', backdropFilter: 'blur(6px)', border: '1px solid rgba(255,255,255,.1)' }}>
              <EqBars color="oklch(0.82 0.15 152)" count={3} height={13} />
              <span style={{ font: "600 12px 'Hanken Grotesk',sans-serif", color: '#e6e6ea' }}>Now playing</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const ghostBtn: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 9,
  border: '1px solid rgba(255,255,255,.2)',
  cursor: 'pointer',
  background: 'rgba(255,255,255,.08)',
  color: '#f4f4f5',
  font: "600 15px 'Hanken Grotesk',sans-serif",
  padding: '13px 22px',
  borderRadius: 8,
  backdropFilter: 'blur(4px)',
};
