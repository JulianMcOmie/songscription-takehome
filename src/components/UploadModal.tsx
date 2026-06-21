import React from 'react';
import { UploadIcon, CloseIcon } from './icons';

export default function UploadModal({ onClose }: { onClose: () => void }) {
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 200,
        background: 'rgba(5,5,7,.72)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        fontFamily: "'Hanken Grotesk',sans-serif",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 560,
          maxWidth: '94vw',
          background: '#141417',
          border: '1px solid rgba(255,255,255,.1)',
          borderRadius: 16,
          padding: 28,
          boxShadow: '0 40px 100px rgba(0,0,0,.6)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
          <div>
            <h3 style={{ font: "800 21px 'Archivo',sans-serif", margin: 0, color: '#f4f4f5' }}>Upload MIDI</h3>
            <p style={{ font: "500 13px 'Hanken Grotesk',sans-serif", color: '#8a8a92', margin: '5px 0 0' }}>
              Add a piano piece to your library
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              border: 'none',
              cursor: 'pointer',
              background: 'rgba(255,255,255,.06)',
              color: '#cfcfd4',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CloseIcon />
          </button>
        </div>

        <div
          style={{
            border: '1.5px dashed rgba(255,255,255,.2)',
            borderRadius: 12,
            padding: '44px 24px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
            background: 'rgba(255,255,255,.015)',
            cursor: 'pointer',
          }}
        >
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: 14,
              background: 'oklch(0.8 0.16 152 / 0.14)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'oklch(0.84 0.15 152)',
            }}
          >
            <UploadIcon size={28} />
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ font: "700 16px 'Hanken Grotesk',sans-serif", color: '#f4f4f5' }}>
              Drag &amp; drop your .mid file
            </div>
            <div style={{ font: "500 13px 'Hanken Grotesk',sans-serif", color: '#8a8a92', marginTop: 4 }}>
              or <span style={{ color: 'oklch(0.84 0.15 152)', textDecoration: 'underline' }}>browse files</span>
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginTop: 14,
            font: "500 12px 'Hanken Grotesk',sans-serif",
            color: '#62626a',
          }}
        >
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'oklch(0.8 0.16 152)' }} />
          Piano only · .mid / .midi · up to 5 MB · we&apos;ll render the piano-roll preview automatically
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
          <button
            onClick={onClose}
            style={{
              border: '1px solid rgba(255,255,255,.16)',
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
          <button
            style={{
              border: 'none',
              background: 'oklch(0.8 0.16 152)',
              color: '#06140d',
              font: "700 14px 'Hanken Grotesk',sans-serif",
              padding: '11px 22px',
              borderRadius: 8,
              cursor: 'pointer',
              opacity: 0.55,
            }}
          >
            Upload
          </button>
        </div>
      </div>
    </div>
  );
}
