'use client';

import React, { useMemo, useState } from 'react';
import PianoCard from '@/components/PianoCard';
import EmptyLibrary from '@/components/EmptyLibrary';
import { GridSkeleton } from '@/components/Skeletons';
import { SearchIconLg, HeartIcon } from '@/components/icons';
import { useApp } from '@/components/Providers';
import { DIFFICULTIES, GENRES, KEYS, LENGTH_BUCKETS, lengthBucket } from '@/lib/format';

type Chip = { label: string; value: string };

function ChipRow({ label, options, value, onChange }: { label: string; options: Chip[]; value: string; onChange: (v: string) => void }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
      <span style={{ font: "600 11px 'Hanken Grotesk',sans-serif", letterSpacing: '.12em', textTransform: 'uppercase', color: '#6b6b73' }}>{label}</span>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <button
              key={opt.value || 'all'}
              onClick={() => onChange(opt.value)}
              style={{
                font: "600 13px 'Hanken Grotesk',sans-serif",
                padding: '7px 14px',
                borderRadius: 999,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all .15s',
                border: active ? '1px solid oklch(0.82 0.15 152 / 0.5)' : '1px solid rgba(255,255,255,.14)',
                background: active ? 'oklch(0.82 0.15 152 / 0.15)' : 'rgba(255,255,255,.03)',
                color: active ? 'oklch(0.87 0.14 152)' : '#b9b9c0',
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const ALL: Chip = { label: 'All', value: '' };

export default function LibraryPage() {
  const { songs, loading } = useApp();
  const [q, setQ] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [genre, setGenre] = useState('');
  const [length, setLength] = useState('');
  const [musicalKey, setKey] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);

  const genresPresent = useMemo(() => GENRES.filter((g) => songs.some((s) => s.genre === g)), [songs]);
  const keysPresent = useMemo(() => KEYS.filter((k) => songs.some((s) => s.keySig === k)), [songs]);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return songs.filter(
      (s) =>
        (!needle || s.title.toLowerCase().includes(needle) || s.composer.toLowerCase().includes(needle)) &&
        (!difficulty || s.difficulty === difficulty) &&
        (!genre || s.genre === genre) &&
        (!length || lengthBucket(s.durationSec) === length) &&
        (!musicalKey || s.keySig === musicalKey) &&
        (!savedOnly || s.saved),
    );
  }, [songs, q, difficulty, genre, length, musicalKey, savedOnly]);

  const reset = () => { setQ(''); setDifficulty(''); setGenre(''); setLength(''); setKey(''); setSavedOnly(false); };

  if (!loading && songs.length === 0) return <EmptyLibrary />;

  return (
    <main style={{ minHeight: '100vh', padding: '94px 48px 80px' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginBottom: 24 }}>
        <h1 style={{ font: "800 30px 'Archivo',sans-serif", color: '#f4f4f5', margin: 0 }}>Library</h1>
        <span style={{ font: "500 14px 'Hanken Grotesk',sans-serif", color: '#7d7d85' }}>{results.length} of {songs.length} pieces</span>
      </div>

      {/* search */}
      <div style={{ position: 'relative', maxWidth: 440, marginBottom: 22 }}>
        <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#6b6b73' }}><SearchIconLg size={18} /></span>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by title or composer…"
          style={{ width: '100%', padding: '12px 14px 12px 42px', borderRadius: 10, border: '1px solid rgba(255,255,255,.14)', background: 'rgba(255,255,255,.04)', color: '#f4f4f5', font: "500 14px 'Hanken Grotesk',sans-serif", outline: 'none' }}
        />
      </div>

      {/* filters */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 26, alignItems: 'flex-start', marginBottom: 30 }}>
        <ChipRow label="Difficulty" value={difficulty} onChange={setDifficulty} options={[ALL, ...DIFFICULTIES.map((d) => ({ label: d, value: d }))]} />
        <ChipRow label="Length" value={length} onChange={setLength} options={[ALL, ...LENGTH_BUCKETS.map((l) => ({ label: l, value: l }))]} />
        {genresPresent.length > 0 && <ChipRow label="Genre" value={genre} onChange={setGenre} options={[ALL, ...genresPresent.map((g) => ({ label: g, value: g }))]} />}
        {keysPresent.length > 0 && <ChipRow label="Key" value={musicalKey} onChange={setKey} options={[ALL, ...keysPresent.map((k) => ({ label: k, value: k }))]} />}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          <span style={{ font: "600 11px 'Hanken Grotesk',sans-serif", letterSpacing: '.12em', textTransform: 'uppercase', color: '#6b6b73' }}>Saved</span>
          <button
            onClick={() => setSavedOnly((v) => !v)}
            style={{ display: 'flex', alignItems: 'center', gap: 7, font: "600 13px 'Hanken Grotesk',sans-serif", padding: '7px 14px', borderRadius: 999, cursor: 'pointer', border: savedOnly ? '1px solid oklch(0.82 0.15 152 / 0.5)' : '1px solid rgba(255,255,255,.14)', background: savedOnly ? 'oklch(0.82 0.15 152 / 0.15)' : 'rgba(255,255,255,.03)', color: savedOnly ? 'oklch(0.87 0.14 152)' : '#b9b9c0' }}
          >
            <HeartIcon size={13} filled={savedOnly} /> Saved only
          </button>
        </div>
      </div>

      {/* grid */}
      {loading ? (
        <GridSkeleton />
      ) : results.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, padding: '60px 0', color: '#7d7d85' }}>
          <span style={{ font: "600 16px 'Hanken Grotesk',sans-serif" }}>No pieces match these filters.</span>
          <button onClick={reset} style={{ border: '1px solid rgba(255,255,255,.2)', background: 'rgba(255,255,255,.05)', color: '#f4f4f5', font: "600 13px 'Hanken Grotesk',sans-serif", padding: '9px 18px', borderRadius: 8, cursor: 'pointer' }}>Clear filters</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(278px,1fr))', gap: 16 }}>
          {results.map((s) => (
            <div key={s.id} style={{ aspectRatio: '16 / 9', width: '100%' }}>
              <PianoCard song={s} />
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
