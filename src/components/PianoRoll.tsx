import React from 'react';
import type { RollData, RollNote } from '../data/generateRoll';

export interface PianoRollProps {
  /** generated note + keyboard data (see `generateRoll`) */
  roll: RollData;
  /** keyboard strip height in px; pass 0 to hide the keyboard entirely */
  keyboardHeight?: number;
  /** when true, the notes scroll downward toward the keyboard */
  playing?: boolean;
  /** seconds for one full fall loop */
  fallDuration?: number;
  /** extra styles merged onto the root (which is absolutely positioned, inset: 0) */
  style?: React.CSSProperties;
}

const CYAN_FILL = 'linear-gradient(180deg,rgba(57,212,255,.33),rgba(57,212,255,.06))';
const MAGENTA_FILL = 'linear-gradient(180deg,rgba(232,77,255,.34),rgba(232,77,255,.07))';
const HIT_LINE =
  'linear-gradient(90deg,rgba(57,212,255,0),rgba(57,212,255,.7) 20%,rgba(232,77,255,.7) 80%,rgba(57,212,255,0))';

/** One copy of the note pattern; two are stacked for a seamless falling loop. */
function NoteCopy({ notes, offset }: { notes: RollNote[]; offset: 0 | 1 }) {
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: `${offset * 50}%`, height: '50%' }}>
      {notes.map((n, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: `${n.x}%`,
            width: `${Math.max(n.w - 0.3, 0.6)}%`,
            top: `${n.y * 100}%`,
            height: `${Math.max(n.h * 100, 7)}%`,
            borderRadius: 4,
            background: n.magenta ? MAGENTA_FILL : CYAN_FILL,
            border: `1px solid ${n.magenta ? 'rgba(245,150,255,.8)' : 'rgba(120,225,255,.8)'}`,
            boxShadow: `0 0 7px ${n.magenta ? 'rgba(232,77,255,.4)' : 'rgba(57,212,255,.42)'}`,
          }}
        />
      ))}
    </div>
  );
}

/**
 * A Synthesia-style falling-notes piano roll: neon note blocks descend onto a
 * lit keyboard, crossing a glowing hit line. Purely presentational and driven
 * by the data in `roll` — fill it from `generateRoll(seed)` (or your own MIDI
 * parser that emits the same `RollData` shape).
 */
export default function PianoRoll({
  roll,
  keyboardHeight = 30,
  playing = false,
  fallDuration = 4.2,
  style,
}: PianoRollProps) {
  const whiteKeys = roll.keys.filter((k) => !k.black);
  const blackKeys = roll.keys.filter((k) => k.black);

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#0a0a0c', ...style }}>
      {/* falling-note area */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: keyboardHeight, overflow: 'hidden' }}>
        {/* faint vertical lane lines behind the notes */}
        {whiteKeys.map((k, i) => (
          <div
            key={`lane-${i}`}
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: `${k.x}%`,
              width: 1,
              background: 'rgba(255,255,255,0.035)',
            }}
          />
        ))}

        {/* the moving layer: two stacked copies translate down forever */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            height: '200%',
            animation: `pr-fall ${fallDuration}s linear infinite`,
            animationPlayState: playing ? 'running' : 'paused',
          }}
        >
          <NoteCopy notes={roll.notes} offset={0} />
          <NoteCopy notes={roll.notes} offset={1} />
        </div>

        {/* glowing hit line where notes meet the keyboard */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 2,
            background: HIT_LINE,
            boxShadow: '0 0 10px rgba(57,212,255,.55)',
          }}
        />
      </div>

      {/* keyboard */}
      {keyboardHeight > 0 && (
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: keyboardHeight }}>
          {whiteKeys.map((k) => (
            <div
              key={`w-${k.midi}`}
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: `${k.x}%`,
                width: `${k.w}%`,
                background: k.lit
                  ? 'linear-gradient(180deg,#e6d8ff,#ffb3f0 60%,#ff7ad9)'
                  : 'linear-gradient(180deg,#fafafa,#e6e6ea 72%,#cfcfd4)',
                borderLeft: '1px solid rgba(8,8,12,.85)',
                borderRadius: '0 0 2px 2px',
                boxShadow: k.lit ? '0 0 12px rgba(255,120,220,.85)' : 'inset 0 -3px 5px rgba(0,0,0,.14)',
              }}
            />
          ))}
          {blackKeys.map((k) => (
            <div
              key={`b-${k.midi}`}
              style={{
                position: 'absolute',
                top: 0,
                height: '62%',
                left: `${k.x}%`,
                width: `${k.w}%`,
                zIndex: 2,
                background: k.lit
                  ? 'linear-gradient(180deg,#6ad6ff,#1f7fc0)'
                  : 'linear-gradient(180deg,#33333b,#101015)',
                borderRadius: '0 0 2px 2px',
                boxShadow: k.lit ? '0 0 11px rgba(57,212,255,.9)' : '0 2px 3px rgba(0,0,0,.6)',
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
