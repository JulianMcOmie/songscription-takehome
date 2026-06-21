'use client';

import React, { useMemo, useState } from 'react';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Row from './components/Row';
import PianoCard from './components/PianoCard';
import LibrarySection from './components/LibrarySection';
import UploadModal from './components/UploadModal';
import { SONGS } from './data/songs';
import type { Song } from './types';

/** Fixed-width carousel cell wrapping a card. */
function CarouselCell({ song }: { song: Song }) {
  return (
    <div style={{ flex: '0 0 300px', aspectRatio: '16 / 9', scrollSnapAlign: 'start' }}>
      <PianoCard song={song} />
    </div>
  );
}

export default function App() {
  const [showUpload, setShowUpload] = useState(false);
  const [difficulty, setDifficulty] = useState('');
  const [genre, setGenre] = useState('');
  const [length, setLength] = useState('');

  const continueList = useMemo(
    () => SONGS.filter((s) => s.continueOrder > 0).sort((a, b) => a.continueOrder - b.continueOrder),
    [],
  );
  const recommendedList = useMemo(() => SONGS.filter((s) => s.recommended).sort((a, b) => a.id - b.id), []);
  const recentList = useMemo(() => [...SONGS].sort((a, b) => b.id - a.id).slice(0, 9), []);
  const featured = SONGS[0];

  const resetFilters = () => {
    setDifficulty('');
    setGenre('');
    setLength('');
  };

  return (
    <div
      style={{
        background: '#0a0a0b',
        minHeight: '100vh',
        fontFamily: "'Hanken Grotesk',sans-serif",
        color: '#f4f4f5',
        overflowX: 'hidden',
      }}
    >
      <Nav onUpload={() => setShowUpload(true)} />
      <Hero song={featured} />

      <div
        style={{
          position: 'relative',
          zIndex: 10,
          marginTop: 0,
          paddingBottom: 80,
          background: '#0a0a0b',
        }}
      >
        <Row title="Continue practicing">
          {continueList.map((s) => (
            <CarouselCell key={s.id} song={s} />
          ))}
        </Row>
        <Row title="Recommended for you">
          {recommendedList.map((s) => (
            <CarouselCell key={s.id} song={s} />
          ))}
        </Row>
        <Row title="Recently uploaded">
          {recentList.map((s) => (
            <CarouselCell key={s.id} song={s} />
          ))}
        </Row>

        <LibrarySection
          songs={SONGS}
          filters={{ difficulty, genre, length }}
          setDifficulty={setDifficulty}
          setGenre={setGenre}
          setLength={setLength}
          onUpload={() => setShowUpload(true)}
          onReset={resetFilters}
        />
      </div>

      {showUpload && <UploadModal onClose={() => setShowUpload(false)} />}
    </div>
  );
}
