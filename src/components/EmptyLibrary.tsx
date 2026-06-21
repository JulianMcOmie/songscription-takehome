'use client';

import React from 'react';
import UploadDropBox from './UploadDropBox';

export default function EmptyLibrary() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, padding: 24, textAlign: 'center' }}>
      <h1 style={{ font: "800 28px 'Archivo',sans-serif", margin: 0, color: '#f4f4f5' }}>Your library is empty</h1>
      <p style={{ font: "400 15px/1.5 'Hanken Grotesk',sans-serif", color: '#9a9aa2', maxWidth: 380, margin: 0 }}>
        Upload a song to transcribe it into a piano roll you can learn.
      </p>
      <UploadDropBox />
    </div>
  );
}
