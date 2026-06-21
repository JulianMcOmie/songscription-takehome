import React from 'react';
import { SearchIcon, UploadIcon } from './icons';
import AnythingPianoLogo from './AnythingPianoLogo';

const NAV_LINKS = ['Home', 'My Library', 'Genres', 'Difficulty', 'Continue'];

export default function Nav({ onUpload }: { onUpload: () => void }) {
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 48px',
        height: 70,
        background: 'linear-gradient(180deg,rgba(7,7,9,.94) 0%,rgba(7,7,9,.5) 58%,transparent 100%)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 42 }}>
        <a href="#" aria-label="anything piano — home" style={{ display: 'flex', alignItems: 'center' }}>
          <AnythingPianoLogo style={{ width: 173, height: 30 }} />
        </a>
        <div style={{ display: 'flex', gap: 26, font: "500 14px 'Hanken Grotesk',sans-serif" }}>
          {NAV_LINKS.map((link, i) => (
            <span key={link} style={{ color: i === 0 ? '#f4f4f5' : '#9a9aa2', cursor: 'pointer' }}>
              {link}
            </span>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <button
          style={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,.12)',
            background: 'rgba(255,255,255,.04)',
            color: '#cfcfd4',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <SearchIcon />
        </button>
        <button
          onClick={onUpload}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            border: 'none',
            cursor: 'pointer',
            background: 'oklch(0.8 0.16 152)',
            color: '#06140d',
            font: "700 13.5px 'Hanken Grotesk',sans-serif",
            padding: '9px 16px',
            borderRadius: 8,
            boxShadow: '0 6px 20px oklch(0.7 0.16 152 / 0.35)',
          }}
        >
          <UploadIcon size={15} color="#06140d" />
          Upload MIDI
        </button>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 9,
            background: 'linear-gradient(135deg,oklch(0.6 0.15 280),oklch(0.62 0.15 200))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            font: "700 13px 'Archivo',sans-serif",
            color: '#fff',
            cursor: 'pointer',
          }}
        >
          JM
        </div>
      </div>
    </div>
  );
}
