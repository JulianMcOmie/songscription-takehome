'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import Hero from '@/components/Hero';
import Row from '@/components/Row';
import PianoCard from '@/components/PianoCard';
import EmptyLibrary from '@/components/EmptyLibrary';
import { HeroSkeleton, RowSkeleton } from '@/components/Skeletons';
import { useApp } from '@/components/Providers';
import type { Song } from '@/lib/types';

function CarouselCell({ song }: { song: Song }) {
  return (
    <div style={{ flex: '0 0 300px', aspectRatio: '16 / 9', scrollSnapAlign: 'start' }}>
      <PianoCard song={song} />
    </div>
  );
}

export default function HomePage() {
  const { songs, loading } = useApp();

  const continueList = useMemo(
    () =>
      songs
        .filter((s) => s.progress > 0)
        .sort((a, b) => (b.lastPracticedAt ?? 0) - (a.lastPracticedAt ?? 0)),
    [songs],
  );
  const recentList = useMemo(() => [...songs].sort((a, b) => b.createdAt - a.createdAt), [songs]);
  const featured = continueList[0] ?? recentList[0];

  if (loading) {
    return (
      <main style={{ minHeight: '100vh', paddingBottom: 80 }}>
        <HeroSkeleton />
        <RowSkeleton />
        <RowSkeleton />
      </main>
    );
  }
  if (songs.length === 0) return <EmptyLibrary />;

  return (
    <main style={{ minHeight: '100vh', paddingBottom: 80 }}>
      {featured && <Hero song={featured} />}

      <div style={{ position: 'relative', zIndex: 10 }}>
        {continueList.length > 0 && (
          <Row title="Continue practicing">
            {continueList.map((s) => (
              <CarouselCell key={s.id} song={s} />
            ))}
          </Row>
        )}
        <Row title="Recently uploaded">
          {recentList.map((s) => (
            <CarouselCell key={s.id} song={s} />
          ))}
        </Row>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 28 }}>
          <Link
            href="/library"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '14px 28px',
              borderRadius: 10,
              border: '1px solid rgba(255,255,255,.16)',
              background: 'rgba(255,255,255,.04)',
              color: '#f4f4f5',
              font: "700 15px 'Hanken Grotesk',sans-serif",
              textDecoration: 'none',
            }}
          >
            Browse the full library <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
