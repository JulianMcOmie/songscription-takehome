'use client';

import React from 'react';
import { SpeakerIcon } from './icons';
import { useApp } from './Providers';

export default function MuteButton({ size = 38, style }: { size?: number; style?: React.CSSProperties }) {
  const { muted, toggleMute } = useApp();
  return (
    <button
      title={muted ? 'Unmute' : 'Mute'}
      aria-label={muted ? 'Unmute' : 'Mute'}
      onClick={(e) => { e.stopPropagation(); toggleMute(); }}
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        border: '1px solid rgba(255,255,255,.4)',
        background: 'rgba(8,9,10,.45)',
        backdropFilter: 'blur(4px)',
        color: '#f4f4f5',
        ...style,
      }}
    >
      <SpeakerIcon size={size * 0.46} muted={muted} />
    </button>
  );
}
