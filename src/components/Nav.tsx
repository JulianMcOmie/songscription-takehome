'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UploadIcon } from './icons';
import AnythingPianoLogo from './AnythingPianoLogo';
import { useApp } from './Providers';

const LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Library', href: '/library' },
];

export default function Nav() {
  const pathname = usePathname();
  const { startUpload } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) startUpload(f);
    e.target.value = '';
  };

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
        <Link href="/" aria-label="anything piano — home" style={{ display: 'flex', alignItems: 'center' }}>
          <AnythingPianoLogo style={{ width: 173, height: 30 }} />
        </Link>
        <div style={{ display: 'flex', gap: 26, font: "500 14px 'Hanken Grotesk',sans-serif" }}>
          {LINKS.map((l) => {
            const active = l.href === '/' ? pathname === '/' : pathname.startsWith(l.href);
            return (
              <Link key={l.href} href={l.href} style={{ color: active ? '#f4f4f5' : '#9a9aa2', fontWeight: active ? 700 : 500, textDecoration: 'none' }}>
                {l.label}
              </Link>
            );
          })}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <input ref={fileRef} type="file" accept=".mid,.midi" onChange={onPick} style={{ display: 'none' }} />
        <button
          onClick={() => fileRef.current?.click()}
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
          Upload song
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
          }}
        >
          JM
        </div>
      </div>
    </div>
  );
}
