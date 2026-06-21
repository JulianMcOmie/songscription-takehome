'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { RollFace } from '@/components/SongFace';
import MuteButton from '@/components/MuteButton';
import { PlayIcon, PlusIcon, CheckIcon } from '@/components/icons';
import { useApp } from '@/components/Providers';
import { difficultyColors, fmtTime, cleanDescription, previewWindow } from '@/lib/format';

const PITCH = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const pitchName = (m: number) => `${PITCH[((m % 12) + 12) % 12]}${Math.floor(m / 12) - 1}`;

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <span style={{ font: "600 11px 'Hanken Grotesk',sans-serif", letterSpacing: '.1em', textTransform: 'uppercase', color: '#6b6b73' }}>{label}</span>
      <span style={{ font: "600 15px 'Hanken Grotesk',sans-serif", color: '#e8e8ec' }}>{value}</span>
    </div>
  );
}

export default function SongDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { songs, loading, activeId, play, stop, markPracticed, toggleSaved, remove } = useApp();
  const song = songs.find((s) => s.id === id);

  const [cardHover, setCardHover] = useState(false);
  const playheadRef = useRef<HTMLDivElement>(null);
  const onTime = useCallback(
    (t: number) => {
      const el = playheadRef.current;
      const d = song?.durationSec || 1;
      if (el) el.style.left = `${Math.min(100, (t / d) * 100)}%`;
    },
    [song?.durationSec],
  );

  useEffect(() => {
    if (song) play(song, previewWindow(song));
    return () => stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [song?.id]);

  if (loading) {
    return (
      <main style={{ minHeight: '100vh', maxWidth: 1180, margin: '0 auto', padding: '92px 32px 80px' }}>
        <div className="pr-skel" style={{ width: '100%', aspectRatio: '16 / 7', minHeight: 320, borderRadius: 16 }} />
        <div className="pr-skel" style={{ width: 320, height: 38, borderRadius: 8, marginTop: 26 }} />
        <div className="pr-skel" style={{ width: 180, height: 16, borderRadius: 5, marginTop: 12 }} />
      </main>
    );
  }
  if (!song) {
    return (
      <div style={{ height: '80vh', display: 'grid', placeItems: 'center', gap: 14, textAlign: 'center' }}>
        <span style={{ font: "700 20px 'Archivo',sans-serif", color: '#f4f4f5' }}>Song not found</span>
        <button onClick={() => router.push('/library')} style={ghost}>Back to library</button>
      </div>
    );
  }

  const dc = difficultyColors(song.difficulty);
  const pct = Math.round(song.progress * 100);

  return (
    <main style={{ minHeight: '100vh', maxWidth: 1180, margin: '0 auto', padding: '92px 32px 80px' }}>
      <button onClick={() => router.back()} style={{ ...ghost, marginBottom: 18 }}>← Back</button>

      {/* big auto-playing roll */}
      <div
        onMouseEnter={() => setCardHover(true)}
        onMouseLeave={() => setCardHover(false)}
        style={{ position: 'relative', width: '100%', aspectRatio: '16 / 7', minHeight: 320, borderRadius: 16, overflow: 'hidden', background: '#0d1110', boxShadow: '0 30px 80px rgba(0,0,0,.5)' }}
      >
        <RollFace song={song} live keyboardHeight={64} lookAhead={6} startAt={previewWindow(song).from} until={previewWindow(song).until} syncToAudio={activeId === song.id} onTime={onTime} large />

        {/* centered practice button + dark fade on hover */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            background: cardHover ? 'rgba(6,7,9,.4)' : 'transparent',
            opacity: cardHover ? 1 : 0,
            transition: 'opacity .25s',
            zIndex: 3,
            pointerEvents: cardHover ? 'auto' : 'none',
          }}
        >
          <button
            onClick={() => markPracticed(song.id)}
            style={{ display: 'flex', alignItems: 'center', gap: 10, border: 'none', cursor: 'pointer', background: '#f4f4f5', color: '#0a0a0b', font: "700 16px 'Hanken Grotesk',sans-serif", padding: '14px 28px', borderRadius: 10, boxShadow: '0 10px 30px rgba(0,0,0,.4)' }}
          >
            <PlayIcon size={18} color="#0a0a0b" /> {pct > 0 ? 'Resume practicing' : 'Start practicing'}
          </button>
        </div>

        <MuteButton size={40} style={{ position: 'absolute', bottom: 16, right: 16, zIndex: 4 }} />

        {/* timeline: learned fill + synced playhead */}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 5, background: 'rgba(255,255,255,.16)', zIndex: 5 }}>
          {pct > 0 && <div style={{ height: '100%', width: `${pct}%`, background: 'oklch(0.62 0.13 245)' }} />}
          <div ref={playheadRef} style={{ position: 'absolute', top: -3, width: 4, height: 11, borderRadius: 2, background: 'oklch(0.9 0.15 245)', boxShadow: '0 0 10px oklch(0.85 0.16 245)', transform: 'translateX(-50%)' }} />
        </div>
      </div>

      {/* title + actions */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap', marginTop: 26 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <span style={{ padding: '3px 10px', borderRadius: 5, font: "700 12px 'Hanken Grotesk',sans-serif", letterSpacing: '.04em', textTransform: 'uppercase', color: dc.color, background: dc.bg }}>{song.difficulty}</span>
            {pct > 0 && <span style={{ font: "600 13px 'Hanken Grotesk',sans-serif", color: 'oklch(0.85 0.15 245)' }}>{pct}% learned</span>}
          </div>
          <h1 style={{ font: "800 38px 'Archivo',sans-serif", margin: 0, color: '#f6f6f7' }}>{song.title}</h1>
          {song.composer && <div style={{ font: "500 15px 'Hanken Grotesk',sans-serif", color: '#9a9aa2', marginTop: 6 }}>{song.composer}</div>}
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={() => markPracticed(song.id)} style={primary}>
            <PlayIcon size={16} color="#0a0a0b" /> {pct > 0 ? 'Resume practicing' : 'Start practicing'}
          </button>
          <button onClick={() => toggleSaved(song.id)} style={ghost}>
            {song.saved ? <CheckIcon size={15} color="oklch(0.82 0.15 245)" /> : <PlusIcon size={15} />} {song.saved ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>

      {/* details grid + description */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 320px', gap: 40, marginTop: 36, alignItems: 'start' }}>
        <div>
          <h2 style={{ font: "700 16px 'Archivo',sans-serif", color: '#cfcfd4', margin: '0 0 10px' }}>About this piece</h2>
          <p style={{ font: "400 15px/1.65 'Hanken Grotesk',sans-serif", color: '#b6b6bd', margin: 0, textWrap: 'pretty' }}>{cleanDescription(song.description)}</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, padding: 22, borderRadius: 14, background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.07)' }}>
          <Stat label="Length" value={fmtTime(song.durationSec)} />
          <Stat label="Key" value={song.keySig} />
          <Stat label="Genre" value={song.genre} />
          <Stat label="Notes" value={`${song.noteCount}`} />
          <Stat label="Range" value={`${pitchName(song.pitchRange[0])}–${pitchName(song.pitchRange[1])}`} />
          <Stat label="Hands" value={song.handCount === 1 ? '1 hand' : `${song.handCount} hands`} />
          <Stat label="Difficulty" value={song.difficulty} />
        </div>
      </div>

      <div style={{ marginTop: 40 }}>
        <button
          onClick={() => { if (confirm(`Remove "${song.title}" from your library?`)) { remove(song.id); router.push('/library'); } }}
          style={{ border: '1px solid rgba(255,80,80,.3)', background: 'transparent', color: 'oklch(0.7 0.17 25)', font: "600 13px 'Hanken Grotesk',sans-serif", padding: '9px 16px', borderRadius: 8, cursor: 'pointer' }}
        >
          Remove from library
        </button>
      </div>
    </main>
  );
}

const primary: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 9, border: 'none', cursor: 'pointer', background: '#f4f4f5', color: '#0a0a0b', font: "700 14px 'Hanken Grotesk',sans-serif", padding: '12px 22px', borderRadius: 8 };
const ghost: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 9, border: '1px solid rgba(255,255,255,.2)', cursor: 'pointer', background: 'rgba(255,255,255,.06)', color: '#f4f4f5', font: "600 14px 'Hanken Grotesk',sans-serif", padding: '10px 18px', borderRadius: 8 };
