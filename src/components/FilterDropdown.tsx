'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronDownIcon, CheckIcon } from './icons';

export interface Option {
  label: string;
  value: string;
}

export default function FilterDropdown({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Option[];
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const active = value !== '';
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          font: "600 13.5px 'Hanken Grotesk',sans-serif",
          padding: '9px 14px',
          borderRadius: 999,
          cursor: 'pointer',
          whiteSpace: 'nowrap',
          transition: 'all .15s',
          border: active || open ? '1px solid oklch(0.82 0.15 152 / 0.55)' : '1px solid rgba(255,255,255,.16)',
          background: active ? 'oklch(0.82 0.15 152 / 0.14)' : 'rgba(255,255,255,.04)',
          color: active ? 'oklch(0.88 0.14 152)' : '#dcdce0',
        }}
      >
        {active ? selected?.label : label}
        <span style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .15s', display: 'flex' }}>
          <ChevronDownIcon size={14} />
        </span>
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            left: 0,
            zIndex: 60,
            minWidth: 180,
            maxHeight: 320,
            overflowY: 'auto',
            padding: 6,
            borderRadius: 12,
            background: '#16171b',
            border: '1px solid rgba(255,255,255,.12)',
            boxShadow: '0 20px 50px rgba(0,0,0,.55)',
          }}
        >
          {options.map((opt) => {
            const isSel = opt.value === value;
            return (
              <button
                key={opt.value || 'all'}
                onClick={() => { onChange(opt.value); setOpen(false); }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  font: "500 13.5px 'Hanken Grotesk',sans-serif",
                  textAlign: 'left',
                  padding: '9px 10px',
                  borderRadius: 8,
                  border: 'none',
                  cursor: 'pointer',
                  background: isSel ? 'rgba(255,255,255,.06)' : 'transparent',
                  color: isSel ? 'oklch(0.88 0.14 152)' : '#cfcfd4',
                }}
                onMouseEnter={(e) => { if (!isSel) e.currentTarget.style.background = 'rgba(255,255,255,.05)'; }}
                onMouseLeave={(e) => { if (!isSel) e.currentTarget.style.background = 'transparent'; }}
              >
                {opt.label}
                {isSel && <CheckIcon size={14} color="oklch(0.82 0.15 152)" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
