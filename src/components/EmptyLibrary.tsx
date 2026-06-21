'use client';

import React, { useRef } from 'react';
import { UploadIcon } from './icons';
import { useApp } from './Providers';

export default function EmptyLibrary() {
  const { startUpload } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, padding: 24, textAlign: 'center' }}>
      <div style={{ width: 72, height: 72, borderRadius: 18, display: 'grid', placeItems: 'center', background: 'oklch(0.8 0.16 152 / 0.14)', color: 'oklch(0.84 0.15 152)' }}>
        <UploadIcon size={34} />
      </div>
      <h1 style={{ font: "800 28px 'Archivo',sans-serif", margin: 0, color: '#f4f4f5' }}>Your library is empty</h1>
      <p style={{ font: "400 15px/1.5 'Hanken Grotesk',sans-serif", color: '#9a9aa2', maxWidth: 380, margin: 0 }}>
        Upload a song to transcribe it into a piano roll you can learn. Drop a file anywhere, or use the button below.
      </p>
      <input ref={fileRef} type="file" accept=".mid,.midi" style={{ display: 'none' }} onChange={(e) => { const f = e.target.files?.[0]; if (f) startUpload(f); e.target.value = ''; }} />
      <button
        onClick={() => fileRef.current?.click()}
        style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 9, border: 'none', cursor: 'pointer', background: 'oklch(0.8 0.16 152)', color: '#06140d', font: "700 15px 'Hanken Grotesk',sans-serif", padding: '13px 24px', borderRadius: 9 }}
      >
        <UploadIcon size={16} color="#06140d" /> Upload a song
      </button>
    </div>
  );
}
