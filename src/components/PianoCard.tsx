import React, { useMemo, useState } from 'react';
import PianoRoll from './PianoRoll';
import EqBars from './EqBars';
import { PlayIcon, PlusIcon, CheckIcon, InfoIcon } from './icons';
import { generateRoll } from '../data/generateRoll';
import { difficultyColors, fmtTime } from '../data/songs';
import type { Song } from '../types';

const ACCENT = 'oklch(0.79 0.16 152)';
const CYAN = '#39d4ff';

export default function PianoCard({ song }: { song: Song }) {
  const [hovered, setHovered] = useState(false);
  const [inList, setInList] = useState(false);

  const roll = useMemo(() => generateRoll(song.seed, { startMidi: 48, octaves: 3, slots: 12 }), [song.seed]);
  const dc = difficultyColors(song.difficulty);
  const progressPct = Math.round(song.progress * 100);
  const fallDuration = 3.4 + (song.id % 5) * 0.45;
  const hasProgress = song.progress > 0;
  const resumeAt = fmtTime(Math.round(song.lengthSec * song.progress));

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        borderRadius: 9,
        overflow: 'hidden',
        cursor: 'pointer',
        background: '#0d1110',
        border: `1px solid ${hovered ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.07)'}`,
        transition: 'transform .3s cubic-bezier(.2,.7,.2,1),box-shadow .3s,border-color .3s',
        transform: hovered ? 'scale(1.05) translateY(-4px)' : 'none',
        boxShadow: hovered ? '0 22px 50px rgba(0,0,0,.62)' : 'none',
        zIndex: hovered ? 6 : 1,
        fontFamily: "'Hanken Grotesk',sans-serif",
      }}
    >
      {/* piano roll */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transition: 'filter .3s',
          filter: hovered ? 'brightness(1.28) saturate(1.15)' : 'none',
        }}
      >
        <PianoRoll roll={roll} keyboardHeight={30} playing={hovered} fallDuration={fallDuration} />
      </div>

      {/* top badges */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          padding: '11px 12px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          pointerEvents: 'none',
          background: 'linear-gradient(180deg,rgba(8,9,10,.5),transparent 36%)',
        }}
      >
        <span
          style={{
            font: "600 10.5px/1 'Hanken Grotesk',sans-serif",
            letterSpacing: '.05em',
            textTransform: 'uppercase',
            padding: '4px 8px',
            borderRadius: 5,
            color: dc.color,
            background: dc.bg,
          }}
        >
          {song.difficulty}
        </span>
        <span
          style={{
            font: "600 11px/1 'Hanken Grotesk',sans-serif",
            color: '#e6e6ea',
            padding: '4px 7px',
            borderRadius: 5,
            background: 'rgba(0,0,0,.5)',
            opacity: hovered ? 0 : 1,
            transition: 'opacity .2s',
          }}
        >
          {fmtTime(song.lengthSec)}
        </span>
      </div>

      {/* center play button */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: `translate(-50%,-50%) scale(${hovered ? 1 : 0.7})`,
          opacity: hovered ? 1 : 0,
          transition: '.3s',
          width: 50,
          height: 50,
          borderRadius: '50%',
          pointerEvents: 'none',
          background: ACCENT,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 10px 26px oklch(0.7 0.17 152 / 0.5)',
        }}
      >
        <PlayIcon size={18} color="#06140d" />
      </div>

      {/* progress bar (sits just above the keyboard) */}
      {hasProgress && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 30,
            height: 3,
            background: 'rgba(255,255,255,.14)',
            zIndex: 4,
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${progressPct}%`,
              background: CYAN,
              boxShadow: '0 0 9px rgba(57,212,255,.7)',
            }}
          />
        </div>
      )}

      {/* hover panel */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          padding: '32px 13px 13px',
          opacity: hovered ? 1 : 0,
          transform: hovered ? 'translateY(0)' : 'translateY(10px)',
          transition: '.3s',
          background: 'linear-gradient(0deg,rgba(7,8,9,.97) 34%,rgba(7,8,9,0))',
          pointerEvents: hovered ? 'auto' : 'none',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 10 }}>
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                font: "800 15px/1.15 'Archivo',sans-serif",
                color: '#f4f4f5',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {song.title}
            </div>
            <div
              style={{
                font: "500 12px/1.2 'Hanken Grotesk',sans-serif",
                color: '#9a9aa2',
                marginTop: 3,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {song.composer} · {song.genre}
            </div>
          </div>
          <div style={{ paddingBottom: 2, flex: '0 0 auto' }}>
            <EqBars />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 12, alignItems: 'center' }}>
          <button
            onClick={(e) => e.stopPropagation()}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              border: 'none',
              cursor: 'pointer',
              background: '#f4f4f5',
              color: '#0a0a0b',
              font: "700 12.5px 'Hanken Grotesk',sans-serif",
              padding: '7px 13px 7px 11px',
              borderRadius: 6,
            }}
          >
            <PlayIcon size={12} color="#0a0a0b" />
            Practice
          </button>
          <button
            title="My list"
            onClick={(e) => {
              e.stopPropagation();
              setInList((v) => !v);
            }}
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(255,255,255,.08)',
              border: '1.5px solid rgba(255,255,255,.3)',
              color: '#f4f4f5',
            }}
          >
            {inList ? <CheckIcon size={14} color="oklch(0.82 0.15 152)" /> : <PlusIcon size={14} />}
          </button>
          <button
            title="Details"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(255,255,255,.08)',
              border: '1.5px solid rgba(255,255,255,.3)',
              color: '#f4f4f5',
            }}
          >
            <InfoIcon size={15} />
          </button>
          {hasProgress && (
            <span style={{ marginLeft: 'auto', font: "600 11px 'Hanken Grotesk',sans-serif", color: '#5fd8ff' }}>
              Resume {resumeAt}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
