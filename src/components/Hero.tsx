import React, { useMemo } from 'react';
import PianoRoll from './PianoRoll';
import EqBars from './EqBars';
import { PlayIcon, PlusIcon, InfoIcon } from './icons';
import { generateRoll } from '../data/generateRoll';
import { difficultyColors, fmtTime } from '../data/songs';
import type { Song } from '../types';

const DOT = (
  <span style={{ width: 3, height: 3, borderRadius: '50%', background: '#6b6b73', display: 'inline-block' }} />
);

const HERO_DESC =
  "Debussy's shimmering nocturne in D♭ — rolling arpeggios under a melody that never quite lands. You left off in the second reverie.";

export default function Hero({ song }: { song: Song }) {
  // a near-full keyboard so keys stay slim and natural in the wide card
  // (few octaves over a wide card stretches each key and looks squished)
  const roll = useMemo(() => generateRoll(song.seed, { startMidi: 21, octaves: 7, slots: 26 }), [song.seed]);
  const dc = difficultyColors(song.difficulty);

  return (
    <div
      style={{
        position: 'relative',
        // a touch under the viewport so the first row peeks up as a scroll cue
        minHeight: '86vh',
        width: '100%',
        display: 'flex',
        alignItems: 'stretch',
        gap: 44,
        padding: '96px 48px 40px',
      }}
    >
      {/* left: copy */}
      <div
        style={{
          flex: '0 1 540px',
          minWidth: 300,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <EqBars color="oklch(0.82 0.15 152)" count={3} />
          <span
            style={{
              font: "600 12.5px 'Hanken Grotesk',sans-serif",
              letterSpacing: '.22em',
              textTransform: 'uppercase',
              color: 'oklch(0.83 0.15 152)',
            }}
          >
            Recommended for you
          </span>
        </div>

        <h1 style={{ font: "800 60px/0.98 'Archivo',sans-serif", letterSpacing: '-.02em', margin: 0, color: '#f6f6f7' }}>
          {song.title}
        </h1>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginTop: 26,
            flexWrap: 'wrap',
            font: "600 14px 'Hanken Grotesk',sans-serif",
            color: '#cdcdd2',
          }}
        >
          <span style={{ color: 'oklch(0.85 0.15 152)', fontWeight: 700 }}>98% match</span>
          <span
            style={{
              padding: '3px 10px',
              borderRadius: 5,
              fontSize: 12,
              letterSpacing: '.04em',
              textTransform: 'uppercase',
              color: dc.color,
              background: dc.bg,
            }}
          >
            {song.difficulty}
          </span>
          {DOT}
          <span>{song.genre}</span>
          {DOT}
          <span>{fmtTime(song.lengthSec)}</span>
          {DOT}
          <span>{song.bpm} BPM</span>
          {DOT}
          <span>{song.keySig}</span>
        </div>

        <p
          style={{
            font: "400 16px/1.55 'Hanken Grotesk',sans-serif",
            color: '#b6b6bd',
            maxWidth: 540,
            margin: '24px 0 0',
            textWrap: 'pretty',
          }}
        >
          {HERO_DESC}
        </p>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 36, flexWrap: 'wrap' }}>
          <button
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 9,
              border: 'none',
              cursor: 'pointer',
              background: '#f4f4f5',
              color: '#0a0a0b',
              font: "700 15px 'Hanken Grotesk',sans-serif",
              padding: '13px 26px',
              borderRadius: 8,
            }}
          >
            <PlayIcon size={17} color="#0a0a0b" />
            Resume practicing
          </button>
          <button style={ghostBtn}>
            <PlusIcon size={15} />
            My List
          </button>
          <button style={ghostBtn}>
            <InfoIcon size={16} />
            Details
          </button>
        </div>
      </div>

      {/* right: the big piano-roll card, filling the remaining space */}
      <div style={{ flex: '1 1 0', minWidth: 0, display: 'flex' }}>
        <div
          style={{
            position: 'relative',
            flex: 1,
            minHeight: 360,
            borderRadius: 16,
            overflow: 'hidden',
            background: '#0d1110',
            boxShadow: '0 30px 80px rgba(0,0,0,.55)',
          }}
        >
          <PianoRoll roll={roll} keyboardHeight={86} playing fallDuration={12} />

          {/* subtle now-playing chip */}
          <div
            style={{
              position: 'absolute',
              top: 14,
              left: 14,
              display: 'flex',
              alignItems: 'center',
              gap: 9,
              padding: '7px 12px',
              borderRadius: 999,
              background: 'rgba(7,8,9,.55)',
              backdropFilter: 'blur(6px)',
              border: '1px solid rgba(255,255,255,.1)',
            }}
          >
            <EqBars color="oklch(0.82 0.15 152)" count={3} height={13} />
            <span style={{ font: "600 12px 'Hanken Grotesk',sans-serif", color: '#e6e6ea' }}>
              {song.bpm} BPM · {song.keySig}
            </span>
          </div>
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
