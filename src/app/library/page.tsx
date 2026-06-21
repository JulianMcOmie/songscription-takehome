'use client';

import React, { useEffect, useMemo, useState } from 'react';
import PianoCard from '@/components/PianoCard';
import UploadDropBox from '@/components/UploadDropBox';
import { GridSkeleton } from '@/components/Skeletons';
import FilterDropdown from '@/components/FilterDropdown';
import { SearchIconLg, CheckIcon } from '@/components/icons';
import { useApp } from '@/components/Providers';
import { DIFFICULTIES, GENRES, KEYS, LENGTH_BUCKETS, lengthBucket } from '@/lib/format';

const ALL = { label: 'All', value: '' };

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

  const anyActive = !!(difficulty || genre || length || musicalKey || savedOnly || q);
  const reset = () => { setQ(''); setDifficulty(''); setGenre(''); setLength(''); setKey(''); setSavedOnly(false); };

  // pagination
  const PAGE_SIZE = 24;
  const [page, setPage] = useState(0);
  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  // reset to the first page whenever the filtered set changes
  useEffect(() => { setPage(0); }, [q, difficulty, genre, length, musicalKey, savedOnly, songs.length]);
  const safePage = Math.min(page, totalPages - 1);
  const paged = results.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);
  const rangeStart = results.length === 0 ? 0 : safePage * PAGE_SIZE + 1;
  const rangeEnd = Math.min(results.length, (safePage + 1) * PAGE_SIZE);

  return (
    <main style={{ minHeight: '100vh', padding: '94px 48px 80px' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginBottom: 22 }}>
        <h1 style={{ font: "800 30px 'Archivo',sans-serif", color: '#f4f4f5', margin: 0 }}>Library</h1>
        <span style={{ font: "500 14px 'Hanken Grotesk',sans-serif", color: '#7d7d85' }}>
          {results.length === songs.length ? `${songs.length} pieces` : `${results.length} of ${songs.length} pieces`}
          {results.length > PAGE_SIZE ? ` · showing ${rangeStart}–${rangeEnd}` : ''}
        </span>
      </div>

      {/* search + AllTrails-style dropdown filters on one row */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginBottom: 30 }}>
        <div style={{ position: 'relative', width: 280 }}>
          <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#6b6b73' }}><SearchIconLg size={18} /></span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by title or composer…"
            style={{ width: '100%', padding: '10px 14px 10px 42px', borderRadius: 999, border: '1px solid rgba(255,255,255,.14)', background: 'rgba(255,255,255,.04)', color: '#f4f4f5', font: "500 14px 'Hanken Grotesk',sans-serif", outline: 'none' }}
          />
        </div>
        <FilterDropdown label="Difficulty" value={difficulty} onChange={setDifficulty} options={[ALL, ...DIFFICULTIES.map((d) => ({ label: d, value: d }))]} />
        <FilterDropdown label="Length" value={length} onChange={setLength} options={[ALL, ...LENGTH_BUCKETS.map((l) => ({ label: l, value: l }))]} />
        {genresPresent.length > 0 && <FilterDropdown label="Genre" value={genre} onChange={setGenre} options={[ALL, ...genresPresent.map((g) => ({ label: g, value: g }))]} />}
        {keysPresent.length > 0 && <FilterDropdown label="Key" value={musicalKey} onChange={setKey} options={[ALL, ...keysPresent.map((k) => ({ label: k, value: k }))]} />}
        <button
          onClick={() => setSavedOnly((v) => !v)}
          style={{
            display: 'flex', alignItems: 'center', gap: 8, font: "600 13.5px 'Hanken Grotesk',sans-serif", padding: '9px 14px', borderRadius: 999, cursor: 'pointer',
            border: savedOnly ? '1px solid oklch(0.82 0.15 245 / 0.55)' : '1px solid rgba(255,255,255,.16)',
            background: savedOnly ? 'oklch(0.82 0.15 245 / 0.14)' : 'rgba(255,255,255,.04)',
            color: savedOnly ? 'oklch(0.88 0.14 245)' : '#dcdce0',
          }}
        >
          {savedOnly && <CheckIcon size={13} color="oklch(0.82 0.15 245)" />} Saved
        </button>
        {anyActive && (
          <button onClick={reset} style={{ font: "600 13.5px 'Hanken Grotesk',sans-serif", padding: '9px 14px', borderRadius: 999, cursor: 'pointer', border: 'none', background: 'transparent', color: '#9a9aa2', textDecoration: 'underline' }}>
            Clear all
          </button>
        )}
      </div>

      {/* grid */}
      {loading ? (
        <GridSkeleton />
      ) : songs.length === 0 ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '50px 0 30px' }}>
          <UploadDropBox />
        </div>
      ) : results.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, padding: '60px 0', color: '#7d7d85' }}>
          <span style={{ font: "600 16px 'Hanken Grotesk',sans-serif" }}>No pieces match these filters.</span>
          <button onClick={reset} style={{ border: '1px solid rgba(255,255,255,.2)', background: 'rgba(255,255,255,.05)', color: '#f4f4f5', font: "600 13px 'Hanken Grotesk',sans-serif", padding: '9px 18px', borderRadius: 8, cursor: 'pointer' }}>Clear filters</button>
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(278px,1fr))', gap: 16 }}>
            {paged.map((s) => (
              <div key={s.id} style={{ aspectRatio: '16 / 9', width: '100%' }}>
                <PianoCard song={s} />
              </div>
            ))}
          </div>
          {totalPages > 1 && (
            <Pagination page={safePage} totalPages={totalPages} onChange={setPage} />
          )}
        </>
      )}
    </main>
  );
}

/** windowed page numbers: first, last, current ±1, with ellipses */
function pageList(page: number, total: number): (number | '…')[] {
  const out: (number | '…')[] = [];
  for (let i = 0; i < total; i++) {
    if (i === 0 || i === total - 1 || Math.abs(i - page) <= 1) out.push(i);
    else if (out[out.length - 1] !== '…') out.push('…');
  }
  return out;
}

function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (p: number) => void }) {
  const go = (p: number) => {
    onChange(Math.max(0, Math.min(totalPages - 1, p)));
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const cell: React.CSSProperties = {
    minWidth: 36,
    height: 36,
    padding: '0 10px',
    borderRadius: 8,
    cursor: 'pointer',
    font: "600 13.5px 'Hanken Grotesk',sans-serif",
    border: '1px solid rgba(255,255,255,.14)',
    background: 'rgba(255,255,255,.04)',
    color: '#dcdce0',
  };
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 36, flexWrap: 'wrap' }}>
      <button onClick={() => go(page - 1)} disabled={page === 0} style={{ ...cell, opacity: page === 0 ? 0.4 : 1, cursor: page === 0 ? 'default' : 'pointer' }}>‹ Prev</button>
      {pageList(page, totalPages).map((p, i) =>
        p === '…' ? (
          <span key={`e${i}`} style={{ color: '#6b6b73', font: "600 13.5px 'Hanken Grotesk',sans-serif", padding: '0 2px' }}>…</span>
        ) : (
          <button
            key={p}
            onClick={() => go(p)}
            style={{
              ...cell,
              border: p === page ? '1px solid oklch(0.82 0.15 245 / 0.55)' : cell.border,
              background: p === page ? 'oklch(0.82 0.15 245 / 0.16)' : cell.background,
              color: p === page ? 'oklch(0.88 0.14 245)' : cell.color,
            }}
          >
            {p + 1}
          </button>
        ),
      )}
      <button onClick={() => go(page + 1)} disabled={page === totalPages - 1} style={{ ...cell, opacity: page === totalPages - 1 ? 0.4 : 1, cursor: page === totalPages - 1 ? 'default' : 'pointer' }}>Next ›</button>
    </div>
  );
}
