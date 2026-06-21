'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { RollFace } from './SongFace';
import EqBars from './EqBars';
import MuteButton from './MuteButton';
import { PlayIcon, PlusIcon, InfoIcon, CheckIcon } from './icons';
import { difficultyColors, fmtTime, cleanDescription, previewWindow } from '@/lib/format';
import { useApp } from './Providers';
import type { Song } from '@/lib/types';

const DOT = <span style={{ width: 3, height: 3, borderRadius: '50%', background: '#6b6b73', display: 'inline-block' }} />;

export default function Hero({ song }: { song: Song }) {
  const router = useRouter();
  const { activeId, play, toggleSaved } = useApp();
  const dc = difficultyColors(song.difficulty);
  const pct = Math.round(song.progress * 100);
  const practiced = song.progress > 0;
  const { from, until } = previewWindow(song);
  const [live, setLive] = useState(false);
  const [cardHover, setCardHover] = useState(false);

  const playheadRef = useRef<HTMLDivElement>(null);
  const onTime = useCallback(
    (t: number) => {
      const el = playheadRef.current;
      if (el) el.style.left = `${Math.min(100, (t / song.durationSec) * 100)}%`;
    },
    [song.durationSec],
  );

  // Netflix-style: show the thumbnail, then auto-play the roll a beat later
  useEffect(() => {
    setLive(false);
    const t = setTimeout(() => {
      setLive(true);
      play(song, { from, until });
    }, 1300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [song.id]);

  // the hero is the default audio: when nothing else is playing, resume it
  useEffect(() => {
    if (live && activeId === null) play(song, { from, until });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, live]);

  return (
    <div style={{ position: 'relative', minHeight: '86vh', width: '100%', display: 'flex', alignItems: 'stretch', gap: 44, padding: '96px 48px 40px' }}>
      {/* left: copy */}
      <div style={{ flex: '0 1 540px', minWidth: 300, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <EqBars color="oklch(0.82 0.15 245)" count={3} />
          <span style={{ font: "600 12.5px 'Hanken Grotesk',sans-serif", letterSpacing: '.22em', textTransform: 'uppercase', color: 'oklch(0.83 0.15 245)' }}>
            {song.lastPracticedAt ? 'Continue practicing' : 'Recommended for you'}
          </span>
        </div>

        <h1 style={{ font: "800 60px/0.98 'Archivo',sans-serif", letterSpacing: '-.02em', margin: 0, color: '#f6f6f7' }}>{song.title}</h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 26, flexWrap: 'wrap', font: "600 14px 'Hanken Grotesk',sans-serif", color: '#cdcdd2' }}>
          {practiced && (<><span style={{ color: 'oklch(0.85 0.15 245)', fontWeight: 700 }}>{pct}% learned</span>{DOT}</>)}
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
            {song.saved ? <CheckIcon size={15} color="oklch(0.82 0.15 245)" /> : <PlusIcon size={15} />}
            {song.saved ? 'Saved' : 'My List'}
          </button>
          <button onClick={() => router.push(`/song/${song.id}`)} style={ghostBtn}>
            <InfoIcon size={16} /> Details
          </button>
        </div>
      </div>

      {/* right: the big card — thumbnail → playing roll */}
      <div style={{ flex: '1 1 0', minWidth: 0, display: 'flex' }}>
        <div
          onMouseEnter={() => setCardHover(true)}
          onMouseLeave={() => setCardHover(false)}
          style={{ position: 'relative', flex: 1, minHeight: 360, borderRadius: 16, overflow: 'hidden', background: '#0d1110', boxShadow: '0 30px 80px rgba(0,0,0,.55)' }}
        >
          <RollFace song={song} live={live} keyboardHeight={70} lookAhead={6} startAt={from} until={until} syncToAudio={activeId === song.id} onTime={onTime} large />

          {/* timeline: learned fill + synced playhead */}
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 5, background: 'rgba(255,255,255,.16)', zIndex: 5 }}>
            {practiced && <div style={{ height: '100%', width: `${pct}%`, background: 'oklch(0.62 0.13 245)' }} />}
            <div ref={playheadRef} style={{ position: 'absolute', top: -3, width: 4, height: 11, borderRadius: 2, background: 'oklch(0.9 0.15 245)', boxShadow: '0 0 10px oklch(0.85 0.16 245)', transform: 'translateX(-50%)' }} />
          </div>

          {/* centered practice button + dark fade on hover */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'grid',
              placeItems: 'center',
              background: cardHover ? 'rgba(6,7,9,.4)' : 'transparent',
              opacity: cardHover ? 1 : 0,
              transition: 'opacity .25s',
              zIndex: 3,
              pointerEvents: cardHover ? 'auto' : 'none',
            }}
          >
            <button
              onClick={() => router.push(`/song/${song.id}`)}
              style={{ display: 'flex', alignItems: 'center', gap: 10, border: 'none', cursor: 'pointer', background: '#f4f4f5', color: '#0a0a0b', font: "700 16px 'Hanken Grotesk',sans-serif", padding: '14px 28px', borderRadius: 10, boxShadow: '0 10px 30px rgba(0,0,0,.4)' }}
            >
              <PlayIcon size={18} color="#0a0a0b" /> {practiced ? 'Resume practicing' : 'Start practicing'}
            </button>
          </div>

          <MuteButton size={40} style={{ position: 'absolute', bottom: 16, right: 16, zIndex: 4 }} />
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
