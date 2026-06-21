'use client';

import React, { useEffect, useState } from 'react';
import { SpeakerIcon } from './icons';
import { isMuted, setMuted, onAudioChange } from '@/lib/audio';

export default function MuteButton({ size = 38, style }: { size?: number; style?: React.CSSProperties }) {
  const [muted, setLocal] = useState(false);

  useEffect(() => {
    setLocal(isMuted());
    return onAudioChange(() => setLocal(isMuted()));
  }, []);

  return (
    <button
      title={muted ? 'Unmute' : 'Mute'}
      aria-label={muted ? 'Unmute' : 'Mute'}
      onClick={(e) => { e.stopPropagation(); setMuted(!isMuted()); }}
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
