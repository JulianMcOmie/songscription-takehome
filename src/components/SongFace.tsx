'use client';

import React, { useEffect, useState } from 'react';
import PianoRoll from './PianoRoll';
import { difficultyColors } from '@/lib/format';
import type { Song } from '@/lib/types';

/** the static thumbnail face: title + composer over a difficulty-tinted backdrop */
export function SongThumb({ song, large = false }: { song: Song; large?: boolean }) {
  const dc = difficultyColors(song.difficulty);
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        padding: large ? 28 : 14,
        background: `radial-gradient(120% 80% at 15% 0%, color-mix(in oklab, ${dc.color} 22%, #0c0d10) 0%, #0a0b0d 60%)`,
      }}
    >
      {/* faint staff lines for texture */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'repeating-linear-gradient(0deg, transparent 0 13px, rgba(255,255,255,.04) 13px 14px)',
          maskImage: 'linear-gradient(180deg, transparent, #000 30%, #000 60%, transparent)',
        }}
      />
      <div style={{ position: 'relative' }}>
        <div
          style={{
            font: `800 ${large ? 40 : 19}px/1.05 'Archivo',sans-serif`,
            color: '#f6f6f7',
            letterSpacing: '-.01em',
            textShadow: '0 2px 14px rgba(0,0,0,.5)',
          }}
        >
          {song.title}
        </div>
        {song.composer && (
          <div style={{ font: `500 ${large ? 15 : 12}px 'Hanken Grotesk',sans-serif`, color: '#b6b6bd', marginTop: large ? 8 : 4 }}>
            {song.composer}
          </div>
        )}
      </div>
    </div>
  );
}

interface RollFaceProps {
  song: Song;
  /** when true, cross-fade to the live, playing piano roll */
  live: boolean;
  keyboardHeight?: number;
  lookAhead?: number;
  /** preview window end (e.g. learned point) */
  until?: number;
  startAt?: number;
  large?: boolean;
}

/** thumbnail that cross-fades to the playing roll when `live` */
export function RollFace({ song, live, keyboardHeight = 30, lookAhead = 4, until, startAt = 0, large = false }: RollFaceProps) {
  // mount the roll slightly after `live` flips so the opacity transition runs
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (live) {
      const id = requestAnimationFrame(() => setShow(true));
      return () => cancelAnimationFrame(id);
    }
    setShow(false);
  }, [live]);

  return (
    <>
      <SongThumb song={song} large={large} />
      {live && (
        <div style={{ position: 'absolute', inset: 0, opacity: show ? 1 : 0, transition: 'opacity .45s ease' }}>
          <PianoRoll
            notes={song.notes}
            playing
            keyboardHeight={keyboardHeight}
            lookAhead={lookAhead}
            until={until}
            startAt={startAt}
          />
        </div>
      )}
    </>
  );
}
