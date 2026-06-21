'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { RollFace } from './SongFace';
import { PlayIcon, InfoIcon, HeartIcon } from './icons';
import { difficultyColors, fmtTime } from '@/lib/format';
import { useApp } from './Providers';
import type { Song } from '@/lib/types';

export default function PianoCard({ song }: { song: Song }) {
  const router = useRouter();
  const { activeId, play, stop, toggleSaved } = useApp();
  const [hovered, setHovered] = useState(false);
  const dc = difficultyColors(song.difficulty);
  const pct = Math.round(song.progress * 100);
  const learnedUntil = song.progress > 0 ? song.progress * song.durationSec : undefined;

  useEffect(() => {
    if (hovered) play(song, { until: learnedUntil });
    else if (activeId === song.id) stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hovered]);

  // stop audio if this card unmounts while it's the active one
  useEffect(() => {
    return () => {
      if (activeId === song.id) stop();
    };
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
      <RollFace song={song} live={hovered} keyboardHeight={28} lookAhead={4} until={learnedUntil} />

      {/* top badges */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          padding: '11px 12px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          pointerEvents: 'none',
          background: 'linear-gradient(180deg,rgba(8,9,10,.55),transparent 70%)',
        }}
      >
        <span
          style={{
            font: "600 10.5px/1 'Hanken Grotesk',sans-serif",
            letterSpacing: '.05em',
            textTransform: 'uppercase',
            padding: '4px 8px',
            borderRadius: 5,
            color: dc.color,
            background: dc.bg,
          }}
        >
          {song.difficulty}
        </span>
        <span style={{ font: "600 11px/1 'Hanken Grotesk',sans-serif", color: '#e6e6ea', padding: '4px 7px', borderRadius: 5, background: 'rgba(0,0,0,.5)', opacity: hovered ? 0 : 1, transition: 'opacity .2s' }}>
          {fmtTime(song.durationSec)}
        </span>
      </div>

      {/* save toggle (appears on hover) */}
      <button
        title={song.saved ? 'Saved' : 'Save'}
        onClick={(e) => { e.stopPropagation(); toggleSaved(song.id); }}
        style={{
          position: 'absolute',
          top: 10,
          right: 10,
          width: 30,
          height: 30,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          border: '1px solid rgba(255,255,255,.25)',
          background: 'rgba(8,9,10,.6)',
          color: song.saved ? 'oklch(0.82 0.15 152)' : '#e6e6ea',
          opacity: hovered || song.saved ? 1 : 0,
          transition: 'opacity .2s',
        }}
      >
        <HeartIcon size={14} filled={song.saved} />
      </button>

      {/* hover panel */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          padding: '30px 12px 12px',
          opacity: hovered ? 1 : 0,
          transform: hovered ? 'translateY(0)' : 'translateY(8px)',
          transition: '.3s',
          background: 'linear-gradient(0deg,rgba(7,8,9,.97) 36%,rgba(7,8,9,0))',
          pointerEvents: hovered ? 'auto' : 'none',
        }}
      >
        <div style={{ font: "800 14px/1.15 'Archivo',sans-serif", color: '#f4f4f5', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {song.title}
        </div>
        <div style={{ font: "500 11.5px 'Hanken Grotesk',sans-serif", color: '#9a9aa2', marginTop: 2 }}>
          {song.composer ? `${song.composer} · ` : ''}{song.genre} · {song.keySig}
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 10, alignItems: 'center' }}>
          <button
            onClick={(e) => { e.stopPropagation(); open(); }}
            style={{ display: 'flex', alignItems: 'center', gap: 6, border: 'none', cursor: 'pointer', background: '#f4f4f5', color: '#0a0a0b', font: "700 12px 'Hanken Grotesk',sans-serif", padding: '7px 12px', borderRadius: 6 }}
          >
            <PlayIcon size={11} color="#0a0a0b" /> Practice
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); open(); }}
            title="Details"
            style={{ width: 30, height: 30, borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,.08)', border: '1.5px solid rgba(255,255,255,.3)', color: '#f4f4f5' }}
          >
            <InfoIcon size={14} />
          </button>
          <span style={{ marginLeft: 'auto', font: "600 11px 'Hanken Grotesk',sans-serif", color: pct > 0 ? 'oklch(0.85 0.15 152)' : '#7d7d85' }}>
            {pct}% learned
          </span>
        </div>
      </div>

      {/* learned timeline (Netflix-style bottom bar) */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, background: 'rgba(255,255,255,.14)', zIndex: 5 }}>
        <div style={{ height: '100%', width: `${pct}%`, background: 'oklch(0.82 0.15 152)', boxShadow: '0 0 8px oklch(0.8 0.16 152 / .7)' }} />
      </div>
    </div>
  );
}
