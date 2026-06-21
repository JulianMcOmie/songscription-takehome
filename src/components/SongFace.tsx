'use client';

import React from 'react';
import PianoRoll from './PianoRoll';
import type { Song } from '@/lib/types';

interface RollFaceProps {
  song: Song;
  /** when true, the roll brightens and plays; the title fades out */
  live: boolean;
  keyboardHeight?: number;
  lookAhead?: number;
  /** preview window end (e.g. learned point) */
  until?: number;
  startAt?: number;
  large?: boolean;
  onTime?: (t: number) => void;
  syncToAudio?: boolean;
}

/**
 * Card/hero face: the piano roll is the artwork. Idle, it's dimmed with the
 * title centered on top; on hover it brightens + plays and the title fades.
 */
export function RollFace({ song, live, keyboardHeight = 30, lookAhead = 4, until, startAt = 0, large = false, onTime, syncToAudio }: RollFaceProps) {
  return (
    <>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transition: 'opacity .45s ease, filter .45s ease',
          opacity: live ? 1 : 0.5,
          filter: live ? 'none' : 'brightness(0.6) saturate(0.85)',
        }}
      >
        <PianoRoll notes={song.notes} playing={live} keyboardHeight={keyboardHeight} lookAhead={lookAhead} until={until} startAt={startAt} onTime={onTime} syncToAudio={syncToAudio} />
      </div>

      {/* centered title (fades out on hover) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: large ? 32 : 14,
          opacity: live ? 0 : 1,
          transition: 'opacity .35s ease',
          pointerEvents: 'none',
          background: 'radial-gradient(60% 60% at 50% 50%, rgba(6,7,9,.55), rgba(6,7,9,.1))',
        }}
      >
        <div
          style={{
            font: `800 ${large ? 52 : 22}px/1.05 'Archivo',sans-serif`,
            color: '#f6f6f7',
            letterSpacing: '-.01em',
            textShadow: '0 2px 18px rgba(0,0,0,.7)',
          }}
        >
          {song.title}
        </div>
        {song.composer && (
          <div style={{ font: `500 ${large ? 15 : 12}px 'Hanken Grotesk',sans-serif`, color: '#cdcdd2', marginTop: large ? 10 : 5, textShadow: '0 1px 8px rgba(0,0,0,.7)' }}>
            {song.composer}
          </div>
        )}
      </div>
    </>
  );
}
