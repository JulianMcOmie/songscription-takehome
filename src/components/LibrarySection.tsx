import React, { useMemo } from 'react';
import PianoCard from './PianoCard';
import FilterChips, { ChipOption } from './FilterChips';
import { UploadIcon } from './icons';
import { GENRES, lengthBucket } from '../data/songs';
import type { Song } from '../types';

interface LibraryFilters {
  difficulty: string;
  genre: string;
  length: string;
}

interface LibrarySectionProps {
  songs: Song[];
  filters: LibraryFilters;
  setDifficulty: (v: string) => void;
  setGenre: (v: string) => void;
  setLength: (v: string) => void;
  onUpload: () => void;
  onReset: () => void;
}

const DIFFICULTY_OPTIONS: ChipOption[] = [
  { label: 'All', value: '' },
  { label: 'Beginner', value: 'Beginner' },
  { label: 'Intermediate', value: 'Intermediate' },
  { label: 'Advanced', value: 'Advanced' },
];

const LENGTH_OPTIONS: ChipOption[] = [
  { label: 'All', value: '' },
  { label: 'Short', value: 'Short' },
  { label: 'Medium', value: 'Medium' },
  { label: 'Long', value: 'Long' },
];

const GENRE_OPTIONS: ChipOption[] = [{ label: 'All', value: '' }, ...GENRES.map((g) => ({ label: g, value: g }))];

export default function LibrarySection({
  songs,
  filters,
  setDifficulty,
  setGenre,
  setLength,
  onUpload,
  onReset,
}: LibrarySectionProps) {
  const library = useMemo(() => {
    return songs.filter(
      (s) =>
        (!filters.difficulty || s.difficulty === filters.difficulty) &&
        (!filters.genre || s.genre === filters.genre) &&
        (!filters.length || lengthBucket(s.lengthSec) === filters.length),
    );
  }, [songs, filters]);

  return (
    <div style={{ padding: '34px 48px 20px' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginBottom: 20 }}>
        <h2 style={{ font: "700 22px 'Archivo',sans-serif", color: '#f4f4f5', margin: 0 }}>Your library</h2>
        <span style={{ font: "500 14px 'Hanken Grotesk',sans-serif", color: '#7d7d85' }}>{library.length} pieces</span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 26, alignItems: 'flex-start' }}>
        <FilterChips label="Difficulty" options={DIFFICULTY_OPTIONS} value={filters.difficulty} onChange={setDifficulty} />
        <FilterChips label="Genre" options={GENRE_OPTIONS} value={filters.genre} onChange={setGenre} />
        <FilterChips label="Length" options={LENGTH_OPTIONS} value={filters.length} onChange={setLength} />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill,minmax(278px,1fr))',
          gap: 16,
          marginTop: 26,
        }}
      >
        {/* upload dropzone card */}
        <div
          onClick={onUpload}
          style={{
            aspectRatio: '16 / 9',
            border: '1.5px dashed rgba(255,255,255,.18)',
            borderRadius: 9,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 9,
            cursor: 'pointer',
            background: 'rgba(255,255,255,.012)',
            color: '#9a9aa2',
          }}
        >
          <UploadIcon size={26} />
          <span style={{ font: "600 13.5px 'Hanken Grotesk',sans-serif" }}>Upload a MIDI file</span>
          <span style={{ font: "500 11px 'Hanken Grotesk',sans-serif", color: '#62626a' }}>.mid · .midi</span>
        </div>

        {library.map((song) => (
          <div key={song.id} style={{ aspectRatio: '16 / 9', width: '100%' }}>
            <PianoCard song={song} />
          </div>
        ))}
      </div>

      {library.length === 0 && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
            padding: '50px 0 30px',
            color: '#7d7d85',
          }}
        >
          <span style={{ font: "600 16px 'Hanken Grotesk',sans-serif" }}>No pieces match these filters.</span>
          <button
            onClick={onReset}
            style={{
              border: '1px solid rgba(255,255,255,.2)',
              background: 'rgba(255,255,255,.05)',
              color: '#f4f4f5',
              font: "600 13px 'Hanken Grotesk',sans-serif",
              padding: '9px 18px',
              borderRadius: 8,
              cursor: 'pointer',
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
