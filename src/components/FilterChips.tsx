import React from 'react';

export interface ChipOption {
  label: string;
  value: string;
}

interface FilterChipsProps {
  label: string;
  options: ChipOption[];
  value: string;
  onChange: (value: string) => void;
}

export default function FilterChips({ label, options, value, onChange }: FilterChipsProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
      <span
        style={{
          font: "600 11px 'Hanken Grotesk',sans-serif",
          letterSpacing: '.12em',
          textTransform: 'uppercase',
          color: '#6b6b73',
        }}
      >
        {label}
      </span>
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
