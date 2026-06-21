'use client';

import React, { useRef } from 'react';
import { UploadIcon } from './icons';
import { useApp } from './Providers';

export default function UploadDropBox({ width = 420 }: { width?: number }) {
  const { startUpload } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div
      onClick={() => fileRef.current?.click()}
      style={{
        width: '100%',
        maxWidth: width,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 14,
        padding: '44px 28px',
        borderRadius: 16,
        border: '1.5px dashed rgba(255,255,255,.2)',
        background: 'rgba(255,255,255,.015)',
        cursor: 'pointer',
        textAlign: 'center',
      }}
    >
      <input ref={fileRef} type="file" accept=".mid,.midi" style={{ display: 'none' }} onChange={(e) => { const f = e.target.files?.[0]; if (f) startUpload(f); e.target.value = ''; }} />
      <div style={{ width: 60, height: 60, borderRadius: 15, display: 'grid', placeItems: 'center', background: 'oklch(0.8 0.16 245 / 0.14)', color: 'oklch(0.84 0.15 245)' }}>
        <UploadIcon size={28} />
      </div>
      <div>
        <div style={{ font: "700 16px 'Hanken Grotesk',sans-serif", color: '#f4f4f5' }}>Upload a song</div>
        <div style={{ font: "500 13px 'Hanken Grotesk',sans-serif", color: '#8a8a92', marginTop: 4 }}>
          Drop a <code style={{ color: '#cfcfd4' }}>.mid</code> anywhere, or click to browse
        </div>
      </div>
    </div>
  );
}
