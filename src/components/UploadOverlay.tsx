'use client';

import React from 'react';
import { useApp } from './Providers';

const ACCENT = 'oklch(0.82 0.15 245)';
const NOTE_X = [40, 78, 116, 154, 192];

export default function UploadOverlay() {
  const { uploadStatus, uploadName, uploadError, retryUpload, cancelUpload } = useApp();
  const failed = uploadStatus === 'error';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 220,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 26,
        background: 'rgba(4,5,7,.82)',
        backdropFilter: 'blur(8px)',
        fontFamily: "'Hanken Grotesk',sans-serif",
      }}
    >
      {/* musical staff with pulsing notes */}
      <svg width="232" height="96" viewBox="0 0 232 96" aria-hidden>
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1="8" x2="224" y1={24 + i * 12} y2={24 + i * 12} stroke="rgba(255,255,255,.18)" strokeWidth="1" />
        ))}
        {NOTE_X.map((x, i) => (
          <g key={i} transform={`translate(${x}, ${30 + (i % 3) * 12})`}>
            <ellipse
              cx="0"
              cy="0"
              rx="8"
              ry="6"
              fill={failed ? 'oklch(0.65 0.2 25)' : ACCENT}
              style={{
                transformOrigin: 'center',
                transformBox: 'fill-box',
                animation: failed ? 'none' : 'pr-note-pulse 1.5s ease-in-out infinite',
                animationDelay: `${i * 0.18}s`,
                opacity: failed ? 0.5 : 0.35,
              }}
            />
            <rect x="7" y="-30" width="2" height="30" fill={failed ? 'oklch(0.65 0.2 25)' : ACCENT} opacity={failed ? 0.5 : 0.7} />
          </g>
        ))}
      </svg>

      {!failed ? (
        <>
          <div style={{ font: "800 24px 'Archivo',sans-serif", color: '#f4f4f5', letterSpacing: '.01em' }}>
            Transcribing<span className="pr-ellipsis">…</span>
          </div>
          <div style={{ font: "500 14px 'Hanken Grotesk',sans-serif", color: '#9a9aa2' }}>
            {uploadName ?? 'your song'}
          </div>
        </>
      ) : (
        <>
          <div style={{ font: "800 22px 'Archivo',sans-serif", color: '#f4f4f5' }}>Couldn&apos;t transcribe that file</div>
          <div style={{ font: "500 14px 'Hanken Grotesk',sans-serif", color: '#b6b6bd', maxWidth: 420, textAlign: 'center', lineHeight: 1.5 }}>
            {uploadError}
          </div>
          <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
            <button
              onClick={retryUpload}
              style={{
                border: 'none',
                cursor: 'pointer',
                background: ACCENT,
                color: '#03121c',
                font: "700 14px 'Hanken Grotesk',sans-serif",
                padding: '11px 22px',
                borderRadius: 8,
              }}
            >
              Try again
            </button>
            <button
              onClick={cancelUpload}
              style={{
                border: '1px solid rgba(255,255,255,.18)',
                background: 'transparent',
                color: '#cfcfd4',
                font: "600 14px 'Hanken Grotesk',sans-serif",
                padding: '11px 20px',
                borderRadius: 8,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
          </div>
        </>
      )}
    </div>
  );
}
